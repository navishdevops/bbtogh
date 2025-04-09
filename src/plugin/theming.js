import AP from 'simple-xdm/combined';
import { setGlobalTheme } from '@atlaskit/tokens';
import { getBooleanFeatureFlagIframe } from './featureFlag';

// The CDN URL is now dynamic since we now serve all.js for both commercial and in FedRamp
// atlassian-connect-js-cdn handles injecting the correct CDN domain via gulp-env
// eslint-disable-next-line no-undef
const CDN_DOMAIN = process.env.CDN_DOMAIN
const CDN_URL = `https://${CDN_DOMAIN}`

function appendStyle({ rel, href, as, type, crossOrigin, id, attr }) {
  const link = document.createElement('link');

  if (rel) {
    link.rel = rel;
  }

  if (href) {
    link.href = href;
  }

  if (as) {
    link.as = as;
  }

  if (type) {
    link.type = type;
  }

  if (crossOrigin) {
    link.crossOrigin = crossOrigin
  }

  if (id && attr) {
    link.dataset[attr] = id
  }

  document.head.appendChild(link);
}

function themeLoader(id) {
  const stylesheetUrl = `${CDN_URL}/themes/atlaskit-tokens_${id}.css`;

  if (document.querySelector(`link[href="${stylesheetUrl}"]`)) {
    return;
  }

  appendStyle({
    rel: 'stylesheet',
    id,
    attr: 'theme',
    href: stylesheetUrl,
  })
}

function appendSurface(surface) {
  document.documentElement.dataset.surface = surface;

  if (document.querySelector('link[data-surface]')) {
    return;
  }

  appendStyle({
    rel: 'stylesheet',
    id: surface,
    attr: 'surface',
    href: `${CDN_URL}/surfaces.css`
  })
}

function removeSurface() {
  delete document.documentElement.dataset.surface;
}

export async function loadLegacyTextColorStyles() {
  if (AP._data.options.moduleType !== 'dynamicContentMacros') {
    return;
  }
  loadLegacyTextColorStylesCdn(); // Load via Connect CDN stylesheet
}

export function loadLegacyTextColorStylesCdn() {
  if (document.querySelector('link[data-legacy-text-colors]')) {
    return;
  }
  appendStyle({
    rel: 'stylesheet',
    id: 'legacy-text-colors',
    attr: 'legacyTextColors',
    href: `${CDN_URL}/legacy-text-colors.css`
  })
}

async function setTheme(options) {
  await setGlobalTheme(options, themeLoader); // Load via Connect CDN stylesheet
}

let hasRegisteredCSPViolationHandler = false;
function registerCSPViolationHandler() {
  if (hasRegisteredCSPViolationHandler) {
    return;
  }
  hasRegisteredCSPViolationHandler = true;

  window.addEventListener('securitypolicyviolation', (event) => {
    if (event.blockedURI.includes(CDN_DOMAIN)) {
      console.warn(`CSP violation detected for ${event.violatedDirective} in app ${event.documentURI}
Please add ${CDN_URL} to your security policy for script-src and style-src.
See https://developer.atlassian.com/platform/marketplace/security-requirements/#connect-apps for details.`);
    }
  });

}

async function preloadWebFonts(data) {
  try {
    const hasRefreshedTypography = data && data.initialTheme && data.initialTheme.typography === 'typography-refreshed';
    const isInNewFontCohort = await getBooleanFeatureFlagIframe('acjs_new_font')
    if (!isInNewFontCohort || !hasRefreshedTypography) {
      return;
    }

    const fontRoot = 'https://ds-cdn.prod-east.frontend.public.atl-paas.net'
    const woffUrl = `${fontRoot}/assets/fonts/atlassian-sans/v2/AtlassianSans-latin.woff2`
    const cssUrl = `${fontRoot}/assets/font-rules/v3/atlassian-fonts.css`

    if (!document.querySelector(`link[href="${fontRoot}"]`)) {
      appendStyle({ rel: 'preconnect', href: fontRoot });
    }

    if (!document.querySelector(`link[href="${woffUrl}"]`)) {
      appendStyle({
        rel: 'preload',
        href: woffUrl,
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'true'
      })
    }

    if (!document.querySelector(`link[href="${cssUrl}"]`)) {
      appendStyle({
        rel: 'preload stylesheet',
        href: cssUrl,
        as: 'style',
        crossOrigin: 'true'
      })
    }
  } catch (_err) {
    // do nothing with the error
  }
}

const Theming = {
  isThemingEnabled: false,
  forceNoCleanup: false,

  async onThemeInitialized(data) {
    Theming.isThemingEnabled = true;
    Theming.forceNoCleanup = data.forceNoCleanup || false;
    registerCSPViolationHandler()
    preloadWebFonts(data);
    await Theming.onThemeChanged(data);
    if (window.AP && window.AP.theming && window.AP.theming._finishedInitTheming) {
      window.AP.theming._finishedInitTheming();
    }
  },

  async onThemeChanged(data) {
    if (!Theming.isThemingEnabled) {
      return;
    }

    const newTheme = data.initialTheme || data.newTheme;

    if (!newTheme || Object.keys(newTheme).length === 0) {
      if (Theming.forceNoCleanup) {
        await setTheme({ colorMode: 'light' });
        removeSurface();
        return;
      }

      removeSurface();
      document.documentElement.removeAttribute('data-theme');
      document.documentElement.removeAttribute('data-color-mode');
      return;
    }

    await setTheme(newTheme);

    // Remove existing surface styles.
    removeSurface();
    if (!!data.surface) {
      // Surface styles must be applied after themes for specificity.
      appendSurface(data.surface);
    }
  },

  initializeThemeListeners() {
    if (!AP.theming) {
      return;
    }

    AP.register({
      theme_initialized: Theming.onThemeInitialized,
      theme_changed: Theming.onThemeChanged,
    });
  },
};

export default Theming;
