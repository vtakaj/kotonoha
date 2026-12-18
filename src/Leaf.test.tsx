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
  return { __esModule: true, default: make('Svg'), Path: make('Path'), Circle: make('Circle'), G: make('G'), Rect: make('Rect') };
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

// The ancestors (outermost first) of the first element with this testID, and the element itself.
function pathTo(testID: string): Json[] {
  let found: Json[] = [];
  const walk = (n: Json | string | null | undefined, trail: Json[]) => {
    if (!n || typeof n === 'string' || found.length) return;
    const next = [...trail, n];
    if (n.props.testID === testID) {
      found = next;
      return;
    }
    n.children?.forEach((c) => walk(c, next));
  };
  [screen.toJSON()].flat().forEach((n) => walk(n as Json, []));
  return found;
}

const descendants = (n: Json): Json[] => [n, ...(n.children ?? []).flatMap((c) => (typeof c === 'string' ? [] : descendants(c)))];

type Matrix = [number, number, number, number, number, number]; // a b c d e f
const mul = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

// Reads a transform string such as "translate(24 29) scale(0.82) translate(-24 -28)" into one matrix.
function matrixOf(transform: unknown): Matrix {
  let m: Matrix = [1, 0, 0, 1, 0, 0];
  if (typeof transform !== 'string') return m;
  for (const [, fn, args] of transform.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const a = args.split(/[\s,]+/).filter(Boolean).map(Number);
    let t: Matrix;
    if (fn === 'translate') t = [1, 0, 0, 1, a[0], a[1] ?? 0];
    else if (fn === 'scale') t = [a[0], 0, 0, a[1] ?? a[0], 0, 0];
    else if (fn === 'rotate') {
      const r = (a[0] * Math.PI) / 180;
      const [cos, sin, cx, cy] = [Math.cos(r), Math.sin(r), a[1] ?? 0, a[2] ?? 0];
      t = [cos, sin, -sin, cos, cx - cos * cx + sin * cy, cy - sin * cx - cos * cy];
    } else throw new Error(`unexpected transform ${fn}`);
    m = mul(m, t);
  }
  return m;
}

const apply = (m: Matrix, x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

test('leaf B', async () => {
  for (const state of STATES) {
    await render(<Leaf state={state} />);
    const trail = pathTo('leaf-body');
    const body = trail[trail.length - 1];
    expect(body.props.d).toBe('M24 2C35 10 42 20 41 30C40 38 33 43 24 43C15 43 8 38 7 30C6 20 13 10 24 2Z');
    expect(body.props.fill).toBe(COLOUR[state]);
    expect(body.props.stroke).toBe(palette.text);
    expect(body.props.strokeWidth).toBe(2.4);
    // The group that tilts the leaf holds the body, the petiole and the vein.
    const tilt = trail[trail.length - 2];
    const props = tilt.props as { transform?: unknown; rotation?: unknown; origin?: unknown };
    if (props.transform !== undefined) {
      expect(props.transform).toBe('rotate(28 24 26)');
    } else {
      expect(props.rotation).toBe(28);
      expect(props.origin).toBe('24, 26');
    }
    const inside = descendants(tilt);
    const petiole = inside.find((e) => e.props.d === 'M24 43V47.5');
    expect(petiole?.props.stroke).toBe(palette.text);
    const vein = inside.find((e) => e.props.d === 'M24 6V11');
    expect(vein?.props.stroke).toBe(palette.text);
    expect(vein?.props.strokeWidth).toBe(1.6);
    expect(vein?.props.opacity).toBe(0.45);
    expect(descendants(screen.toJSON() as Json).some((e) => e.props.d === 'M24 9V3')).toBe(false);
  }
});

test('the face sits on leaf B', async () => {
  for (const state of STATES) {
    await render(<Leaf state={state} />);
    const trail = pathTo('leaf-face');
    const faceGroup = trail[trail.length - 1];
    const wrapper = trail[trail.length - 2];
    const m = matrixOf((wrapper.props as { transform?: unknown }).transform);
    const [x1, y1] = apply(m, 24, 28);
    const [x2, y2] = apply(m, 34, 28);
    expect([x1, y1]).toEqual([24, 29].map((v) => expect.closeTo(v, 5)));
    expect([x2, y2]).toEqual([32.2, 29].map((v) => expect.closeTo(v, 5)));
    const f = face();
    expect(f.d).toEqual([...FACE[state].d].sort());
    expect(f.circles).toEqual([...FACE[state].circles].sort());
    expect(descendants(faceGroup).length).toBeGreaterThan(1);
  }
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

test('the masked leaf', async () => {
  await render(<Leaf state="turning" masked />);
  const leaf = screen.getByTestId('leaf-off');
  expect(leaf.props.accessibilityLabel).toBe('OFF');
  expect(screen.queryByTestId('leaf-turning')).toBeNull();
  expect(palette.leafOff).toBe('#D6D6E0');
  expect(screen.getByTestId('leaf-body').props.fill).toBe(palette.leafOff);
  const inFace = under('leaf-face');
  const mask = inFace.find((e) => e.props.testID === 'leaf-mask');
  expect(mask?.props.x).toBe(14);
  expect(mask?.props.y).toBe(25.5);
  expect(mask?.props.width).toBe(20);
  expect(mask?.props.height).toBe(11);
  expect(mask?.props.rx).toBe(4);
  expect(mask?.props.fill).toBe(palette.card);
  expect(mask?.props.stroke).toBe(palette.text);
  expect(mask?.props.strokeWidth).toBe(2.2);
  const path = (d: string) => inFace.find((e) => e.props.d === d);
  const eyes = path('M14 21q3 3 6 0M28 21q3 3 6 0');
  expect(eyes?.props.stroke).toBe(palette.text);
  expect(eyes?.props.strokeWidth).toBe(2.4);
  expect(eyes?.props.strokeLinecap).toBe('round');
  const loops = path('M14 28L8 25M34 28L40 25M14 34L9 36M34 34L39 36');
  expect(loops?.props.stroke).toBe(palette.text);
  expect(loops?.props.strokeWidth).toBe(1.6);
  expect(loops?.props.strokeLinecap).toBe('round');
  const pleats = path('M17.5 29.5h13M17.5 32.5h13');
  expect(pleats?.props.stroke).toBe(palette.text);
  expect(pleats?.props.strokeWidth).toBe(1.2);
  expect(pleats?.props.opacity).toBe(0.5);
  // The face of an ordinary leaf is not drawn.
  expect(path('M20 30q4 4 8 0')).toBeUndefined();
});

test('a decorative masked leaf', async () => {
  await render(<Leaf state="turning" masked decorative />);
  expect(screen.queryByTestId('leaf-mark')).toBeNull();
  const mark = screen.getByTestId('leaf-mark', { includeHiddenElements: true });
  expect(mark.props.accessibilityLabel).toBeUndefined();
  expect(screen.queryByTestId('leaf-off', { includeHiddenElements: true })).toBeNull();
  expect(under('leaf-mark').some((e) => e.props.fill === palette.leafOff)).toBe(true);
  expect(under('leaf-mark').some((e) => e.props.testID === 'leaf-mask')).toBe(true);
});
