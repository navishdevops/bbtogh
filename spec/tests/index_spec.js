import HostApi from 'src/host';
import EventDispatcher from 'src/host/dispatchers/event_dispatcher';

describe('index', () => {
  it('window._AP should be defined', () => {
    expect(window._AP).toBeDefined();
  });

  it('should dispatch method-invoked event when method is called', (done) => {
    const {
      extension: { id },
    } = HostApi.createExtension({
      addon_key: 'com.example.addon',
      key: 'key',
      url: location.origin,
      source: location.origin,
    });
    EventDispatcher.register('method-invoked', (data) => {
      expect(data.module).toBe('_featureFlag');
      expect(data.fn).toBe('getBooleanFeatureFlag');
      expect(data.extension.id).toBe(id);
      done();
    });
    window.postMessage(
      {
        type: 'init',
        eid: id,
      },
      '*'
    );
    window.postMessage(
      {
        type: 'req',
        mod: '_featureFlag',
        fn: 'getBooleanFeatureFlag',
        args: [],
        eid: id,
      },
      '*'
    );
  });
});
