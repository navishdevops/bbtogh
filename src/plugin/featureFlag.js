import AP from '@atlassian/@atlassian/simple-xdm/combined';

export async function getBooleanFeatureFlagIframe(flagName) {
  if (AP._featureFlag && AP._featureFlag.getBooleanFeatureFlag) {
    return AP._featureFlag.getBooleanFeatureFlag(flagName);
  }
  return false;
}
