import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { palette } from './theme';

const root = join(__dirname, '..');
const { expo } = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8'));

describe('app.json', () => {
  it('the launch screen is the leaf on the ground colour', () => {
    expect(expo.plugins).toHaveLength(2);
    const splash = expo.plugins.find(
      (p: unknown) => Array.isArray(p) && p[0] === 'expo-splash-screen',
    );
    expect(splash).toEqual([
      'expo-splash-screen',
      { backgroundColor: '#1E1B4B', image: './assets/splash-icon.png', imageWidth: 160 },
    ]);
    expect(splash[1].backgroundColor).toBe(palette.ground);
    const font = expo.plugins.find((p: unknown) => Array.isArray(p) && p[0] === 'expo-font');
    expect(font).toEqual([
      'expo-font',
      {
        fonts: [
          './node_modules/@expo-google-fonts/zen-maru-gothic/700Bold/ZenMaruGothic_700Bold.ttf',
          './node_modules/@expo-google-fonts/zen-maru-gothic/900Black/ZenMaruGothic_900Black.ttf',
        ],
      },
    ]);
  });

  it('the icons point at the images in assets', () => {
    const adaptive = expo.android.adaptiveIcon;
    expect(expo.icon).toBe('./assets/icon.png');
    expect(adaptive.foregroundImage).toBe('./assets/android-icon-foreground.png');
    expect(adaptive.backgroundImage).toBe('./assets/android-icon-background.png');
    expect(adaptive.monochromeImage).toBe('./assets/android-icon-monochrome.png');
    expect(adaptive.backgroundColor).toBe('#1E1B4B');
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
