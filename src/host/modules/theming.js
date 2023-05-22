import simpleXDM from 'simple-xdm/host';
import { getGlobalTheme, ThemeMutationObserver } from '@atlaskit/tokens';
import util from '../util';
import getBooleanFeatureFlag from '../utils/feature-flag';

const getDarkModeIterationFF = () =>
  getBooleanFeatureFlag('design-system-team.dark-theme-iteration_dk1ln') ||
  getBooleanFeatureFlag('platform.design-system-team.dark-iteration-confluence_e2t22');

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
    const isDarkModeIterationEnabled = getDarkModeIterationFF();

    // Using the module name here because `this` would be undefined.
    if (ThemingModule.extensionIds.length) {
      ThemingModule.extensionIds.forEach((id) => {
        simpleXDM.broadcast('theme_changed', { id }, { newTheme, isDarkModeIterationEnabled });
      });
    }
  }),
  /**
   * Starts observing theme changes and dispatches the `theme_initialized` event to the plugin.
   * This event causes the plugin to react when the host's theme changes.
   */
  initializeTheming() {
    const callback = util.last(arguments);

    if (!callback || !callback._context || !callback._context.extension_id) {
      return;
    }

    const { _context: { extension_id } } = callback;

    if (!extension_id) {
      return;
    }

    const initialTheme = getGlobalTheme();
    const isDarkModeIterationEnabled = getDarkModeIterationFF();

    // The theme_initialized event should be broadcast even if it has previously been initialized by the plugin.
    // This is to ensure that theming works in multi-page apps after navigating to a different page.
    // The reason is that isThemingInitialized on the plugin side starts as `false` when all.js is loaded.
    // The theme_initialized event is needed to change it to `true` for any new page.
    simpleXDM.broadcast('theme_initialized', { id: extension_id }, { initialTheme, isDarkModeIterationEnabled });

    if (!this.extensionIds.includes(extension_id)) {
      this.extensionIds.push(extension_id);
      this.themeObserver.observe(document.documentElement);
    }
  },
};

export default ThemingModule;
