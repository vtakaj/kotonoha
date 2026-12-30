import { act, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, StyleSheet } from 'react-native';
import Celebration from './Celebration';
import { CELEBRATIONS, celebrationMs, type CelebrationSize } from './celebrationSizes';
import { LEAF_BODY, LEAF_HAPPY_MOUTH } from './Leaf';
import LeafBuddy from './LeafBuddy';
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
const hidden = { includeHiddenElements: true };

function under(node: unknown): Json[] {
  const out: Json[] = [];
  const walk = (n: Json | string | null | undefined) => {
    if (!n || typeof n === 'string') return;
    out.push(n);
    n.children?.forEach(walk);
  };
  walk(node as Json);
  return out;
}

const paints = (node: unknown) =>
  under(node)
    .flatMap((e) => [e.props.fill, e.props.stroke])
    .filter((c): c is string => typeof c === 'string' && c !== 'none');

// #717: the palette of spec 148 only (deep green, pale green, gold, off-white); the pink of the cheeks is not used.
const ALLOWED = [palette.leafDeep, palette.leafTurning, palette.gold, palette.ground];

// The transform of a moving part as numbers (degrees for a turn); a part with no transform is at rest.
function pose(testID: string) {
  const transform = (StyleSheet.flatten(screen.getByTestId(testID, hidden).props.style).transform ?? []) as Record<string, unknown>[];
  const read = (key: string, rest: number) => {
    const t = transform.find((x) => key in x);
    return t === undefined ? rest : parseFloat(String(t[key]));
  };
  return { y: read('translateY', 0), sx: read('scaleX', 1), sy: read('scaleY', 1), deg: read('rotate', 0), moving: transform.length > 0 };
}

// How many times a series goes past a line (from above it to below it).
const crossings = (series: number[], line: number) => series.filter((v, i) => i > 0 && v < line && series[i - 1] >= line).length;

const STEP = 20;

// The pieces on the screen now, in their order: how opaque, how far down from the centre, and how large.
function pieces() {
  return screen.queryAllByTestId('end-celebration-spark', hidden).map((e) => {
    const style = StyleSheet.flatten(e.props.style) as { opacity: number; transform: Record<string, number>[] };
    const read = (key: string) => style.transform.find((t) => key in t)![key];
    return { opacity: style.opacity, y: read('translateY'), scale: read('scale') };
  });
}

// Plays the praise of one size to its end and a second past it, and keeps the pose of each part every STEP ms.
async function watch(size: CelebrationSize) {
  await render(<Celebration size={size} />);
  // Lets the reading of Reduce Motion land.
  await act(async () => {});
  const frames: { at: number; body: ReturnType<typeof pose>; arm: ReturnType<typeof pose>; eyes: ReturnType<typeof pose>; sparks: number }[] = [];
  for (let at = 0; at <= celebrationMs(size) + 1000; at += STEP) {
    frames.push({ at, body: pose('praise-buddy-body'), arm: pose('praise-buddy-arm'), eyes: pose('praise-buddy-eyes'), sparks: pieces().length });
    await act(async () => {
      jest.advanceTimersByTime(STEP);
    });
  }
  const width = StyleSheet.flatten(screen.getByTestId('praise-buddy', hidden).props.style).width as number;
  const stage = StyleSheet.flatten(screen.getByTestId('end-celebration', hidden).props.style);
  return { frames, width, stage };
}

