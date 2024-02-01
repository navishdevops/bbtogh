import AP from 'simple-xdm/combined';
import { setGlobalTheme } from '@atlaskit/tokens';

function appendStyle(id, url, attr = 'theme') {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = url;
  link.dataset[attr] = id;

  document.head.appendChild(link);
}

function themeLoader(id) {
  const stylesheetUrl = `https://connect-cdn.atl-paas.net/themes/atlaskit-tokens_${id}.css`;

  if (document.querySelector(`link[href="${stylesheetUrl}"]`)) {
    return;
  }

  appendStyle(id, stylesheetUrl);
}

const Theming = {
  isThemingEnabled: false,
  forceNoCleanup: false,

  async onThemeInitialized(data) {
    Theming.isThemingEnabled = true;
    Theming.forceNoCleanup = data.forceNoCleanup || false;
    await Theming.onThemeChanged(data);
    if (window.AP && window.AP.theming && window.AP.theming._finishedInitTheming) {
      window.AP.theming._finishedInitTheming();
    }
  },

  async onThemeChanged(data) {
    if (!Theming.isThemingEnabled) {
      return;
    }

    const newTheme = data.initialTheme || data.newTheme;

    const themeLoadingStrategy =
      data.featureFlags && data.featureFlags.isTokensCodesplittingEnabled
        ? themeLoader
        : undefined;

    if (!newTheme || Object.keys(newTheme).length === 0) {
      if (Theming.forceNoCleanup) {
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
  },
};

export default Theming;
