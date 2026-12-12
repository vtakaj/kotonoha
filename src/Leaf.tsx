import { StyleSheet, View } from 'react-native';
import { LEAF_LABEL, type LeafState } from './leafState';

const FILL: Record<LeafState, string> = { pale: '#FFFFFF', turning: '#6FAF88', turned: '#1F6F4A' };

// Drawn with a view: two opposite corners are round and two are nearly square, which reads as a leaf.
export default function Leaf({ state }: { state: LeafState }) {
  return (
    <View
      accessible
      accessibilityLabel={LEAF_LABEL[state]}
      testID={`leaf-${state}`}
      style={[styles.leaf, { backgroundColor: FILL[state] }]}
    >
      {state !== 'pale' && <View accessible={false} testID="leaf-vein" style={styles.vein} />}
    </View>
  );
}

const styles = StyleSheet.create({
  leaf: {
    width: 32,
    height: 32,
    borderWidth: 2,
    borderColor: '#1F6F4A',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 16,
    borderBottomLeftRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  // The inner diagonal is about 40 points; the leaf clips what pokes past the border.
  vein: { width: 40, height: 2, backgroundColor: '#FFFFFF', transform: [{ rotate: '-45deg' }] },
});
