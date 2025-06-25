import AP from '@atlaskit/simple-xdm/dist/es2019/combined';

export async function getBooleanFeatureFlagIframe(flagName) {
  if (AP._featureFlag && AP._featureFlag.getBooleanFeatureFlag) {
    return AP._featureFlag.getBooleanFeatureFlag(flagName);
  }
  return false;
}
