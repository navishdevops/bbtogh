import AP from 'simple-xdm/combined';
import { setGlobalTheme, CURRENT_SURFACE_CSS_VAR } from '@atlaskit/tokens';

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

function appendSurface(surface) {
  document.documentElement.style.removeProperty(CURRENT_SURFACE_CSS_VAR);
  document.documentElement.style.setProperty(CURRENT_SURFACE_CSS_VAR, surface);
}

function removeSurface() {
  document.documentElement.style.removeProperty(CURRENT_SURFACE_CSS_VAR);
}

const Theming = {
  isThemingEnabled: false,
  forceNoCleanup: false,

  async onThemeInitialized(data) {
    Theming.isThemingEnabled = true;
    Theming.forceNoCleanup = data.forceNoCleanup || false;
    await Theming.onThemeChanged(data);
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
      if (
        (data.featureFlags && data.featureFlags.isTokensFirstEnabled) ||
        Theming.forceNoCleanup
      ) {
        await setGlobalTheme({ colorMode: 'light' }, themeLoadingStrategy);
        removeSurface();
        appendSurface('#fff');
        return;
      }

      removeSurface();
      document.documentElement.removeAttribute('data-theme');
      document.documentElement.removeAttribute('data-color-mode');
      return;
    }

    await setGlobalTheme(newTheme, themeLoadingStrategy);

    // Remove existing surface styles.
    removeSurface();
    if (!!data.surface) {
      // Surface styles must be applied after themes for specificity.
      appendSurface(data.surface);
    }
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
