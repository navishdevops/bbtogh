import DialogExtensionComponent from '../../src/host/components/dialog_extension';
import baseDialogComponentTests from '../fixtures/base_dialog_component_tests';

import '../../src/css/host/dialog.css';

import '../mocks/ajs_dialog';
import '../mocks/ajs_layer';

describe('dialog extension component', () => {
  afterEach(() => {
    $('.aui-dialog2').remove();
    $('.aui-blanket').remove();
  });
  describe('render', () => {
    var extension = {
      addon_key: 'some-key',
      key: 'module-key',
      url: 'https://www.example.com'
    };

    it('renders a chromeless dialog', async () => {
      var options = baseDialogComponentTests.getChromelessOptions();
      expect($('.aui-dialog2').length).toEqual(0);
      DialogExtensionComponent.render(extension, options);
      expect($('.aui-dialog2').length).toEqual(1);
      baseDialogComponentTests.testChromeless(options);
    });

    it('renders a dialog with chrome', () => {
      var options = baseDialogComponentTests.getChromeOptions();
      expect($('.aui-dialog2').length).toEqual(0);
      DialogExtensionComponent.render(extension, options);
      expect($('.aui-dialog2').length).toEqual(1);
      baseDialogComponentTests.testChrome(options);
    });

    it('renders a dialog with chrome in fullscreen', () => {
      var options = baseDialogComponentTests.getFullscreenOptions();
      expect($('.aui-dialog2').length).toEqual(0);
      DialogExtensionComponent.render(extension, options);
      expect($('.aui-dialog2').length).toEqual(1);
      baseDialogComponentTests.testFullScreen(options);
    });


    it('contains an iframe', () => {
      const options = {
        hideIframeUntilLoad: false
      };
      DialogExtensionComponent.render(extension, options);
      expect($('.aui-dialog2 iframe').length).toEqual(1);
    });

    it('correct dimensions', () => {
      const options = {
        hideIframeUntilLoad: false,
        width: 456,
        height: 321
      };
      DialogExtensionComponent.render(extension, options);
      var $iframe = $('.aui-dialog2 iframe');
      expect($iframe.length).toEqual(1);
      expect($iframe.width()).toEqual(options.width);
      expect($iframe.height()).toEqual(options.height);
    });

  });
});
