/* global jest, fn */
import MessagesModule from '../../src/host/modules/messages';
import _ from 'lodash';

import '../mocks/ajs_messages';

describe('messages module', () => {
  var msgCallback = fn();
  msgCallback._id = 'abc123';
  msgCallback._context = {
    extension: {}
  };

  beforeEach(() => {
    $('.aui-message').remove();
  });

  describe('constructor', () => {
    it('creates a generic flag', () => {
      var testTitle = 'some test title';
      var testBody = 'some test body';
      MessagesModule.generic.constructor(testTitle, testBody, {}, msgCallback);
      expect(AJS.messages.generic).toHaveBeenCalled();
      expect(AJS.messages.generic.mock.calls[0][1]).toMatchObject({ body: testBody, title: testTitle });
    });

    it('creates a error flag', () => {
      var testTitle = 'some test title';
      var testBody = 'some test body';
      MessagesModule.error.constructor(testTitle, testBody, {}, msgCallback);
      expect(AJS.messages.error).toHaveBeenCalled();
      expect(AJS.messages.error.mock.calls[0][1]).toMatchObject({ body: testBody, title: testTitle });
    });

    it('creates a warning flag', () => {
      var testTitle = 'some test title';
      var testBody = 'some test body';
      MessagesModule.warning.constructor(testTitle, testBody, {}, msgCallback);
      expect(AJS.messages.warning).toHaveBeenCalled();
      expect(AJS.messages.warning.mock.calls[0][1]).toMatchObject({ body: testBody, title: testTitle });
    });

    it('creates a success flag', () => {
      var testTitle = 'some test title';
      var testBody = 'some test body';
      MessagesModule.success.constructor(testTitle, testBody, {}, msgCallback);
      expect(AJS.messages.success).toHaveBeenCalled();
      expect(AJS.messages.success.mock.calls[0][1]).toMatchObject({ body: testBody, title: testTitle });
    });

    it('creates a info flag', () => {
      var testTitle = 'some test title';
      var testBody = 'some test body';
      MessagesModule.info.constructor(testTitle, testBody, {}, msgCallback);
      expect(AJS.messages.generic).toHaveBeenCalled();
      expect(AJS.messages.generic.mock.calls[0][1]).toMatchObject({ body: testBody, title: testTitle });
    });

    it('creates a hint flag', () => {
      var testTitle = 'some test title';
      var testBody = 'some test body';
      MessagesModule.hint.constructor(testTitle, testBody, {}, msgCallback);
      expect(AJS.messages.hint).toHaveBeenCalled();
      expect(AJS.messages.hint.mock.calls[0][1]).toMatchObject({ body: testBody, title: testTitle });
    });
  });

  describe('clear', () => {
    it('closes the message', () => {
      MessagesModule.info.constructor('testTitle', 'testBody', {}, msgCallback);
      try {
        MessagesModule.clear({ _id: msgCallback._id });
      } catch (e) {
        // this is needed because _destroy will not be available
      }
      expect($.fn.closeMessage).toHaveBeenCalled();
      expect($('.aui-message').length).toEqual(0);
    });

    it('does not close the message if not the correct id', () => {
      MessagesModule.info.constructor('testTitle', 'testBody', {}, msgCallback);
      try {
        MessagesModule.clear({ _id: 'not the right one' });
      } catch (e) {
        // this is needed because _destroy will not be available
      }
      expect($.fn.closeMessage).toHaveBeenCalled();
      expect($('.aui-message').length).toEqual(1);
    });
  });

  describe('onClose', () => {
    it('calls the callback when message closes', () => {
      MessagesModule.info.constructor('testTitle', 'testBody', {}, msgCallback);
      var callbackSpy = fn();
      MessagesModule.onClose({ _id: msgCallback._id }, callbackSpy);
      try {
        MessagesModule.clear({ _id: msgCallback._id });
      } catch (e) {
        // this is needed because _destroy will not be available
      }
      expect(callbackSpy).toHaveBeenCalled();
    });
  });

});
