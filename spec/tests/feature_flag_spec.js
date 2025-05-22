import FeatureGates from '@atlaskit/feature-gate-js-client';
import AnalyticsDispatcher from 'src/host/dispatchers/analytics_dispatcher';
import util from 'src/host/util';
import getBooleanFeatureFlag from 'src/host/utils/feature-flag';

describe('getBooleanFeatureFlag', () => {
  const mockFlagName = 'test-flag';
  let originalRequire;

  beforeEach(() => {
    // Save the original `window.require` function so we can restore it after tests
    originalRequire = window.require;

    // Spy on and reset all dependencies
    spyOn(FeatureGates, 'initializeCompleted').and.callFake(() => false);
    spyOn(FeatureGates, 'checkGate');
    spyOn(util, 'guessIsJiraFromMetaTag').and.callFake(() => false);
    spyOn(AnalyticsDispatcher, 'trackGasV3FeatureFlagDefaultFalse');
  });

  afterEach(() => {
    // Restore the original `window.require` function
    window.require = originalRequire;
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

  it('should return value from Confluence feature-manager AMD when client has not yet initialized in Confluence', () => {
    util.guessIsJiraFromMetaTag.and.returnValue(false);

    const mockFeatureManager = { isFeatureEnabled: jasmine.createSpy('isFeatureEnabled').and.returnValue(true) };
    window.require = jasmine.createSpy('require').and.callFake((moduleName) => {
      if (moduleName === 'confluence/featureflags/feature-manager') {
        return mockFeatureManager;
      }
      throw new Error('Module not found');
    });

    const result = getBooleanFeatureFlag(mockFlagName);

    expect(util.guessIsJiraFromMetaTag).toHaveBeenCalled();
    expect(window.require).toHaveBeenCalledWith('confluence/featureflags/feature-manager');
    expect(mockFeatureManager.isFeatureEnabled).toHaveBeenCalledWith(mockFlagName);
    expect(result).toBe(true);
  });

  it('should fallback to false when we fail to load feature-manager AMD module', () => {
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
});
