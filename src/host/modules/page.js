import util from '../util';

export default {
  setTitle: function (title, callback) {
    callback = util.last(arguments);

    if (!callback._context.extension.options) {
      return;
    }

    const contextPath = callback._context.extension.options.contextPath;

    const productSuffix = ' - ' + util.getProduct(contextPath);

    if (callback._context.extension.options.isFullPage) {
      document.title = title + productSuffix;
    }
  },
};
