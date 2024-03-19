/* global jest, fn */
import FlagComponent from '../../src/host/components/flag';
import FlagActions from '../../src/host/actions/flag_actions';

import '../mocks/ajs_flag';

describe('Flag Component', () => {

  beforeEach(() => {
  });

  afterEach(() => {
    $('.aui-flag').remove();
  });

  describe('close', () => {

    it('the flag returns a close method', (done) => {
      var $flag = FlagComponent.render({
        id: 'some-id',
        type: 'success',
        body: 'hello world',
        title: 'some title'
      });
      $flag.close();
      expect($flag.close).toHaveBeenCalled();
      done();
    });


    it('the close action closes the flag', (done) => {
      var $flag = FlagComponent.render({
        id: 'some-id',
        type: 'success',
        body: 'hello world',
        title: 'some title'
      });
      FlagActions.close($flag.attr('id'));
      expect($flag.close).toHaveBeenCalled();
      done();
    });

    it('the close action closes the correct flag when multiple flags are open', (done) => {
      var $flag = FlagComponent.render({
        id: 'some-id',
        type: 'success',
        body: 'hello world',
        title: 'some title'
      });
      var $flag2 = FlagComponent.render({
        id: 'some-other-id',
        type: 'success',
        body: 'hello world 2',
        title: 'some title 2'
      });
      var $flag3 = FlagComponent.render({
        id: 'some-third-id',
        type: 'success',
        body: 'hello world 3',
        title: 'some title 3'
      });
      FlagActions.close($flag2.attr('id'));
      expect($flag.close).not.toHaveBeenCalled();
      expect($flag2.close).toHaveBeenCalled();
      expect($flag3.close).not.toHaveBeenCalled();
      done();
    });


  });


  describe('rendering', () => {

    it('renders a flag', (done) => {
      var $flag = FlagComponent.render({
        id: 'some-id',
        type: 'success',
        body: 'hello world',
        title: 'some title'
      });
      expect($flag.hasClass('aui-flag')).toBe(true);
      expect($flag.attr('id')).toEqual('ap-flag-some-id');
      done();
    });

    it('renders a html body', (done) => {
      var $flag = FlagComponent.render({
        id: 'some-id',
        type: 'success',
        body: 'hello <b>world</b>',
        title: 'some title'
      });
      expect($flag.find('b').text()).toEqual('world');
      done();
    });

    it('renders a html body from jQuery', (done) => {
      var $flag = FlagComponent.render({
        id: 'some-id',
        type: 'success',
        body: $('<p>hello <b>world</b></p>'),
        title: 'some title'
      });
      expect($flag.find('b').text()).toEqual('world');
      done();
    });

    it('renders a plain text title', (done) => {
      var $flag = FlagComponent.render({
        id: 'some-id',
        type: 'success',
        body: 'hello world',
        title: 'some title'
      });
      expect($flag.find('.title').text()).toEqual('some title');
      done();
    });

    it('escapes a html title', (done) => {
      var $flag = FlagComponent.render({
        id: 'some-id',
        type: 'success',
        body: 'hello world',
        title: '<b>some title</b>'
      });
      expect($flag.find('.title b').length).toEqual(0);
      done();
    });

    it('escapes a jQuery title', (done) => {
      var $flag = FlagComponent.render({
        id: 'some-id',
        type: 'success',
        body: 'hello world',
        title: AJS.$('<b>some title</b>')
      });
      expect($flag.find('b').length).toEqual(0);
      done();
    });

    it('renders an action', (done) => {
      var $flag = FlagComponent.render({
        id: 'some-id',
        type: 'success',
        body: 'hello world',
        actions: {
          akey: 'a value'
        },
        title: AJS.$('<b>some title</b>')
      });
      expect($flag.find('.ac-flag-actions a').length).toEqual(1);
      expect($flag.find('.ac-flag-actions a').text()).toEqual('a value');
      done();
    });
    it('renders multiple actions', (done) => {
      var $flag = FlagComponent.render({
        id: 'some-id',
        type: 'success',
        body: 'hello world',
        actions: {
          akey: 'a value',
          anotherKey: 'another value'
        },
        title: AJS.$('<b>some title</b>')
      });
      expect($flag.find('.ac-flag-actions a').length).toEqual(2);
      expect($flag.find('.ac-flag-actions a:first').text()).toEqual('a value');
      expect($flag.find('.ac-flag-actions a:nth-child(2)').text()).toEqual('another value');
      done();
    });

    it('triggers an event on action click', (done) => {
      var $flag = FlagComponent.render({
        id: 'some-id',
        type: 'success',
        body: 'hello world',
        actions: {
          akey: 'a value'
        },
        title: AJS.$('<b>some title</b>')
      });
      jest.spyOn(FlagActions, 'actionInvoked');
      expect(FlagActions.actionInvoked).not.toHaveBeenCalled();
      $flag.find('.ac-flag-actions a').click();
      expect(FlagActions.actionInvoked).toHaveBeenCalled();
      expect(FlagActions.actionInvoked).toHaveBeenCalledWith('akey', 'some-id');
      done();
    });


    it('escapes html in actions', (done) => {
      var actions = {};
      actions['<b>hello</b>'] = '<i>world</i>';
      var $flag = FlagComponent.render({
        id: 'some-id',
        type: 'success',
        body: 'hello world',
        actions: actions,
        title: AJS.$('<b>some title</b>')
      });
      expect($flag.find('.ac-flag-actions a').length).toEqual(1);
      expect($flag.find('.ac-flag-actions a').html()).toEqual('&lt;i&gt;world&lt;/i&gt;');
      expect($flag.find('.ac-flag-actions a').text()).toEqual('<i>world</i>');
      done();
    });

  });

});
