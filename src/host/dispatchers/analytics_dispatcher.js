import EventDispatcher from './event_dispatcher';
import $ from '../dollar';
import observe from '../utils/observe';

const EVENT_NAME_PREFIX = 'connect.addon.';

/**
 * Timings beyond 20 seconds (connect's load timeout) will be clipped to an X.
 * @const
 * @type {int}
 */
const LOADING_TIME_THRESHOLD = 20000;

/**
 * Trim extra zeros from the load time.
 * @const
 * @type {int}
 */
const LOADING_TIME_TRIMP_PRECISION = 100;

/**
 * @param {number} value
 * @returns {number}
 */
function bucketLoadingTime(value) {
  const bucket = value > LOADING_TIME_THRESHOLD ? LOADING_TIME_THRESHOLD : value;
  return (Math.ceil(bucket / LOADING_TIME_TRIMP_PRECISION) * LOADING_TIME_TRIMP_PRECISION)
}

// Only send 0.1% of content resolver events
const CONTENT_RESOLVER_SAMPLE_RATE = 0.1;

// Only send 0.1% of invoke method events
const INVOKE_METHOD_SAMPLE_RATE = 0.1;

// Only send 0.1% of iframe load events
const IFRAME_LOAD_SAMPLE_RATE = 0.1;

class AnalyticsDispatcher {

  constructor() {
    this._addons = {};
  }

  /**
   * Determines whether a sampled event should be sent based on given rate.
   * @param {int} rate Rate as an integer percentage.
   * @returns {boolean}
   */
  _shouldSampleEvent(rate) {
    return Math.random() * 100 <= rate
  }

  _track(name, data) {
    var w = window;
    var prefixedName = EVENT_NAME_PREFIX + name;
    data = data || {};
    data.version = (w._AP && w._AP.version) ? w._AP.version : undefined;
    data.userAgent = w.navigator.userAgent;
    if (!w.AJS) {
      return false;
    }
    if (w.AJS.Analytics) {
      w.AJS.Analytics.triggerPrivacyPolicySafeEvent(prefixedName, data);
    } else if (w.AJS.trigger) {
      // BTF fallback
      AJS.trigger('analyticsEvent', {
        name: prefixedName,
        data: data
      });
    } else {
      return false;
    }
    return true;
  }

  _trackGasV3(eventType, event) {
    try {
      const analyticsCrossProduct = window.require('ac/analytics');
      analyticsCrossProduct.emitGasV3(eventType, event);
    } catch (e) {
      if (!window.Confluence && !window.__karma__) {
        // this is not serious. It usually means the product is doing analytics using another mechanism
        // Confluence no longer uses ac/analytics so we should stop reporting it as an error
        // @see https://stash.atlassian.com/projects/confcloud/repos/confluence-frontend/browse/packages/confluence-connect-support/src/ConnectAnalyticsPublishSupport.js
        console.info('Connect GasV3 catch', e);
      }
    }
  }

  _time() {
    return window.performance && window.performance.now ? window.performance.now() : new Date().getTime();
  }

  trackLoadingStarted(extension) {
    if (this._addons && extension && extension.id) {
      extension.startLoading = this._time();
      this._addons[extension.id] = extension;
    } else {
      console.error('ACJS: cannot track loading analytics', this._addons, extension);
    }
  }

  trackUseOfDeprecatedMethod(methodUsed, extension) {
    this._track('jsapi.deprecated', {
      addonKey: extension.addon_key,
      moduleKey: extension.key,
      methodUsed: methodUsed
    });
  }

  trackMultipleDialogOpening(dialogType, extension) {
    this._track('jsapi.dialog.multiple', {
      addonKey: extension.addon_key,
      moduleKey: extension.key,
      dialogType: dialogType
    });
  }

  trackIframePerformance(metrics, extension) {
    if (!this._shouldSampleEvent(IFRAME_LOAD_SAMPLE_RATE)) {
      return;
    }
    this._trackGasV3('operational', {
      source: extension.addon_key,
      action: 'iframeRendered',
      actionSubject: 'connectAddon',
      actionSubjectId: extension.addon_key,
      attributes: {
        key: extension['key'],
        pearApp: this._getPearApp(extension),
        moduleType: this._getModuleType(extension),
        iframeIsCacheable: this._isCacheable(extension),
        moduleLocation: this._getModuleLocation(extension),
        domainLookupTime: metrics.domainLookupTime,
        connectionTime: metrics.connectionTime,
        decodedBodySize: metrics.decodedBodySize,
        domContentLoadedTime: metrics.domContentLoadedTime,
        fetchTime: metrics.fetchTime
      }
    });

  }

  dispatch(name, data) {
    this._track(name, data);
  }

  trackExternal(name, data) {
    this._track(name, data);
  }

  /**
  * method called when an iframe's loading metrics gets corrupted
  * to destroy the analytics as they cannot be reliable
  * this should be called when:
  * 1. the product calls iframe creation multiple times for the same connect addon
  * 2. the iframe is moved / repainted causing a window.reload event
  * 3. user right clicks iframe and reloads it
  */
  _resetAnalyticsDueToUnreliable(extensionId) {
    if(!extensionId) {
      throw new Error('Cannot reset analytics due to no extension id');
    }
    if(this._addons[extensionId]) {
      clearTimeout(this._addons[extensionId]);
      delete this._addons[extensionId];
    } else {
      console.info('Cannot clear analytics, cache does not contain extension id');
    }
  }

  _isCacheable(extension) {
    const href = extension.url;
    return href !== undefined && href.indexOf('xdm_e=') === -1;
  }

