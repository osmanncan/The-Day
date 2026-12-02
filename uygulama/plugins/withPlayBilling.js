const { AndroidConfig, withAndroidManifest } = require('expo/config-plugins');

module.exports = config => withAndroidManifest(config, config => {
  // A Google Play purchase can temporarily leave the app for bank verification.
  AndroidConfig.Manifest.getMainActivityOrThrow(config.modResults).$['android:launchMode'] = 'singleTop';
  return config;
});
