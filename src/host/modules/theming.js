import simpleXDM from 'simple-xdm/host';

const ThemeModule = {
  getTheme() {
    return new Promise((resolve) => {
      const htmlEl = document.documentElement;
      resolve(htmlEl.dataset.theme);
    });
  },
};
simpleXDM.returnsPromise(ThemeModule.getTheme);

export default ThemeModule;
