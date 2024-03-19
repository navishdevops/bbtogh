/* global fn */
const message_types = [
  'error',
  'generic',
  'hint',
  'info',
  'success',
  'warning',
];
AJS.messages = {};
$.fn.closeMessage = fn().mockImplementation(function () {
  const $el = $(this);
  $el.remove();
  $(document).trigger('aui-message-close', [$el]);
});
message_types.forEach((type) => {
  AJS.messages[type] = fn().mockImplementation((parent, { id }) => {
    return parent.append(`<div class="aui-message" id="${id}"></div>`);
  });
});