  _getModuleType(extension) {
    return extension.options ? extension.options.moduleType : undefined;
  }

  _getModuleLocation(extension) {
    return extension.options ? extension.options.moduleLocation : undefined;
  }

  _getPearApp(extension) {
    return extension.options && extension.options.pearApp === 'true';
  }

  trackGasV3Visible (extension) {
    if (!this._shouldSampleEvent(IFRAME_LOAD_SAMPLE_RATE)) {
      return;
    }
    this._trackGasV3('operational', {
      action: 'iframeViewed',
      actionSubject: 'connectAddon',
      actionSubjectId: extension['addon_key'],
      attributes: {
        moduleType: this._getModuleType(extension),
        iframeIsCacheable: this._isCacheable(extension),
        moduleKey: extension.key,
        moduleLocation: this._getModuleLocation(extension),
        pearApp: this._getPearApp(extension)
      },
      source: extension.addon_key
    });
  }

  trackGasV3InvokeMethod(extension, module, method) {
    if (!this._shouldSampleEvent(INVOKE_METHOD_SAMPLE_RATE)) {
      return;
    }
    this._trackGasV3('operational', {
      action: 'invokeMethod',
      actionSubject: 'connectAddon',
      actionSubjectId: extension['addon_key'],
      attributes: {
        module: module,
        method: method,
        moduleType: this._getModuleType(extension),
        moduleKey: extension.key,
        moduleLocation: this._getModuleLocation(extension),
        pearApp: this._getPearApp(extension)
      },
      source: extension.addon_key
    });
  }

  trackGasV3ContentResolver(isSuccess, extra) {
    if (!this._shouldSampleEvent(CONTENT_RESOLVER_SAMPLE_RATE)) {
      return;
    }
    const extension = extra.extension;
    const attrs = extra.attrs;
    const action = isSuccess ? 'contentResolverSucceeded' : 'contentResolverFailed';
    this._trackGasV3('operational', {
      action: action,
      actionSubject: 'connectAddon',
      actionSubjectId: extension['addon_key'],
      attributes: Object.assign({}, attrs, {
        moduleType: this._getModuleType(extension),
        moduleKey: extension.key,
        moduleLocation: this._getModuleLocation(extension),
        pearApp: this._getPearApp(extension)
      }),
      source: extension.addon_key
    });
  }

  trackGasV3LoadingEnded (extension) {
    if (!this._shouldSampleEvent(IFRAME_LOAD_SAMPLE_RATE)) {
      return;
    }
    var iframeLoadMillis = this._time() - this._addons[extension.id].startLoading;
    this._trackGasV3('operational', {
      action: 'iframeLoaded',
      actionSubject: 'connectAddon',
      actionSubjectId: extension['addon_key'],
      attributes: {
        moduleType: this._getModuleType(extension),
        iframeIsCacheable: this._isCacheable(extension),
        iframeLoadMillis: iframeLoadMillis,
        iframeLoadBucket: bucketLoadingTime(iframeLoadMillis),
        moduleKey: extension.key,
        moduleLocation: this._getModuleLocation(extension),
        pearApp: this._getPearApp(extension)
      },
      source: extension.addon_key
    });
  }

  trackGasV3LoadingTimeout (extension) {
    if (!this._shouldSampleEvent(IFRAME_LOAD_SAMPLE_RATE)) {
      return;
    }
    this._trackGasV3('operational', {
      action: 'iframeTimeout',
      actionSubject: 'connectAddon',
      actionSubjectId: extension['addon_key'],
      attributes: {
        moduleType: this._getModuleType(extension),
        iframeIsCacheable: this._isCacheable(extension),
        moduleKey: extension.key,
        moduleLocation: this._getModuleLocation(extension),
        pearApp: this._getPearApp(extension),
        connectedStatus: typeof window.navigator.onLine === 'boolean' ? window.navigator.onLine.toString() : 'not-supported'
      },
      source: extension.addon_key
    });
  }

}

var analytics = new AnalyticsDispatcher();
if ($.fn) {
  EventDispatcher.register('iframe-create', function (data) {
    analytics.trackLoadingStarted(data.extension);
  });
}

EventDispatcher.register('method-invoked', function (data) {
  analytics.trackGasV3InvokeMethod(data.extension, data.module, data.fn);
});

EventDispatcher.register('iframe-bridge-start', function (data) {
  analytics.trackLoadingStarted(data.extension);
});
EventDispatcher.register('iframe-bridge-established', function (data) {
  analytics.trackGasV3LoadingEnded(data.extension);
  observe(document.getElementById(data.extension.id), () => {
    EventDispatcher.dispatch('iframe-visible', data.extension);
    analytics.trackGasV3Visible(data.extension);
  });
});

EventDispatcher.register('iframe-bridge-timeout', function (data) {
  analytics.trackGasV3LoadingTimeout(data.extension);
});

EventDispatcher.register('analytics-deprecated-method-used', function (data) {
  analytics.trackUseOfDeprecatedMethod(data.methodUsed, data.extension);
});
EventDispatcher.register('analytics-iframe-performance', function (data) {
  analytics.trackIframePerformance(data.metrics, data.extension);
});

EventDispatcher.register('iframe-destroyed', function (data) {
  analytics._resetAnalyticsDueToUnreliable(data.extension.extension_id);
});

EventDispatcher.register('analytics-external-event-track', function (data) {
  analytics.trackExternal(data.eventName, data.values);
});

EventDispatcher.register('analytics-content-resolver-track', function (data) {
  const success = data.success;
  const extra = data.extra;
  analytics.trackGasV3ContentResolver(success, extra);
});




export default analytics;
