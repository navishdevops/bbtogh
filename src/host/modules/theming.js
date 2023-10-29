import simpleXDM from 'simple-xdm/host';
import { getGlobalTheme, ThemeMutationObserver, CURRENT_SURFACE_CSS_VAR } from '@atlaskit/tokens';

import util from '../util';
import getBooleanFeatureFlag from '../utils/feature-flag';

const getTokensFirstFF = () =>
  getBooleanFeatureFlag('connect-tokens-first-jira_f1ufl') ||
  getBooleanFeatureFlag('com.atlassian.connect.connect.tokensfirst_3dg08');

const getTokensCodesplittingFF = () =>
  getBooleanFeatureFlag('connect-codesplitting_1tqgw') ||
  getBooleanFeatureFlag('com.atlassian.connect.codesplitting');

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

  return;
};

const ThemingModule = {
  /**
   * An array containing extension ID's for each app that has enabled theming.
   * Theme change events are only sent to apps listed in this array.
   */
  extensionIds: [],
  /**
   * Observer that will only trigger on changes to data-theme on the root html element.
   * Dispatches the new theme to the plugin when the theme changes.
   */
  themeObserver: new ThemeMutationObserver((newTheme) => {
    const featureFlags = {
      isTokensFirstEnabled: getTokensFirstFF(),
      isTokensCodesplittingEnabled: getTokensCodesplittingFF()
    };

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
  }),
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

    const initialTheme = getGlobalTheme();
    const surface = getSurfaceValue(extension_id);
    const featureFlags = {
      isTokensFirstEnabled: getTokensFirstFF(),
      isTokensCodesplittingEnabled: getTokensCodesplittingFF(),
    };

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
    }
  },
};

export default ThemingModule;
