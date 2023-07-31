import AP from 'simple-xdm/combined';
import { setGlobalTheme } from '@atlaskit/tokens';

function themeLoader(id) {
  const stylesheetUrl = `https://connect-cdn.atl-paas.net/themes/atlaskit-tokens_${id}.css`;

  if (document.querySelector(`link[href="${stylesheetUrl}"]`)) {
    return;
  }

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = stylesheetUrl;
  link.dataset.theme = id;

  document.head.appendChild(link);
}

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
    const themeLoadingStrategy =
      data.featureFlags && data.featureFlags.isTokensCodesplittingEnabled
        ? themeLoader
        : undefined;

    if (!newTheme || Object.keys(newTheme).length === 0) {
      if (data.featureFlags && data.featureFlags.isTokensFirstEnabled){
        await setGlobalTheme({ colorMode: 'light' }, themeLoadingStrategy);
        return;
      }

      document.documentElement.removeAttribute('data-theme');
      document.documentElement.removeAttribute('data-color-mode');
      return;
    }

    await setGlobalTheme(newTheme, themeLoadingStrategy);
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
