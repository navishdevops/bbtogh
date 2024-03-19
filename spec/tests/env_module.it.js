import { fn, spyOn } from '@wdio/browser-runner';
import envModule from '../../src/host/modules/env';
import EventDispatcher from '../../src/host/dispatchers/event_dispatcher';
import {Flags} from '../../src/host/utils/feature-flag';

import '../../src/css/host/host.css';

describe('env module', () => {

  describe('sizeToParent', () => {
    afterEach(function(){
      $('.tempiframe').remove();
      $('.ac-content-page').remove();
    });

    it('disables resize function', () => {
      return new Promise((resolve) => {
        var callback = function(){};
        var $el = $('<iframe class="tempiframe" id="d32idas" />');
        callback._context = {
          extension_id: 'd32idas',
          extension: {
            id: 'd32idas',
            $el: $el,
            options: {
              isFullPage: true
            }
          }
        };

        $('body').append($el);
        expect(envModule.resize('10px','10px', callback)).toEqual(true);
        var resizeSpy = (data) => {
          if(data.extensionId === callback._context.extension_id) {
            expect(envModule.resize('10px','10px', callback)).toEqual(false);
            EventDispatcher.unregister('after:iframe-size-to-parent', resizeSpy);
            resolve();
          }
        };
        EventDispatcher.register('after:iframe-size-to-parent', resizeSpy);
        envModule.sizeToParent(true, callback);
      });
    });

    it('changes the dimensions of the iframe to fill the rest of the page', () => {
      return new Promise((resolve) => {
        spyOn(Flags, 'isSetBlockDisplayFlagEnabled').mockReturnValue(true);
        var $contentPage = $('<div class="ac-content-page" />');
        var $nav = $('<nav />').css('height', '23px');
        var $header = $('<header id="header"></header>').append($nav);
        var callback = function(){};
        var $el = $('<iframe class="tempiframe" id="zxy123" />').css({
          border: 0,
          padding: 0,
          margin: 0
        });
        callback._context = {
          extension_id: 'zxy123',
          extension: {
            id: 'zxy123',
            $el: $el,
            options: {
              isFullPage: true
            }
          }
        };

        $contentPage.append($header);
        $contentPage.append($el);
        $('body').append($contentPage);
        // full height - header - 1px border = scrollbar only on iframe
        var correctIframeHeight = $(window).height() - 23 - 1;
        async function spy (data){
          if(data.$el.attr('id') === callback._context.extension_id) {
            expect($el.height()).toEqual(correctIframeHeight);
            expect($el.attr('class')).toContain('sized-to-parent');
            expect($el.css('display')).toEqual('block');
            EventDispatcher.unregister('iframe-resize', spy);
            Flags.isSetBlockDisplayFlagEnabled.mockRestore();
            resolve();
          }
        }
        EventDispatcher.register('iframe-resize', spy);
        envModule.sizeToParent(false, callback);
      });
    });
  });

  describe('resize', () => {

    afterEach(function(){
      $('.tempiframe').remove();
    });

    it('triggers the resize function', () => {
      return new Promise((resolve) => {
        var width = '100px';
        var height = '120px';
        var callback = function(){};
        var $el = $('<iframe class="tempiframe" id="xabc123" />');
        callback._context = {
          extension_id: 'xabc123',
          extension: {
            id: 'xabc123',
            $el: $el
          }
        };
        $('body').append($el);
        function resizeSpy(data){
          if(data.extension && data.extension.id === callback._context.extension.id){
            expect(data.width).toEqual(width);
            expect(data.height).toEqual(height);
            expect(data.extension.id).toEqual(callback._context.extension.id);
            EventDispatcher.unregister('after:iframe-resize', resizeSpy);
            resolve();
          }
        }
        EventDispatcher.register('after:iframe-resize', resizeSpy);
        envModule.resize(width, height, callback);
      });
    });

    it('triggers the resize function once per add-on', () => {
      return new Promise((resolve) => {
        var width = '110px';
        var height = '130px';
        var $el1= $('<iframe class="tempiframe" id="abc1234" />');
        var callback1 = function(){};
        callback1._context = {
          extension_id: 'abc1234',
          extension: {
            id: 'abc1234',
            $el: $el1
          }
        };

        var $el2 = $('<iframe class="tempiframe" id="xyz123" />');
        var callback2 = function(){};
        callback2._context = {
          extension_id: 'xyz123',
          extension: {
            id: 'xyz123',
            $el: $el2
          }
        };

        var spy = fn();
        EventDispatcher.register('iframe-resize', spy);
        $('body').append($el1);
        $('body').append($el2);
        envModule.resize(width, height, callback1);
        envModule.resize(width, height, callback1);
        envModule.resize(width, height, callback2);
        envModule.resize(width, height, callback2);

        setTimeout(function(){
          expect(spy.mock.calls.length).toEqual(2);
          expect(spy.mock.calls[0][0].extension.id).toEqual('abc1234');
          expect(spy.mock.calls[1][0].extension.id).toEqual('xyz123');
          EventDispatcher.unregister('iframe-resize', spy);
          resolve();
        }, 500);
      });
    });
  });
});
