// Helper to get a boolean feature flag in the iframe
export async function getBooleanFeatureFlagIframe(flagName) {
  if (window.AP && window.AP._featureFlag && window.AP._featureFlag.getBooleanFeatureFlag) {
    return window.AP._featureFlag.getBooleanFeatureFlag(flagName);
  }
  return false;
}
