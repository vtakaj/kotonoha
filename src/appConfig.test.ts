import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { palette } from './theme';

const root = join(__dirname, '..');
const { expo } = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8'));

const FONT_FILES = [
  './node_modules/@expo-google-fonts/m-plus-rounded-1c/500Medium/MPLUSRounded1c_500Medium.ttf',
  './node_modules/@expo-google-fonts/m-plus-rounded-1c/800ExtraBold/MPLUSRounded1c_800ExtraBold.ttf',
];

describe('app.json', () => {
  it('the launch screen is the leaf on the ground colour', () => {
    const splash = expo.plugins.find(
      (p: unknown) => Array.isArray(p) && p[0] === 'expo-splash-screen',
    );
    expect(splash).toEqual([
      'expo-splash-screen',
      { backgroundColor: '#F3F5F9', image: './assets/splash-icon.png', imageWidth: 160 },
    ]);
    expect(splash[1].backgroundColor).toBe(palette.ground);
    const font = expo.plugins.find((p: unknown) => Array.isArray(p) && p[0] === 'expo-font');
    expect(font).toEqual(['expo-font', { fonts: FONT_FILES }]);
    for (const file of FONT_FILES) expect(existsSync(join(root, file))).toBe(true);
  });

  it('the app is called Hitokotome', () => {
    expect(expo.name).toBe('Hitokotome');
    expect(expo.slug).toBe('kotonoha');
    expect(expo.ios.bundleIdentifier).toBe('com.vtakaj.kotonoha');
    expect(expo.android.package).toBe('com.vtakaj.kotonoha');
  });

  it('the font package is M PLUS Rounded 1c and not Zen Maru Gothic', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    expect(pkg.dependencies['@expo-google-fonts/m-plus-rounded-1c']).toMatch(/^\^?0\.4\.4$/);
    expect(pkg.dependencies['@expo-google-fonts/zen-maru-gothic']).toBeUndefined();
    expect(readFileSync(join(root, 'app.json'), 'utf8')).not.toContain('zen-maru-gothic');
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
        'expo-font',
        {
          fonts: FONT_FILES,
        },
      ],
      [
        'expo-splash-screen',
        { backgroundColor: '#F3F5F9', image: './assets/splash-icon.png', imageWidth: 160 },
      ],
    ]);
  });

  it('the icon images are the prepared ones', () => {
    const names = [
      'icon.png',
      'android-icon-foreground.png',
      'android-icon-monochrome.png',
      'splash-icon.png',
    ];
    // One list, so that a failure names the image that differs.
    const result = names.map((name) => ({
      name,
      equal: readFileSync(join(root, 'assets', name)).equals(
        readFileSync(join(root, 'specs/assets/039', name)),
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
    expect(adaptive.backgroundColor).toBe('#FFD84D');
    expect(adaptive.backgroundColor).toBe(palette.sticker1);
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
