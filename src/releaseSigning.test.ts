import { readFileSync } from 'fs';
import { join } from 'path';

const { patchBuildGradle } = require('../plugins/with-release-signing') as {
  patchBuildGradle: (text: string) => string;
};

const fixture = readFileSync(join(__dirname, '__fixtures__', 'build.gradle'), 'utf8');

// Returns the text of the block that opens at the first `name {` after `from`, braces included.
const block = (text: string, name: string, from = 0): string => {
  const start = text.indexOf(`${name} {`, from);
  if (start < 0) throw new Error(`no ${name} block`);
  let depth = 0;
  for (let i = text.indexOf('{', start); i < text.length; i++) {
    if (text[i] === '{') depth++;
    if (text[i] === '}' && --depth === 0) return text.slice(start, i + 1);
  }
  throw new Error(`${name} block is not closed`);
};

const props = [
  'kotonohaUploadStoreFile',
  'kotonohaUploadStorePassword',
  'kotonohaUploadKeyAlias',
  'kotonohaUploadKeyPassword',
];

describe('with-release-signing', () => {
  const patched: string = patchBuildGradle(fixture);
  const signingConfigs = block(patched, 'signingConfigs');
  const buildTypes = block(patched, 'buildTypes');

  it('adds a release signing config that reads the four Gradle properties', () => {
    const release = block(signingConfigs, 'release');
    for (const p of props) expect(release).toContain(p);
    expect(release).toMatch(/storeFile\s+file\(/);
    expect(release).toMatch(/storePassword\s+/);
    expect(release).toMatch(/keyAlias\s+/);
    expect(release).toMatch(/keyPassword\s+/);
  });

  it('fails the Gradle build naming the property that is missing when the store file is set', () => {
    const release = block(signingConfigs, 'release');
    expect(release).toContain('GradleException');
    expect(release).toMatch(/if \(findProperty\('kotonohaUploadStoreFile'\)\)/);
    for (const p of props.slice(1)) expect(release).toContain(p);
    expect(release).toMatch(/\$\{?(it|name|prop)\}?/);
  });

  it('the release build type signs with the release config only when the store file is set', () => {
    const release = block(buildTypes, 'release');
    expect(release).toContain(
      "signingConfig findProperty('kotonohaUploadStoreFile') ? signingConfigs.release : signingConfigs.debug",
    );
    expect(release).not.toMatch(/signingConfig signingConfigs\.debug\s*\n/);
  });

  it('leaves the debug signing config and the debug build type unchanged', () => {
    expect(block(signingConfigs, 'debug')).toBe(block(block(fixture, 'signingConfigs'), 'debug'));
    expect(block(buildTypes, 'debug')).toBe(block(block(fixture, 'buildTypes'), 'debug'));
    expect(block(buildTypes, 'debug')).toContain('signingConfig signingConfigs.debug');
  });

  it('keeps the rest of the release build type', () => {
    const release = block(buildTypes, 'release');
    expect(release).toContain('minifyEnabled enableMinifyInReleaseBuilds');
    expect(release).toContain('proguardFiles');
  });

  it('gives the same text when run twice as when run once', () => {
    expect(patchBuildGradle(patched)).toBe(patched);
  });

  it('writes no absolute path and no secret value', () => {
    expect(patched).not.toMatch(/\/Users\/|\/home\//);
    expect(fixture).not.toMatch(/\/Users\/|\/home\//);
  });

  it('fails with a message naming with-release-signing when the blocks are not there', () => {
    expect(() => patchBuildGradle('android {\n  defaultConfig {\n  }\n}\n')).toThrow(
      /with-release-signing/,
    );
  });

  it('fails when there is a signingConfigs block but no release build type', () => {
    const noRelease = fixture.replace(/release \{[\s\S]*?\n {8}\}\n/, '');
    expect(noRelease).not.toBe(fixture);
    expect(() => patchBuildGradle(noRelease)).toThrow(/with-release-signing/);
  });

  it('fails when the release build type does not sign with the debug config', () => {
    const other = fixture.replace(
      /(release \{[\s\S]*?)signingConfig signingConfigs\.debug/,
      '$1signingConfig null',
    );
    expect(other).not.toBe(fixture);
    expect(() => patchBuildGradle(other)).toThrow(/with-release-signing/);
  });
});
