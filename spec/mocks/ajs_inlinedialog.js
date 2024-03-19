/* global fn */
AJS.InlineDialog = fn().mockImplementation((content, id, callback, _options) => {
  const $el =$(`<div class="aui-inline-dialog" id="inline-dialog-${id}"></div>`);
  $el.hide = fn();
  $el.refresh = fn();
  $el.show = fn().mockImplementation(() => {
    $('body').append($el);
    callback($el, null, () => {});
  });

  return $el;
});
