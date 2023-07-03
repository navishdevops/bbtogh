import getBooleanFeatureFlag from './feature-flag';

export function getAccessNarrowingSpaceContext(extension) {
  if (getBooleanFeatureFlag('com.atlassian.connect.resolve-dialog-spacekey') && extension?.options && AJS?.Meta?.get) {
    const productContext = {
      ...(extension.options.productContext || {})
    };
    if (AJS.Meta.get('space-key')) {
      productContext['an.spaceKey'] = AJS.Meta.get('space-key');
    }
    return {
      ...extension,
      options: {
        ...extension.options,
        productContext,
      }
    };
  }
  return extension;
}
