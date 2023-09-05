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
  const style = document.createElement('style');
  style.dataset.surface = '';
  style.textContent = `
    html[data-color-mode][data-theme] {
      ${CURRENT_SURFACE_CSS_VAR}: ${surface};
    }
  `;
  document.head.append(style);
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

    // There will always be either an `initialTheme` or `newTheme`.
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
        // If themes haven't been mounted before, mount the default prefs
        if (!document.documentElement.hasAttribute('data-theme')) {
          await setGlobalTheme({ colorMode: 'light' }, themeLoadingStrategy);
          return;
        }

        // else enable light mode
        document.documentElement.setAttribute('data-color-mode', 'light');
        return;
      }

      document.documentElement.removeAttribute('data-theme');
      document.documentElement.removeAttribute('data-color-mode');
      return;
    }

    await setGlobalTheme(newTheme, themeLoadingStrategy);

    // Remove existing surface styles
    document.querySelectorAll('style[data-surface]').forEach((e) => e.remove());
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
  }
}

export default Theming;
