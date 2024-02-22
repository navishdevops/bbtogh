import EventDispatcher from '../dispatchers/event_dispatcher';
import { awaitGlobal } from '../utils/await-global';

export default {
  open: (extension, options) => {
    awaitGlobal('AJS.dialog2', () => EventDispatcher.dispatch('dialog-extension-open', {
      extension: extension,
      options: options
    }));
  },
  close: () => {
    awaitGlobal('AJS.dialog2', () => EventDispatcher.dispatch('dialog-close-active', {
    }));
  },
  addUserButton: (options, extension) => {
    awaitGlobal('AJS.dialog2', () => EventDispatcher.dispatch('dialog-button-add', {
      button: {
        text: options.text,
        identifier: options.identifier,
        data: {
          userButton: true
        }
      },
      extension: extension
    }));
  }
};
