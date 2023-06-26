import host from 'simple-xdm/host';
import plugin from 'simple-xdm/combined';
import ThemingHost from '../../src/host/modules/theming';
import ThemingPlugin from '../../src/plugin/theming';

const lightTheme = {
  dark: 'dark',
  light: 'light',
  typography: 'typography',
  colorMode: 'light'
};

const darkTheme = {
  dark: 'dark',
  light: 'light',
  typography: 'typography',
  colorMode: 'dark'
};

function getFakeCallback(extensionId) {
  const fakeCallback = function() {};
  fakeCallback._context = { extension_id: extensionId || 'abc123'};

  return fakeCallback;
}

describe('theming module', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-color-mode');
    ThemingHost.extensionIds = [];
  });

  describe('host', () => {
    it('should fetch theme and broadcast theme_initialized when initializeTheming is called with an extension ID', () => {
      const observerSpy = spyOn(ThemingHost.themeObserver, 'observe');
      const spy = spyOn(host, 'broadcast');

      const fakeCallback = getFakeCallback();

      document.documentElement.dataset.theme = 'light:light dark:dark typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'dark');

      ThemingHost.initializeTheming(fakeCallback);

      expect(observerSpy).toHaveBeenCalledWith(document.documentElement);

      const initialTheme = darkTheme;

      expect(spy).toHaveBeenCalledWith('theme_initialized', { id: fakeCallback._context.extension_id }, { initialTheme, isDarkModeIterationEnabled: false });
    });

    it('should broadcast theme_initialized when initializeTheming is called more than once', () => {
      const observerSpy = spyOn(ThemingHost.themeObserver, 'observe');
      const spy = spyOn(host, 'broadcast');

      const fakeCallback = getFakeCallback();

      document.documentElement.dataset.theme = 'light:light dark:dark typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'dark');

      ThemingHost.initializeTheming(fakeCallback);
      ThemingHost.initializeTheming(fakeCallback);

      // Should only observe once even though initializeTheming was called twice for the same ID
      expect(observerSpy).toHaveBeenCalledTimes(1);
      // Should only add the ID to the array once
      expect(ThemingHost.extensionIds.length).toBe(1);
      // Should still broadcast the event twice
      expect(spy).toHaveBeenCalledTimes(2);
    });

    it('should NOT broadcast theme_changed when the theme changes in the host if no extension has enabled theming', (done) => {
      document.documentElement.dataset.theme = 'light:light dark:dark typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'light');

      const spy = spyOn(host, 'broadcast');

      document.documentElement.dataset.theme = 'light:light dark:dark typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'dark');

      setTimeout(() => {
        expect(spy).not.toHaveBeenCalled();
        done();
      });
    });

    it('should broadcast theme_changed when the theme changes in the host and an extension has enabled theming', (done) => {
      const fakeCallback = getFakeCallback();

      document.documentElement.dataset.theme = 'light:light dark:dark typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'light');

      ThemingHost.initializeTheming(fakeCallback);

      const spy = spyOn(host, 'broadcast');

      document.documentElement.dataset.theme = 'light:light dark:dark typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'dark');

      const newTheme = darkTheme;

      setTimeout(() => {
        expect(spy).toHaveBeenCalledWith('theme_changed', { id: fakeCallback._context.extension_id }, { newTheme, isDarkModeIterationEnabled: false });
        done();
      });
    });

    it('should broadcast theme_changed to all extensions that have enabled theming', (done) => {
      const fakeCallback1 = getFakeCallback();
      const fakeCallback2 = getFakeCallback('def456');

      document.documentElement.dataset.theme = 'light:light dark:dark typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'light');

      ThemingHost.initializeTheming(fakeCallback1);
      ThemingHost.initializeTheming(fakeCallback2);

      const spy = spyOn(host, 'broadcast');

      document.documentElement.dataset.theme = 'light:light dark:dark typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'dark');

      const newTheme = darkTheme;

      setTimeout(() => {
        expect(spy).toHaveBeenCalledTimes(2);
        expect(spy).toHaveBeenCalledWith('theme_changed', { id: fakeCallback1._context.extension_id }, { newTheme, isDarkModeIterationEnabled: false });
        expect(spy).toHaveBeenCalledWith('theme_changed', { id: fakeCallback2._context.extension_id }, { newTheme, isDarkModeIterationEnabled: false });
        done();
      });
    });
  });

  describe('plugin', () => {
    beforeEach(() => {
      plugin.theming = ThemingHost;
      ThemingPlugin.isThemingEnabled = false;

      const darkModeIterationStyles = document.querySelector('[data-theme=dark-iteration]');

      darkModeIterationStyles && darkModeIterationStyles.remove();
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
      const initialTheme = lightTheme;

      await ThemingPlugin.onThemeInitialized({ initialTheme, isDarkModeIterationEnabled: false });

      expect(document.documentElement.dataset.theme).toBe('dark:dark light:light typography:typography');
      expect(['light', 'dark']).toContain(
        document.documentElement.getAttribute('data-color-mode')
      );
      done();
    });

    it('should set the new theme in the DOM when theme changes and theming is initialized', async (done) => {
      const initialTheme = lightTheme;

      await ThemingPlugin.onThemeInitialized({ initialTheme, isDarkModeIterationEnabled: false });

      expect(document.documentElement.dataset.theme).toBe('dark:dark light:light typography:typography');
      expect(['light', 'dark']).toContain(
        document.documentElement.getAttribute('data-color-mode')
      );

      const newTheme = darkTheme;

      await ThemingPlugin.onThemeChanged({ newTheme, isDarkModeIterationEnabled: false });

      expect(document.documentElement.dataset.theme).toBe('dark:dark light:light typography:typography');
      expect(document.documentElement.getAttribute('data-color-mode')).toBe('dark');
      done();
    });

    it('should set default themes on the DOM when theming is disabled', async (done) => {
      const initialTheme = lightTheme;

      await ThemingPlugin.onThemeInitialized({ initialTheme, isDarkModeIterationEnabled: false });

      expect(document.documentElement.dataset.theme).toBe('dark:dark light:light typography:typography');
      expect(['light', 'dark']).toContain(
        document.documentElement.getAttribute('data-color-mode')
      );

      const newTheme = {};

      await ThemingPlugin.onThemeChanged({ newTheme, isDarkModeIterationEnabled: false });

      expect(document.documentElement.dataset.theme).toBe(
        'dark:dark light:light'
      );
      expect(['light', 'dark']).toContain(
        document.documentElement.getAttribute('data-color-mode')
      );

      done();
    });

    it('should set up default themes when initializeTheming is called but the host has theming disabled', async (done) => {
      const initialTheme = {};

      await ThemingPlugin.onThemeInitialized({ initialTheme, isDarkModeIterationEnabled: false });

      expect(document.documentElement.dataset.theme).toBe(
        'dark:dark light:light'
      );
      expect(['light', 'dark']).toContain(
        document.documentElement.getAttribute('data-color-mode')
      );
      done();
    });

    it('should NOT set the new theme in the DOM when theme changes and theming is NOT initialized', async (done) => {
      const newTheme = darkTheme;

      await ThemingPlugin.onThemeChanged({ newTheme, isDarkModeIterationEnabled: false });

      expect(document.documentElement.dataset.theme).toBeUndefined();
      expect(document.documentElement.getAttribute('data-color-mode')).toBeNull();
      done();
    });

    it('should NOT add dark mode iteration styles to the DOM on theme initialization when feature flag is disabled', async (done) => {
      const initialTheme = lightTheme;

      await ThemingPlugin.onThemeInitialized({ initialTheme, isDarkModeIterationEnabled: false });

      expect(document.querySelector('[data-theme=dark-iteration]')).toBeNull();
      done();
    });

    it('should add dark mode iteration styles to the DOM on theme initialization when feature flag is enabled', async (done) => {
      const initialTheme = lightTheme;

      await ThemingPlugin.onThemeInitialized({ initialTheme, isDarkModeIterationEnabled: true });

      expect(document.querySelector('[data-theme=dark-iteration]')).toBeTruthy();
      done();
    });

    it('should NOT add dark mode iteration styles to the DOM on theme change when feature flag is disabled', async (done) => {
      const initialTheme = lightTheme;
      const newTheme = darkTheme;

      await ThemingPlugin.onThemeInitialized({ initialTheme, isDarkModeIterationEnabled: false });
      await ThemingPlugin.onThemeChanged({ newTheme, isDarkModeIterationEnabled: false });

      expect(document.querySelector('[data-theme=dark-iteration]')).toBeNull();
      done();
    });

    it('should add dark mode iteration styles to the DOM on theme change when feature flag is enabled', async (done) => {
      const initialTheme = lightTheme;
      const newTheme = darkTheme;

      await ThemingPlugin.onThemeInitialized({ initialTheme, isDarkModeIterationEnabled: false });
      await ThemingPlugin.onThemeChanged({ newTheme, isDarkModeIterationEnabled: true });

      expect(document.querySelector('[data-theme=dark-iteration]')).toBeTruthy();
      done();
    });

    it('should NOT add dark mode iteration styles element to the DOM more than once', async (done) => {
      await ThemingPlugin.onThemeInitialized({ initialTheme: darkTheme, isDarkModeIterationEnabled: true });
      await ThemingPlugin.onThemeChanged({ newTheme: lightTheme, isDarkModeIterationEnabled: true });
      await ThemingPlugin.onThemeChanged({ newTheme: darkTheme, isDarkModeIterationEnabled: true });
      await ThemingPlugin.onThemeChanged({ newTheme: lightTheme, isDarkModeIterationEnabled: true });

      expect(document.querySelectorAll('[data-theme=dark-iteration]').length).toBe(1);
      done();
    });
  });
});
