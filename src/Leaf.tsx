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
    />
  );
}

const styles = StyleSheet.create({
  leaf: {
    width: 28,
    height: 28,
    borderWidth: 2,
    borderColor: '#1F6F4A',
    borderTopLeftRadius: 2,
    borderTopRightRadius: 14,
    borderBottomRightRadius: 2,
    borderBottomLeftRadius: 14,
  },
});
