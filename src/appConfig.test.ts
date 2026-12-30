import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { palette } from './theme';

const root = join(__dirname, '..');
const { expo } = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8'));

const SHARE_PLUGIN = [
  'expo-share-intent',
  {
    iosActivationRules: { NSExtensionActivationSupportsText: true, NSExtensionActivationSupportsWebURLWithMaxCount: 1 },
    androidIntentFilters: ['text/*'],
  },
];

// Spec 188: no channel of the green is more than 8 away from the deep green of v1.0. Spec 213 (#847): the accent is the
// blue of v2, so the green is held to leafDeep, the deep green the leaf keeps; the icon spec of #847 redraws them.
const nearLeafDeep = (hex: string) =>
  [1, 3, 5].every((i) => Math.abs(parseInt(hex.slice(i, i + 2), 16) - parseInt(palette.leafDeep.slice(i, i + 2), 16)) <= 8);
const splashGreen = () =>
  expo.plugins.find((p: unknown) => Array.isArray(p) && p[0] === 'expo-splash-screen')[1].backgroundColor;

describe('app.json', () => {
  it('the launch screen is the leaf on the deep green of the icon', () => {
    const splash = expo.plugins.find(
      (p: unknown) => Array.isArray(p) && p[0] === 'expo-splash-screen',
    );
    expect(splash).toEqual([
      'expo-splash-screen',
      { backgroundColor: '#1F5A44', image: './assets/splash-icon.png', imageWidth: 160 },
    ]);
    // Spec 156: the launch screen stands on the deep green of the icon (decision 003). Spec 188: the icon images and
    // app.json keep the green of spec 156. Spec 213: it is no longer the accent (blue) but the deep green of the leaf.
    expect(nearLeafDeep(splash[1].backgroundColor)).toBe(true);
  });

  it('the app is called Hitokotome', () => {
    expect(expo.name).toBe('Hitokotome');
    expect(expo.slug).toBe('kotonoha');
    expect(expo.ios.bundleIdentifier).toBe('com.vtakaj.kotonoha');
    expect(expo.android.package).toBe('com.vtakaj.kotonoha');
  });

  it('the fonts are Noto Sans JP and Inter of @expo-google-fonts, loaded at launch: no expo-font plugin (spec 190)', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    expect(Object.keys(pkg.dependencies).filter((d) => d.startsWith('@expo-google-fonts/'))).toEqual(['@expo-google-fonts/inter', '@expo-google-fonts/noto-sans-jp']);
    expect(expo.plugins.some((p: unknown) => p === 'expo-font' || (Array.isArray(p) && p[0] === 'expo-font'))).toBe(false);
    expect(readFileSync(join(root, 'app.json'), 'utf8')).not.toMatch(/m-plus-rounded|zen-maru-gothic/);
  });

  it('no font file and no other font package: app.json names no .ttf or .otf, and no dependency but expo-font and the two font packages has font in its name (spec 190)', () => {
    expect(readFileSync(join(root, 'app.json'), 'utf8')).not.toMatch(/\.(ttf|otf)\b/i);
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    const all = [...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})];
    const fontPackages = ['expo-font', '@expo-google-fonts/inter', '@expo-google-fonts/noto-sans-jp'];
    expect(all.filter((d) => /font/i.test(d) && !fontPackages.includes(d))).toEqual([]);
  });

  it('the iOS release settings are set for TestFlight', () => {
    expect(expo.version).toMatch(/^[0-9]+\.[0-9]+\.[0-9]+$/);
    expect(expo.ios.buildNumber).toMatch(/^[1-9][0-9]*$/);
    expect(expo.ios.config.usesNonExemptEncryption).toBe(false);
    expect(expo.ios.bundleIdentifier).toBe('com.vtakaj.kotonoha');
  });

  it('the export options upload to App Store Connect without a team ID', () => {
    const text = readFileSync(join(root, 'release/ios-export-options.plist'), 'utf8');
    const value = (key: string) =>
      new RegExp(`<key>${key}</key>\\s*<string>([^<]*)</string>`).exec(text)?.[1];
    expect(value('method')).toBe('app-store-connect');
    expect(value('destination')).toBe('upload');
    expect(value('signingStyle')).toBe('automatic');
    expect(text).not.toContain('teamID');
  });

  it('the Android release settings are set for Google Play', () => {
    expect(Number.isInteger(expo.android.versionCode) && expo.android.versionCode > 0).toBe(true);
    expect(expo.android.package).toBe('com.vtakaj.kotonoha');
    expect(expo.version).toMatch(/^[0-9]+\.[0-9]+\.[0-9]+$/);
  });

  it('the release signing plugin is the last plugin and the others are unchanged', () => {
    expect(expo.plugins[expo.plugins.length - 1]).toBe('./plugins/with-release-signing');
    expect(expo.plugins.slice(0, -1)).toEqual([
      [
        'expo-splash-screen',
        { backgroundColor: '#1F5A44', image: './assets/splash-icon.png', imageWidth: 160 },
      ],
      ['expo-notifications', { enableRemoteNotifications: false }],
      SHARE_PLUGIN,
    ]);
  });

  // R-34 (#390): text and URLs only, from the share sheet of iOS (a Share Extension) and the share menu of Android
  // (an intent filter on the main activity). The extension hands the text over through the app's URL scheme.
  it('the share menu adds a phrase: expo-share-intent takes text and URLs, and the app has its URL scheme', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    expect(pkg.dependencies['expo-share-intent']).toBeDefined();
    const plugin = expo.plugins.find((p: unknown) => Array.isArray(p) && p[0] === 'expo-share-intent');
    expect(plugin).toEqual(SHARE_PLUGIN);
    expect(expo.plugins.indexOf(plugin)).toBe(expo.plugins.length - 2);
    expect(expo.scheme).toBe('kotonoha');
    // No team of the developer account is written into the repository.
    expect(readFileSync(join(root, 'app.json'), 'utf8')).not.toMatch(/appleTeamId|DEVELOPMENT_TEAM/);
  });

  // Listed only to turn off what push needs: installed and not listed, prebuild applies the plugin with remote
  // notifications on, which adds the aps-environment entitlement. The daily notification is local (R-35).
  it('notifications are local only: the expo-notifications plugin has remote notifications off', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    expect(pkg.dependencies['expo-notifications']).toBeDefined();
    const plugin = expo.plugins.find((p: unknown) => Array.isArray(p) && p[0] === 'expo-notifications');
    expect(plugin).toEqual(['expo-notifications', { enableRemoteNotifications: false }]);
    expect(expo.ios.entitlements?.['aps-environment']).toBeUndefined();
  });

  it('the icon images are the prepared ones', () => {
    const names = [
      'icon.png',
      'android-icon-foreground.png',
      'android-icon-monochrome.png',
      'android-icon-background.png',
      'splash-icon.png',
    ];
    // One list, so that a failure names the image that differs.
    const result = names.map((name) => ({
      name,
      equal: readFileSync(join(root, 'assets', name)).equals(
        readFileSync(join(root, 'specs/assets/156', name)),
      ),
    }));
    expect(result).toEqual(names.map((name) => ({ name, equal: true })));
  });

  it('the icons point at the images in assets', () => {
    const adaptive = expo.android.adaptiveIcon;
    expect(expo.icon).toBe('./assets/icon.png');
    expect(adaptive.foregroundImage).toBe('./assets/android-icon-foreground.png');
    expect(adaptive.backgroundImage).toBe('./assets/android-icon-background.png');
    expect(adaptive.monochromeImage).toBe('./assets/android-icon-monochrome.png');
    expect(adaptive.backgroundColor).toBe('#1F5A44');
    // Spec 156: the Android icon stands on the same deep green as the icon and the launch screen (spec 188: near the
    // accent; spec 213: near leafDeep, as the accent is blue).
    expect(adaptive.backgroundColor).toBe(splashGreen());
    expect(nearLeafDeep(adaptive.backgroundColor)).toBe(true);
    for (const path of [
      expo.icon,
      adaptive.foregroundImage,
      adaptive.backgroundImage,
      adaptive.monochromeImage,
      './assets/splash-icon.png',
    ]) {
      expect(existsSync(join(root, path))).toBe(true);
    }
  });
});
