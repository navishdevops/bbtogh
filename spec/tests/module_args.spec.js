/* global jest, fn */
import messages from '../../src/host/modules/messages';
import analytics from '../../src/host/modules/analytics';
import events from '../../src/host/modules/events';
import flag from '../../src/host/modules/flag';
import scrollPosition from '../../src/host/modules/scroll-position';

import '../mocks/ajs_messages';

var modules = {
  'messages': messages,
  'analytics': analytics,
  'events': events,
  'flag': flag,
  'scroll-position': scrollPosition
};

describe('Module methods with variable args', () => {
  Object.getOwnPropertyNames(modules).forEach((moduleName) => {
    describe(moduleName + ' module', () => {
      Object.getOwnPropertyNames(modules[moduleName]).forEach((methodName) => {
        it(methodName + ' should work', () => {
          var method = modules[moduleName][methodName];
          var isClass = false;
          // class proxy
          if(typeof method === 'object') {
            method = method.constructor;
            isClass = true;
          }

          var fakeCallback = fn();
          fakeCallback._id = 'abc123';
          fakeCallback._context = {
            extension: {}
          };

          // -1 because last arg is always callback
          for(var i=0; i<method.length-1; i++) {
            var args = [];
            args = (i > 0) ? args.concat(new Array(i)) : args;
            args.push(fakeCallback);
            expect(function(){
              if(isClass) {
                new modules[moduleName][methodName].constructor(...args);
              } else {
                method.apply(null, args);
              }
            }).not.toThrow();
          }
        });
      });
    });
  }, this);

});
