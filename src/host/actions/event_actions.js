import EventDispatcher from '../dispatchers/event_dispatcher';
import SimpleXDM from '@atlassian/@atlassian/simple-xdm/host';
import SimpleXDMUtil from '@atlassian/@atlassian/simple-xdm/src/common/util';

export default {
  targetSpecNoDialogs: (registration) => registration?.extension?.options?.moduleType !== 'dialogs',
  broadcast: function(type, targetSpec, event){
    SimpleXDM.dispatch(type, targetSpec, event);
    EventDispatcher.dispatch('event-dispatch', {
      type: type,
      targetSpec: targetSpec,
      event: event
    });
  },

  broadcastPublic: function(type, event, sender){
    EventDispatcher.dispatch('event-public-dispatch', {
      type,
      event,
      sender
    });

    const { contextJwt, url, ...filteredOptions } = sender.options || {};
    SimpleXDM.dispatch(type, {}, {
      sender: {
        addonKey: sender.addon_key,
        key: sender.key,
        options: SimpleXDMUtil.sanitizeStructuredClone(filteredOptions)
      },
      event: event
    });
  }
};
