import AP from '@atlassian/@atlassian/simple-xdm/combined';
import deprecate from './deprecate';
import $ from './dollar';
import consumerOptions from '@atlassian/@atlassian/simple-xdm/src/plugin/consumer-options';
import EventsInstance from './events-instance';
import PublicEventsInstance from './public-events';
import './dialog';
import AMD from './amd';
import Meta from './meta';
import Theming, {loadLegacyTextColorStyles} from './theming';
import _util from './util';
import ExtensionConfigurationOptionsStore from './extension_configuration_options_store';
import analytics from './analytics';
import { setBooleanFeatureFlagResolver } from '@atlaskit/platform-feature-flags';

AP._hostModules._dollar = $;
AP._hostModules['inline-dialog'] = AP._hostModules.inlineDialog;

if (consumerOptions.get('sizeToParent') === true) {
  AP.env && AP.env.sizeToParent(consumerOptions.get('hideFooter') === true);
} else {
  AP.env && AP.env.hideFooter(consumerOptions.get('hideFooter') === true);
}

if (consumerOptions.get('base') === true) {
  AP.env && AP.env.getLocation(loc => {
    $('head').append({ tag: 'base', href: loc, target: '_parent' });
  });
}

$.each(EventsInstance.methods, (i, method) => {
  if (AP._hostModules && AP._hostModules.events) {
    AP._hostModules.events[method] = AP.events[method] = EventsInstance[method].bind(EventsInstance);
    AP._hostModules.events[method + 'Public'] = AP.events[method + 'Public'] = PublicEventsInstance[method].bind(PublicEventsInstance);
  }
});

AP.define = deprecate((...args) => AMD.define(...args), 'AP.define()', null, '5.0');

AP.require = deprecate((...args) => AMD.require(...args), 'AP.require()', null, '5.0');

var margin = AP._data.options.isDialog ? '10px 10px 0 10px' : '0';
if (consumerOptions.get('margin') !== false) {
  var setBodyMargin = function() {
    if (document.body) {
      document.body.style.setProperty('margin', margin, 'important');
    }
  }
  setBodyMargin(); // Try to set it straight away
  window.addEventListener('DOMContentLoaded', setBodyMargin); // If it doesn't exist now (likely) we can set it later
}

AP.Meta = {
  get: Meta.getMeta
};
AP.meta = Meta.getMeta;
AP.localUrl = Meta.localUrl;

AP._hostModules._util = AP._util = {
  each: _util.each,
  log: _util.log,
  decodeQueryComponent: _util.decodeQueryComponent,
  bind: _util.bind,
  unbind: _util.unbind,
  extend: _util.extend,
  trim: _util.trim,
  debounce: _util.debounce,
  isFunction: _util.isFunction,
  handleError: _util.handleError
};

if (AP.defineModule) {
  AP.defineModule('env', {
    resize: function(w, h, callback) {
      var iframe = document.getElementById(callback._context.extension_id);
      iframe.style.width = w + (typeof w === 'number' ? 'px' : '');
      iframe.style.height = h + (typeof h === 'number' ? 'px' : '');
    }
  });
}

if (AP._data && AP._data.origin) {
  AP.registerAny(function(data, callback) {
    // dialog.close event doesn't have event data
    if (data && data.event && data.sender) {
      PublicEventsInstance._anyListener(data, callback);
    } else {
      EventsInstance._anyListener(data, callback);
    }
  });
}

const WEB_VITALS_TIMEOUT = 10000; // 10 seconds
analytics.setupWebVitals(WEB_VITALS_TIMEOUT);

// Sets up theme-related event listeners but DOES NOT react to them.
// The Connect app has to call AP.theming.initializeTheming() to start reacting to theme changes in the host.
Theming.initializeThemeListeners();
// Also load in the confluence macro body stylesheet
loadLegacyTextColorStyles()

// Reads platform feature flags from the parent and sets them as global variables.
setBooleanFeatureFlagResolver((flagName) => AP._data.options.platformFeatureFlags?.[flagName] || false);

// gets the global options from the parent iframe (if present) so they can propagate to future sub-iframes.
ExtensionConfigurationOptionsStore.set(AP._data.options.globalOptions);

if (document.readyState === 'complete') {
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(analytics.sendMetrics, { timeout: 1000 });
  } else {
    analytics.sendMetrics();
  }
} else {
  window.addEventListener('load', analytics.sendMetrics);
}

export default AP;
