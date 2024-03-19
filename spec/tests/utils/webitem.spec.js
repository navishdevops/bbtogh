/* global jest, fn */
import WebItemUtils from '../../../src/host/utils/webitem';

describe('webitem utils', () => {
  describe('sanitizeTriggers', () => {
    it('sanitizes array', () => {
      const triggers = ['mouseenter', 'click'];
      const expected = 'mouseenter click';
      expect(WebItemUtils.sanitizeTriggers(triggers)).toBe(expected);
    });

    it('sanitizes string', () => {
      const triggers = '   mouseenter click  ';
      const expected = 'mouseenter click';
      expect(WebItemUtils.sanitizeTriggers(triggers)).toBe(expected);
    });
  });

  describe('uniqueId', () => {
    it('returns a unique webitem id', () => {
      const id1 = WebItemUtils.uniqueId();
      const id2 = WebItemUtils.uniqueId();
      expect(id1).not.toEqual(id2);
    });
  });

  describe('getExtensionKey', () => {
    it('returns false if key is missing from class name', () => {
      expect(WebItemUtils.getExtensionKey('')).toBe(false);
    });

    it('returns extension key', () => {
      const expectedKey = 'somekey1234';
      const cssClass = `ap-plugin-key-${expectedKey}`
      expect(WebItemUtils.getExtensionKey(cssClass)).toBe(expectedKey);
    });
  });

  describe('getKey', () => {
    it('returns false if key is missing from class name', () => {
      const cssClass = ''
      expect(WebItemUtils.getKey(cssClass)).toBe(false);
    });

    it('returns module key', () => {
      const expectedKey = 'somekey1234';
      const cssClass = `ap-module-key-${expectedKey}`
      expect(WebItemUtils.getKey(cssClass)).toBe(expectedKey);
    });
  });

  describe('getOptionsForWebItem', () => {
    const dialogOptions = {
      options: {
        someKey: 'someVal'
      }
    };

    const inlineDialogOptions = {
      options: {
        someKey: 'otherSomeVal'
      }
    };

    const dialogOptionsWithProductContext = {
      options: {
        productContext: {
          key1: 'val1',
          key2: 'val2'
        }
      }
    };

    beforeEach(() => {
      window._AP = {
        _convertConnectOptions: function(data){
          return {
            options: {
              productContext: JSON.parse(data.productCtx),
              structuredContext: JSON.parse(data.structuredContext)
            }
          };
        },
        dialogModules: {
          addonKey: {
            moduleKey: dialogOptions,
            moduleWithCtxKey: dialogOptionsWithProductContext
          }
        },
        inlineDialogModules: {
          addonKey: {
            moduleKey: inlineDialogOptions
          }
        }
      };
    });

    afterEach(() => {
      delete window._AP._convertConnectOptions;
    });

    it('returns options of existing dialog webitem', () => {
      const extensionKey = 'addonKey';
      const key = 'moduleKey';
      const $target = $('<div></div>');
      const cssClass = `ap-module-key-${key} ap-target-key-${key} ap-plugin-key-${extensionKey}`;
      const optionsForWebItem = WebItemUtils.getOptionsForWebItem($target, cssClass);
      expect(optionsForWebItem.someKey).toEqual(dialogOptions.options.someKey);
      expect(optionsForWebItem.productContext).toEqual({});
    });

    it('returns options of existing inline dialog webitem', () => {
      const extensionKey = 'addonKey';
      const key = 'moduleKey';
      const $target = $('<div></div>');
      const cssClass = `ap-inline-dialog ap-module-key-${key} ap-target-key-${key} ap-plugin-key-${extensionKey}`;
      const optionsForWebItem = WebItemUtils.getOptionsForWebItem($target, cssClass);
      expect(optionsForWebItem.someKey).toEqual(inlineDialogOptions.options.someKey);
      expect(optionsForWebItem.productContext).toEqual({});
    });

    it('returns empty options when not defined', () => {
      const $target = $('<div></div>');
      const cssClass = 'ap-inline-dialog ap-module-key-nothing ap-target-key-nothing ap-plugin-key-something';
      const optionsForWebItem = WebItemUtils.getOptionsForWebItem($target, cssClass);
      expect(optionsForWebItem).toEqual({productContext: {}, structuredContext: {}});
    });

    it('returns options with product context', () => {
      const extensionKey = 'addonKey';
      const key = 'moduleWithCtxKey';
      var hashFragment = encodeURI(JSON.stringify({
        structuredContext: '{"project":{"key":"FDS","id":"10000"}}',
        productCtx:'{"user.key":"admin","project.key":"FDS","key1":"val1","key2":"val2","user.id":"admin","issue.key":"FDS-12","issuetype.id":"10003"}'
      }));
      var urlAnchor = '#' + hashFragment;
      const $target = $('<a href=""></a>').attr('href', urlAnchor);
      const cssClass = `ap-module-key-${key} ap-target-key-${key} ap-plugin-key-${extensionKey}`;
      const optionsForWebItem = WebItemUtils.getOptionsForWebItem($target, cssClass);
      // from the global options
      expect(optionsForWebItem.productContext['key1']).toEqual('val1');
      expect(optionsForWebItem.productContext['key2']).toEqual('val2');
      // from anchor params
      expect(optionsForWebItem.productContext['user.key']).toEqual('admin');
      expect(optionsForWebItem.productContext['project.key']).toEqual('FDS');
      expect(optionsForWebItem.structuredContext).toEqual({
        project: {
          key: 'FDS',
          id: '10000'
        }
      });
      const convertedOptions = WebItemUtils.getConfigFromTarget($target, cssClass);
      expect(convertedOptions.options.productContext['issue.key']).toEqual('FDS-12');
      expect(convertedOptions.options.productContext['project.key']).toEqual('FDS');
      expect(convertedOptions.options.structuredContext.project.key).toEqual('FDS');
      expect(convertedOptions.options.structuredContext.project.id).toEqual('10000');
    });

    it('returns options with product context and explicit URL', () => {
      const extensionKey = 'addonKey';
      const key = 'moduleWithCtxKey';
      var hashFragment = encodeURI(JSON.stringify({
        structuredContext: '{"project":{"key":"FDS","id":"10000"}}',
        productCtx:'{"user.key":"admin","project.key":"FDS","key1":"val1","key2":"val2","user.id":"admin","issue.key":"FDS-12","issuetype.id":"10003"}'
      }));
      var urlAnchor = '#' + hashFragment;
      const $target = $('<a href=""></a>');
      const cssClass = `ap-module-key-${key} ap-target-key-${key} ap-plugin-key-${extensionKey}`;
      const optionsForWebItem = WebItemUtils.getOptionsForWebItem($target, cssClass, urlAnchor);
      // from the global options
      expect(optionsForWebItem.productContext['key1']).toEqual('val1');
      expect(optionsForWebItem.productContext['key2']).toEqual('val2');
      // from anchor params
      expect(optionsForWebItem.productContext['user.key']).toEqual('admin');
      expect(optionsForWebItem.productContext['project.key']).toEqual('FDS');
      expect(optionsForWebItem.structuredContext).toEqual({
        project: {
          key: 'FDS',
          id: '10000'
        }
      });
      const convertedOptions = WebItemUtils.getConfigFromTarget($target, cssClass, urlAnchor);
      expect(convertedOptions.options.productContext['issue.key']).toEqual('FDS-12');
      expect(convertedOptions.options.productContext['project.key']).toEqual('FDS');
      expect(convertedOptions.options.structuredContext.project.key).toEqual('FDS');
      expect(convertedOptions.options.structuredContext.project.id).toEqual('10000');
    });

    // test for legacy URL formats in the p2 plugin
    it('returns options with product context for URLs without hash fragments', () => {
      const extensionKey = 'addonKey';
      const key = 'moduleWithCtxKey';
      const $target = $('<a href="https://some.url.com?key3=val3&key4=val4"></a>');
      const cssClass = `ap-module-key-${key} ap-target-key-${key} ap-plugin-key-${extensionKey}`;
      const optionsForWebItem = WebItemUtils.getOptionsForWebItem($target, cssClass);
      // from the global options
      expect(optionsForWebItem.productContext['key1']).toEqual('val1');
      expect(optionsForWebItem.productContext['key2']).toEqual('val2');
      // from query params
      expect(optionsForWebItem.productContext['key3']).toEqual('val3');
      expect(optionsForWebItem.productContext['key4']).toEqual('val4');
    });

    it('returns options with product context for explicit URLs without hash fragments', () => {
      const extensionKey = 'addonKey';
      const key = 'moduleWithCtxKey';
      const $target = $('<div></div>');
      const cssClass = `ap-module-key-${key} ap-target-key-${key} ap-plugin-key-${extensionKey}`;
      const href = 'https://some.url.com?key3=val3&key4=val4';
      const optionsForWebItem = WebItemUtils.getOptionsForWebItem($target, cssClass, href);
      // from the global options
      expect(optionsForWebItem.productContext['key1']).toEqual('val1');
      expect(optionsForWebItem.productContext['key2']).toEqual('val2');
      // from query params
      expect(optionsForWebItem.productContext['key3']).toEqual('val3');
      expect(optionsForWebItem.productContext['key4']).toEqual('val4');
    });

  });
});
