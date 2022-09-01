import { setGlobalTheme } from '@atlaskit/tokens';

export default {
  setTheme: (theme) => {
    if (theme) {
      setGlobalTheme(theme);
      return;
    }

    // Remove theme attribute if no theme is supplied
    const htmlEl = document.documentElement;
    delete htmlEl.dataset.theme;
  },
};
