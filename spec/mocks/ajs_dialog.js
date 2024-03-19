/* global fn */
class Dialog {
  constructor($el) {
    this.$el = $el;
    this.callbacks = {};
  }

  hide() {
    this.$el.remove();
    if (this.callbacks['hide']) {
      this.callbacks['hide']();
    }
  }

  on(what, cb) {
    this.callbacks[what] = cb;
  }

  show() {
    $('body').append(this.$el);
  }
}

const dialogs = {};

AJS.dialog2 = fn().mockImplementation((el) => {
  const $el = $(el);
  const id = $el.attr('id');
  if (dialogs[id]) {
    return dialogs[id];
  } else {
    const dialog = new Dialog($el);
    dialogs[id] = dialog;

    return dialog;
  }
});
