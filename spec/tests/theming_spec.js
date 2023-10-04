import host from 'simple-xdm/host';
import plugin from 'simple-xdm/combined';
import ThemingHost from '../../src/host/modules/theming';
import ThemingPlugin from '../../src/plugin/theming';

const lightTheme = {
  dark: 'dark',
  light: 'light',
  spacing: 'spacing',
  typography: 'typography',
  colorMode: 'light',
};

const darkTheme = {
  dark: 'dark',
  light: 'light',
  spacing: 'spacing',
  typography: 'typography',
  colorMode: 'dark',
};

function getFakeCallback(extensionId) {
  const fakeCallback = function () {};
  fakeCallback._context = { extension_id: extensionId || 'abc123' };

  return fakeCallback;
}

describe('theming module', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-color-mode');
    document.querySelectorAll('style[data-surface]').forEach((e) => e.remove());
    document.querySelectorAll('style[data-theme]').forEach((e) => e.remove());
    document.querySelectorAll('link[data-theme]').forEach((e) => e.remove());
    ThemingHost.extensionIds = [];
  });

  describe('host', () => {
    it('should fetch theme and broadcast theme_initialized when initializeTheming is called with an extension ID', () => {
      const observerSpy = spyOn(ThemingHost.themeObserver, 'observe');
      const spy = spyOn(host, 'broadcast');

      const fakeCallback = getFakeCallback();

      document.documentElement.dataset.theme =
        'light:light dark:dark spacing:spacing typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'dark');

      ThemingHost.initializeTheming(false, fakeCallback);

      expect(observerSpy).toHaveBeenCalledWith(document.documentElement);

      const initialTheme = darkTheme;

      expect(spy).toHaveBeenCalledWith(
        'theme_initialized',
        { id: fakeCallback._context.extension_id },
        { initialTheme, forceNoCleanup: false, featureFlags: { isTokensFirstEnabled: false, isTokensCodesplittingEnabled: false }, surface: undefined }
      );
    });

    it('should fetch theme and broadcast theme_initialized with forceNoCleanup', () => {
      const observerSpy = spyOn(ThemingHost.themeObserver, 'observe');
      const spy = spyOn(host, 'broadcast');
      const fakeCallback = getFakeCallback();

      document.documentElement.dataset.theme =
            'light:light dark:dark spacing:spacing typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'dark');

      ThemingHost.initializeTheming(true, fakeCallback);

      expect(observerSpy).toHaveBeenCalledWith(document.documentElement);

      const initialTheme = darkTheme;

      expect(spy).toHaveBeenCalledWith(
        'theme_initialized',
        { id: fakeCallback._context.extension_id },
        {
          initialTheme,
          forceNoCleanup: true,
          surface: undefined,
          featureFlags: {
            isTokensFirstEnabled: false,
            isTokensCodesplittingEnabled: false,
          },
          surface: undefined,
        }
      );
    });

    it('should broadcast theme_initialized when initializeTheming is called more than once', () => {
      const observerSpy = spyOn(ThemingHost.themeObserver, 'observe');
      const spy = spyOn(host, 'broadcast');

      const fakeCallback = getFakeCallback();

      document.documentElement.dataset.theme =
        'light:light dark:dark spacing:spacing typography:typography';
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
      document.documentElement.dataset.theme =
        'light:light dark:dark spacing:spacing typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'light');

      const spy = spyOn(host, 'broadcast');

      document.documentElement.dataset.theme =
        'light:light dark:dark spacing:spacing typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'dark');

      setTimeout(() => {
        expect(spy).not.toHaveBeenCalled();
        done();
      });
    });

    it('should broadcast theme_changed when the theme changes in the host and an extension has enabled theming', (done) => {
      const fakeCallback = getFakeCallback();

      document.documentElement.dataset.theme =
        'light:light dark:dark spacing:spacing typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'light');

      ThemingHost.initializeTheming(fakeCallback);

      const spy = spyOn(host, 'broadcast');

      document.documentElement.dataset.theme =
        'light:light dark:dark spacing:spacing typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'dark');

      const newTheme = darkTheme;

      setTimeout(() => {
        expect(spy).toHaveBeenCalledWith(
          'theme_changed',
          { id: fakeCallback._context.extension_id },
          {
            newTheme,
            featureFlags: {
              isTokensFirstEnabled: false,
              isTokensCodesplittingEnabled: false,
            },
            surface: undefined,
          }
        );
        done();
      });
    });

    it('should broadcast theme_changed to all extensions that have enabled theming', (done) => {
      const fakeCallback1 = getFakeCallback();
      const fakeCallback2 = getFakeCallback('def456');

      document.documentElement.dataset.theme =
        'light:light dark:dark spacing:spacing typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'light');

      ThemingHost.initializeTheming(fakeCallback1);
      ThemingHost.initializeTheming(fakeCallback2);

      const spy = spyOn(host, 'broadcast');

      document.documentElement.dataset.theme =
        'light:light dark:dark spacing:spacing typography:typography';
      document.documentElement.setAttribute('data-color-mode', 'dark');

      const newTheme = darkTheme;

      setTimeout(() => {
        expect(spy).toHaveBeenCalledTimes(2);
        expect(spy).toHaveBeenCalledWith(
          'theme_changed',
          { id: fakeCallback1._context.extension_id },
          {
            newTheme,
            featureFlags: {
              isTokensCodesplittingEnabled: false,
              isTokensFirstEnabled: false,
            },
            surface: undefined,
          }
        );
        expect(spy).toHaveBeenCalledWith(
          'theme_changed',
          { id: fakeCallback2._context.extension_id },
          {
            newTheme,
            featureFlags: {
              isTokensCodesplittingEnabled: false,
              isTokensFirstEnabled: false,
            },
            surface: undefined,
          }
        );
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
      const initialTheme = lightTheme;

      await ThemingPlugin.onThemeInitialized({ initialTheme });

      expect(document.documentElement.dataset.theme).toBe(
        'dark:dark light:light spacing:spacing typography:typography'
      );
      expect(document.documentElement.getAttribute('data-color-mode')).toBe(
        'light'
      );
      done();
    });

    it('should set the new theme in the DOM when theme changes and theming is initialized', async (done) => {
      const initialTheme = lightTheme;

      await ThemingPlugin.onThemeInitialized({ initialTheme });

      expect(document.documentElement.dataset.theme).toBe(
        'dark:dark light:light spacing:spacing typography:typography'
      );
      expect(document.documentElement.getAttribute('data-color-mode')).toBe(
        'light'
      );

      const newTheme = darkTheme;

      await ThemingPlugin.onThemeChanged({ newTheme });

      expect(document.documentElement.dataset.theme).toBe(
        'dark:dark light:light spacing:spacing typography:typography'
      );
      expect(document.documentElement.getAttribute('data-color-mode')).toBe(
        'dark'
      );
      done();
    });

    it('should remove themes on the DOM when theming is disabled', async (done) => {
      const initialTheme = lightTheme;

      await ThemingPlugin.onThemeInitialized({ initialTheme });

      expect(document.documentElement.dataset.theme).toBe(
        'dark:dark light:light spacing:spacing typography:typography'
      );
      expect(document.documentElement.getAttribute('data-color-mode')).toBe(
        'light'
      );

      const newTheme = {};

      await ThemingPlugin.onThemeChanged({ newTheme });

      expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
      expect(document.documentElement.hasAttribute('data-color-mode')).toBe(
        false
      );

      done();
    });

    it('should not set up themes when initializeTheming is called but the host has theming disabled', async (done) => {
      const initialTheme = {};

      await ThemingPlugin.onThemeInitialized({ initialTheme });

      expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
      expect(document.documentElement.hasAttribute('data-color-mode')).toBe(
        false
      );
      done();
    });

    it('should NOT set the new theme in the DOM when theme changes and theming is NOT initialized', async (done) => {
      const newTheme = darkTheme;

      await ThemingPlugin.onThemeChanged({ newTheme });

      expect(document.documentElement.dataset.theme).toBeUndefined();
      expect(
        document.documentElement.getAttribute('data-color-mode')
      ).toBeNull();
      done();
    });

    describe('Force no clean-up', () => {
      it('should set default themes on the DOM when theming is disabled by default', async (done) => {
        const initialTheme = {};

        await ThemingPlugin.onThemeInitialized({ initialTheme, forceNoCleanup: true });

        expect(document.documentElement.dataset.theme).toBe(
          'dark:dark light:light spacing:spacing'
        );
        expect(document.documentElement.getAttribute('data-color-mode')).toBe(
          'light'
        );

        done();
      });

      it('should set default themes on the DOM when theming is disabled', async (done) => {
        const initialTheme = lightTheme;

        await ThemingPlugin.onThemeInitialized({
          initialTheme,
          forceNoCleanup: true,
        });

        expect(document.documentElement.dataset.theme).toBe(
          'dark:dark light:light spacing:spacing typography:typography'
        );
        expect(document.documentElement.getAttribute('data-color-mode')).toBe(
          'light'
        );

        const newTheme = {};

        await ThemingPlugin.onThemeChanged({ newTheme });

        expect(document.documentElement.dataset.theme).toBe(
          'dark:dark light:light spacing:spacing'
        );
        expect(document.documentElement.getAttribute('data-color-mode')).toBe(
          'light'
        );

        done();
      });
    });

    describe('Feature flag: isTokensFirstEnabled', () => {
      it('should set default themes on the DOM when theming is disabled by default', async (done) => {
        const initialTheme = {};

        await ThemingPlugin.onThemeInitialized({
          initialTheme,
          featureFlags: { isTokensFirstEnabled: true },
        });

        expect(document.documentElement.dataset.theme).toBe(
          'dark:dark light:light spacing:spacing'
        );
        expect(document.documentElement.getAttribute('data-color-mode')).toBe(
          'light'
        );

        done();
      });

      it('should set default themes on the DOM when theming is disabled', async (done) => {
        const initialTheme = lightTheme;

        await ThemingPlugin.onThemeInitialized({
          initialTheme,
          featureFlags: { isTokensFirstEnabled: true },
        });

        expect(document.documentElement.dataset.theme).toBe(
          'dark:dark light:light spacing:spacing typography:typography'
        );
        expect(document.documentElement.getAttribute('data-color-mode')).toBe(
          'light'
        );

        const newTheme = {};

        await ThemingPlugin.onThemeChanged({
          newTheme,
          featureFlags: { isTokensFirstEnabled: true },
        });

        expect(document.documentElement.dataset.theme).toBe(
          'dark:dark light:light spacing:spacing'
        );
        expect(document.documentElement.getAttribute('data-color-mode')).toBe(
          'light'
        );

        done();
      });
    });

    describe('Feature flag: isTokensCodesplittingEnabled', () => {
      it('should set default themes on the DOM', async (done) => {
        const initialTheme = lightTheme;

        await ThemingPlugin.onThemeInitialized({
          initialTheme,
          featureFlags: { isTokensCodesplittingEnabled: true },
        });

        console.log(document.documentElement.outerHTML);

        expect(
          document.querySelectorAll('link[data-theme="light"').length
        ).toEqual(1);
        expect(document.documentElement.dataset.theme).toBe(
          'dark:dark light:light spacing:spacing typography:typography'
        );
        expect(document.documentElement.getAttribute('data-color-mode')).toBe(
          'light'
        );

        done();
      });

      it('should handle theme changes from the parent app', async (done) => {
        const initialTheme = lightTheme;

        await ThemingPlugin.onThemeInitialized({
          initialTheme,
          featureFlags: { isTokensCodesplittingEnabled: true },
        });

        expect(
          document.querySelectorAll('link[data-theme="light"').length
        ).toEqual(1);
        expect(document.documentElement.dataset.theme).toBe(
          'dark:dark light:light spacing:spacing typography:typography'
        );
        expect(document.documentElement.getAttribute('data-color-mode')).toBe(
          'light'
        );

        const newTheme = darkTheme;

        await ThemingPlugin.onThemeChanged({
          newTheme,
          featureFlags: { isTokensCodesplittingEnabled: true },
        });

        expect(
          document.querySelectorAll('link[data-theme="dark"').length
        ).toEqual(1);
        expect(document.documentElement.dataset.theme).toBe(
          'dark:dark light:light spacing:spacing typography:typography'
        );
        expect(document.documentElement.getAttribute('data-color-mode')).toBe(
          'dark'
        );

        done();
      });

      it('should clean up themes when parent app disables theming', async (done) => {
        const initialTheme = lightTheme;

        await ThemingPlugin.onThemeInitialized({
          initialTheme,
          featureFlags: { isTokensCodesplittingEnabled: true },
        });

        expect(
          document.querySelectorAll('link[data-theme="light"').length
        ).toEqual(1);
        expect(document.documentElement.dataset.theme).toBe(
          'dark:dark light:light spacing:spacing typography:typography'
        );
        expect(document.documentElement.getAttribute('data-color-mode')).toBe(
          'light'
        );

        const newTheme = {};

        await ThemingPlugin.onThemeChanged({
          newTheme,
          featureFlags: { isTokensCodesplittingEnabled: true },
        });

        expect(document.documentElement.dataset.theme).toBeUndefined();
        expect(
          document.documentElement.getAttribute('data-color-mode')
        ).toBeNull();

        done();
      });
    });

    describe('Surface detection', () => {
      it('should apply supplied surface color', async (done) => {
        await ThemingPlugin.onThemeInitialized({
          initialTheme: lightTheme,
          surface: 'red',
        });

        const element = document.querySelectorAll('style[data-surface]');
        expect(element.length).toEqual(1);
        expect(element[0].innerHTML).toContain('red');
        done();
      });

      it('should apply white surface color when forceNoCleanup is true', async (done) => {
        await ThemingPlugin.onThemeInitialized({
          initialTheme: undefined,
          surface: undefined,
          forceNoCleanup: true,
        });

        const element = document.querySelectorAll('style[data-surface]');
        expect(element.length).toEqual(1);
        expect(element[0].innerHTML).toContain('#fff');
        done();
      });

      it('should remove surface color on clean up', async (done) => {
        await ThemingPlugin.onThemeInitialized({
          initialTheme: lightTheme,
          surface: '#fff',
        });

        {
          const element = document.querySelectorAll('style[data-surface]');
          expect(element.length).toEqual(1);
          expect(element[0].innerHTML).toContain('#fff');
        }

        await ThemingPlugin.onThemeChanged({
          newTheme: undefined,
          surface: undefined,
        });

        {
          const element = document.querySelectorAll('style[data-surface]');
          expect(element.length).toEqual(0);
        }

        done();
      });

      it('should not apply supplied surface color if omitted', async (done) => {
        await ThemingPlugin.onThemeInitialized({ initialTheme: lightTheme });

        expect(document.querySelectorAll('style[data-surface]').length).toEqual(
          0
        );
        done();
      });

      it('should not apply supplied surface color if undefined', async (done) => {
        await ThemingPlugin.onThemeInitialized({
          initialTheme: lightTheme,
          surface: undefined,
        });
        expect(document.querySelectorAll('style[data-surface]').length).toEqual(
          0
        );
        done();
      });

      it('should apply supplied surface color on theme change', async (done) => {
        await ThemingPlugin.onThemeInitialized({
          initialTheme: lightTheme,
          surface: undefined,
        });
        expect(document.querySelectorAll('style[data-surface]').length).toEqual(
          0
        );

        await ThemingPlugin.onThemeChanged({
          newTheme: darkTheme,
          surface: 'green',
        });

        const element = document.querySelectorAll('style[data-surface]');
        expect(element.length).toEqual(1);
        expect(element[0].innerHTML).toContain('green');

        done();
      });

      it('should apply supplied surface color on theme change', async (done) => {
        await ThemingPlugin.onThemeInitialized({
          initialTheme: lightTheme,
          surface: '#fff',
        });

        {
          const element = document.querySelectorAll('style[data-surface]');
          expect(element.length).toEqual(1);
          expect(element[0].innerHTML).toContain('#fff');
        }

        await ThemingPlugin.onThemeChanged({
          newTheme: darkTheme,
          surface: '#000',
        });

        {
          const element = document.querySelectorAll('style[data-surface]');
          expect(element.length).toEqual(1);
          expect(element[0].innerHTML).toContain('#000');
        }

        done();
      });

      it('should remove surface color when theming is disabled', async (done) => {
        await ThemingPlugin.onThemeInitialized({
          initialTheme: lightTheme,
          surface: '#fff',
        });

        {
          const element = document.querySelectorAll('style[data-surface]');
          expect(element.length).toEqual(1);
          expect(element[0].innerHTML).toContain('#fff');
        }

        await ThemingPlugin.onThemeChanged({ newTheme: darkTheme });

        {
          const element = document.querySelectorAll('style[data-surface]');
          expect(element.length).toEqual(0);
        }

        done();
      });
    });
  });
});
