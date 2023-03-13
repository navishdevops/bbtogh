import AP from 'simple-xdm/combined';
import { setGlobalTheme } from '@atlaskit/tokens';

const Theming = {
  isThemingEnabled: false,

  async onThemeInitialized(initialTheme) {
    Theming.isThemingEnabled = true;
    await Theming.onThemeChanged(initialTheme);
  },

  async onThemeChanged(newTheme) {
    if (!Theming.isThemingEnabled) {
      return;
    }

    if (!newTheme || Object.keys(newTheme).length === 0) {
      document.documentElement.removeAttribute('data-theme');
      document.documentElement.removeAttribute('data-color-mode');
      return;
    }

    await setGlobalTheme(newTheme);
  },

  initializeThemeListeners() {
    if (!AP.theming) {
      return;
    }

    AP.register({
      theme_initialized: Theming.onThemeInitialized,
      theme_changed: Theming.onThemeChanged,
    });
  }
}

export default Theming;
