import EventDispatcher from '../dispatchers/event_dispatcher';
import { awaitGlobal } from '../utils/await-global';

export default {
  close: (data) => {
    awaitGlobal('AJS.dialog2', () => EventDispatcher.dispatch('dialog-close', {
      dialog: data.dialog,
      extension: data.extension,
      customData: data.customData
    }));
  },
  closeActive: (data) => {
    awaitGlobal('AJS.dialog2', () => EventDispatcher.dispatch('dialog-close-active', data));
  },
  clickButton: (identifier, $el, extension) => {
    awaitGlobal('AJS.dialog2', () => EventDispatcher.dispatch('dialog-button-click', {
      identifier,
      $el,
      extension
    }));
  },
  toggleButton: (data) => {
    awaitGlobal('AJS.dialog2', () => EventDispatcher.dispatch('dialog-button-toggle', data));
  },
  toggleButtonVisibility: (data) => {
    awaitGlobal('AJS.dialog2', () => EventDispatcher.dispatch('dialog-button-toggle-visibility', data));
  }
};
