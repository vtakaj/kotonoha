import { render, screen } from '@testing-library/react-native';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { StyleSheet } from 'react-native';
import { colors } from '../tokens/colors';
import { radius } from '../tokens/radius';
import { spacing } from '../tokens/spacing';
import { typography } from '../tokens/typography';
import { PhraseCard } from './PhraseCard';

const styleOf = (element: { props: { style?: unknown } }) =>
  (StyleSheet.flatten(element.props.style as never) ?? {}) as Record<string, unknown>;

const SRC = join(__dirname, '..', '..');
const CARD = readFileSync(join(__dirname, 'PhraseCard.tsx'), 'utf8');
// The source files of the app (no tests, no test helpers), those in the folders under src too.
const sources = (readdirSync(SRC, { recursive: true }) as string[])
  .filter((f) => /\.tsx?$/.test(f) && !/\.test\.|testutil/.test(f))
  .map((f) => ({ file: f, text: readFileSync(join(SRC, f), 'utf8') }));

const SAMPLE = { label: '今日のひとこと', phrase: "Let's grab a coffee.", translation: 'コーヒーでも飲みに行こう。' };

// ---- Spec 195 (#769): the Phrase Card of the design system ----

describe('the Phrase Card of the design system (spec 195)', () => {
  test('the card is the white of the Surface token with the corners of a card (radius.card, 16), flat with no border and no shadow, and the spaces inside are steps (spec 195)', async () => {
    await render(<PhraseCard testID="c" {...SAMPLE} />);
    const card = styleOf(screen.getByTestId('c'));
    expect(card.backgroundColor).toBe(colors.surface);
    expect(card.borderRadius).toBe(radius.card);
    expect(radius.card).toBe(16);
    for (const key of ['borderWidth', 'borderColor', 'shadowColor', 'shadowOpacity', 'shadowRadius', 'elevation']) expect([key, card[key]]).toEqual([key, undefined]);
    expect([card.padding, card.gap]).toEqual([spacing.xl, spacing.sm]);
    expect(card.alignItems).toBe('center');
  });

  test('the label in the caption size of Secondary Text, the phrase large (the phrase size) in the semibold of Inter in the text colour, the translation in the body size of Secondary Text (spec 195)', async () => {
    await render(<PhraseCard testID="c" {...SAMPLE} />);
    expect(styleOf(screen.getByTestId('c-label'))).toEqual(
      expect.objectContaining({ fontFamily: typography.family.ja.regular, fontWeight: typography.weight.regular, fontSize: typography.size.caption, color: colors.secondaryText }),
    );
    expect(styleOf(screen.getByTestId('c-phrase'))).toEqual(
      expect.objectContaining({ fontFamily: typography.family.en.semibold, fontWeight: typography.weight.semibold, fontSize: typography.size.phrase, color: colors.text, textAlign: 'center' }),
    );
    expect(styleOf(screen.getByTestId('c-translation'))).toEqual(
      expect.objectContaining({ fontFamily: typography.family.ja.regular, fontWeight: typography.weight.regular, fontSize: typography.size.body, color: colors.secondaryText }),
    );
    // The phrase is the largest words of the card.
    expect(typography.size.phrase).toBeGreaterThan(typography.size.body);
    expect(typography.size.body).toBeGreaterThan(typography.size.caption);
    await screen.unmount();
    // A place may keep its own look of the phrase; the card and the other texts do not change.
    await render(<PhraseCard testID="c" phrase="~ is out" translation="〜は不在です" phraseStyle={{ color: colors.primary, fontSize: 32 }} />);
    expect(styleOf(screen.getByTestId('c-phrase'))).toEqual(expect.objectContaining({ color: colors.primary, fontSize: 32, textAlign: 'center' }));
    expect(styleOf(screen.getByTestId('c-translation')).color).toBe(colors.secondaryText);
    expect(styleOf(screen.getByTestId('c')).backgroundColor).toBe(colors.surface);
  });

  test('VoiceOver reads the label, the phrase and the translation one after the other; the card is not one element, no text is capped (they wrap), and a card has no label or translation when none is given (spec 195)', async () => {
    await render(<PhraseCard testID="c" {...SAMPLE} />);
    const card = screen.getByTestId('c');
    expect([card.props.accessible, card.props.accessibilityLabel, card.props.accessibilityRole]).toEqual([undefined, undefined, undefined]);
    const json = screen.toJSON() as { children: { children: string[] }[] };
    const words = json.children.map((t) => t.children.join(''));
    expect(words).toEqual([SAMPLE.label, SAMPLE.phrase, SAMPLE.translation]);
    for (const part of ['c-label', 'c-phrase', 'c-translation']) {
      const text = screen.getByTestId(part);
      expect([part, text.props.maxFontSizeMultiplier, text.props.numberOfLines, text.props.accessibilityElementsHidden]).toEqual([part, undefined, undefined, undefined]);
    }
    await screen.unmount();
    await render(<PhraseCard testID="c" phrase={SAMPLE.phrase} />);
    expect(screen.getByTestId('c')).toHaveTextContent(SAMPLE.phrase, { exact: true });
    expect(screen.queryByTestId('c-label')).toBeNull();
    expect(screen.queryByTestId('c-translation')).toBeNull();
  });

  test('PhraseCard.tsx writes no colour, font, size of type or spacing itself and does not read the palette: it draws from the tokens (spec 195)', () => {
    expect(CARD).not.toMatch(/#[0-9a-f]{6}(?:[0-9a-f]{2})?\b|rgba?\(/i);
    expect(CARD).not.toMatch(/\bpalette\b|\bTAPPABLE\b|\bPILL\b|\bRADIUS\b|\bfonts\b|from '\.\.\/\.\.\/theme'/);
    expect(CARD).not.toMatch(/fontFamily:\s*'|fontWeight:\s*'|fontSize:\s*\d|shadow\w*:|elevation:/);
    for (const token of ['colors', 'radius', 'spacing', 'typography']) {
      expect(CARD).toMatch(new RegExp(`^import \\{ ${token} \\} from '\\.\\./tokens/${token}';$`, 'm'));
    }
    // Every padding, margin and gap is a spacing token; the corners the card token.
    const spaces = [...CARD.matchAll(/\b(padding\w*|margin\w*|gap):\s*([^,}\n]+)/g)].map((m) => `${m[1]}: ${m[2].trim()}`);
    expect(spaces.length).toBeGreaterThanOrEqual(2);
    expect(spaces.filter((s) => !/: spacing\.(xs|sm|md|lg|xl|xxl)$/.test(s))).toEqual([]);
    const corners = [...CARD.matchAll(/\bborder\w*Radius:\s*([^,}\n]+)/g)].map((m) => m[1].trim());
    expect(corners).toEqual(['radius.card']);
  });

  test('the pattern card of practice is the Phrase Card, the pattern over its gloss, and nothing else draws one (spec 195)', () => {
    const users = sources.filter(({ text }) => /import \{[^}]*\bPhraseCard\b[^}]*\} from '\.\/design-system\/components\/PhraseCard'/.test(text)).map((s) => s.file);
    expect(users).toEqual(['Practice.tsx']);
    const practice = sources.find((s) => s.file === 'Practice.tsx')!.text;
    expect(practice).toMatch(/<PhraseCard testID="pattern-card" phrase=\{pattern\.pattern\} translation=\{pattern\.gloss\} phraseStyle=\{styles\.patternBig\} \/>/);
    expect(practice).not.toMatch(/patternCard:/);
  });
});
