import AP from 'simple-xdm/combined';
import { setGlobalTheme } from '@atlaskit/tokens';

const Theming = {
  isThemingEnabled: false,

  async onThemeInitialized(initialTheme) {
    this.isThemingEnabled = true;
    await this.onThemeChanged(initialTheme);
  },

  async onThemeChanged(newTheme) {
    if (!this.isThemingEnabled) {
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
      theme_initialized: this.onThemeInitialized,
      theme_changed: this.onThemeChanged,
    });
  }
}

export default Theming;
