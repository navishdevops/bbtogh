/* global global, jest */
import $ from 'jquery';
import { TextEncoder, TextDecoder } from 'util';

// ':visible' is not supported by jsdom
$.expr.pseudos.visible = (el) => el.style.display !== 'none';

// window width and height are not available in jsdom
const $width = $.fn.width;
const $height = $.fn.height;
$.fn.width = function (...args) {
  if (this[0] === window) {
    return 1024;
  }
  return $width.apply($(this), args);
};
$.fn.height = function (...args) {
  if (this[0] === window) {
    return 768;
  }
  return $height.apply($(this), args);
};

const special = {
  '<': '&lt;',
  '>': '&gt;',
  '&': '&amp;',
  '"': '&quot;',
  '\'': '&#39;',
  '`': '&#96;',
};
const expr = new RegExp(`[${Object.keys(special).join('')}]`, 'g');
const escapeHtml = (str) => str.replace(expr, (str) => special[str]);

const AJS = {
  $,
  escapeHtml,
};

const fn = jest.fn;

const require = fn().mockImplementation((name) => {
  if (name === 'ac/analytics') {
    return {
      emitGasV3: fn(),
    };
  }
});

Object.assign(global, { $, AJS, fn, require, TextEncoder, TextDecoder });
