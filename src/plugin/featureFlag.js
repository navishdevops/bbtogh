import AP from 'simple-xdm/combined';

// Helper to get a boolean feature flag in the iframe
export async function getBooleanFeatureFlagIframe(flagName, statsig = false) {
  if (AP._featureFlag && AP._featureFlag.getBooleanFeatureFlag) {
    return AP._featureFlag.getBooleanFeatureFlag(flagName, statsig);
  }
  return false;
}
