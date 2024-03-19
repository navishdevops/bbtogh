/* global fn */
AJS.LayerManager = {
  global: {
    getTopLayer: fn().mockImplementation(() => $('body > *')),
  },
};
