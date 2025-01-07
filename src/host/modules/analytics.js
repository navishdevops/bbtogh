import AnalyticsAction from '../actions/analytics_action';
import util from '../util';
import getBooleanFeatureFlag from '../utils/feature-flag';

export default {
  trackDeprecatedMethodUsed: function (methodUsed, callback) {
    callback = util.last(arguments);
    AnalyticsAction.trackDeprecatedMethodUsed(methodUsed, callback._context.extension);
  },
  trackIframePerformanceMetrics: function trackIframePerformanceMetrics(metrics, callback) {
    callback = util.last(arguments);
    AnalyticsAction.trackIframePerformanceMetrics(metrics, callback._context.extension);
  },
  trackWebVitals(metrics, callback) {
    if (!getBooleanFeatureFlag('acjs-iframe-allowlist_core_web_vitals', true)) {
      return;
    }
    callback = util.last(arguments);
    AnalyticsAction.trackWebVitals(metrics, callback._context.extension);
  }
}
