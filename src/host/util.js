import $ from './dollar';

function escapeSelector(s) {
  if (!s) {
    throw new Error('No selector to escape');
  }
  return s.replace(/[!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~]/g, '\\$&');
}

function stringToDimension(value) {
  var percent = false;
  var unit = 'px';

  if(typeof value === 'string') {
    percent = value.indexOf('%') === value.length - 1;
    value = parseInt(value, 10);
    if (percent) {
      unit = '%';
    }
  }

  if(!isNaN(value)) {
    return value + unit;
  }
}

function getIframeByExtensionId(id) {
  return $('iframe#' + escapeSelector(id));
}

function first(arr, numb){
  if(numb) {
    return arr.slice(0, numb);
  }
  return arr[0];
}

function last(arr){
  return arr[arr.length - 1];
}

function pick(obj, keys) {
  if(typeof obj !== 'object') {
    return {};
  }
  return Object.keys(obj)
    .filter((key) => keys.indexOf(key) >= 0)
    .reduce((newObj, key) => Object.assign(newObj, { [key]: obj[key] }), {});
}

function debounce (fn, wait) {
  var timeout;
  return function () {
    var ctx = this;
    var args = [].slice.call(arguments);
    function later() {
      timeout = null;
      fn.apply(ctx, args);
    }
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait || 50);
  };
}

function isSupported(domElem, attr, value, defaultValue) {
  if (domElem && domElem[attr] && domElem[attr].supports) {
    return domElem[attr].supports(value);
  } else {
    return defaultValue;
  }
}

function guessProductFromModuleDefined(connectHost) {
  if (connectHost.isModuleDefined('jira')) {
    return 'Jira';
  }

  if (connectHost.isModuleDefined('confluence')) {
    return 'Confluence';
  }

  return '';
}

/**
 * Returns whether the page we are on is Jira based on meta tag 'application-name'
 * @returns {boolean}
 */
function guessIsJiraFromMetaTag() {
  return $('meta[name=\'application-name\']').attr('content') === 'JIRA';
}

export default {
  escapeSelector,
  stringToDimension,
  getIframeByExtensionId,
  first,
  last,
  pick,
  debounce,
  isSupported,
  extend: Object.assign,
  guessProductFromModuleDefined,
  guessIsJiraFromMetaTag
};
