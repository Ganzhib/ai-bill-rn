const { withAndroidManifest } = require('expo/config-plugins');

/**
 * Config plugin to enable cleartext (HTTP) traffic for Android
 * This is required for Android 9+ which blocks cleartext traffic by default
 */
const withCleartextTraffic = (config) => {
  return withAndroidManifest(config, (config) => {
    const androidManifest = config.modResults;
    
    // Find the <application> tag
    const application = androidManifest.manifest.application?.[0];
    
    if (application) {
      // Set usesCleartextTraffic to true
      if (!application.$) {
        application.$ = {};
      }
      application.$['android:usesCleartextTraffic'] = 'true';
    }
    
    return config;
  });
};

module.exports = withCleartextTraffic;

