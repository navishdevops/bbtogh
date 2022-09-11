import simpleXDM from 'simple-xdm/host';

const ThemeModule = {
  getTheme() {
    return new Promise((resolve) => {
      const htmlEl = document.documentElement;
      const theme = htmlEl.dataset.theme

      // We have to return a non-undefined value otherwise SimpleXDM promise will error
      resolve(theme || null);
    });
  },
};
simpleXDM.returnsPromise(ThemeModule.getTheme);

export default ThemeModule;
