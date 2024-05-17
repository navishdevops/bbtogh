import getBooleanFeatureFlag, * as FeatureFlag from '../../src/host/utils/feature-flag';
import FeatureGates from '@atlaskit/feature-gate-js-client';

describe('feature-flag', ()=>{
  beforeAll(()=> {
    spyOn(FeatureGates, 'initializeCompleted').and.returnValue(true);
    spyOnProperty(FeatureFlag, 'shouldAllowFeatureFlagsFromStatsig', 'get').and.returnValue(true);
  })
  it('should call the old getBooleanFeatureFlag when toggle is false', ()=>{
    const featureGateStatsigSpy = spyOn(FeatureGates, 'checkGate');
    const getBooleanFeatureFlagOldSpy = spyOnProperty(FeatureFlag, 'getBooleanFeatureFlagOld', 'get');

    getBooleanFeatureFlag('com.atlassian.test', false);
    expect(featureGateStatsigSpy).not.toHaveBeenCalled();
    expect(getBooleanFeatureFlagOldSpy).toHaveBeenCalled();
  });
  it('should call the statsig FeatureGate when toggle is true', ()=>{
    const featureGateStatsigSpy = spyOn(FeatureGates, 'checkGate');
    const getBooleanFeatureFlagOldSpy = spyOnProperty(FeatureFlag, 'getBooleanFeatureFlagOld', 'get');

    getBooleanFeatureFlag('com.atlassian.test', true);
    expect(featureGateStatsigSpy).toHaveBeenCalled();
    expect(getBooleanFeatureFlagOldSpy).not.toHaveBeenCalled();
  });
  it('should not call the statsig FeatureGate when toggle is true but feature flag is false', ()=>{
    const featureGateStatsigSpy = spyOn(FeatureGates, 'checkGate');
    const getBooleanFeatureFlagOldSpy = spyOnProperty(FeatureFlag, 'getBooleanFeatureFlagOld', 'get');

    spyOn(FeatureFlag, 'shouldAllowFeatureFlagsFromStatsig').and.returnValue(false);


    getBooleanFeatureFlag('com.atlassian.test', true);
    expect(featureGateStatsigSpy).not.toHaveBeenCalled();
    expect(getBooleanFeatureFlagOldSpy).toHaveBeenCalled();
  })
})
