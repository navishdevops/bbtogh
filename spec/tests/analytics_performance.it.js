import { fn } from '@wdio/browser-runner';
import AP from 'simple-xdm/combined';
import analytics from '../../src/plugin/analytics';

describe('Plugin Performance Analytics', () => {
  beforeEach(() => {
    AP._analytics = {
      trackIframePerformanceMetrics: fn()
    };
  });

  afterEach(() => {
    window.AP = null;
  });

  it('sends metrics', () => {
    analytics.sendMetrics();
    expect(AP._analytics.trackIframePerformanceMetrics).toHaveBeenCalled();
    const firstCallArg = AP._analytics.trackIframePerformanceMetrics.mock.calls[0][0];
    expect(firstCallArg.connectionTime).toEqual(expect.any(Number));
    expect(firstCallArg.decodedBodySize).toEqual(expect.any(Number));
    expect(firstCallArg.domContentLoadedTime).toEqual(expect.any(Number));
    expect(firstCallArg.domainLookupTime).toEqual(expect.any(Number));
    expect(firstCallArg.fetchTime).toEqual(expect.any(Number));
  });
});
