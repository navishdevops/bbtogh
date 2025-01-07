import AP from 'simple-xdm/combined';
import {browserMetrics, metrics} from '@atlassian/browser-metrics';
import {BMEventsType} from '@atlassian/browser-metrics/types';

function getMetrics() {
  if (window.performance && window.performance.getEntries) {
    let navigationEntries = window.performance.getEntriesByType('navigation');
    if (navigationEntries && navigationEntries[0]) {
      let timingInfo = navigationEntries[0];
      // dns loookup time
      let domainLookupTime = timingInfo.domainLookupEnd - timingInfo.domainLookupStart;
      let connectStart = timingInfo.connectStart;
      // if it's a tls connection, use the secure connection start instead
      if (timingInfo.secureConnectionStart > 0) {
        connectStart = timingInfo.secureConnectionStart;
      }
      // connection negotiation time
      let connectionTime = timingInfo.connectEnd - connectStart;
      // page body size
      let decodedBodySize = timingInfo.decodedBodySize;
      // time to load dom
      let domContentLoadedTime = timingInfo.domContentLoadedEventEnd - timingInfo.domContentLoadedEventStart;
      // time to download the page
      let fetchTime = timingInfo.responseEnd - timingInfo.fetchStart;

      return {
        domainLookupTime,
        connectionTime,
        decodedBodySize,
        domContentLoadedTime,
        fetchTime
      }
    }
  }
}

function sendMetrics() {
  let metrics = getMetrics();
  if (AP._analytics && AP._analytics.trackIframePerformanceMetrics) {
    AP._analytics.trackIframePerformanceMetrics(metrics);
  }
}

function setupBrowserMetrics() {
  browserMetrics.init({
    debug: true,
    info: {
      app: {
        framework: 'atlassian-connect-js',
        product: 'TODO',
        version: 'TODO' // Get AP version
      },
      region: 'unknown',
    },
    endpoints: {
      eventPipelineClient: Promise.resolve({
        sendOperationalEvent: (event) => {
          console.log(':: browserMetrics event', event);
        }
      })
    },
    events: {
      [BMEventsType.WEB_VITALS]: {
        enabled: true,
        timeout: 30000, // default 30 seconds
        ttciEnabled: true,
      }
    },
    plugins: {
      featureFlags: {
        client: Promise.resolve({
          // We can't access feature flags from the parent from within the iframe
          getFeatureFlags: () => false
        })
      },
      resourceTimings: {
        mapResources: (url) => url,
        sanitiseEndpoints: (url) => url,
      },
    }
  });
  browserMetrics.startPageLoad({ isInitial: true })
  const pageLoadMetric = metrics.pageLoad({
    debug: true,
    key: 'page-load',
  })
  pageLoadMetric.startPageLoad({ isInitial: true });
  window.pageLoadMetaMetric = browserMetrics.getPageLoadMetric();
  window.pageLoadMetric = pageLoadMetric;

  return () => {
    pageLoadMetric.stop()
  }
}

export default {
  sendMetrics,
  setupBrowserMetrics
}
