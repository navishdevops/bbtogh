/* global fn */
AJS.flag = fn().mockImplementation(({ title, body }) => {
  const el = $(
    `<div class="aui-flag"><div class="title">${AJS.escapeHtml(title)}</div>${body}</div>`
  )[0];
  el.close = fn().mockImplementation(() => {
    $(el).remove();
    const event = $.Event('aui-flag-close');
    event.target = el;
    $(document).trigger(event);
  });
  $('body').append(el);
  return el;
});
