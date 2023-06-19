import iframeUtils from './iframe';
import simpleXDM from 'simple-xdm/host';
import IframeActions from '../actions/iframe_actions';
import util from '../util';
import $ from '../dollar';
import ExtensionConfigurationOptionStore from '../stores/extension_configuration_options_store';
import getBooleanFeatureFlag from './feature-flag';
import definePerformanceModule, {ADDON_KEY_CODEBARREL} from '../modules/_performance';
import defineFeatureFlagModule from '../modules/_featureFlag';
import { getGlobalTheme } from '@atlaskit/tokens';

// nowhere better to put this. Wires an extension for oldschool and new enviroments
function createSimpleXdmExtension(extension){
  const extensionConfig = extensionConfigSanitizer(extension);
  const systemExtensionConfigOptions = ExtensionConfigurationOptionStore.get();
  extension.options = extensionConfig.options = util.extend({}, extensionConfig.options);
  extension.options.globalOptions = systemExtensionConfigOptions;
  loadConditionalModules(extension.addon_key);
  const iframeAttributes = simpleXDM.create(extensionConfig, () => {
    if(!extension.options.noDOM){
      extension.$el = $(document.getElementById(extension.id));
    }
    IframeActions.notifyBridgeEstablished(extension.$el, extension);
  }, () => {
    IframeActions.notifyUnloaded(extension.$el, extension);
  });
  // HostApi destroy is relying on previous behaviour of the
  // iframe component wherein it would call simpleXDM.create(extension)
  // and then mutate the extension object with the id returned from the
  // iframeAttributes see changes made in ACJS-760 and ACJS-807
  extensionConfig.id = iframeAttributes.id;
  extension.id = iframeAttributes.id;
  util.extend(iframeAttributes, iframeUtils.optionsToAttributes(extension.options));
  return {
    iframeAttributes,
    extension
  }
}

function extensionConfigSanitizer(extension) {
  let url = extension.url;

  if (
    getBooleanFeatureFlag('platform.design-system-team.color-mode-in-acjs-url') ||
    getBooleanFeatureFlag('confluence.platform.design-system-team.color-mode-in-acjs-url')
  ) {
    url = addColorModeToUrl(extension.url);
  }

  return {
    addon_key: extension.addon_key,
    key: extension.key,
    url,
    options: extension.options
  };
}

function loadConditionalModules(addonKey) {
  if (addonKey === ADDON_KEY_CODEBARREL) {
    definePerformanceModule();
  }
  defineFeatureFlagModule();
}

/**
 * Takes a URL and appends the active color mode to it as a query parameter called `initialColorMode`.
 *
 * This can be used to apply styles to extensions immediately so as to avoid a flash of unstyled content.
 * @param {string} urlString
 * @returns {string}
 */
function addColorModeToUrl(urlString) {
  const { colorMode } = getGlobalTheme();
  const url = new URL(urlString, document.baseURI);

  if (colorMode) {
    url.searchParams.set('initialColorMode', colorMode);
  }

  return url.toString();
}

export default {
  createSimpleXdmExtension,
  extensionConfigSanitizer
}
