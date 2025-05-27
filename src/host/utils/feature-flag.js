import FeatureGates from '@atlaskit/feature-gate-js-client';
import AnalyticsDispatcher from '../dispatchers/analytics_dispatcher';
import util from '../util';


function getFeatureGateJiraLegacy(flagName) {
  try {
    const FeatureManager = window.require('jira/featureflags/feature-manager');
    const value = FeatureManager.isFeatureEnabled(flagName);
    console.debug('[ACJS] Feature flag evaluated via Jira Legacy Feature Flag Manager', {flagName, value});
    return value;
  } catch (e) {
    console.error('[ACJS] Jira Legacy Feature Flag Manager not available. Default flag to false', {flagName, e});
    AnalyticsDispatcher.trackGasV3FeatureFlagDefaultFalse(flagName);
    return false;
  }
}

function getFeatureGateConfluenceLegacy(flagName) {
  if (!AJS.DarkFeatures) {
    console.error('[ACJS] Confluence Dark Features not available. Default flag to false', {flagName})
    AnalyticsDispatcher.trackGasV3FeatureFlagDefaultFalse(flagName);
    return false;
  }

  const value = AJS.DarkFeatures.isEnabled(flagName);
  console.debug('[ACJS] Feature flag evaluated via Confluence Dark Features', {flagName, value});
  return value;
}

/**
 * Fetches feature flag value from Statsig either from:
 *    - feature-gate-js-client which is initialised in AFM
 *    - AMD module jira/featureflags/feature-manager
 *    - AJS.DarkFeatures module
 *
 * For legacy pages, the feature gate client is initialised after the ACJS host code is run (i.e. connectHost)
 * Therefore, upon page load for legacy pages, we use modules defined by Legacy WRMs to retrieve the feature flag values instead.
 *
 * @param {string} flagName Feature flag name
 * @returns {boolean}
 */
export default function getBooleanFeatureFlag(flagName) {
  if (FeatureGates.initializeCompleted()) {
    const value = FeatureGates.checkGate(flagName);
    console.debug('[ACJS] Feature flag evaluated via SPA Statsig Client', {flagName, value});
    return value;
  }
  console.warn('[ACJS] SPA Statsig Client not initialised.', {flagName});

  const product = util.guessIsJiraFromMetaTag() ? 'jira' : 'confluence';
  if (product === 'jira') {
    return getFeatureGateJiraLegacy(flagName);
  }
  return getFeatureGateConfluenceLegacy(flagName);
}

export const Flags = {
  getBooleanFeatureFlag,
}
