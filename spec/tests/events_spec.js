import AP from '@atlaskit/simple-xdm/dist/es2019/plugin';
AP._data.origin = '*'; // prevent AP._registerOnUnload() from failing

import Events from 'src/plugin/events';
import EventActions from 'src/host/actions/event_actions';

const targetSpecNoDialogs = EventActions.targetSpecNoDialogs;

describe('Plugin events shim', function(){
  var events = new Events();
  beforeEach(function(){
    events._events = {};
  });
  it('on binds an event', function(){
    var spy = jasmine.createSpy('spy');
    events.on('something', spy);
    expect(events._events['something'][0]).toEqual(spy);
  });

  it('off unbinds an event', function(){
    var spy = jasmine.createSpy('spy');
    events.on('something', spy);
    events.off('something', spy);
    expect(events._events['something']).toEqual(undefined);
  });

  it('once only emits the event once', function(){
    var spy = jasmine.createSpy('spy');
    var eventName = 'zxy';
    expect(events._events[eventName]).toEqual(undefined);
    events.once(eventName, spy);
    expect(events._events[eventName].length).toEqual(1);
    events._events[eventName][0].apply(null, {});
    expect(events._events[eventName]).toEqual(undefined);
    expect(spy).toHaveBeenCalled();
  });

  it('onAny binds on to any trigger', function(){
    var spy = jasmine.createSpy('spy');
    expect(events._events[events.ANY_PREFIX]).not.toContain(spy);
    events.onAny(spy);
    expect(events._events[events.ANY_PREFIX]).toContain(spy);
  });

  it('offAll unbinds all events with the specified name', function(){
    var eventName = 'abc123';
    expect(events._events[eventName]).toEqual(undefined);
    events.on(eventName, jasmine.createSpy('spy'));
    events.on(eventName, jasmine.createSpy('spy'));
    expect(events._events[eventName].length).toEqual(2);
    events.offAll(eventName);
    expect(events._events[eventName]).toEqual(undefined);
  });

  it('targetSpecNoDialogs filters events from dialog modules', function(){
    const registration = {
      extension: {
        options: {
          moduleType: 'dialogs',
        },
      },
    };
    expect(targetSpecNoDialogs(registration)).toEqual(false);
  });

  it('targetSpecNoDialogs does not filter events from non-dialog modules', function(){
    const registration = {
      extension: {
        options: {
          moduleType: 'anything',
        },
      },
    };
    expect(targetSpecNoDialogs(registration)).toEqual(true);
  });

});
