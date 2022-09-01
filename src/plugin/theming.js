import AP from 'simple-xdm/combined';
import { setGlobalTheme } from '@atlaskit/tokens';

function initialize() {
  if (!AP._theming) {
    return
  }

  const activeTheme = AP._theming.getTheme();

  if (activeTheme) {
    setGlobalTheme(activeTheme);
    return;
  }

  // Remove theme attribute if no theme is supplied
  const htmlEl = document.documentElement;
  delete htmlEl.dataset.theme;
}

export default {
  initialize
}
