import $ from 'src/common/dollar'

QUnit.module('Theming', {
  setup: function() {
  },
  teardown: function() {
  },
});

QUnit.test('iframe is created at the specified width', function (assert) {
  this.createXdm('theming.html', { width:100, height: 100});
  assert.equal(document.documentElement.dataset.theme, 'light');
});

// QUnit.test('should set the supplied theme on the DOM', () => {
//   ThemingModule.setTheme('dark');
//   expect(document.documentElement.dataset.theme).toBe('dark');
// });

// QUnit.test('should switch themes on the DOM', () => {
//   ThemingModule.setTheme('light');
//   expect(document.documentElement.dataset.theme).toBe('light');

//   ThemingModule.setTheme('dark');
//   expect(document.documentElement.dataset.theme).toBe('dark');
// });

// QUnit.test('should unset the theme from the DOM if undefined is supplied', () => {
//   ThemingModule.setTheme('dark');
//   expect(document.documentElement.dataset.theme).toBe('dark');

//   ThemingModule.setTheme(undefined);
//   expect(document.documentElement.dataset.theme).toBeUndefined();
// });

// QUnit.test('should unset the theme from the DOM if null is supplied', () => {
//   ThemingModule.setTheme('dark');
//   expect(document.documentElement.dataset.theme).toBe('dark');

//   ThemingModule.setTheme(null);
//   expect(document.documentElement.dataset.theme).toBeUndefined();
// });

// QUnit.test('should unset the theme from the DOM if empty-string is supplied', () => {
//   ThemingModule.setTheme('dark');
//   expect(document.documentElement.dataset.theme).toBe('dark');

//   ThemingModule.setTheme('');
//   expect(document.documentElement.dataset.theme).toBeUndefined(undefined);
// });

// QUnit.test('should no nothing if undefined is supplied and no theme has been set', () => {
//   expect(document.documentElement.dataset.theme).toBeUndefined(undefined);
// });
