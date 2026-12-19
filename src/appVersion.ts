import app from '../app.json';

export function versionLabel(os: string): string {
  const { version, ios, android } = app.expo;
  const base = `バージョン ${version}`;
  if (os === 'ios') return `${base}（ビルド ${ios.buildNumber}）`;
  if (os === 'android') return `${base}（ビルド ${android.versionCode}）`;
  return base;
}
