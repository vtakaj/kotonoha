import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import {
  BLINK_AT_MS,
  BLINK_MS,
  CELEBRATIONS,
  HAND_MS,
  HOP_MS,
  POP_MS,
  SPARK_MS,
  SPARK_START_MS,
  WAVE_GAP_MS,
  type CelebrationSize,
} from './celebrationSizes';
import LeafBuddy from './LeafBuddy';
import { PraisePiece, type PieceKind } from './PraiseMark';
import { useReduceMotion } from './reduceMotion';
import { palette } from './theme';

// Spec 169 (#709): the pieces of a burst take these in turn: a gold sparkle, a deep green leaf, a gold sparkle, a pale
// green leaf. 12 and 16 pieces are whole rounds, so a burst is half sparkles and half leaves.
const PIECES: { kind: PieceKind; colour: string }[] = [
  { kind: 'sparkle', colour: palette.gold },
  { kind: 'leaf', colour: palette.leafDeep },
  { kind: 'sparkle', colour: palette.gold },
  { kind: 'leaf', colour: palette.leafTurning },
];

// Spec 167 (#698): the praise at the end of a practice, sized by `celebrationOf`. It never takes a touch (the buttons
// under and beside it stay pressable while it plays) and is not read by VoiceOver: the words of the end screen say it.
// Spec 169 (#709): the 🎉 emoji became the drawn mark of `PraiseMark`, and the round dots small leaves and sparkles.
// Spec 171 (#717): the mark became the leaf character of `LeafBuddy`, which pops in, hops (squashing and stretching),
// waves and blinks, more at each size; the pieces float down as they fade. It uses the width above the words of the end.

export default function Celebration({ size }: { size: CelebrationSize }) {
  const look = CELEBRATIONS[size];
  const reduce = useReduceMotion();
  const [pop] = useState(() => new Animated.Value(0));
  const [bursts] = useState(() => Array.from({ length: look.waves }, () => new Animated.Value(0)));
  const [hop] = useState(() => new Animated.Value(0));
  const [hand] = useState(() => new Animated.Value(0));
  const [blink] = useState(() => new Animated.Value(0));
  // Once the animation is over the pieces go and the character stands still; with Reduce Motion on it is still from the
  // start. Nothing loops: the blink is once, inside the time of the praise.
  const [over, setOver] = useState(false);
  const still = reduce === true || over;

  useEffect(() => {
    if (reduce === null) return;
    if (reduce) {
      pop.setValue(1);
      return;
    }
    // On the JS thread, as the bars of practice are, so the values reach the props.
    const animation = Animated.parallel([
      Animated.sequence([
        Animated.timing(pop, { toValue: 1.2, duration: POP_MS * 0.6, easing: Easing.out(Easing.quad), useNativeDriver: false }),
        Animated.timing(pop, { toValue: 1, duration: POP_MS * 0.4, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
      ]),
      Animated.sequence([
        Animated.delay(POP_MS),
        Animated.timing(hop, { toValue: look.hops, duration: look.hops * HOP_MS, easing: Easing.linear, useNativeDriver: false }),
      ]),
      ...(look.hands > 0
        ? [
            Animated.sequence([
              Animated.delay(POP_MS),
              Animated.timing(hand, { toValue: look.hands, duration: look.hands * HAND_MS, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
            ]),
          ]
        : []),
      Animated.sequence([
        Animated.delay(BLINK_AT_MS),
        Animated.timing(blink, { toValue: 1, duration: BLINK_MS / 2, easing: Easing.linear, useNativeDriver: false }),
        Animated.timing(blink, { toValue: 0, duration: BLINK_MS / 2, easing: Easing.linear, useNativeDriver: false }),
      ]),
      ...bursts.map((b, w) =>
        Animated.sequence([
          Animated.delay(SPARK_START_MS + w * WAVE_GAP_MS),
          Animated.timing(b, { toValue: 1, duration: SPARK_MS, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
        ]),
      ),
    ]);
    animation.start(({ finished }) => {
      if (finished) setOver(true);
    });
    return () => animation.stop();
  }, [reduce, pop, bursts, hop, hand, blink, look]);

  // As wide as the end screen, above its words; the pieces fly wider than high and may pass over the words (no touch).
  const stage = look.icon * 1.35;
  return (
    <View
      testID="end-celebration"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.stage, { height: stage }]}
    >
      {still
        ? null
        : bursts.flatMap((b, w) =>
            Array.from({ length: look.sparks }, (_, i) => {
              const angle = ((i + w / 2) / look.sparks) * 2 * Math.PI;
              const reach = look.reach * (w === 0 ? 1 : 0.7);
              const x = Math.cos(angle) * reach * 1.3;
              const y = Math.sin(angle) * reach * 0.8;
              // A milestone throws larger pieces.
              const grow = look.waves > 1 ? 1.5 : 1;
              const piece = PIECES[i % PIECES.length];
              // A leaf turns a third of a circle as it flies, every other one the other way; a sparkle does not turn.
              const turn = piece.kind === 'leaf' ? (i % 4 === 1 ? 120 : -120) : 0;
              return (
                <Animated.View
                  key={`${w}-${i}`}
                  testID="end-celebration-spark"
                  style={[
                    styles.spark,
                    {
                      opacity: b.interpolate({ inputRange: [0, 0.1, 0.7, 1], outputRange: [0, 1, 1, 0] }),
                      transform: [
                        { translateX: b.interpolate({ inputRange: [0, 1], outputRange: [0, x] }) },
                        // Out, then floating down as it fades.
                        { translateY: b.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, y, y + FALL] }) },
                        { rotate: b.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${turn}deg`] }) },
                        { scale: b.interpolate({ inputRange: [0, 1], outputRange: [grow, 0.4] }) },
                      ],
                    },
                  ]}
                >
                  <PraisePiece kind={piece.kind} colour={piece.colour} />
                </Animated.View>
              );
            }),
          )}
      <Animated.View
        testID="end-celebration-icon"
        accessible={false}
        style={[
          { width: look.icon, height: look.icon },
          { opacity: pop.interpolate({ inputRange: [0, 0.6, 1.2], outputRange: [0, 1, 1], extrapolate: 'clamp' }), transform: [{ scale: pop }] },
        ]}
      >
        <LeafBuddy
          size={look.icon}
          motion={still ? undefined : { hop, hops: look.hops, lift: look.lift, hand, hands: look.hands, blink }}
        />
      </Animated.View>
    </View>
  );
}

// How far a piece floats down after it has flown out, in points.
const FALL = 36;

const styles = StyleSheet.create({
  stage: { alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  spark: { position: 'absolute', width: 12, height: 12 },
});
