import AP from 'simple-xdm/combined';
import { setGlobalTheme } from '@atlaskit/tokens';

const Theming = {
  isThemingEnabled: false,

  async onThemeInitialized(initialTheme) {
    this.isThemingEnabled = true;
    await setGlobalTheme(initialTheme);
  },

  async onThemeChanged(newTheme) {
    this.isThemingEnabled && await setGlobalTheme(newTheme);
  },

  initializeThemeListeners() {
    if (!AP.theming) {
      return;
    }

    AP.register({
      theme_initialized: this.onThemeInitialized,
      theme_changed: this.onThemeChanged,
    });
  }
}

export default Theming;
