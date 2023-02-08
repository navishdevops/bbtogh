import ThemingModule from 'src/plugin/theming';

describe('theming module', () => {
  it('should set the supplied theme on the DOM', () => {
    ThemingModule.setTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('should switch themes on the DOM', () => {
    ThemingModule.setTheme('light');
    expect(document.documentElement.dataset.theme).toBe('light');

    ThemingModule.setTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('should unset the theme from the DOM if undefined is supplied', () => {
    ThemingModule.setTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');

    ThemingModule.setTheme(undefined);
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  it('should unset the theme from the DOM if null is supplied', () => {
    ThemingModule.setTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');

    ThemingModule.setTheme(null);
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  it('should unset the theme from the DOM if empty-string is supplied', () => {
    ThemingModule.setTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');

    ThemingModule.setTheme('');
    expect(document.documentElement.dataset.theme).toBeUndefined(undefined);
  });

  it('should no nothing if undefined is supplied and no theme has been set', () => {
    expect(document.documentElement.dataset.theme).toBeUndefined(undefined);
  });

  it('should error on incorrect theme value', () => {
    expect(() => ThemingModule.setTheme('invalid')).toThrow();
  });

  it('should extract colorMode from theme if host is using tokens 1.0.0', () => {
    ThemingModule.setTheme('light:light dark:dark typography:typography colorMode:dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
