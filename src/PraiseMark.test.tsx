import { act, render, screen, within } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import Celebration from './Celebration';
import { LEAF_BODY, LEAF_HAPPY_EYES, LEAF_HAPPY_MOUTH } from './Leaf';
import PraiseMark from './PraiseMark';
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

// Every element under (and including) the one given.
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

// The colours a drawing is painted with, 'none' left out.
const paints = (node: unknown) =>
  under(node)
    .flatMap((e) => [e.props.fill, e.props.stroke])
    .filter((c): c is string => typeof c === 'string' && c !== 'none');

// #709: deep green, pale green, gold and the warm off-white, as the owner asked; the ink and the sticker colours are not used.
const ALLOWED = [palette.leafDeep, palette.leafTurning, palette.gold, palette.ground];

describe('the drawn mark of a finished day and its fireworks (spec 169)', () => {
  test('the mark is the leaf of the app icon, off-white with its happy face, on a deep green disc with three gold sparkles; only palette colours, no emoji, and hidden from VoiceOver (spec 169)', async () => {
    await render(<PraiseMark size={34} />);
    const mark = screen.getByTestId('praise-mark', hidden);
    expect([mark.props.width, mark.props.height, mark.props.viewBox]).toEqual([34, 34, '0 0 48 48']);
    expect(mark.props.accessibilityElementsHidden).toBe(true);
    expect(mark.props.importantForAccessibility).toBe('no-hide-descendants');
    // The same outline and face as the logo (src/Leaf.tsx), in the colours of the icon: an off-white leaf on deep green.
    const leaf = screen.getByTestId('praise-leaf', hidden);
    expect(leaf.props.d).toBe(LEAF_BODY);
    expect(leaf.props.fill).toBe(palette.ground);
    const disc = screen.getByTestId('praise-disc', hidden);
    expect([disc.props.r, disc.props.fill]).toEqual([17, palette.leafDeep]);
    const all = under(screen.toJSON());
    // The stem at the foot of the leaf and the vein at its tip: each in its own colour, though both are allowed ones.
    expect(all.find((e) => e.props.d === 'M24 43V47.5')?.props.stroke).toBe(palette.ground);
    expect(all.find((e) => e.props.d === 'M24 6V11')?.props.stroke).toBe(palette.leafTurning);
    expect(all.find((e) => e.props.d === LEAF_HAPPY_EYES)?.props.stroke).toBe(palette.leafDeep);
    expect(all.find((e) => e.props.d === LEAF_HAPPY_MOUTH)?.props.fill).toBe(palette.leafDeep);
    const sparkles = screen.getAllByTestId('praise-sparkle', hidden);
    expect(sparkles).toHaveLength(3);
    for (const s of sparkles) expect(s.props.fill).toBe(palette.gold);
    const used = paints(screen.toJSON());
    expect(used.length).toBeGreaterThan(5);
    for (const c of used) expect(ALLOWED).toContain(c);
    expect(JSON.stringify(screen.toJSON())).not.toContain('🎉');
  });

  test('the fireworks are small leaves of the same outline and gold sparkles in turn, the leaves deep green and pale green and turning as they fly; every piece is from the palette (spec 169)', async () => {
    jest.useFakeTimers();
    try {
      await render(<Celebration size="milestone" />);
      // Lets the reading of Reduce Motion land, then the first burst start.
      await act(async () => {});
      await act(async () => {
        jest.advanceTimersByTime(100);
      });
      // Spec 171 (#717): the end shows the leaf character in place of the mark, 148 points at a milestone.
      const buddy = within(screen.getByTestId('end-celebration-icon', hidden)).getByTestId('praise-buddy', hidden);
      expect(StyleSheet.flatten(buddy.props.style).width).toBe(148);
      const pieces = screen.getAllByTestId('end-celebration-spark', hidden);
      expect(pieces).toHaveLength(32);
      const kinds = { leaf: [] as string[], sparkle: [] as string[] };
      for (const p of pieces) {
        const leaf = within(p).queryByTestId('praise-piece-leaf', hidden);
        const sparkle = within(p).queryByTestId('praise-piece-sparkle', hidden);
        // One drawing a piece, and no round dot of spec 167 under it.
        expect([leaf, sparkle].filter((x) => x !== null)).toHaveLength(1);
        const box = StyleSheet.flatten(p.props.style);
        expect([box.borderRadius, box.backgroundColor]).toEqual([undefined, undefined]);
        const drawing = leaf ?? sparkle!;
        const colours = paints(drawing);
        expect(colours).toHaveLength(1);
        if (leaf) {
          expect(under(leaf).some((e) => e.props.d === LEAF_BODY)).toBe(true);
          kinds.leaf.push(colours[0]);
        } else kinds.sparkle.push(colours[0]);
      }
      expect(kinds.sparkle).toEqual(Array(16).fill(palette.gold));
      expect(kinds.leaf.filter((c) => c === palette.leafDeep)).toHaveLength(8);
      expect(kinds.leaf.filter((c) => c === palette.leafTurning)).toHaveLength(8);
      // 800 ms in, both bursts fly: a leaf has turned, half of them one way and half the other; a sparkle has not.
      await act(async () => {
        jest.advanceTimersByTime(700);
      });
      const turns = { leaf: [] as number[], sparkle: [] as number[] };
      for (const p of screen.getAllByTestId('end-celebration-spark', hidden)) {
        const transform = (StyleSheet.flatten(p.props.style).transform ?? []) as Record<string, unknown>[];
        const degrees = parseFloat(String(transform.find((t) => 'rotate' in t)?.rotate));
        turns[within(p).queryByTestId('praise-piece-leaf', hidden) ? 'leaf' : 'sparkle'].push(degrees);
      }
      expect(turns.leaf).toHaveLength(16);
      expect(turns.leaf.filter((d) => d > 10)).toHaveLength(8);
      expect(turns.leaf.filter((d) => d < -10)).toHaveLength(8);
      expect(turns.sparkle).toEqual(Array(16).fill(0));
      for (const c of paints(screen.toJSON())) expect(ALLOWED).toContain(c);
      await screen.unmount();
    } finally {
      jest.useRealTimers();
    }
  });
});
