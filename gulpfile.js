/* eslint-env node */
const fs = require('fs');
const gulp = require('gulp');
const watch = require('gulp-watch');
const concat = require('gulp-concat');
const cleanCSS = require('gulp-clean-css');
const less = require('gulp-less');
const merge = require('merge-stream');
const { argv } = require('yargs');
const rollup = require('rollup');
const { babel } = require('@rollup/plugin-babel');
const commonjs = require('@rollup/plugin-commonjs');
const { nodeResolve } = require('@rollup/plugin-node-resolve');
const builtins = require('rollup-plugin-node-builtins');
const replace = require('@rollup/plugin-replace');
const { visualizer } = require('rollup-plugin-visualizer');
const { getThemeStyles } = require('@atlaskit/tokens');

const deployPath = argv.deployPath || '../atlassian-connect/jsapi-v5/src/main/resources/v5';
const dest = 'dist';
const commercialCdnDomain = 'connect-cdn.atl-paas.net';
const fedrampCdnDomain = 'connect-alljs-cdn-bifrost.frontend.cdn.atlassian-us-gov-mod.com/assets';

function build(entryModule, distModule, options) {
  // Required for transform-inline-environment-variables plugin
  process.env.NODE_ENV = 'production'
  process.env.CDN_DOMAIN = options.isFedRAMP ? fedrampCdnDomain : commercialCdnDomain;

  const fileName = distModule + (options.isFedRAMP ? '-fedramp' : '') + '.js';

  return rollup.rollup({
    input: entryModule,
    plugins: [
      {
        name: 'output-theme-css',
        generateBundle: async function (outputOptions, bundle) {
          const themeStyles = await getThemeStyles('all');

          themeStyles.map(({ id, css }) => {
            this.emitFile({
              type: 'asset',
              fileName: `themes/atlaskit-tokens_${id}.css`,
              source: css,
            });
          });
        }
      },
      babel({
        exclude: new RegExp('node_modules\/(promise\-polyfill|query\-string)'),
        plugins: [
          '@babel/plugin-transform-runtime',
          // Stage 2
          ['@babel/plugin-proposal-decorators', { 'legacy': true }],
          'transform-inline-environment-variables'
        ],
        presets: [
          ['@babel/preset-env', {
            'targets': {
              'browsers': [
                'last 1 Chrome versions',
                'last 1 Firefox versions',
                'last 1 Safari versions',
                'Explorer 11',
                'last 1 Edge versions'
              ]
            },
            'modules': false,
            'useBuiltIns': false,
            'loose': true,
            'debug': true
          }]
        ],
        babelHelpers: 'runtime'
      }),
      builtins(),
      nodeResolve({
        jsnext: true,
        main: true,
        browser: true,
        preferBuiltins: false
      }),
      commonjs({
        // ignoreGlobal: true,
        include: 'node_modules/**'
      }),
      replace({
        delimiters: [ '%%', '%%' ],
        preventAssignment: true,
        GULP_INJECT_VERSION: JSON.parse(fs.readFileSync('package.json', 'utf8')).version
      }),
      // https://github.com/btd/rollup-plugin-visualizer#options
      visualizer({
        filename: `reports/stats-${distModule || 'default'}.html`,
        gzipSize: true,
        open: false
      })
    ]
  }).then(function (bundle) {
    return bundle.write({
      indent: true,
      format: options.format || 'umd',
      name: options.standalone || distModule,
      file: './dist/' + fileName,
      inlineDynamicImports: true
    });
  });
}

function buildPlugin() {
  return build('src/plugin/index.js', 'iframe', {
    standalone: 'AP',
    env: {ENV: 'plugin'},
    format: 'iife'
  });
}

function buildFedrampPlugin() {
  return build('src/plugin/index.js', 'iframe', {
    standalone: 'AP',
    env: {ENV: 'plugin'},
    format: 'iife',
    isFedRAMP: true
  });
}

function watchPlugin() {
  return watch('src/plugin/**/*.js', {
    name: 'Plugin watcher',
    ignoreInitial: false
  }, buildPlugin);
}

function buildHost() {
  return build('src/host/index.js', 'connect-host', {
    standalone: 'connectHost',
    env: {ENV: 'host'}
  });
}

function watchHost() {
  return watch('src/host/**/*.js', {
    name: 'Host watcher',
    ignoreInitial: false
  }, buildHost);
}

function clean(cb) {
  fs.rmSync(dest, { recursive: true });
  fs.mkdirSync(dest, { recursive: true });
  cb();
}

function buildCss(options) {
  options = options || {};
  options.dest = options.dest || 'dist';

  gulp
    .src('src/css/plugin/surfaces.css')
    .pipe(gulp.dest(options.dest));

  gulp
    .src('src/css/plugin/**/*.less')
    .pipe(less())
    .pipe(gulp.dest(options.dest));

  var g = gulp.src('src/css/host/**/*.css')
    .pipe(concat('connect-host.css'))
    .pipe(gulp.dest(options.dest));

  if(options.minify){
    g.pipe(concat('connect-host.min.css'))
      .pipe(cleanCSS())
      .pipe(gulp.dest(options.dest));
  }

  return g;
}

function deploy() {
  return merge(
    gulp.src('./dist/**/*.js')
      .pipe(gulp.dest(`${deployPath}/js/core`)),
    gulp.src('dist/**/*.css')
      .pipe(gulp.dest(`${deployPath}/css/core`))
  );
}

gulp.task('plugin:build', buildPlugin);
gulp.task('plugin:build:fedramp', buildFedrampPlugin);
gulp.task('plugin:watch', watchPlugin);

gulp.task('host:build', buildHost);
gulp.task('host:watch', watchHost);

gulp.task('clean', clean);
gulp.task('css:build', buildCss);
gulp.task('css:minify', buildCss.bind(null, {minify: true}));

gulp.task('watch', gulp.series(['plugin:watch', 'host:watch']));
gulp.task('build', gulp.series(['plugin:build', 'plugin:build:fedramp', 'host:build']));

gulp.task('deploy', deploy);

gulp.task('default', gulp.series(['clean', 'build', 'css:minify']));
