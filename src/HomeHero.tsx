import { Image, type ImageSourcePropType, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { LEAF_BODY } from './Leaf';
import { fonts, palette, RADIUS } from './theme';

// Spec 173 (#730): the large area at the top of home with the quiet line of the day. With no photo it is a calm drawn
// ground (the flat colour of what is only shown, with two large pale leaves of the logo's outline); `photo` is the place
// for the photos the owner adds later, which then fill the area and the line sits on a box of the ground colour.
// The height is about a sixth of a 375 x 812 screen, as the owner's mock (#730), so 練習を始める stays within easy reach below it.
export const HERO_HEIGHT = 136;

export default function HomeHero({ message, photo }: { message: string; photo?: ImageSourcePropType }) {
  return (
    <View testID="home-hero" accessible accessibilityRole="text" accessibilityLabel={message} style={styles.hero}>
      {photo ? (
        <Image testID="home-hero-photo" source={photo} resizeMode="cover" style={StyleSheet.absoluteFill} />
      ) : (
        <View
          testID="home-hero-drawing"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
        >
          <Svg testID="home-hero-leaf" width={136} height={136} viewBox="0 0 48 48" style={styles.leafLarge}>
            <Path d={LEAF_BODY} fill={palette.leafPale} />
          </Svg>
          <Svg testID="home-hero-leaf" width={64} height={64} viewBox="0 0 48 48" style={styles.leafSmall}>
            <Path d={LEAF_BODY} fill={palette.leafPale} />
          </Svg>
        </View>
      )}
      <View style={photo ? styles.onPhoto : null}>
        <Text testID="home-hero-message" style={styles.message}>
          {message}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    minHeight: HERO_HEIGHT,
    borderRadius: RADIUS,
    backgroundColor: palette.flat,
    overflow: 'hidden',
    justifyContent: 'center',
    padding: 20,
  },
  leafLarge: { position: 'absolute', right: -20, top: -14, transform: [{ rotate: '24deg' }] },
  leafSmall: { position: 'absolute', right: 104, bottom: 10, transform: [{ rotate: '-18deg' }] },
  onPhoto: { alignSelf: 'flex-start', backgroundColor: palette.ground, borderRadius: RADIUS, paddingVertical: 8, paddingHorizontal: 12 },
  message: { ...fonts.heavy, color: palette.text, fontSize: 22, lineHeight: 32 },
});
