import AP from 'simple-xdm/combined';
import { setGlobalTheme } from '@atlaskit/tokens';

function initialize() {
  if (!AP._theming) {
    return
  }

  AP._theming.getTheme()
    .then(activeTheme => setTheme(activeTheme));
}

/**
 * Sets the theme, or removes the theme if none provided.
 * @param {string | undefined} theme
 */
function setTheme(theme) {
  if (theme) {
    setGlobalTheme(theme);
    return;
  }

  // Remove theme attribute if no theme is supplied
  const htmlEl = document.documentElement;
  delete htmlEl.dataset.theme;
}

export default {
  initialize,
  setTheme
}
