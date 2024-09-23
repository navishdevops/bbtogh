import DialogWebitem from 'src/host/components/dialog_webitem';
import 'src/host/components/webitem';
import WebItemActions from 'src/host/actions/webitem_actions';
import 'src/host/components/dialog_extension';
import EventDispatcher from 'src/host/dispatchers/event_dispatcher';
import baseDialogComponentTests from 'fixtures/base_dialog_component_tests';
import { waitUntilReadyNextTick } from './utils/waitUntilReadyNextTick';

describe('Dialog Webitem', () => {
  afterEach(() => {
    $('.aui-dialog2').remove();
    $('.aui-blanket').remove();
  });

  var webitemButton;

  beforeEach(() => {
    window._AP = {
      dialogOptions: {}
    };

    $('.aui-dialog2').remove();
    webitemButton = $('<a />').attr('href', 'https://www.example.com?a.x=b#' + encodeURI(JSON.stringify({productCtx:'{"a.x":"b"}'})));
    webitemButton.text('i am a webitem');
    webitemButton.addClass('ap-dialog ap-plugin-key-my-plugin ap-module-key-key ap-link-webitem');
    webitemButton.appendTo('body');
  });

  afterEach(() => {
    window._AP = {};
    webitemButton.remove();
  });

  describe('rendering', () => {
    function waitAndClickDialog(){
      // The page is already loaded so this fires immediately
      // However, the MutationObserver callback that adds the handler won't fire until the next tick
      waitUntilReadyNextTick(() => $('.ap-dialog').click());
    }

    it('renders a dialog', (done) => {
      EventDispatcher.registerOnce('after:webitem-invoked:dialog', function(){
        expect($('.aui-dialog2').length).toBe(1);
        done();
      });
      waitAndClickDialog();
    });

    it('contains and iframe container', (done) => {
      EventDispatcher.registerOnce('after:webitem-invoked:dialog', function(){
        expect($('.aui-dialog2 .ap-iframe-container').length).toBe(1);
        done();
      });
      waitAndClickDialog();
    });

    it('chromed dialog', (done) => {
      var extension = {
        addon_key: 'my-plugin',
        key: 'key'
      };
      var options = baseDialogComponentTests.getChromeOptions();
      window._AP.dialogOptions[extension.addon_key + '__' + extension.key] = options;
      EventDispatcher.registerOnce('after:webitem-invoked:dialog', function(){
        baseDialogComponentTests.testChrome(options);
        done();
      });
      waitAndClickDialog();
    });

    it('renders a chromed dialog with dimensions', (done) => {
      var extension = {
        addon_key: 'my-plugin',
        key: 'key'
      };
      var options = baseDialogComponentTests.getChromeOptions();
      delete options.size;
      options.width = '123px';
      options.height = '100px';
      window._AP.dialogOptions[extension.addon_key + '__' + extension.key] = options;
      EventDispatcher.registerOnce('after:webitem-invoked:dialog', function(){
        baseDialogComponentTests.testChrome(options);
        done();
      });
      waitAndClickDialog();
    });

    it('renders a chromeless dialog', (done) => {
      var extension = {
        addon_key: 'my-plugin',
        key: 'key'
      };
      var options = baseDialogComponentTests.getChromelessOptions();
      window._AP.dialogOptions[extension.addon_key + '__' + extension.key] = options;
      EventDispatcher.registerOnce('after:webitem-invoked:dialog', function(){
        baseDialogComponentTests.testChromeless(options);
        done();
      });
      waitAndClickDialog();
    });

    it('renders a chromeless dialog with dimensions', (done) => {
      var extension = {
        addon_key: 'my-plugin',
        key: 'key'
      };
      var options = baseDialogComponentTests.getChromelessOptions();
      delete options.size;
      options.width = '123px';
      options.height = '100px';
      window._AP.dialogOptions[extension.addon_key + '__' + extension.key] = options;
      EventDispatcher.registerOnce('after:webitem-invoked:dialog', function(){
        baseDialogComponentTests.testChromeless(options);
        done();
      });
      waitAndClickDialog();
    });

    it('renders a dialog without changing original dialog options', (done) => {
      var extension = {
        addon_key: 'my-plugin',
        key: 'key'
      };
      var options = baseDialogComponentTests.getChromeOptions();
      delete options.size;
      options.width = '123px';
      options.height = '100px';
      window._AP.dialogOptions[extension.addon_key + '__' + extension.key] = options;
      EventDispatcher.registerOnce('after:webitem-invoked:dialog', function(){
        expect(window._AP.dialogOptions['my-plugin__key']).toEqual(options);
        done();
      });
      waitAndClickDialog();
    });

  });

  describe('triggers', () => {
    beforeEach(() => {
      window._AP = {
        _convertConnectOptions: function(data){
          return {
            options: {
              productContext: JSON.parse(data.productCtx)
            }
          };
        }
      }
    });

    afterEach(() => {
      delete window._AP._convertConnectOptions;
    });

    it('is set to be triggered by click', () => {
      expect(DialogWebitem.getWebItem().triggers).toEqual(['click']);
    });

    it('responds to a click event', (done) => {
      var spy = jasmine.createSpy('spy');
      spyOn(WebItemActions, 'webitemInvoked');
      waitUntilReadyNextTick(() => {
        $('.ap-dialog').click();
        expect(WebItemActions.webitemInvoked.calls.count()).toEqual(1);
        done();
      });
    });

    it('includes product context', (done) => {
      var spy = jasmine.createSpy('spy');
      spyOn(WebItemActions, 'webitemInvoked');
      waitUntilReadyNextTick(() => {
        $('.ap-dialog').click();
        var extensionObj = WebItemActions.webitemInvoked.calls.first().args[1].extension;
        expect(extensionObj.options.productContext).toEqual({'a.x': 'b'});
        done();
      });
    });

  });


});
