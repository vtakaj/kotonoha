import Svg, { Circle, G, Path } from 'react-native-svg';
import { LEAF_LABEL, type LeafState } from './leafState';
import { palette } from './theme';

const FILL: Record<LeafState, string> = {
  pale: palette.leafPale,
  turning: palette.leafTurning,
  turned: palette.leafTurned,
};

const BODY = 'M24 2C35 10 42 20 41 30C40 38 33 43 24 43C15 43 8 38 7 30C6 20 13 10 24 2Z';

const line = { stroke: palette.text, strokeWidth: 2.4, strokeLinecap: 'round', fill: 'none' } as const;

function Face({ state }: { state: LeafState }) {
  if (state === 'pale') {
    return (
      <G testID="leaf-face">
        <Path d="M14 23q3 3 6 0M28 23q3 3 6 0" {...line} />
        <Path d="M21 32h6" {...line} />
      </G>
    );
  }
  if (state === 'turning') {
    return (
      <G testID="leaf-face">
        <Circle cx={17} cy={24} r={2.4} fill={palette.text} />
        <Circle cx={31} cy={24} r={2.4} fill={palette.text} />
        <Path d="M20 30q4 4 8 0" {...line} />
      </G>
    );
  }
  return (
    <G testID="leaf-face">
      <Path d="M14 25q3-5 6 0M28 25q3-5 6 0" {...line} />
      <Path d="M19 30h10a5 5 0 0 1-10 0z" fill={palette.text} />
    </G>
  );
}

// `size` is the width in points; a decorative leaf is only a mark and is hidden from accessibility.
export default function Leaf({
  state,
  size = 48,
  decorative = false,
}: {
  state: LeafState;
  size?: number;
  decorative?: boolean;
}) {
  const fill = FILL[state];
  const common = { width: size, height: (size * 50) / 48, viewBox: '0 0 48 50' };
  const drawing = (
    <>
      <G transform="rotate(28 24 26)">
        <Path d="M24 43V47.5" stroke={palette.text} strokeWidth={2.4} strokeLinecap="round" fill="none" />
        <Path testID="leaf-body" d={BODY} fill={fill} stroke={palette.text} strokeWidth={2.4} strokeLinejoin="round" />
        <Path d="M24 6V11" stroke={palette.text} strokeWidth={1.6} strokeLinecap="round" opacity={0.45} fill="none" />
      </G>
      <G transform="translate(24 29) scale(0.82) translate(-24 -28)">
        <Face state={state} />
      </G>
    </>
  );
  if (decorative) {
    return (
      <Svg
        {...common}
        testID="leaf-mark"
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {drawing}
      </Svg>
    );
  }
  return (
    <Svg {...common} accessible accessibilityLabel={LEAF_LABEL[state]} testID={`leaf-${state}`}>
      {drawing}
    </Svg>
  );
}
