import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import App from './App';
import { FONT_FILES } from './fonts';

// The launch screen stays until the fonts are loaded (spec 190), so no text is drawn before its font is there.
void SplashScreen.preventAutoHideAsync();

export default function Root() {
  const [loaded, error] = useFonts(FONT_FILES);
  // A font that cannot be loaded does not keep the app closed: its text falls back to the system typeface.
  const ready = loaded || error !== null;
  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);
  return ready ? <App /> : null;
}
