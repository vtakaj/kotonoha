import Svg, { Circle, G, Path } from 'react-native-svg';
import { LEAF_BODY, LEAF_HAPPY_EYES, LEAF_HAPPY_MOUTH } from './Leaf';
import { palette } from './theme';

// Spec 169 (#709): the mark of a finished day, drawn in place of the 🎉 emoji of spec 167, which looked different on
// iPhone and Android and outside the palette of spec 148. It is the app icon made small: the off-white leaf with the
// happy face on a deep green disc, and three gold sparkles around it. Only drawn: whoever shows it names it (home) or
// hides it (the end screen).

// A four-pointed sparkle around (x, y), r from the centre to a point; the sides curve in.
const sparklePath = (x: number, y: number, r: number) => {
  const k = r * 0.16;
  return `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`;
};

export default function PraiseMark({ size }: { size: number }) {
  return (
    <Svg
      testID="praise-mark"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Circle testID="praise-disc" cx={24} cy={26} r={17} fill={palette.leafDeep} />
      {/* The leaf of the logo, a little over half its size, so it sits inside the disc as it sits on the icon. */}
      <G transform="translate(24 26) scale(0.6) translate(-24 -25)">
        <G transform="rotate(28 24 26)">
          <Path d="M24 43V47.5" stroke={palette.ground} strokeWidth={2.4} strokeLinecap="round" fill="none" />
          <Path testID="praise-leaf" d={LEAF_BODY} fill={palette.ground} />
          <Path d="M24 6V11" stroke={palette.leafTurning} strokeWidth={2} strokeLinecap="round" fill="none" />
        </G>
        <G transform="translate(24 29) scale(0.82) translate(-24 -28)">
          <Path d={LEAF_HAPPY_EYES} stroke={palette.leafDeep} strokeWidth={2.4} strokeLinecap="round" fill="none" />
          <Path d={LEAF_HAPPY_MOUTH} fill={palette.leafDeep} />
        </G>
      </G>
      <Path testID="praise-sparkle" d={sparklePath(40.5, 8.5, 6.5)} fill={palette.gold} />
      <Path testID="praise-sparkle" d={sparklePath(8, 12, 3.5)} fill={palette.gold} />
      <Path testID="praise-sparkle" d={sparklePath(43.5, 36, 3)} fill={palette.gold} />
    </Svg>
  );
}

export type PieceKind = 'leaf' | 'sparkle';

// A piece of the fireworks of the end screen: a small leaf of the same outline, or a gold sparkle. 12 x 12 points.
export function PraisePiece({ kind, colour }: { kind: PieceKind; colour: string }) {
  return (
    <Svg testID={`praise-piece-${kind}`} width={12} height={12} viewBox="0 0 12 12" accessible={false}>
      {kind === 'leaf' ? (
        <G transform="translate(6 6) scale(0.24) translate(-24 -23)">
          <Path d={LEAF_BODY} fill={colour} />
        </G>
      ) : (
        <Path d={sparklePath(6, 6, 6)} fill={colour} />
      )}
    </Svg>
  );
}
