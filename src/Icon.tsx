import Svg, { Circle, G, Path } from 'react-native-svg';
import { palette } from './theme';

export type IconName = 'pencil' | 'plus' | 'play' | 'refresh' | 'speaker' | 'door' | 'gear' | 'back' | 'chevron' | 'trash' | 'tag' | 'book' | 'home' | 'calendar' | 'clock' | 'bubble';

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
      {name === 'refresh' ? (
        <G stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M20 12a8 8 0 1 1-2.34-5.66" />
          <Path d="M20 4v5h-5" />
        </G>
      ) : null}
      {name === 'speaker' ? (
        <G stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M4 9h4l5-4v14l-5-4H4z" />
          <Path d="M16.5 9a4 4 0 0 1 0 6" />
          <Path d="M19 6.5a8 8 0 0 1 0 11" />
        </G>
      ) : null}
      {name === 'door' ? (
        <G stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M11 4H5v16h6" />
          <Path d="M15 8l4 4-4 4" />
          <Path d="M19 12H10" />
        </G>
      ) : null}
      {name === 'gear' ? (
        <G stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M18.99 10.29 L21.52 10.76 L21.52 13.24 L18.99 13.71 L18.16 15.74 L19.61 17.85 L17.85 19.61 L15.74 18.16 L13.71 18.99 L13.24 21.52 L10.76 21.52 L10.29 18.99 L8.26 18.16 L6.15 19.61 L4.39 17.85 L5.84 15.74 L5.01 13.71 L2.48 13.24 L2.48 10.76 L5.01 10.29 L5.84 8.26 L4.39 6.15 L6.15 4.39 L8.26 5.84 L10.29 5.01 L10.76 2.48 L13.24 2.48 L13.71 5.01 L15.74 5.84 L17.85 4.39 L19.61 6.15 L18.16 8.26Z" />
          <Circle cx={12} cy={12} r={3} />
        </G>
      ) : null}
      {name === 'back' ? (
        <G stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M15 5l-7 7 7 7" />
        </G>
      ) : null}
      {name === 'chevron' ? (
        <G stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M9 5l7 7-7 7" />
        </G>
      ) : null}
      {name === 'trash' ? (
        <G stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M4 7h16" />
          <Path d="M9 7V4h6v3" />
          <Path d="M6 7l1 13h10l1-13" />
          <Path d="M10 11v5M14 11v5" />
        </G>
      ) : null}
      {name === 'tag' ? (
        <G stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M3 12V4h8l10 10-8 8z" />
          <Circle cx={7.5} cy={8.5} r={1.5} />
        </G>
      ) : null}
      {name === 'book' ? (
        <G stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z" />
          <Path d="M12 6.5v13" />
        </G>
      ) : null}
      {name === 'home' ? (
        <G stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M4 11l8-7 8 7" />
          <Path d="M6 9.5V20h12V9.5" />
          <Path d="M10 20v-5h4v5" />
        </G>
      ) : null}
      {name === 'calendar' ? (
        <G stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M6.5 5.5h11a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18V8a2.5 2.5 0 0 1 2.5-2.5z" />
          <Path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
        </G>
      ) : null}
      {name === 'clock' ? (
        <G stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Circle cx={12} cy={13} r={8} />
          <Path d="M12 9v4l2.5 2M9 2h6" />
        </G>
      ) : null}
      {/* Spec 163 (#604): a speech bubble, for 質問に答える (answering in one's own words). */}
      {name === 'bubble' ? (
        <G stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <Path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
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
