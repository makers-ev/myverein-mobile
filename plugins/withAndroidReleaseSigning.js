// Re-injects the Android release signingConfig into android/app/build.gradle on every prebuild.
// `expo prebuild --clean` regenerates android/ from the template, whose release buildType is signed with the DEBUG key,
// which Google Play rejects ("signed in debug mode"). The Jenkins build passes the real keystore as
// -PMYAPP_UPLOAD_STORE_FILE / _STORE_PASSWORD / _KEY_ALIAS / _KEY_PASSWORD (see Jenkinsfile).
const { withAppBuildGradle } = require('expo/config-plugins');

const RELEASE_SIGNING = `
        release {
            if (project.hasProperty('MYAPP_UPLOAD_STORE_FILE')) {
                storeFile file(MYAPP_UPLOAD_STORE_FILE)
                storePassword MYAPP_UPLOAD_STORE_PASSWORD
                keyAlias MYAPP_UPLOAD_KEY_ALIAS
                keyPassword MYAPP_UPLOAD_KEY_PASSWORD
            } else if (System.getenv('CI') == 'true') {
                throw new GradleException('MYAPP_UPLOAD_* release signing properties are missing in CI: refusing to sign with the debug key.')
            }
        }`;

module.exports = function withAndroidReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') {
      throw new Error('withAndroidReleaseSigning: android/app/build.gradle is not Groovy');
    }
    let src = cfg.modResults.contents;
    if (src.includes('MYAPP_UPLOAD_STORE_FILE')) return cfg; // already injected

    const withSigning = src.replace(/signingConfigs\s*\{/, (m) => `${m}${RELEASE_SIGNING}`);
    if (withSigning === src) throw new Error('withAndroidReleaseSigning: signingConfigs block not found');

    const withRelease = withSigning.replace(
      /(buildTypes\s*\{[\s\S]*?\n\s+release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/,
      "$1signingConfig project.hasProperty('MYAPP_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug",
    );
    if (withRelease === withSigning) throw new Error('withAndroidReleaseSigning: release buildType signingConfig not found');

    cfg.modResults.contents = withRelease;
    return cfg;
  });
};
