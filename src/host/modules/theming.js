import simpleXDM from 'simple-xdm/host';
import { getGlobalTheme, ThemeMutationObserver, CURRENT_SURFACE_CSS_VAR } from '@atlaskit/tokens';

import util from '../util';
import getBooleanFeatureFlag from '../utils/feature-flag';

const getTokensCodesplittingFF = () =>
  getBooleanFeatureFlag('connect-codesplitting_1tqgw') ||
  getBooleanFeatureFlag('com.atlassian.connect.codesplitting');

const getPrefersColorSchemeFF = () => getBooleanFeatureFlag('com.atlassian.connect.acjs.fetch-connect-theme-from-prefers-color-scheme')

const getPluginFeatureFlags = () => ({
  isTokensCodesplittingEnabled: getTokensCodesplittingFF(),
})

const getColorSchemeDarkQuery = () => window.matchMedia('(prefers-color-scheme: dark)')

const getSurfaceValue = (extension_id) => {
  const iframe = document.getElementById(extension_id);
  if (!iframe) {
    return;
  }

  const styles = getComputedStyle(iframe);
  const currentSurface = styles.getPropertyValue(CURRENT_SURFACE_CSS_VAR);
  const raised = styles.getPropertyValue('--ds-surface-raised');
  const overlay = styles.getPropertyValue('--ds-surface-overlay');

  if (currentSurface === raised) {
    return 'raised';
  }

  if (currentSurface === overlay) {
    return 'overlay';
  }
};

/**
 * Jira's iOS app applies a dark mode stylesheet hack.
 * If the app is declaring that it supports dark mode,
 * we can remove this hack that interferes with our dark mode support.
 */
const cleanupDarkModeFix = () => {
  // Wait a bit to ensure the dark mode stylesheet has been applied.
  setTimeout(() => {
    const darkModeFix = document.getElementById('atlassian-connect-dark-mode-fix');
    if (darkModeFix) {
      darkModeFix.remove();
    }
  }, 1000);
}

/**
 * In the event the html[data-theme] attributes are not present,
 * which is the case for the Jira mobile apps,
 * we can fall back to the color mode from the browser theme, which the apps do set.
 * @typedef {import("@atlaskit/tokens").ThemeState} ThemeState
 * @param theme {ThemeState}
 * @returns {ThemeState}
 */
const applyFallbackTheme = (theme) => {
  const isDark = getColorSchemeDarkQuery().matches;
  /**
   * @type {import("@atlaskit/tokens").ThemeState}
   */
  const fallbackTheme = {
    colorMode: isDark ? 'dark' : 'light',
    dark: 'dark',
    light: 'light'
  }
  // Any existing attributes from the theme object take priority
  return Object.assign(fallbackTheme, theme || {})
}

const ThemingModule = {
  /**
   * An array containing extension ID's for each app that has enabled theming.
   * Theme change events are only sent to apps listed in this array.
   */
  extensionIds: [],
  /**
   * Observer that will only trigger on changes to data-theme on the root html element.
   * Dispatches the new theme to all plugins when the theme changes.
   */
  themeObserver: new ThemeMutationObserver((newTheme) => {
    ThemingModule.broadcastThemeChange(newTheme);
  }),
  /**
   * Observes changes to the browser's color scheme.
   * Dispatches the new theme to all plugins when the theme changes.
   */
  observeColorScheme() {
    getColorSchemeDarkQuery().addEventListener('change', () => {
      const newTheme = applyFallbackTheme(getGlobalTheme());
      ThemingModule.broadcastThemeChange(newTheme);
    });
  },
  /**
   * Broadcasts the new theme to all plugins.
   * @param newTheme {ThemeState}
   */
  broadcastThemeChange(newTheme) {
    const featureFlags = getPluginFeatureFlags();
    // Using the module name here because `this` would be undefined.
    if (ThemingModule.extensionIds.length) {
      ThemingModule.extensionIds.forEach((id) => {
        const surface = getSurfaceValue(id);
        simpleXDM.broadcast(
          'theme_changed',
          { id },
          { newTheme, featureFlags, surface }
        );
      });
    }
  },
  /**
   * Starts observing theme changes and dispatches the `theme_initialized` event to the plugin.
   * This event causes the plugin to react when the host's theme changes.
   */
  initializeTheming() {
    const callback = util.last(arguments);
    const forceNoCleanup = arguments.length === 1 ? false : arguments[0];

    if (!callback || !callback._context || !callback._context.extension_id) {
      return;
    }

    const { _context: { extension_id } } = callback;

    if (!extension_id) {
      return;
    }

    let initialTheme = getGlobalTheme();
    if (getPrefersColorSchemeFF()) {
      cleanupDarkModeFix();
      initialTheme = applyFallbackTheme(initialTheme);
    }
    const surface = getSurfaceValue(extension_id);
    const featureFlags = getPluginFeatureFlags();

    // The theme_initialized event should be broadcast even if it has previously been initialized by the plugin.
    // This is to ensure that theming works in multi-page apps after navigating to a different page.
    // The reason is that isThemingInitialized on the plugin side starts as `false` when all.js is loaded.
    // The theme_initialized event is needed to change it to `true` for any new page.
    simpleXDM.broadcast(
      'theme_initialized',
      { id: extension_id },
      { initialTheme, featureFlags, surface, forceNoCleanup }
    );

    if (!this.extensionIds.includes(extension_id)) {
      this.extensionIds.push(extension_id);
      this.themeObserver.observe(document.documentElement);
      if (getPrefersColorSchemeFF()) {
        this.observeColorScheme();
      }
    }
  },
};

export default ThemingModule;
