import Svg, { G, Path } from 'react-native-svg';
import { palette } from './theme';

export type IconName = 'pencil' | 'plus' | 'play';

// The paths are those of design/kit.js, on a 24 x 24 view box.
export default function Icon({ name, size = 20, color = palette.text }: { name: IconName; size?: number; color?: string }) {
  return (
    <Svg
      testID={`icon-${name}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {name === 'pencil' ? (
        <G stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M4 20l1-4L16 5l3 3L8 19z" />
          <Path d="M14 7l3 3" />
        </G>
      ) : null}
      {name === 'plus' ? (
        <G stroke={color} strokeWidth={2.4} strokeLinecap="round" fill="none">
          <Path d="M12 5v14M5 12h14" />
        </G>
      ) : null}
      {name === 'play' ? (
        <Path
          d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"
          fill={color}
          stroke={color}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      ) : null}
    </Svg>
  );
}
