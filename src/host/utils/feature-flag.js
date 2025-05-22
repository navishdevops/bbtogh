import FeatureGates from '@atlaskit/feature-gate-js-client';
import AnalyticsDispatcher from '../dispatchers/analytics_dispatcher';
import util from '../util';

/**
 * Fetches feature flag value from Statsig either from:
 *    - feature-gate-js-client which is initialised in AFM
 *    - AMD module jira/featureflags/feature-manager
 *    - AMD module confluence/featureflags/feature-manager
 *
 * For legacy pages, the feature gate client is initialised after the ACJS host code is run (i.e. connectHost)
 * Therefore, upon page load for legacy pages, we use AMD modules defined by Legacy WRMs to retrieve the feature flag values instead.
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
  try {
    const FeatureManager = window.require(`${product}/featureflags/feature-manager`);
    const value = FeatureManager.isFeatureEnabled(flagName);
    console.debug('[ACJS] Feature flag evaluated via Legacy Feature Flag Manager', {flagName, value});
    return value;
  } catch (e) {
    console.error('[ACJS] Legacy Feature Flag Manager not available. Default flag to false', {flagName, e});
    AnalyticsDispatcher.trackGasV3FeatureFlagDefaultFalse(flagName);
    return false;
  }
}

export const Flags = {
  getBooleanFeatureFlag,
}
