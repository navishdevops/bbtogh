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
    setGlobalTheme(theme);
    const link = document.createElement('link');
    link.type = 'text/css';
    link.rel = 'stylesheet';
    link.href = `https://ads-cdn-public.ap-southeast-2.dev.public.atl-paas.net/latest/atlassian-${theme}.css`;
    document.head.appendChild(link);
    return;
  }

  // Remove theme attribute if no theme is supplied
  const htmlEl = document.documentElement;
  delete htmlEl.dataset.theme;
}

export default {
  initialize,
  setTheme,
};
