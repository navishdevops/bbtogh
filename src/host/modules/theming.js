import simpleXDM from 'simple-xdm/host';
import { getGlobalTheme, ThemeMutationObserver } from '@atlaskit/tokens';
import util from '../util';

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
    // Using the module name here because `this` would be undefined.
    if (ThemingModule.extensionIds.length) {
      ThemingModule.extensionIds.forEach((id) => {
        simpleXDM.broadcast('theme_changed', { id }, newTheme);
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

    // Do nothing if theming has already been enabled for the app.
    if (this.extensionIds.includes(extension_id)) {
      return;
    }

    this.extensionIds.push(extension_id);

    simpleXDM.broadcast('theme_initialized', { id: extension_id }, initialTheme);

    this.themeObserver.observe(document.documentElement);
  },
};

export default ThemingModule;
