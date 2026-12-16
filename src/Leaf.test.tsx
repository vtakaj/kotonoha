import { render, screen } from '@testing-library/react-native';
import Leaf from './Leaf';
import { palette } from './theme';

// react-native-svg turns colours into numbers and drops some props under Jest; plain views keep the props as written.
jest.mock('react-native-svg', () => {
  const { View } = require('react-native');
  const make = (name: string) => {
    const Part = (props: object) => <View {...props} />;
    Part.displayName = name;
    return Part;
  };
  return { __esModule: true, default: make('Svg'), Path: make('Path'), Circle: make('Circle'), G: make('G') };
});

type Json = { type: string; props: Record<string, unknown>; children?: (Json | string)[] | null };

// Every element under (and including) the one with this testID.
function under(testID: string): Json[] {
  const out: Json[] = [];
  const walk = (n: Json | string | null | undefined, inside: boolean) => {
    if (!n || typeof n === 'string') return;
    const now = inside || n.props.testID === testID;
    if (now) out.push(n);
    n.children?.forEach((c) => walk(c, now));
  };
  const root = screen.toJSON();
  [root].flat().forEach((n) => walk(n as Json, false));
  return out;
}

const STATES = ['pale', 'turning', 'turned'] as const;
type State = (typeof STATES)[number];
const COLOUR: Record<State, string> = { pale: palette.leafPale, turning: palette.leafTurning, turned: palette.leafTurned };
const FACE: Record<State, { d: string[]; circles: string[] }> = {
  pale: { d: ['M14 23q3 3 6 0M28 23q3 3 6 0', 'M21 32h6'], circles: [] },
  turning: { d: ['M20 30q4 4 8 0'], circles: ['17,24,2.4', '31,24,2.4'] },
  turned: { d: ['M14 25q3-5 6 0M28 25q3-5 6 0', 'M19 30h10a5 5 0 0 1-10 0z'], circles: [] },
};

function face() {
  const els = under('leaf-face');
  const d = els.map((e) => e.props.d).filter((x): x is string => typeof x === 'string');
  const circles = els.filter((e) => e.props.r !== undefined).map((e) => `${e.props.cx},${e.props.cy},${e.props.r}`);
  return { els, d: d.sort(), circles: circles.sort() };
}

test('one shape, three colours', async () => {
  for (const state of STATES) {
    await render(<Leaf state={state} />);
    expect(screen.getByTestId(`leaf-${state}`)).toBeTruthy();
    expect(screen.getByTestId('leaf-body').props.fill).toBe(COLOUR[state]);
    // The outline keeps a pale leaf visible on the light ground (spec 030).
    expect(screen.getByTestId('leaf-body').props.stroke).toBe(palette.text);
    expect(screen.getByTestId('leaf-body').props.strokeWidth).toBe(2.4);
    const { els } = face();
    expect(els.length).toBeGreaterThan(1);
    for (const e of els) {
      if (e.props.stroke !== undefined) expect(e.props.stroke).toBe(palette.text);
      if (e.props.fill !== undefined) expect([palette.text, 'none']).toContain(e.props.fill);
    }
    // Only the leaf itself is an accessible element; the drawing inside it is not.
    const accessible = under(`leaf-${state}`).filter((e) => e.props.accessible === true);
    expect(accessible).toHaveLength(1);
    expect(accessible[0].props.testID).toBe(`leaf-${state}`);
  }
});

test('the label names the state', async () => {
  const labels = [];
  for (const state of STATES) {
    await render(<Leaf state={state} />);
    labels.push(screen.getByTestId(`leaf-${state}`).props.accessibilityLabel);
  }
  expect(labels).toEqual(['淡い', '色づき始め', '色づいた']);
});

test('three faces', async () => {
  const seen = new Set<string>();
  for (const state of STATES) {
    await render(<Leaf state={state} />);
    const f = face();
    expect(f.d).toEqual([...FACE[state].d].sort());
    expect(f.circles).toEqual([...FACE[state].circles].sort());
    seen.add(JSON.stringify([f.d, f.circles]));
  }
  expect(seen.size).toBe(3);
});

test('size', async () => {
  await render(<Leaf state="pale" />);
  expect(screen.getByTestId('leaf-pale').props.width).toBe(48);
  expect(screen.getByTestId('leaf-pale').props.height).toBeCloseTo(50, 5);
  await render(<Leaf state="turning" size={120} />);
  expect(screen.getByTestId('leaf-turning').props.width).toBe(120);
  expect(screen.getByTestId('leaf-turning').props.height).toBeCloseTo(125, 5);
});

test('a decorative leaf', async () => {
  await render(<Leaf state="turned" decorative />);
  const mark = screen.getByTestId('leaf-mark', { includeHiddenElements: true });
  expect(mark.props.accessibilityLabel).toBeUndefined();
  expect(mark.props.accessible).not.toBe(true);
  expect(mark.props.accessibilityElementsHidden).toBe(true);
  expect(mark.props.importantForAccessibility).toBe('no-hide-descendants');
  expect(screen.queryByTestId('leaf-turned', { includeHiddenElements: true })).toBeNull();
  expect(screen.queryByLabelText('色づいた')).toBeNull();
  expect(screen.queryByTestId('leaf-mark')).toBeNull();
  expect(under('leaf-mark').some((e) => e.props.fill === palette.leafTurned)).toBe(true);
});
