import { fn } from '@wdio/browser-runner';
import observe from '../../src/host/utils/observe';

describe('observe', () => {
  it('fires for visible iframe', () => {
    return new Promise((resolve) => {
      const spy = fn();
      const iframe = document.createElement('iframe');
      document.body.appendChild(iframe);
      observe(iframe, spy);
      setTimeout(() => {
        expect(spy).toHaveBeenCalled();
        document.body.removeChild(iframe);
        resolve();
      }, 1000);
    });
  });

  it('fires when iframe scrolls into view', () => {
    return new Promise((resolve) => {
      const spy = fn();
      const iframe = document.createElement('iframe');
      iframe.style.position = 'absolute';
      iframe.style.top = '100%';
      document.body.appendChild(iframe);
      observe(iframe, spy);
      setTimeout(() => {
        expect(spy).not.toHaveBeenCalled();
        iframe.scrollIntoView();
        setTimeout(() => {
          expect(spy).toHaveBeenCalled();
          document.body.removeChild(iframe);
          resolve();
        }, 1000);
      }, 1000);
    });
  });

  it('fires when iframe becomes visible', () => {
    return new Promise((resolve) => {
      const spy = fn();
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      document.body.appendChild(iframe);
      observe(iframe, spy);
      setTimeout(() => {
        expect(spy).not.toHaveBeenCalled();
        iframe.style.display = 'block';
        setTimeout(() => {
          expect(spy).toHaveBeenCalled();
          document.body.removeChild(iframe);
          resolve();
        }, 1000);
      }, 1000);
    });
  });

  it('doesn\'t fire for invisible iframe', () => {
    return new Promise((resolve) => {
      const spy = fn();
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      document.body.appendChild(iframe);
      observe(iframe, spy);
      setTimeout(() => {
        expect(spy).not.toHaveBeenCalled();
        document.body.removeChild(iframe);
        resolve();
      }, 1000);
    });
  });

  it('doesn\'t fire for detached iframe', () => {
    return new Promise((resolve) => {
      const spy = fn();
      const iframe = document.createElement('iframe');
      observe(iframe, spy);
      setTimeout(() => {
        expect(spy).not.toHaveBeenCalled();
        resolve();
      }, 1000);
    });
  });
});
