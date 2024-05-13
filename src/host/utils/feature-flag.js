/**
 *
 * @param {string} key Key of the meta property to get
 * @returns {string=}
 */
import FeatureGates from '@atlaskit/feature-gate-js-client';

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
  if (FeatureGates.initializeCompleted()) {
    return FeatureGates.checkGate(flagName);
  }
  console.error('Feature flag service not initialised. Default flag to false');
  return false;
}

function isSetBlockDisplayFlagEnabled() {
  return getBooleanFeatureFlag('com.atlassian.connect.acjs.onecloud-1878-set-block-display')
}

export const Flags = {
  getBooleanFeatureFlag,
  isSetBlockDisplayFlagEnabled
}
export function shouldUseMutationObserverWebItems() {
  return getBooleanFeatureFlag('com.atlassian.connect.acjs.use-mutationobserver-for-connect-dialog-events')
    || isFixInlineDialogEvents();
}
export function isFixInlineDialogEvents() {
  return getBooleanFeatureFlag('com.atlassian.connect.acjs.fix-connect-inlinedialog-breaking-after-first-display')
}
