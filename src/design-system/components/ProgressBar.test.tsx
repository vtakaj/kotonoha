import { render, screen } from '@testing-library/react-native';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { StyleSheet } from 'react-native';
import { MAX_FONT_SCALE } from '../../textStyles';
import { colors } from '../tokens/colors';
import { radius } from '../tokens/radius';
import { spacing } from '../tokens/spacing';
import { typography } from '../tokens/typography';
import { ProgressBar, TRACK_HEIGHT } from './ProgressBar';

const styleOf = (element: { props: { style?: unknown } }) =>
  (StyleSheet.flatten(element.props.style as never) ?? {}) as Record<string, unknown>;

const SRC = join(__dirname, '..', '..');
const PROGRESS = readFileSync(join(__dirname, 'ProgressBar.tsx'), 'utf8');
// The source files of the app (no tests, no test helpers), those in the folders under src too.
const sources = (readdirSync(SRC, { recursive: true }) as string[])
  .filter((f) => /\.tsx?$/.test(f) && !/\.test\.|testutil/.test(f))
  .map((f) => ({ file: f, text: readFileSync(join(SRC, f), 'utf8') }));

// ---- Spec 194 (#769): the Progress of the design system ----

describe('the Progress of the design system (spec 194)', () => {
  test('the track is the Primary Light and the fill the Primary of the colour tokens; the bar is thin, with round ends (spec 194; spec 213)', async () => {
    await render(<ProgressBar testID="p" label="今日の練習" current={6} total={10} unit="問" />);
    const track = styleOf(screen.getByTestId('p-track'));
    const fill = styleOf(screen.getByTestId('p-fill'));
    expect([track.backgroundColor, fill.backgroundColor]).toEqual([colors.primaryLight, colors.primary]);
    expect([track.height, fill.height]).toEqual([TRACK_HEIGHT, TRACK_HEIGHT]);
    expect(TRACK_HEIGHT).toBe(6);
    expect([track.borderRadius, fill.borderRadius]).toEqual([radius.pill, radius.pill]);
    expect(track.overflow).toBe('hidden');
  });

  test('the fill follows current / total and is held between 0 and 1; the value read out follows it (spec 194)', async () => {
    const cases: [number, number, string, number][] = [
      [6, 10, '60%', 6],
      [0, 10, '0%', 0],
      [10, 10, '100%', 10],
      [12, 10, '100%', 10],
      [-1, 10, '0%', 0],
      [3, 0, '0%', 0],
      [1, 4, '25%', 1],
    ];
    for (const [current, total, width, now] of cases) {
      await render(<ProgressBar testID="p" current={current} total={total} />);
      expect([current, total, styleOf(screen.getByTestId('p-fill')).width]).toEqual([current, total, width]);
      expect([current, total, screen.getByTestId('p').props.accessibilityValue]).toEqual([current, total, { min: 0, max: total, now }]);
      await screen.unmount();
    }
  });

  test('the label and the count: 「今日の練習」 in the caption size of Secondary Text, 「6 / 10問」 in the body size, semibold, in the text colour; a progressbar read by its label (spec 194)', async () => {
    await render(<ProgressBar testID="p" label="今日の練習" current={6} total={10} unit="問" />);
    const bar = screen.getByTestId('p');
    expect(bar.props.accessibilityRole).toBe('progressbar');
    expect(bar.props.accessibilityLabel).toBe('今日の練習');
    expect(styleOf(screen.getByText('今日の練習'))).toEqual(
      expect.objectContaining({ fontFamily: typography.family.ja.regular, fontWeight: typography.weight.regular, fontSize: typography.size.caption, color: colors.secondaryText }),
    );
    expect(styleOf(screen.getByText('6 / 10問'))).toEqual(
      expect.objectContaining({ fontFamily: typography.family.ja.semibold, fontWeight: typography.weight.semibold, fontSize: typography.size.body, color: colors.text }),
    );
    for (const words of ['今日の練習', '6 / 10問']) expect([words, screen.getByText(words).props.maxFontSizeMultiplier]).toEqual([words, MAX_FONT_SCALE]);
    expect(styleOf(bar).gap).toBe(spacing.sm);
    // Spec 196 (#793): the row of the label and the count, the label on the left and the count on the right.
    const row = screen.getByText('今日の練習').parent!;
    expect(screen.getByText('6 / 10問').parent).toBe(row);
    expect(styleOf(row)).toEqual(expect.objectContaining({ flexDirection: 'row', gap: spacing.sm, justifyContent: 'space-between' }));
    await screen.unmount();
    // Without a label only the count; an accessibility label of its own is kept.
    await render(<ProgressBar testID="p" current={2} total={4} accessibilityLabel="4問中2問目" />);
    expect(screen.getByTestId('p')).toHaveTextContent('2 / 4', { exact: true });
    expect(screen.getByTestId('p').props.accessibilityLabel).toBe('4問中2問目');
  });

  test('ProgressBar.tsx writes no colour, font, size of type or spacing itself and does not read the palette: it draws from the tokens (spec 194)', () => {
    expect(PROGRESS).not.toMatch(/#[0-9a-f]{6}(?:[0-9a-f]{2})?\b|rgba?\(/i);
    expect(PROGRESS).not.toMatch(/\bpalette\b|\bTAPPABLE\b|\bPILL\b|\bRADIUS\b|from '\.\.\/\.\.\/theme'/);
    expect(PROGRESS).not.toMatch(/fontFamily:\s*'|fontWeight:\s*'|fontSize:\s*\d/);
    for (const token of ['colors', 'radius', 'spacing', 'typography']) {
      expect(PROGRESS).toMatch(new RegExp(`^import \\{ ${token} \\} from '\\.\\./tokens/${token}';$`, 'm'));
    }
    // Every padding, margin and gap is a spacing token; every corner the pill token.
    const spaces = [...PROGRESS.matchAll(/\b(padding\w*|margin\w*|gap):\s*([^,}\n]+)/g)].map((m) => `${m[1]}: ${m[2].trim()}`);
    expect(spaces.length).toBeGreaterThanOrEqual(2);
    expect(spaces.filter((s) => !/: spacing\.(xs|sm|md|lg|xl|xxl)$/.test(s))).toEqual([]);
    const corners = [...PROGRESS.matchAll(/\bborder\w*Radius:\s*([^,}\n]+)/g)].map((m) => m[1].trim());
    expect(corners).toEqual(['radius.pill', 'radius.pill']);
  });

  test('the count at the top of a ladder of practice is the Progress, and nothing else draws one (spec 194)', () => {
    const users = sources.filter(({ text }) => /import \{[^}]*\bProgressBar\b[^}]*\} from '\.\/design-system\/components\/ProgressBar'/.test(text)).map((s) => s.file);
    expect(users).toEqual(['Practice.tsx']);
    const practice = sources.find((s) => s.file === 'Practice.tsx')!.text;
    expect(practice).toMatch(/<ProgressBar\s+testID="sentence-count"\s+current=\{sentenceNo\}\s+total=\{phrases\.length\}/);
    expect(practice).toMatch(/accessibilityLabel=\{`\$\{phrases\.length\}問中\$\{sentenceNo\}問目`\}/);
  });
});
