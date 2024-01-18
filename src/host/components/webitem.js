import $ from '../dollar';
import EventDispatcher from '../dispatchers/event_dispatcher';
import WebItemActions from '../actions/webitem_actions';
import WebItemUtils, {isDialogTrigger, $isInlineDialogTrigger, isInlineDialogTrigger} from '../utils/webitem';
import Util from '../util';
import HostApi from '../host-api';
import getBooleanFeatureFlag, {Flags} from '../utils/feature-flag';

const addedTriggersSet = new WeakSet();
class WebItem {

  constructor() {
    this._webitems = {};
    this._contentResolver = function noop(){};
  }

  setContentResolver(resolver) {
    this._contentResolver = resolver;
  }

  requestContent(extension) {
    if(extension.addon_key && extension.key) {
      return this._contentResolver.call(null, Util.extend({classifier: 'json'}, extension));
    }
  }
  // originally i had this written nicely with Object.values but
  // ie11 didn't like it and i couldn't find a nice pollyfill
  getWebItemsBySelector(selector) {
    let returnVal;
    const keys = Object.getOwnPropertyNames(this._webitems).some((key) => {
      let obj = this._webitems[key];
      if(obj.selector) {
        if(obj.selector.trim() === selector.trim()) {
          returnVal = obj;
          return true;
        }
      };
      return false;
    });
    return returnVal;
  }

  setWebItem(potentialWebItem) {
    return this._webitems[potentialWebItem.name] = {
      name: potentialWebItem.name,
      selector: potentialWebItem.selector,
      triggers: potentialWebItem.triggers
    };

  }

  _removeTriggers(webitem) {
    var onTriggers = WebItemUtils.sanitizeTriggers(webitem.triggers);
    $(() => {
      $('body').off(onTriggers, webitem.selector, this._webitems[webitem.name]._on);
    });
    delete this._webitems[webitem.name]._on;
  }

  _addTriggers (webitem) {
    var onTriggers = WebItemUtils.sanitizeTriggers(webitem.triggers);
    /**
     * @param event {Event}
     */
    webitem._on = (event) => {
      if (event.defaultPrevented && Flags.imperativeTriggerForDialogWebItems()) {
        return;
      }
      const $target = $(event.target).closest(webitem.selector);
      if (Flags.imperativeTriggerForDialogWebItems() && typeof $target.attr('data-ap-ignore') !== 'undefined') {
        return;
      }
      event.preventDefault();
      _triggerWebItem($target, event.type, event, webitem);
    };
    $(() => {
      if (getBooleanFeatureFlag('com.atlassian.connect.acjs.use-mutationobserver-for-connect-dialog-events')) {
        const attachHandlers = (node) => {
          if (addedTriggersSet.has(node)) {
            return;
          }
          addedTriggersSet.add(node);
          $(node).on(onTriggers, webitem._on);
        }
        // First, add handlers for any nodes already in the document
        document.querySelectorAll(webitem.selector).forEach((node) => {
          attachHandlers(node)
        })
        // Next, set up a MutationObserver to add handlers for any nodes added to the document later
        const observer = new MutationObserver(function(mutationsList, observer) {
          mutationsList.forEach(function(mutation) {
            if (mutation.type !== 'childList') {
              return;
            }
            mutation.addedNodes.forEach(function (node) {
              if (node.nodeType !== Node.ELEMENT_NODE) {
                return;
              }
              if (node.matches(webitem.selector)) {
                // The element is being added directly
                attachHandlers(node);
              } else {
                // We need to check children of the added node as well, because a whole subtree can be added at once
                node.querySelectorAll(webitem.selector).forEach((childNode) => {
                  attachHandlers(childNode);
                })
              }
            });
          })
        });
        // Start observing the target node for configured mutations
        observer.observe(document.body, { childList: true, subtree: true });
      } else {
        // Add a delegated handler to the body
        $('body').on(onTriggers, webitem.selector, webitem._on);
      }
      $('head').append(`<style type="text/css">${webitem.selector}.ap-link-webitem {pointer-events: auto;}</style>`);
    });
  }

}

/**
 * @param target {Element} The webItem trigger element. It is expected to have an href or data-href property, and class names representing the trigger type (ap-dialog, ap-inline-dialog, etc).
 * @param eventType {'click' | 'mouseenter'} The trigger type that we want to invoke.
 */
export function triggerWebItem(
  target,
  eventType
) {
  eventType = eventType || 'click';
  const $target = $(target);

  // ACJS would only listen for events on these specific classes.
  // However, this function could be called for any webItem, even if it is not a dialog.
  // In that case, we should just do nothing and let the default link behaviour occur.
  if (!isDialogWebItem(Array.from(target.classList))) {
    return;
  }
  _triggerWebItem($target, eventType);
}

/**
 * We export this function so that consumers can check if Connect will handle the event.
 * If so, they can prevent the default behaviour.
 * @param {string|string[]|null} classes
 * @returns {boolean}
 */
export function isDialogWebItem(classes) {
  return isDialogTrigger(classes) || isInlineDialogTrigger(classes);
}

/**
 * @private
 * @param $target {jQuery} The webItem trigger element. It is expected to have an href or data-href property, and class names representing the trigger type (ap-dialog, ap-inline-dialog, etc).
 * @param eventType {'click' | 'mouseenter'} The trigger type that we want to invoke.
 * @param [event] {Event}  Legacy, only if triggered by a browser event
 * @param [webitem] {Object} Legacy, webItem config that triggered the event, only if triggered by a browser event.
 */
function _triggerWebItem(
  $target,
  eventType,
  event,
  webitem
) {
  const convertedOptions = WebItemUtils.getConfigFromTarget($target);
  const extensionUrl = convertedOptions && convertedOptions.url ? convertedOptions.url : undefined;
  const extension = {
    addon_key: WebItemUtils.getExtensionKey($target),
    key: WebItemUtils.getKey($target),
    options: WebItemUtils.getOptionsForWebItem($target),
    url: extensionUrl
  };

  if (extension.addon_key === 'com.addonengine.analytics' && !HostApi.isModuleDefined('analytics')) {
    console.log(`ACJS-1164 Dropping event ${eventType} for plugin ${extension.addon_key} until AP.analytics loads...`);
    return;
  }
  if (Flags.imperativeTriggerForDialogWebItems() || !webitem) {
    const isInlineDialog = $isInlineDialogTrigger($target);
    WebItemActions.webItemInvokedNew(isInlineDialog, {
      $target,
      eventType,
      extension,
    })
  } else {
    WebItemActions.webitemInvoked(webitem, event, extension);
  }
}

var webItemInstance = new WebItem();

EventDispatcher.register('webitem-added', (data) => {
  webItemInstance._addTriggers(data.webitem);
});

EventDispatcher.register('content-resolver-register-by-extension', function(data){
  webItemInstance.setContentResolver(data.callback);
});

document.addEventListener('aui-responsive-menu-item-created', (e) => {
  var oldWebItem = e.detail.originalItem.querySelector('a[class*="ap-"]');
  if (oldWebItem) {
    var newWebItem = e.detail.newItem.querySelector('a');
    let classList = [].slice.call(oldWebItem.classList);
    classList.forEach(cls => {
      if (/^ap-/.test(cls)) {
        newWebItem.classList.add(cls);
      }
    });
  }
});

export default webItemInstance;
