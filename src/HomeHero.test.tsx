import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import HomeHero, { HERO_HEIGHT } from './HomeHero';
import { LEAF_BODY } from './Leaf';
import { palette, RADIUS } from './theme';

// react-native-svg turns colours into numbers and drops some props under Jest; plain views keep the props as written.
jest.mock('react-native-svg', () => {
  const { View } = require('react-native');
  const make = (name: string) => {
    const Part = (props: object) => <View {...props} />;
    Part.displayName = name;
    return Part;
  };
  return { __esModule: true, default: make('Svg'), Path: make('Path') };
});

type Json = { type: string; props: Record<string, unknown>; children?: (Json | string)[] | null };
const hidden = { includeHiddenElements: true };
const styleOf = (node: { props: Record<string, unknown> }) => (StyleSheet.flatten(node.props.style as never) ?? {}) as Record<string, unknown>;
function under(node: unknown): Json[] {
  const out: Json[] = [];
  const walk = (n: Json | string | null | undefined) => {
    if (!n || typeof n === 'string') return;
    out.push(n);
    n.children?.forEach(walk);
  };
  [node].flat().forEach((n) => walk(n as Json));
  return out;
}
const LINE = '今日も少し、口に出そう。';

describe('the area at the top of home (spec 173)', () => {
  test('with no photo it is a calm drawn ground: the flat colour, one corner radius, no line, 136 high, two pale leaves of the logo that VoiceOver skips, and the line of the day read as it is', async () => {
    await render(<HomeHero message={LINE} />);
    const hero = screen.getByTestId('home-hero');
    expect(HERO_HEIGHT).toBe(136);
    expect(styleOf(hero)).toMatchObject({ minHeight: 136, borderRadius: RADIUS, backgroundColor: palette.flat, overflow: 'hidden' });
    // Only what can be pressed has a line (decision 011, item 8); the area is not pressed.
    for (const key of ['borderWidth', 'borderColor']) expect(styleOf(hero)[key]).toBeUndefined();
    expect(hero.props.onPress).toBeUndefined();
    expect(hero.props.accessible).toBe(true);
    expect(hero.props.accessibilityLabel).toBe(LINE);
    const message = screen.getByTestId('home-hero-message');
    expect(message.props.children).toBe(LINE);
    expect(styleOf(message)).toMatchObject({ color: palette.text, fontWeight: '700', fontSize: 22, lineHeight: 32 });
    // The drawing: hidden from VoiceOver, never takes a touch, painted in the pale green only.
    const drawing = screen.getByTestId('home-hero-drawing', hidden);
    expect(drawing.props.accessibilityElementsHidden).toBe(true);
    expect(drawing.props.importantForAccessibility).toBe('no-hide-descendants');
    expect(drawing.props.pointerEvents).toBe('none');
    expect(screen.getAllByTestId('home-hero-leaf', hidden)).toHaveLength(2);
    const paths = under(screen.toJSON()).filter((e) => typeof e.props.d === 'string');
    expect(paths.map((p) => p.props.d)).toEqual([LEAF_BODY, LEAF_BODY]);
    expect(paths.map((p) => p.props.fill)).toEqual([palette.leafPale, palette.leafPale]);
    expect(screen.queryByTestId('home-hero-photo', hidden)).toBeNull();
    // No text but the line.
    expect(under(screen.toJSON()).filter((e) => e.type === 'Text')).toHaveLength(1);
  });

  test('a photo the owner adds fills the area in place of the drawing, and the line sits on a box of the ground colour', async () => {
    await render(<HomeHero message={LINE} photo={{ uri: 'hero-test.jpg' }} />);
    const photo = screen.getByTestId('home-hero-photo');
    expect(photo.props.resizeMode).toBe('cover');
    expect(styleOf(photo)).toMatchObject({ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 });
    expect(screen.queryByTestId('home-hero-drawing', hidden)).toBeNull();
    const box = screen.getByTestId('home-hero-message').parent!;
    expect(styleOf(box)).toMatchObject({ backgroundColor: palette.ground, borderRadius: RADIUS });
    expect(screen.getByTestId('home-hero').props.accessibilityLabel).toBe(LINE);
  });
});
