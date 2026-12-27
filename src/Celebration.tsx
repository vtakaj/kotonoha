import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { CELEBRATIONS, POP_MS, SPARK_MS, SPARK_START_MS, WAVE_GAP_MS, type CelebrationSize } from './celebrationSizes';
import { useReduceMotion } from './reduceMotion';
import { palette, PILL } from './theme';
import { MAX_FONT_SCALE, type } from './textStyles';

const SPARK_COLOURS = [palette.gold, palette.sticker2, palette.sticker3, palette.sticker4, palette.sticker1, palette.sticker5];

// Spec 167 (#698): the praise at the end of a practice, sized by `celebrationOf`. It never takes a touch (the buttons
// under and beside it stay pressable while it plays) and is not read by VoiceOver: the words of the end screen say it.

export default function Celebration({ size }: { size: CelebrationSize }) {
  const look = CELEBRATIONS[size];
  const reduce = useReduceMotion();
  const [pop] = useState(() => new Animated.Value(0));
  const [bursts] = useState(() => Array.from({ length: look.waves }, () => new Animated.Value(0)));
  // Once the animation is over the dots go and the 🎉 stays still; with Reduce Motion on it is still from the start.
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
  }, [reduce, pop, bursts]);

  const stage = look.icon * 1.5;
  return (
    <View
      testID="end-celebration"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.stage, { width: stage, height: stage }]}
    >
      {still
        ? null
        : bursts.flatMap((b, w) =>
            Array.from({ length: look.sparks }, (_, i) => {
              const angle = ((i + w / 2) / look.sparks) * 2 * Math.PI;
              const reach = look.reach * (w === 0 ? 1 : 0.7);
              return (
                <Animated.View
                  key={`${w}-${i}`}
                  testID="end-celebration-spark"
                  style={[
                    styles.spark,
                    {
                      backgroundColor: SPARK_COLOURS[i % SPARK_COLOURS.length],
                      opacity: b.interpolate({ inputRange: [0, 0.1, 0.7, 1], outputRange: [0, 1, 1, 0] }),
                      transform: [
                        { translateX: b.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(angle) * reach] }) },
                        { translateY: b.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(angle) * reach] }) },
                        { scale: b.interpolate({ inputRange: [0, 1], outputRange: [1, 0.4] }) },
                      ],
                    },
                  ]}
                />
              );
            }),
          )}
      <Animated.Text
        testID="end-celebration-icon"
        accessible={false}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        style={[
          styles.icon,
          { fontSize: look.icon, lineHeight: Math.round(look.icon * 1.25) },
          { opacity: pop.interpolate({ inputRange: [0, 0.6, 1.2], outputRange: [0, 1, 1], extrapolate: 'clamp' }), transform: [{ scale: pop }] },
        ]}
      >
        🎉
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center' },
  spark: { position: 'absolute', width: 10, height: 10, borderRadius: PILL },
  icon: { ...type.heavy },
});
