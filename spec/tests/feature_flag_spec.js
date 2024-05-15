import getBooleanFeatureFlag from '../../src/host/utils/feature-flag';
import FeatureGates from '@atlaskit/feature-gate-js-client';

describe('feature-flag', ()=>{
  beforeAll(()=> {
    spyOn(FeatureGates, 'initializeCompleted').and.returnValue(true);
  })
  it('should call the old getBooleanFeatureFlag when toggle is false', ()=>{
    const featureGateStatsigSpy = spyOn(FeatureGates, 'checkGate');
    getBooleanFeatureFlag('com.atlassian.test', false);
    expect(featureGateStatsigSpy).not.toHaveBeenCalled();

  });
  it('should call the statsig FeatureGate when toggle is true', ()=>{
    const featureGateStatsigSpy = spyOn(FeatureGates, 'checkGate');
    getBooleanFeatureFlag('com.atlassian.test', true);
    expect(featureGateStatsigSpy).toHaveBeenCalled();
  });
})
