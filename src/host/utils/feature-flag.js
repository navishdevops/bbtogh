/**
 *
 * @param {string} key Key of the meta property to get
 * @returns {string=}
 */
import FeatureGates from '@atlaskit/feature-gate-js-client';
import AnalyticsDispatcher from '../dispatchers/analytics_dispatcher';

const getMeta = (key) => {
  const metaTag = document.querySelector(`meta[name='ajs-${key}']`);
  return metaTag === null ? undefined : metaTag.getAttribute('content') || undefined;
};

export function getBooleanFeatureFlagOld(flagName) {
  AnalyticsDispatcher.trackGasV3FeatureFlagLaunchDarkly(flagName);
  console.debug('Get feature flag using old method');
  if (AJS && AJS.DarkFeatures && AJS.DarkFeatures.isEnabled && AJS.DarkFeatures.isEnabled(flagName)) {
    return true;
  }

  const flagContent = window.featureFlags || getMeta('fe-feature-flags');

  if (!flagContent) {
    return false;
  }

  let flagJson = {};
  try {
    flagJson = typeof flagContent === 'object' ? flagContent : JSON.parse(flagContent);
  } catch (err) {
    return false;
  }

  if (!flagJson[flagName] || typeof flagJson[flagName].value !== 'boolean') {
    return false;
  }
  return flagJson[flagName].value;
}

function getBooleanFeatureFlagStatsig(flagName) {
  AnalyticsDispatcher.trackGasV3FeatureFlagStatsig(flagName);
  console.debug('Get feature flag using new method');
  if (FeatureGates.initializeCompleted()) {
    return FeatureGates.checkGate(flagName);
  }
  console.error('Feature flag service not initialised. Default flag to false');
  return false;
}

export function shouldAllowFeatureFlagsFromStatsig() {
  return getBooleanFeatureFlagOld('com.atlassian.connect.acjs.allow-statsig-ff');
}

/**
 * For all new feature flags, please create them in Statsig
 * https://hello.atlassian.net/wiki/spaces/ECO/pages/3707522428
 *
 * @param {string} flagName Feature flag name
 * @param {boolean} statsig Toggle for whether to fetch the feature flag from Statsig or LaunchDarkly.
 * @returns {boolean}
 */
export default function getBooleanFeatureFlag(flagName, statsig = false) {
  if (shouldAllowFeatureFlagsFromStatsig() && statsig) {
    return getBooleanFeatureFlagStatsig(flagName);
  }
  return getBooleanFeatureFlagOld(flagName);
}

function isSetBlockDisplayFlagEnabled() {
  return getBooleanFeatureFlag('com.atlassian.connect.acjs.onecloud-1878-set-block-display', false);
}

export const Flags = {
  getBooleanFeatureFlag,
  isSetBlockDisplayFlagEnabled
}

export function shouldUseMutationObserverWebItems() {
  return getBooleanFeatureFlag('com.atlassian.connect.acjs.use-mutationobserver-for-connect-dialog-events', false)
    || isFixInlineDialogEvents();
}
export function isFixInlineDialogEvents() {
  return getBooleanFeatureFlag('com.atlassian.connect.acjs.fix-connect-inlinedialog-breaking-after-first-display', false);
}
export function getPrefersColorSchemeFF() {
  return getBooleanFeatureFlag('com.atlassian.connect.acjs.fetch-connect-theme-from-prefers-color-scheme', false)
}
export function isTokensCodesplittingEnabled() {
  return getBooleanFeatureFlag('com.atlassian.connect.acjs.iframe.load-styles-from-cdn', false)
}
