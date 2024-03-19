/* global jest, fn */
import DropdownModule from '../../src/host/modules/dropdown';
import EventDispatcher from '../../src/host/dispatchers/event_dispatcher';
import EventActions from '../../src/host/actions/event_actions';
import HostApi from '../../src/host/host-api';

describe('dropdown api module', () => {
  const frameworkAdaptor = HostApi.getFrameworkAdaptor();

  const fakeCallback = function(){};
  fakeCallback._context = {
    extension: {
      extension_id: 'some-extension-id'
    }
  };

  const providerSpy = {
    'registerItemNotifier': fn(),
    'create': fn(),
    'hide': fn(),
    'showAt': fn(),
    'itemActivated': fn(),
    'itemDisabled': fn()
  };

  let dropdownProvider = {
    getModuleRegistrationName: function() {
      return 'dropdown';
    },
    isEnabled: function() {
      return true;
    },
    getProvider: function(){
      return providerSpy;
    }
  };
  frameworkAdaptor.registerModule(dropdownProvider);

  beforeEach(() => {
    providerSpy.registerItemNotifier.mockClear();
    providerSpy.create.mockClear();
    providerSpy.hide.mockClear();
    providerSpy.showAt.mockClear();
    providerSpy.itemActivated.mockClear();
    providerSpy.itemDisabled.mockClear();
  });

  describe('create', () => {

    it('formats sections', () => {
      let options = {
        dropdownId: 'some-dropdown-id',
        list: [{
          heading: 'section heading',
          list: [
            {text: 'one'},
            {text: 'two'}
          ]
        }]
      };
      let formattedOptions = DropdownModule.create(Object.assign({}, options), fakeCallback);
      expect(formattedOptions).toEqual({
        dropdownId: options.dropdownId,
        dropdownGroups: [{
          heading: options.list[0].heading,
          items: [
            {content: options.list[0].list[0].text},
            {content: options.list[0].list[1].text}
          ]
        }],
        dropdownItemNotifier: expect.any(Function)
      });

    });

  });

});
