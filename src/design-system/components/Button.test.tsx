import { render, screen } from '@testing-library/react-native';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { StyleSheet } from 'react-native';
import { colors } from '../tokens/colors';
import { radius } from '../tokens/radius';
import { spacing } from '../tokens/spacing';
import { typography } from '../tokens/typography';
import { Button, OUTLINE_BUTTON_HEIGHT } from './Button';

// react-native-svg turns colours into numbers under Jest; plain views keep the props as written.
jest.mock('react-native-svg', () => {
  const { View } = require('react-native');
  const make = (name: string) => {
    const Part = (props: object) => <View {...props} />;
    Part.displayName = name;
    return Part;
  };
  return { __esModule: true, default: make('Svg'), Path: make('Path'), G: make('G') };
});

const styleOf = (element: { props: { style?: unknown } }) =>
  (StyleSheet.flatten(element.props.style as never) ?? {}) as Record<string, unknown>;

const SRC = join(__dirname, '..', '..');
const BUTTON = readFileSync(join(__dirname, 'Button.tsx'), 'utf8');
// The source files of the app (no tests, no test helpers), those in the folders under src too.
const sources = (readdirSync(SRC, { recursive: true }) as string[])
  .filter((f) => /\.tsx?$/.test(f) && !/\.test\.|testutil/.test(f))
  .map((f) => ({ file: f, text: readFileSync(join(SRC, f), 'utf8') }));

// ---- Spec 192 (#769): the Button of the design system ----

describe('the Button of the design system (spec 192)', () => {
  test('each kind takes its face, label and border from the colour tokens: the Primary Button the primary with a white label, the Secondary Button and outline the surface with a primary label and border (spec 192; spec 213)', async () => {
    const looks = {
      primary: { face: colors.primary, label: colors.background, height: 56 },
      secondary: { face: colors.surface, label: colors.primary, height: 56 },
      outline: { face: colors.surface, label: colors.primary, height: OUTLINE_BUTTON_HEIGHT },
    };
    for (const kind of ['primary', 'secondary', 'outline'] as const) {
      await render(<Button kind={kind} label={kind} onPress={jest.fn()} />);
      const style = styleOf(screen.getByRole('button', { name: kind }));
      // The border is the deep green on every kind: on the deep green face of a primary it does not show.
      expect([kind, style.backgroundColor, style.borderColor, style.borderWidth]).toEqual([kind, looks[kind].face, colors.primary, 2]);
      expect([kind, styleOf(screen.getByText(kind)).color]).toEqual([kind, looks[kind].label]);
      // The hit area stays at 44 points or more: 56 for primary and secondary, 44 for outline.
      expect([kind, style.minHeight]).toEqual([kind, looks[kind].height]);
      expect(Number(style.minHeight)).toBeGreaterThanOrEqual(44);
      await screen.unmount();
    }
  });

  test('the label takes the type tokens: the section size in the semibold on primary and secondary, the body size in the regular on outline (spec 192)', async () => {
    const semibold = { fontFamily: typography.family.ja.semibold, fontWeight: typography.weight.semibold, fontSize: typography.size.section };
    const regular = { fontFamily: typography.family.ja.regular, fontWeight: typography.weight.regular, fontSize: typography.size.body };
    const looks = { primary: semibold, secondary: semibold, outline: regular };
    for (const kind of ['primary', 'secondary', 'outline'] as const) {
      await render(<Button kind={kind} lead="10問" label={kind} onPress={jest.fn()} />);
      expect([kind, styleOf(screen.getByText(kind))]).toEqual([kind, expect.objectContaining(looks[kind])]);
      expect(styleOf(screen.getByText('10問'))).toEqual(styleOf(screen.getByText(kind)));
      await screen.unmount();
    }
  });

  test('the corners are radius.button (16, not a pill) and every space inside is a step of the spacing scale (spec 192)', async () => {
    expect(radius.button).toBe(16);
    await render(<Button kind="primary" lead="10問" label="練習を始める" trail="chevron" testID="start" onPress={jest.fn()} />);
    const button = styleOf(screen.getByRole('button', { name: '10問 練習を始める' }));
    expect(button.borderRadius).toBe(radius.button);
    // With a trail, the label keeps spacing.xxl from both ends, clear of the 20-point icon spacing.md from the end.
    expect(button.paddingHorizontal).toBe(spacing.xxl);
    expect(styleOf(screen.getByTestId('start-trail', { includeHiddenElements: true })).right).toBe(spacing.md);
    expect(spacing.md + 20).toBeLessThanOrEqual(spacing.xxl);
    expect(styleOf(screen.getByText('10問').parent as never).gap).toBe(spacing.sm);
    await screen.unmount();
    await render(<Button kind="secondary" label="次へ" onPress={jest.fn()} />);
    expect(styleOf(screen.getByRole('button', { name: '次へ' })).paddingHorizontal).toBe(spacing.md);
    // Every padding, gap and place written in Button.tsx is a spacing token.
    const spaces = [...BUTTON.matchAll(/\b(padding\w*|margin\w*|gap|right|left):\s*([^,}\n]+)/g)].map((m) => `${m[1]}: ${m[2].trim()}`);
    expect(spaces.length).toBeGreaterThanOrEqual(4);
    expect(spaces.filter((s) => !/: spacing\.(xs|sm|md|lg|xl|xxl)$/.test(s))).toEqual([]);
  });

  test('Button.tsx writes no colour, font or size of type itself and does not read the palette: it draws from the tokens (spec 192)', () => {
    // A hex colour of six or eight digits, or rgb() (the #769 of an issue is not one).
    expect(BUTTON).not.toMatch(/#[0-9a-f]{6}(?:[0-9a-f]{2})?\b|rgba?\(/i);
    expect(BUTTON).not.toMatch(/\bpalette\b|\bTAPPABLE\b|\bPILL\b|from '\.\.\/\.\.\/theme'/);
    expect(BUTTON).not.toMatch(/fontFamily:\s*'|fontWeight:\s*'|fontSize:\s*\d/);
    expect(BUTTON).toMatch(/^import \{ colors \} from '\.\.\/tokens\/colors';$/m);
    expect(BUTTON).toMatch(/^import \{ typography \} from '\.\.\/tokens\/typography';$/m);
  });

  test('every screen takes its buttons from the Button of the design system; ui.tsx has none any more (spec 192)', () => {
    const fromUi = sources.filter(({ text }) => /import \{[^}]*\bButton\b[^}]*\} from '\.\/ui'/.test(text)).map((s) => s.file);
    expect(fromUi).toEqual([]);
    expect(sources.find((s) => s.file === 'ui.tsx')!.text).not.toMatch(/\bButton\b|Pressable/);
    const users = sources.filter(({ text }) => /import \{[^}]*\bButton\b[^}]*\} from '\.\/design-system\/components\/Button'/.test(text)).map((s) => s.file);
    // Spec 211 (#837): PhraseSets.tsx has no button any more (つくる and the sheet of a set are gone).
    expect(users.sort()).toEqual(['App.tsx', 'Challenge.tsx', 'ContinueIt.tsx', 'Practice.tsx', 'SceneSay.tsx', 'SetContents.tsx']);
  });
});
