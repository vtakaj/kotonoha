import Svg, { Circle, G, Path } from 'react-native-svg';
import { LEAF_LABEL, type LeafState } from './leafState';
import { palette } from './theme';

const FILL: Record<LeafState, string> = {
  pale: palette.leafPale,
  turning: palette.leafTurning,
  turned: palette.leafTurned,
};

const BODY = 'M24 9C38 9 45 22 38 33C34 39 27 44 24 46C21 44 14 39 10 33C3 22 10 9 24 9Z';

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
      <Path testID="leaf-body" d={BODY} fill={fill} stroke={palette.text} strokeWidth={2.4} strokeLinejoin="round" />
      <Path d="M24 9V3" stroke={fill} strokeWidth={3} strokeLinecap="round" fill="none" />
      <Face state={state} />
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
