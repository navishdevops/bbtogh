import simpleXDM from 'simple-xdm/host';
import getBooleanFeatureFlag from '../utils/feature-flag';

function isAllowListedFeatureFlag(flagName) {
  return flagName.indexOf('com.atlassian.connect.acjs.iframe.') === 0 || flagName.indexOf('acjs-iframe-allowlist-') === 0;
}

let defined = false;
export default function defineFeatureFlagModule() {
  if (defined) {
    return;
  }
  defined = true;

  const featureFlagModule = {
    getBooleanFeatureFlag(flagName, statsig) {
      return new Promise((resolve, reject) => {
        if (!isAllowListedFeatureFlag(flagName)) {
          reject(new Error('Only allowlisted flags can be accessed from the iframe.'))
          return;
        }
        resolve(getBooleanFeatureFlag(flagName, statsig))
      })
    }
  }
  simpleXDM.returnsPromise(featureFlagModule.getBooleanFeatureFlag);
  simpleXDM.defineModule('_featureFlag', featureFlagModule)
}
