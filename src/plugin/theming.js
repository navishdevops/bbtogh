import AP from 'simple-xdm/combined';
import { setGlobalTheme, CURRENT_SURFACE_CSS_VAR } from '@atlaskit/tokens';
import legacyTextColors from '../css/plugin/legacy-text-colors.less'
import {getBooleanFeatureFlagIframe} from './featureFlag';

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

function appendSurface(surface) {
  document.documentElement.dataset.surface = surface;

  if (document.querySelector('link[data-surface]')) {
    return;
  }

  appendStyle(surface, 'https://connect-cdn.atl-paas.net/surfaces.css', 'surface');
}

function removeSurface() {
  delete document.documentElement.dataset.surface;
}

export async function loadLegacyTextColorStyles() {
  const isDynamicMacro = window.AP && window.AP._data && window.AP._data.options && window.AP._data.options.moduleType === 'dynamicContentMacros'
  if (!isDynamicMacro) {
    return;
  }
  if (await getBooleanFeatureFlagIframe('com.atlassian.connect.acjs.iframe.load-legacy-text-colors-cdn')) {
    loadLegacyTextColorStylesCdn();
  } else if (await getBooleanFeatureFlagIframe('com.atlassian.connect.acjs.iframe.load-legacy-text-colors-cssom')) {
    loadLegacyTextColorStylesCSSOM();
  }
}

export function loadLegacyTextColorStylesCdn() {
  if (document.querySelector('link[data-legacy-text-colors]')) {
    return;
  }
  appendStyle('legacy-text-colors', 'https://connect-cdn.atl-paas.net/legacy-text-colors.css', 'legacyTextColors');
}

export function loadLegacyTextColorStylesCSSOM() {
  if (!('adoptedStyleSheets' in document)) {
    // Browser does not support constructable stylesheets
    return;
  }
  /** @type {string} */
  const rawCss = legacyTextColors;
  const matches = rawCss.match(/.+\{\n.+\n}/g)
  if (!matches) {
    return;
  }
  const sheet = new CSSStyleSheet();
  matches.forEach((match) => {
    sheet.insertRule(match);
  })
  document.adoptedStyleSheets.push(sheet);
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
        removeSurface();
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
