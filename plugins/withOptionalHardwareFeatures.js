const { withAndroidManifest } = require('@expo/config-plugins');

// Permissions/screenOrientation imply these features as required; declare them optional
// so Play Console doesn't filter out devices without them.
const OPTIONAL_FEATURES = ['android.hardware.screen.portrait', 'android.hardware.wifi'];

module.exports = (config) =>
  withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    const features = (manifest['uses-feature'] ??= []);
    for (const name of OPTIONAL_FEATURES) {
      if (!features.some((f) => f.$['android:name'] === name)) {
        features.push({ $: { 'android:name': name, 'android:required': 'false' } });
      }
    }
    return cfg;
  });
