import AP from 'simple-xdm/combined';

export async function getBooleanFeatureFlagIframe(flagName) {
  console.log(AP, 'AP')
  if (AP._featureFlag && AP._featureFlag.getBooleanFeatureFlag) {
    return AP._featureFlag.getBooleanFeatureFlag(flagName);
  }
  return false;
}
