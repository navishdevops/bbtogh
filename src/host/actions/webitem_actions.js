import EventDispatcher from '../dispatchers/event_dispatcher';
import WebItemComponent from '../components/webitem';

/**
 * @typedef {{$target: jQuery, eventType: 'click' | 'mouseenter', extension: Object}} WebItemInvokedEventData
 */
export default {
  addWebItem: (potentialWebItem) => {
    let webitem;
    let existing = WebItemComponent.getWebItemsBySelector(potentialWebItem.selector);

    if(existing) {
      return false;
    } else {
      webitem = WebItemComponent.setWebItem(potentialWebItem);
      EventDispatcher.dispatch('webitem-added', {webitem});
    }

  },

  webitemInvoked: (webitem, event, extension) => {
    EventDispatcher.dispatch('webitem-invoked:' + webitem.name, {webitem, event, extension});
  },
  /**
   * @param {boolean} isInlineDialog
   * @param {WebItemInvokedEventData} data
   */
  webItemInvokedNew: (isInlineDialog, data) => {
    const eventName = isInlineDialog ? 'inline-dialog' : 'dialog'
    EventDispatcher.dispatch('webitem-invoked:' + eventName, data);
  }
};
