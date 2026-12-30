import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { LEAF_BODY, LEAF_HAPPY_MOUTH } from './Leaf';
import { palette } from './theme';

// Spec 171 (#717): the leaf character of the end screen. The leaf of the logo (`src/Leaf.tsx`) stands up as a body, with
// open eyes that blink, cheeks, the logo's open smile and two small leaves for hands; the right one waves. It is drawn in
// layers of the same 64 x 64 box, so each moving part is a view React Native's `Animated` can turn or squeeze. Only the
// palette's deep green, pale green, gold and off-white (no pink: the cheeks are a thin gold). Only drawn: the end screen
// hides it from VoiceOver.
// Its test IDs start with `praise-`, as the mark's do: `leaf-` is for the leaf of a phrase, which the end screen never
// shows (R-30), and the character shows no state of a phrase.

// Where the eyes and the right shoulder are in the 64 x 64 box: the layers that move turn around these points.
const EYE_Y = 36.3;
const EYE_X = [26.6, 37.4];
const SHOULDER = { x: 47, y: 41 };
// The feet (the stem) end this far below the centre, as a share of the size; a squash keeps them on the ground.
const FEET = 0.4;

// The keyframes of one hop: crouch (wide and low), up in the air (thin and tall), land (wide and low), rest.
const HOP = [
  { t: 0, sx: 1, sy: 1, up: 0 },
  { t: 0.18, sx: 1.16, sy: 0.82, up: 0 },
  { t: 0.5, sx: 0.92, sy: 1.1, up: 1 },
  { t: 0.82, sx: 1.14, sy: 0.84, up: 0 },
];
// The keyframes of one wave of the hand, in degrees: up and back, then out, then rest.
const WAVE = [
  { t: 0, deg: 0 },
  { t: 0.25, deg: -32 },
  { t: 0.75, deg: 24 },
];

// `hop` runs from 0 to `hops`, `hand` from 0 to `hands`, `blink` from 0 to 1 and back; without them the character is still.
export type BuddyMotion = { hop?: Animated.Value; hops: number; lift: number; hand?: Animated.Value; hands: number; blink?: Animated.Value };

export default function LeafBuddy({ size, motion }: { size: number; motion?: BuddyMotion }) {
  const box = { width: size, height: size };
  const at = (x: number, y: number) => ({ left: ((x - 32) / 64) * size, top: ((y - 32) / 64) * size });

  let body: object[] | undefined;
  if (motion?.hop && motion.hops > 0) {
    const frames = Array.from({ length: motion.hops }, (_, k) => HOP.map((f) => ({ ...f, t: k + f.t })))
      .flat()
      .concat({ t: motion.hops, sx: 1, sy: 1, up: 0 });
    const inputRange = frames.map((f) => f.t);
    const lift = motion.lift * size;
    body = [
      { translateY: motion.hop.interpolate({ inputRange, outputRange: frames.map((f) => -f.up * lift + FEET * size * (1 - f.sy)) }) },
      { scaleX: motion.hop.interpolate({ inputRange, outputRange: frames.map((f) => f.sx) }) },
      { scaleY: motion.hop.interpolate({ inputRange, outputRange: frames.map((f) => f.sy) }) },
    ];
  }
  let arm: object[] | undefined;
  if (motion?.hand && motion.hands > 0) {
    const frames = Array.from({ length: motion.hands }, (_, k) => WAVE.map((f) => ({ ...f, t: k + f.t })))
      .flat()
      .concat({ t: motion.hands, deg: 0 });
    arm = [{ rotate: motion.hand.interpolate({ inputRange: frames.map((f) => f.t), outputRange: frames.map((f) => `${f.deg}deg`) }) }];
  }
  const eyes = motion?.blink ? [{ scaleY: motion.blink.interpolate({ inputRange: [0, 1], outputRange: [1, 0.1] }) }] : undefined;

  return (
    <View testID="praise-buddy" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={box}>
      <Animated.View testID="praise-buddy-body" style={[StyleSheet.absoluteFill, body ? { transform: body } : null]}>
        <Svg testID="praise-buddy-drawing" width={size} height={size} viewBox="0 0 64 64" style={StyleSheet.absoluteFill}>
          {/* The feet: the stem of the leaf. */}
          <Path d="M32 52V58" stroke={palette.leafDeep} strokeWidth={2.4} strokeLinecap="round" fill="none" />
          {/* The left hand, a small leaf hanging down and out. */}
          <G transform="translate(17 41) rotate(-140) scale(0.3) translate(-24 -43)">
            <Path testID="praise-buddy-hand" d={LEAF_BODY} fill={palette.leafDeep} />
          </G>
          {/* The body: the leaf of the logo standing up, pale green with a deep green line, its vein at the tip. */}
          <G transform="translate(32 33) scale(0.95) translate(-24 -23)">
            <Path testID="praise-buddy-leaf" d={LEAF_BODY} fill={palette.leafTurning} stroke={palette.leafDeep} strokeWidth={2.4} strokeLinejoin="round" />
            <Path d="M24 6V11" stroke={palette.leafDeep} strokeWidth={1.6} strokeLinecap="round" opacity={0.5} fill="none" />
            <G transform="translate(24 29) scale(0.82) translate(-24 -28)">
              <Path testID="praise-buddy-mouth" d={LEAF_HAPPY_MOUTH} fill={palette.leafDeep} />
            </G>
          </G>
          {/* The cheeks: a thin gold, not pink (pink is not in the palette of spec 148). */}
          <Circle testID="praise-buddy-cheek" cx={21.5} cy={41.5} r={3} fill={palette.gold} opacity={0.4} />
          <Circle testID="praise-buddy-cheek" cx={42.5} cy={41.5} r={3} fill={palette.gold} opacity={0.4} />
        </Svg>
        {/* The eyes, a layer centred on their line, so a blink narrows them where they are. */}
        <Animated.View testID="praise-buddy-eyes" style={[styles.layer, box, at(32, EYE_Y), eyes ? { transform: eyes } : null]}>
          <Svg width={size} height={size} viewBox="0 0 64 64">
            {EYE_X.map((x) => (
              <G key={x}>
                <Path testID="praise-buddy-eye" d={`M${x - 2.4} 32a2.4 3.1 0 1 0 4.8 0a2.4 3.1 0 1 0 -4.8 0Z`} fill={palette.leafDeep} />
                <Circle cx={x + 0.8} cy={30.9} r={0.9} fill={palette.ground} />
              </G>
            ))}
          </Svg>
        </Animated.View>
        {/* The right hand, a layer centred on the shoulder, so a wave turns the hand around it. */}
        <Animated.View testID="praise-buddy-arm" style={[styles.layer, box, at(SHOULDER.x, SHOULDER.y), arm ? { transform: arm } : null]}>
          <Svg width={size} height={size} viewBox="0 0 64 64">
            <G transform="translate(32 32) rotate(40) scale(0.3) translate(-24 -43)">
              <Path testID="praise-buddy-hand" d={LEAF_BODY} fill={palette.leafDeep} />
            </G>
          </Svg>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute' },
});
