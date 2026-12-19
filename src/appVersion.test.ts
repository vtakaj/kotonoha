import { readFileSync } from 'fs';
import { join } from 'path';
import { versionLabel } from './appVersion';

const { expo } = JSON.parse(readFileSync(join(__dirname, '..', 'app.json'), 'utf8'));

test('the label names the version and the build of each platform', () => {
  expect(versionLabel('ios')).toBe(`バージョン ${expo.version}（ビルド ${expo.ios.buildNumber}）`);
  expect(versionLabel('android')).toBe(`バージョン ${expo.version}（ビルド ${expo.android.versionCode}）`);
  expect(versionLabel('web')).toBe(`バージョン ${expo.version}`);
});
