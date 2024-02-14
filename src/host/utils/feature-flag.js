/**
 *
 * @param {string} key Key of the meta property to get
 * @returns {string=}
 */
const getMeta = (key) => {
  const metaTag = document.querySelector(`meta[name='ajs-${key}']`);
  return metaTag === null ? undefined : metaTag.getAttribute('content') || undefined;
};

/**
 *
 * @param {string} flagName Feature flag name
 * @returns {boolean}
 */
export default function getBooleanFeatureFlag(flagName) {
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

function isSetBlockDisplayFlagEnabled() {
  return getBooleanFeatureFlag('com.atlassian.connect.acjs.onecloud-1878-set-block-display')
}
function imperativeTriggerForDialogWebItems() {
  return getBooleanFeatureFlag('issue.view.use-imperative-trigger-for-acjs-dialog-webitems_ek6c4')
}

export const Flags = {
  getBooleanFeatureFlag,
  isSetBlockDisplayFlagEnabled,
  imperativeTriggerForDialogWebItems
}

export function isMigrateGasV3AnalyticsEnabled() {
  return getBooleanFeatureFlag('com.atlassian.connect.acjs.migrate-gas-v3-analytics')
}

export function shouldUseMutationObserverWebItems() {
  return getBooleanFeatureFlag('com.atlassian.connect.acjs.use-mutationobserver-for-connect-dialog-events')
    || isFixInlineDialogEvents();
}
export function isFixInlineDialogEvents() {
  return getBooleanFeatureFlag('com.atlassian.connect.acjs.fix-connect-inlinedialog-breaking-after-first-display')
}
