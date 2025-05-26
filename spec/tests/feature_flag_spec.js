import FeatureGates from '@atlaskit/feature-gate-js-client';
import AnalyticsDispatcher from 'src/host/dispatchers/analytics_dispatcher';
import util from 'src/host/util';
import getBooleanFeatureFlag from 'src/host/utils/feature-flag';

describe('getBooleanFeatureFlag', () => {
  const mockFlagName = 'test-flag';
  let originalRequire;
  let originalAJS;

  beforeEach(() => {
    originalRequire = window.require;
    originalAJS = window.AJS;

    // Spy on and reset all dependencies
    spyOn(FeatureGates, 'initializeCompleted').and.callFake(() => false);
    spyOn(FeatureGates, 'checkGate');
    spyOn(util, 'guessIsJiraFromMetaTag').and.callFake(() => false);
    spyOn(AnalyticsDispatcher, 'trackGasV3FeatureFlagDefaultFalse');
  });

  afterEach(() => {
    window.require = originalRequire;
    window.AJS = originalAJS;
  });

  it('should return Statsig JS Client return value when client has been initialized', () => {
    FeatureGates.initializeCompleted.and.returnValue(true);
    FeatureGates.checkGate.and.returnValue(true);

    const result = getBooleanFeatureFlag(mockFlagName);

    expect(FeatureGates.initializeCompleted).toHaveBeenCalled();
    expect(FeatureGates.checkGate).toHaveBeenCalledWith(mockFlagName);
    expect(result).toBe(true);
  });

  it('should return value from Jira feature-manager AMD when client has not yet initialized in Jira', () => {
    util.guessIsJiraFromMetaTag.and.returnValue(true);

    const mockFeatureManager = { isFeatureEnabled: jasmine.createSpy('isFeatureEnabled').and.returnValue(true) };
    window.require = jasmine.createSpy('require').and.callFake((moduleName) => {
      if (moduleName === 'jira/featureflags/feature-manager') {
        return mockFeatureManager;
      }
      throw new Error('Module not found');
    });

    const result = getBooleanFeatureFlag(mockFlagName);

    expect(util.guessIsJiraFromMetaTag).toHaveBeenCalled();
    expect(window.require).toHaveBeenCalledWith('jira/featureflags/feature-manager');
    expect(mockFeatureManager.isFeatureEnabled).toHaveBeenCalledWith(mockFlagName);
    expect(result).toBe(true);
  });

  it('should fallback to false when we fail to load feature-manager AMD module in Jira', () => {
    util.guessIsJiraFromMetaTag.and.returnValue(true);

    window.require = jasmine.createSpy('require').and.callFake(() => {
      throw new Error('Module not found');
    });

    const result = getBooleanFeatureFlag(mockFlagName);

    expect(util.guessIsJiraFromMetaTag).toHaveBeenCalled();
    expect(window.require).toHaveBeenCalledWith('jira/featureflags/feature-manager');
    expect(AnalyticsDispatcher.trackGasV3FeatureFlagDefaultFalse).toHaveBeenCalledWith(mockFlagName);
    expect(result).toBe(false);
  });

  it('should return value from AJS.DarkFeatures when client has not yet initialized in Confluence', () => {
    util.guessIsJiraFromMetaTag.and.returnValue(false);
    const mockAJS = {
      DarkFeatures: {
        isEnabled: jasmine.createSpy('isEnabled').and.returnValue(true),
      },
    };
    window.AJS = mockAJS;
    const result = getBooleanFeatureFlag(mockFlagName);
    expect(util.guessIsJiraFromMetaTag).toHaveBeenCalled();
    expect(mockAJS.DarkFeatures.isEnabled).toHaveBeenCalledWith(mockFlagName);
    expect(result).toBe(true);
  });
  it('should fallback to false when AJS.DarkFeatures is not defined in Confluence', () => {
    util.guessIsJiraFromMetaTag.and.returnValue(false);
    window.AJS = {};
    spyOn(console, 'error');
    const result = getBooleanFeatureFlag(mockFlagName);
    expect(util.guessIsJiraFromMetaTag).toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith(
      '[ACJS] Confluence Dark Features not available. Default flag to false',
      { flagName: mockFlagName }
    );
    expect(AnalyticsDispatcher.trackGasV3FeatureFlagDefaultFalse).toHaveBeenCalledWith(mockFlagName);
    expect(result).toBe(false);
  });
});
