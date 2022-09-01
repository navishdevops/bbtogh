export default {
  getTheme() {
    const htmlEl = document.documentElement;
    return htmlEl.dataset.theme;
  }
};
