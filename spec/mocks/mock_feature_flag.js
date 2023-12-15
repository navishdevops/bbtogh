/**
 * @param name {string}
 * @param value {boolean}
 */
export function mockFeatureFlag(name, value) {
  window.featureFlags = window.featureFlags || {}
  window.featureFlags[name] = { value }
}
export function resetFeatureFlags() {
  window.featureFlags = {}
}
