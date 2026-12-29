import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { NotoSansJP_400Regular } from '@expo-google-fonts/noto-sans-jp/400Regular';
import { NotoSansJP_600SemiBold } from '@expo-google-fonts/noto-sans-jp/600SemiBold';
import { typography } from './design-system/tokens/typography';

// The four font files of the design system (spec 190), under the names the styles use. Each weight is imported on its
// own, so only these two weights of each family are bundled.
export const FONT_FILES = {
  [typography.family.ja.regular]: NotoSansJP_400Regular,
  [typography.family.ja.semibold]: NotoSansJP_600SemiBold,
  [typography.family.en.regular]: Inter_400Regular,
  [typography.family.en.semibold]: Inter_600SemiBold,
};
