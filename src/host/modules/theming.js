import simpleXDM from 'simple-xdm/host';
import { getGlobalTheme, ThemeMutationObserver } from '@atlaskit/tokens';

const ThemingModule = {
  /**
   * Observer that will only trigger on changes to data-theme on the root html element.
   * Dispatches the new theme to the plugin when the theme changes.
   */
  themeObserver: new ThemeMutationObserver((newTheme) => {
    simpleXDM.broadcast('theme_changed', {}, newTheme);
  }),
  /**
   * Starts observing theme changes and dispatches the `theme_initialized` event to the plugin.
   * This event causes the plugin to react when the host's theme changes.
   */
  initializeTheming() {
    const initialTheme = getGlobalTheme();

    simpleXDM.broadcast('theme_initialized', {}, initialTheme);

    this.themeObserver.observe(document.documentElement);
  },
};

export default ThemingModule;
