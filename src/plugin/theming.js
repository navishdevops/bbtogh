import AP from 'simple-xdm/combined';
import { setGlobalTheme } from '@atlaskit/tokens';

function initialize() {
  if (!AP._theming) {
    return;
  }

  AP._theming.getTheme().then((activeTheme) => setTheme(activeTheme));
}

/**
 * Sets the theme and stylesheet, or removes the theme if none provided.
 * TODO: using new `@atlaskit/tokens` API to set theme
 * https://hello.atlassian.net/wiki/spaces/DST/pages/1938074351/DSTRFC-007+-+Portable+theme+configuration
 * @param {string | undefined} theme
 */
function setTheme(theme) {
  if (theme) {
    const isLegacyTheme = theme === 'dark' || theme === 'light' || theme === 'auto';

    if (isLegacyTheme) {
      setGlobalTheme(theme);
    } else {
      // Fallback for tokens 1.0.0, where data-theme has a different structure.
      // E.g. 'light:light dark:dark colorMode:light typography:typography' instead of 'light' / 'dark'.
      // The colorMode property is equivalent to the old data-theme value, so this extracts and uses that.
      const colorMode = theme
        .split(' ')
        .filter((theme) => theme.includes('colorMode:'))
        .join()
        .replace('colorMode:', '');

      setGlobalTheme(colorMode);
    }

    /**
     * Prevent duplicate theme CSS file links being added if they already exist.
     */
    if (!document.querySelector(`link[data-theme="${theme}"]`)) {
      const link = document.createElement('link');
      link.type = 'text/css';
      link.rel = 'stylesheet';
      link.href = `https://unpkg.com/@atlaskit/tokens@0.10.30/css/atlassian-${theme}.css`;
      link.dataset.theme = theme;
      document.head.appendChild(link);
    }

    return;
  }

  // Remove theme attribute if no theme is supplied
  const htmlEl = document.documentElement;
  delete htmlEl.dataset.theme;
  delete htmlEl.dataset['color-mode'];
}

export default {
  initialize,
  setTheme,
};
