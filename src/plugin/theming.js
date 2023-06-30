import AP from 'simple-xdm/combined';
import { setGlobalTheme } from '@atlaskit/tokens';

const Theming = {
  isThemingEnabled: false,

  async onThemeInitialized(data) {
    Theming.isThemingEnabled = true;
    await Theming.onThemeChanged(data);
  },

  async onThemeChanged(data) {
    if (!Theming.isThemingEnabled) {
      return;
    }

    // There will always be either an `initialTheme` or `newTheme`.
    const newTheme = data.initialTheme || data.newTheme;

    if (!newTheme || Object.keys(newTheme).length === 0) {
      if (data.featureFlags && data.featureFlags.isTokensFirstEnabled){
        await setGlobalTheme({ colorMode: 'light' });
        return;
      }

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
