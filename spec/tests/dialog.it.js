import DialogComponent from '../../src/host/components/dialog';

import '../../src/css/host/dialog.css';

import '../mocks/ajs_dialog';
import '../mocks/ajs_layer';

describe('dialog component', () => {
  afterEach(() => {
    $('.aui-dialog2').remove();
    $('.aui-blanket').remove();
  });

  describe('beeg dialogs', () => {

    describe('fullscreen/maximum', () => {
      // Back compatibility support for addons like Gliffy and Balsamiq which have a special 100% height and width chromeless Dialogs.
      // This is not API or documented and should be deprecated.
      it('100% width and height takes up the entire screen', () => {
        var $dialog = DialogComponent.render({
          height: '100%',
          width: '100%'
        });
        expect($dialog.hasClass('aui-dialog2-chromeless')).toEqual(true);
        expect($dialog.hasClass('ap-header-controls')).toEqual(false);
        expect($dialog.height()).toEqual($(window).height());
        expect($dialog.width()).toEqual($(window).width());
      });

      it('maximum dialog takes up the entire screen', () => {
        var $dialog = DialogComponent.render({
          size: 'maximum'
        });
        expect($dialog.hasClass('aui-dialog2-chromeless')).toEqual(true);
        expect($dialog.hasClass('ap-header-controls')).toEqual(false);
        expect($dialog.height()).toEqual($(window).height());
        expect($dialog.width()).toEqual($(window).width());
      });

      it('combination of size and dimensions', () => {
        var $dialog = DialogComponent.render({
          height: '100%',
          width: '100%',
          size: 'maximum'
        });
        expect($dialog.hasClass('aui-dialog2-chromeless')).toEqual(true);
        expect($dialog.hasClass('ap-header-controls')).toEqual(false);
        expect($dialog.height()).toEqual($(window).height());
        expect($dialog.width()).toEqual($(window).width());
      });
    })

    describe('max dimensions are no greater than the window', () => {
      it('will not open larger than 100% width / height', () => {
        var $dialog = DialogComponent.render({
          height: '101%',
          width: '102%'
        });

        expect($dialog[0].style.height).toEqual('100%');
        expect($dialog[0].style.width).toEqual('100%');
      });

      it('will not open larger than window in PX', () => {
        var $dialog = DialogComponent.render({
          height: '100000px',
          width: '100000px',
        });
        expect($dialog.height()).toEqual($(window).height());
        expect($dialog.width()).toEqual($(window).width());
      });
    });

  });

});
