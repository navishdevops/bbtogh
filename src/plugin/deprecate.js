import AP from '@atlassian/@atlassian/simple-xdm/combined';

export default function (fn, name, alternate, sinceVersion) {
  let called = false;
  return (...args) => {
    if (!called && typeof console !== 'undefined' && console.warn) {
      called = true;
      console.warn(`DEPRECATED API - ${name} has been deprecated ${sinceVersion ? `since ACJS ${sinceVersion}` : 'in ACJS'}` +
        ` and will be removed in a future release. ${ alternate ? `Use ${alternate} instead.` : 'No alternative will be provided.' }`);
      if(AP._analytics) {
        AP._analytics.trackDeprecatedMethodUsed(name);
      }
    }
    return fn(...args);
  };
};
