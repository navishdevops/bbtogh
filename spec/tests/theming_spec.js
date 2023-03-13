import host from 'simple-xdm/host';
import plugin from 'simple-xdm/combined';
import ThemingHost from '../../src/host/modules/theming';
import ThemingPlugin from '../../src/plugin/theming';

describe('theming module', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-color-mode');
  });

  describe('host', () => {
    it('should fetch and broadcast theme_initialized when initializeTheming is called', () => {
      const observerSpy = spyOn(ThemingHost.themeObserver, 'observe');
      const spy = spyOn(host, 'broadcast');
      document.documentElement.dataset.theme = 'light:light dark:dark typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'dark');

      ThemingHost.initializeTheming();

      expect(observerSpy).toHaveBeenCalledWith(document.documentElement);

      const initialTheme = {
        dark: 'dark',
        light: 'light',
        typography: 'typography',
        colorMode: 'dark'
      };

      expect(spy).toHaveBeenCalledWith('theme_initialized', {}, initialTheme);
    });

    it('should broadcast theme_changed when the theme changes in the host', (done) => {
      document.documentElement.dataset.theme = 'light:light dark:dark typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'light');

      ThemingHost.initializeTheming();

      const spy = spyOn(host, 'broadcast');

      document.documentElement.dataset.theme = 'light:light dark:dark typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'dark');

      const newTheme = {
        dark: 'dark',
        light: 'light',
        typography: 'typography',
        colorMode: 'dark'
      };

      setTimeout(() => {
        expect(spy).toHaveBeenCalledWith('theme_changed', {}, newTheme);
        done();
      });
    });
  });

  describe('plugin', () => {
    beforeEach(() => {
      plugin.theming = ThemingHost;
      ThemingPlugin.isThemingEnabled = false;
    });

    it('should register event listeners when initializeThemeListeners is called', () => {
      const spy = spyOn(plugin, 'register');

      ThemingPlugin.initializeThemeListeners();

      expect(spy).toHaveBeenCalledWith({
        theme_initialized: ThemingPlugin.onThemeInitialized,
        theme_changed: ThemingPlugin.onThemeChanged,
      });
    });

    it('should NOT register event listeners when initializeThemeListeners is called if theming is disabled', () => {
      plugin.theming = undefined;
      const spy = spyOn(plugin, 'register');

      ThemingPlugin.initializeThemeListeners();

      expect(spy).not.toHaveBeenCalled();
    });

    it('should set the initial theme when theming is initialized', async (done) => {
      const initialTheme = {
        dark: 'dark',
        light: 'light',
        typography: 'typography',
        colorMode: 'light'
      };

      await ThemingPlugin.onThemeInitialized(initialTheme);

      expect(document.documentElement.dataset.theme).toBe('dark:dark light:light typography:typography');
      expect(document.documentElement.getAttribute('data-color-mode')).toBe('light');
      done();
    });

    it('should set the new theme in the DOM when theme changes and theming is initialized', async (done) => {
      const initialTheme = {
        dark: 'dark',
        light: 'light',
        typography: 'typography',
        colorMode: 'light'
      };

      await ThemingPlugin.onThemeInitialized(initialTheme);

      expect(document.documentElement.dataset.theme).toBe('dark:dark light:light typography:typography');
      expect(document.documentElement.getAttribute('data-color-mode')).toBe('light');

      const newTheme = {
        dark: 'dark',
        light: 'light',
        typography: 'typography',
        colorMode: 'dark'
      };

      await ThemingPlugin.onThemeChanged(newTheme);

      expect(document.documentElement.dataset.theme).toBe('dark:dark light:light typography:typography');
      expect(document.documentElement.getAttribute('data-color-mode')).toBe('dark');
      done();
    });

    it('should unset themes on the DOM when theming is disabled', async (done) => {
      const initialTheme = {
        dark: 'dark',
        light: 'light',
        typography: 'typography',
        colorMode: 'light'
      };

      await ThemingPlugin.onThemeInitialized(initialTheme);

      expect(document.documentElement.dataset.theme).toBe('dark:dark light:light typography:typography');
      expect(document.documentElement.getAttribute('data-color-mode')).toBe('light');

      const newTheme = {};

      await ThemingPlugin.onThemeChanged(newTheme);

      expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
      expect(document.documentElement.hasAttribute('data-color-mode')).toBe(
        false
      );
      done();
    });

    it('should not set up themes when initializeTheming is called but the host has theming disabled', async (done) => {
      const initialTheme = {};

      await ThemingPlugin.onThemeInitialized(initialTheme);

      expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
      expect(document.documentElement.hasAttribute('data-color-mode')).toBe(
        false
      );
      done();
    });

    it('should NOT set the new theme in the DOM when theme changes and theming is NOT initialized', async (done) => {
      const newTheme = {
        dark: 'dark',
        light: 'light',
        typography: 'typography',
        colorMode: 'dark'
      };

      await ThemingPlugin.onThemeChanged(newTheme);

      expect(document.documentElement.dataset.theme).toBeUndefined();
      expect(document.documentElement.getAttribute('data-color-mode')).toBeNull();
      done();
    });
  });
});
