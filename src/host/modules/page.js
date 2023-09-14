import util from '../util';

export default {
  setTitle: function (title, callback) {
    callback = util.last(arguments);
    if (
      callback._context.extension.options &&
      callback._context.extension.options.isFullPage
    ) {
      document.title = title;
    }
  },
};