describe('the leaf character at the end of a practice (spec 171)', () => {
  test('the character is the leaf of the logo standing up, pale green with a deep green line, with eyes, a smile, gold cheeks (no pink) and two leaf hands; only palette colours, no text, and hidden from VoiceOver (spec 171)', async () => {
    await render(<LeafBuddy size={100} />);
    const buddy = screen.getByTestId('praise-buddy', hidden);
    expect(StyleSheet.flatten(buddy.props.style)).toMatchObject({ width: 100, height: 100 });
    expect(buddy.props.accessible).toBe(false);
    expect(buddy.props.accessibilityElementsHidden).toBe(true);
    expect(buddy.props.importantForAccessibility).toBe('no-hide-descendants');
    const leaf = screen.getByTestId('praise-buddy-leaf', hidden);
    expect([leaf.props.d, leaf.props.fill, leaf.props.stroke]).toEqual([LEAF_BODY, palette.leafTurning, palette.leafDeep]);
    const mouth = screen.getByTestId('praise-buddy-mouth', hidden);
    expect([mouth.props.d, mouth.props.fill]).toEqual([LEAF_HAPPY_MOUTH, palette.leafDeep]);
    const eyes = screen.getAllByTestId('praise-buddy-eye', hidden);
    expect(eyes.map((e) => e.props.fill)).toEqual([palette.leafDeep, palette.leafDeep]);
    const cheeks = screen.getAllByTestId('praise-buddy-cheek', hidden);
    expect(cheeks).toHaveLength(2);
    for (const c of cheeks) {
      expect(c.props.fill).toBe(palette.gold);
      expect(c.props.opacity).toBeLessThan(1);
    }
    const hands = screen.getAllByTestId('praise-buddy-hand', hidden);
    expect(hands.map((h) => [h.props.d, h.props.fill])).toEqual([
      [LEAF_BODY, palette.leafDeep],
      [LEAF_BODY, palette.leafDeep],
    ]);
    const used = paints(screen.toJSON());
    expect(used.length).toBeGreaterThan(8);
    for (const c of used) expect(ALLOWED).toContain(c);
    expect(used).not.toContain(palette.sticker3);
    expect(screen.queryAllByText(/./, hidden)).toHaveLength(0);
    // Given no motion, it is still.
    for (const part of ['praise-buddy-body', 'praise-buddy-arm', 'praise-buddy-eyes']) expect(pose(part).moving).toBe(false);
  });

  test('a plain end hops once and blinks; finishing today’s amount is larger, hops twice and waves twice; a milestone is the largest, hops three times higher and waves three times; every hop squashes and stretches, and all of it is over within two seconds with nothing left moving (spec 171)', async () => {
    jest.useFakeTimers();
    try {
      const seen: Record<string, { hops: number; waves: number; lift: number; width: number }> = {};
      for (const size of ['light', 'today', 'milestone'] as const) {
        const { frames, width, stage } = await watch(size);
        const look = CELEBRATIONS[size];
        const ys = frames.map((f) => f.body.y);
        const sys = frames.map((f) => f.body.sy);
        // A hop: the body goes higher than 8% of its size; the arm waves when it goes past -20°.
        const hops = crossings(ys, -0.08 * look.icon);
        const waves = crossings(
          frames.map((f) => f.arm.deg),
          -20,
        );
        seen[size] = { hops, waves, lift: -Math.min(...ys), width };
        // Squashed (wider and lower) before and after a hop, stretched (thinner and taller) in the air.
        expect(Math.min(...sys)).toBeLessThan(0.9);
        expect(Math.max(...sys)).toBeGreaterThan(1.05);
        expect(Math.max(...frames.map((f) => f.body.sx))).toBeGreaterThan(1.1);
        // One blink: the eyes narrow to under half, then open.
        expect(Math.min(...frames.map((f) => f.eyes.sy))).toBeLessThan(0.5);
        expect(crossings(frames.map((f) => f.eyes.sy), 0.5)).toBe(1);
        // Over within two seconds: the last frame that moves is before celebrationMs, and after it nothing moves and no
        // timer is left (no loop, so nothing makes the user wait).
        const last = Math.max(...frames.filter((f) => f.body.moving || f.arm.moving || f.eyes.moving).map((f) => f.at));
        expect(last).toBeLessThan(celebrationMs(size));
        expect(celebrationMs(size)).toBeLessThanOrEqual(2000);
        const after = frames.filter((f) => f.at >= celebrationMs(size) + STEP);
        expect(after.length).toBeGreaterThan(40);
        for (const f of after) expect([f.body.moving, f.arm.moving, f.eyes.moving]).toEqual([false, false, false]);
        jest.advanceTimersByTime(1);
        expect(jest.getTimerCount()).toBe(0);
        // Above the words of the end, as wide as the screen, higher for a larger size.
        expect(stage).toMatchObject({ alignSelf: 'stretch', height: look.icon * 1.35 });
        await screen.unmount();
      }
      expect([seen.light.hops, seen.today.hops, seen.milestone.hops]).toEqual([1, 2, 3]);
      expect([seen.light.waves, seen.today.waves, seen.milestone.waves]).toEqual([0, 2, 3]);
      expect([seen.light.width, seen.today.width, seen.milestone.width]).toEqual([72, 104, 148]);
      expect(seen.light.lift).toBeLessThan(seen.today.lift);
      expect(seen.today.lift).toBeLessThan(seen.milestone.lift);
    } finally {
      jest.useRealTimers();
    }
  // It steps through the three sizes frame by frame (about 2 s here); on a busy CI runner that went past jest's 5 s
  // default, so it has its own limit. The checks are the same.
  }, 30000);

  test('the pieces start 1.5 times larger at a milestone than when today’s amount is finished, and float 36 points down as they fade (spec 172)', async () => {
    jest.useFakeTimers();
    try {
      for (const [size, grow] of [
        ['today', 1],
        ['milestone', 1.5],
      ] as const) {
        await render(<Celebration size={size} />);
        // Lets the reading of Reduce Motion land.
        await act(async () => {});
        const { sparks, waves } = CELEBRATIONS[size];
        const first = pieces();
        expect(first).toHaveLength(sparks * waves);
        for (const p of first) expect(p.scale).toBe(grow);
        // Each piece from its first frame to the last one before it goes.
        const seen = first.map((p) => [p]);
        for (let at = STEP; at < celebrationMs(size); at += STEP) {
          await act(async () => {
            jest.advanceTimersByTime(STEP);
          });
          pieces().forEach((p, i) => seen[i].push(p));
        }
        // The pieces of a burst fly all around, so their heights add up to nothing: where they end on average is how far
        // they floated down.
        for (let w = 0; w < waves; w++) {
          const ends = seen.slice(w * sparks, (w + 1) * sparks).map((s) => s[s.length - 1].y);
          expect(ends.reduce((a, b) => a + b, 0) / sparks).toBeCloseTo(36, 1);
        }
        // And each goes down while it fades, to nothing.
        for (const series of seen) {
          const fading = series.slice(series.findIndex((p) => p.opacity === 1)).filter((p) => p.opacity < 1);
          expect(fading.length).toBeGreaterThan(2);
          fading.slice(1).forEach((p, i) => expect(p.y).toBeGreaterThanOrEqual(fading[i].y));
          expect(fading[fading.length - 1].y).toBeGreaterThan(fading[0].y + 10);
          expect(fading[fading.length - 1].opacity).toBeCloseTo(0, 2);
        }
        await screen.unmount();
      }
    } finally {
      jest.useRealTimers();
    }
  // Like the hop test above, it steps through frames of two sizes; it has the same own limit for a busy CI runner.
  }, 30000);

  test('with Reduce Motion on, the character of a milestone is still from the start: it does not hop, wave or blink, and nothing flies (spec 171)', async () => {
    jest.useFakeTimers();
    const reduce = jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    try {
      const { frames, width } = await watch('milestone');
      expect(reduce).toHaveBeenCalled();
      expect(width).toBe(148);
      for (const f of frames) expect([f.body.moving, f.arm.moving, f.eyes.moving]).toEqual([false, false, false]);
      // No piece from the first frame on (spec 172), nor after the run.
      expect(frames.map((f) => f.sparks).filter((n) => n > 0)).toEqual([]);
      expect(screen.queryAllByTestId('end-celebration-spark', hidden)).toHaveLength(0);
      await screen.unmount();
    } finally {
      reduce.mockRestore();
      jest.useRealTimers();
    }
  });
});
