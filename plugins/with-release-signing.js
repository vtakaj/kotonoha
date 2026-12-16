const { withAppBuildGradle } = require('expo/config-plugins');

const NAME = 'with-release-signing';
const STORE_FILE = 'kotonohaUploadStoreFile';
const OTHERS = ['kotonohaUploadStorePassword', 'kotonohaUploadKeyAlias', 'kotonohaUploadKeyPassword'];

const DEBUG_SIGNING = 'signingConfig signingConfigs.debug';
const RELEASE_SIGNING = `signingConfig findProperty('${STORE_FILE}') ? signingConfigs.release : signingConfigs.debug`;

const RELEASE_CONFIG = `        release {
            if (findProperty('${STORE_FILE}')) {
                ${JSON.stringify(OTHERS).replace(/"/g, "'").replace(/,/g, ', ')}.each { name ->
                    if (!findProperty(name)) {
                        throw new GradleException("\${name} is not set, but ${STORE_FILE} is. Set all four kotonohaUpload* properties.")
                    }
                }
                storeFile file(findProperty('${STORE_FILE}'))
                storePassword findProperty('${OTHERS[0]}')
                keyAlias findProperty('${OTHERS[1]}')
                keyPassword findProperty('${OTHERS[2]}')
            }
        }
`;

const fail = (what) => {
  throw new Error(
    `${NAME}: ${what}. The generated android/app/build.gradle is not in the shape this plugin expects; refusing to write a build that would sign with the debug key.`,
  );
};

// Returns the index just after the closing brace of the block whose opening brace is at `open`.
const closeOf = (text, open) => {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth++;
    if (text[i] === '}' && --depth === 0) return i + 1;
  }
  return -1;
};

const findBlock = (text, name, from, to) => {
  const re = new RegExp(`^[ \\t]*${name} \\{`, 'm');
  const sub = text.slice(from, to);
  const m = re.exec(sub);
  if (!m) return null;
  const start = from + m.index;
  const open = from + m.index + m[0].length - 1;
  const end = closeOf(text, open);
  return end < 0 ? null : { start, open, end };
};

// Pure: takes the text of the generated build.gradle and returns the text that signs the release build type
// with the owner's upload key when it is given, and with the debug key otherwise.
const patchBuildGradle = (text) => {
  if (text.includes(RELEASE_SIGNING)) return text;

  const signing = findBlock(text, 'signingConfigs', 0, text.length);
  if (!signing) fail('no signingConfigs block');
  if (!findBlock(text, 'debug', signing.start, signing.end)) fail('no debug entry in signingConfigs');
  if (findBlock(text, 'release', signing.start, signing.end)) fail('signingConfigs already has a release entry');

  const types = findBlock(text, 'buildTypes', 0, text.length);
  if (!types) fail('no buildTypes block');
  const release = findBlock(text, 'release', types.start, types.end);
  if (!release) fail('no release build type');
  const at = text.indexOf(DEBUG_SIGNING, release.open);
  if (at < 0 || at > release.end) fail('the release build type does not sign with signingConfigs.debug');

  // Edit the later block first so the earlier offsets stay valid.
  let out = text.slice(0, at) + RELEASE_SIGNING + text.slice(at + DEBUG_SIGNING.length);
  const lineStart = out.lastIndexOf('\n', signing.end - 1) + 1;
  out = out.slice(0, lineStart) + RELEASE_CONFIG + out.slice(lineStart);
  return out;
};

const withReleaseSigning = (config) =>
  withAppBuildGradle(config, (cfg) => {
    cfg.modResults.contents = patchBuildGradle(cfg.modResults.contents);
    return cfg;
  });

module.exports = withReleaseSigning;
module.exports.patchBuildGradle = patchBuildGradle;
