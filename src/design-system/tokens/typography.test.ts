import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { FONT_FILES } from '../../fonts';
import licenses from '../../licenses.json';
import { type } from '../../textStyles';
import { fonts } from '../../theme';
import { typography } from './typography';

// ---- Spec 190 (#769): the typography tokens of the design system ----

const SRC = join(__dirname, '..', '..');
// The source files of the app (no tests, no test helpers), those in the folders under src too.
const sources = (readdirSync(SRC, { recursive: true }) as string[])
  .filter((f) => /\.tsx?$/.test(f) && !/\.test\.|testutil/.test(f))
  .map((f) => ({ file: f, text: readFileSync(join(SRC, f), 'utf8') }));
const TOKENS = join('design-system', 'tokens', 'typography.ts');

// The text styles that take a size of the scale: [file, style, token].
const ROLES: [string, string, keyof typeof typography.size][] = [
  ['App.tsx', 'appName', 'pageTitle'],
  ['Challenge.tsx', 'heading', 'pageTitle'],
  ['ContinueIt.tsx', 'heading', 'pageTitle'],
  ['SceneSay.tsx', 'heading', 'pageTitle'],
  ['Practice.tsx', 'sayHeading', 'pageTitle'],
  ['PhraseSets.tsx', 'sheetTitle', 'section'],
  ['App.tsx', 'todayGloss', 'body'],
  ['Challenge.tsx', 'target', 'body'],
  ['Practice.tsx', 'endCounts', 'body'],
  ['PhraseSets.tsx', 'chipTextOn', 'body'],
  ['PhraseSets.tsx', 'chipTextOff', 'body'],
  ['SceneSteps.tsx', 'entryText', 'body'],
  ['About.tsx', 'rowText', 'body'],
  ['Settings.tsx', 'aboutText', 'body'],
  ['Settings.tsx', 'otherText', 'body'],
  ['Settings.tsx', 'noticeText', 'body'],
  ['Settings.tsx', 'noticeWords', 'body'],
  ['App.tsx', 'label', 'caption'],
  ['App.tsx', 'labelOn', 'caption'],
  ['App.tsx', 'todayWeekSoft', 'caption'],
  ['PhraseSets.tsx', 'smallText', 'caption'],
  ['HomeScenes.tsx', 'line', 'caption'],
  ['SceneSteps.tsx', 'line', 'caption'],
  ['About.tsx', 'text', 'caption'],
  ['SceneSay.tsx', 'question', 'phrase'],
  ['Practice.tsx', 'talkQuestion', 'phrase'],
];

describe('the typography tokens of the design system (spec 190)', () => {
  test('the type scale of #769: page title 24, section heading 18, body 15, caption 12, the English phrase 30; semibold and regular (spec 190)', () => {
    expect(typography.size).toEqual({ pageTitle: 24, section: 18, body: 15, caption: 12, phrase: 30 });
    expect(typography.weight).toEqual({ semibold: '600', regular: '400' });
    expect(typography.family).toEqual({
      ja: { regular: 'NotoSansJP_400Regular', semibold: 'NotoSansJP_600SemiBold' },
      en: { regular: 'Inter_400Regular', semibold: 'Inter_600SemiBold' },
    });
  });

  test('the body and the chosen text styles read their sizes from the tokens (spec 190)', () => {
    expect(type.body.fontSize).toBe(typography.size.body);
    expect(type.soft.fontSize).toBe(typography.size.body);
    const missing = ROLES.filter(([file, style, token]) => {
      const text = sources.find((s) => s.file === file)!.text;
      return !new RegExp(`^\\s*${style}: \\{[^}\\n]*fontSize: typography\\.size\\.${token}\\b`, 'm').test(text);
    });
    expect(missing).toEqual([]);
  });

  test('no text of src is set at 16 in the regular weight: the body is 15, the label of an outline button too (spec 190; spec 192)', () => {
    const at16 = sources.flatMap(({ file, text }) =>
      [...text.matchAll(/^\s*(\w+): \{[^}\n]*\.\.\.(?:fonts\.body|fonts\.phrase|type\.body|type\.soft)\b[^}\n]*fontSize: 16\b/gm)].map((m) => `${file} ${m[1]}`),
    );
    // The label of an outline button took the body size with the Button of the design system (spec 192).
    expect(at16).toEqual([]);
  });

  test('no file of src names a font or writes a weight itself: a fontFamily or fontWeight takes its value from typography or fonts, and only typography.ts writes one (spec 190; spec 196)', () => {
    // Spec 196 (#783): what a text of a source file writes itself: a fontFamily or fontWeight (a key or a JSX prop) whose
    // value is not one member of `typography` or `fonts` (a literal, a number, another name, a shorthand), and the name
    // of a font file anywhere.
    const written = (text: string) => [
      ...[...text.matchAll(/\bfont(?:Family|Weight)(?:['"]?\]?\s*:|=(?=[{'"]))\s*\{?([^,}\n]*)/g)]
        .filter((m) => !/^(?:typography|fonts)(?:\.\w+)+$/.test(m[1].trim()))
        .map((m) => m[0].trim()),
      ...[...text.matchAll(/(?<=[{,]\s*)font(?:Family|Weight)(?=\s*[,}])/g)].map((m) => m[0]),
      ...[...text.matchAll(/['"`](?:NotoSansJP|Inter)_\d/g)].map((m) => m[0]),
    ];
    // Each sample beside its result, so a failure names the sample that broke (spec 155). The result of a hit is the exact
    // text matched, so a sample cannot pass on a match it was not written for (spec 197, #799).
    const hits: [string, string[]][] = [
      ["{ fontWeight: '600' }", ["fontWeight: '600'"]],
      ['{ fontWeight: 600 }', ['fontWeight: 600']],
      ['{ fontFamily: `Inter` }', ['fontFamily: `Inter`']],
      ['{ fontFamily: family }', ['fontFamily: family']],
      ['{ fontWeight: theme.weight.semibold }', ['fontWeight: theme.weight.semibold']],
      ['{ fontWeight: myTypography.weight.semibold }', ['fontWeight: myTypography.weight.semibold']],
      ["{ fontWeight: bold ? '700' : typography.weight.regular }", ["fontWeight: bold ? '700' : typography.weight.regular"]],
      ["{ fontWeight: typography.weight.regular ?? '700' }", ["fontWeight: typography.weight.regular ?? '700'"]],
      ["{ ['fontWeight']: weight }", ["fontWeight']: weight"]],
      ['{ color, fontWeight }', ['fontWeight']],
      ['<SvgText fontFamily={family}>', ['fontFamily={family']],
      ['<SvgText fontWeight="bold">', ['fontWeight="bold">']],
      ["const face = 'NotoSansJP_400Regular';", ["'NotoSansJP_4"]],
    ];
    expect(hits.map(([t]) => [t, written(t)])).toEqual(hits);
    const misses = [
      '{ fontFamily: typography.family.ja.regular, fontWeight: typography.weight.regular }',
      '{ fontFamily: fonts.body.fontFamily }',
      '<SvgText fontWeight={typography.weight.semibold}>',
      '{ ...fonts.heavy, fontSize: 15 }',
    ];
    expect(misses.map((t) => [t, written(t)])).toEqual(misses.map((t) => [t, []]));
    const uses = sources.filter(({ file }) => file !== TOKENS).flatMap(({ file, text }) => written(text).map((w) => `${file} ${w}`));
    expect(uses).toEqual([]);
  });

  test('the fonts are Noto Sans JP and Inter in a regular and a semibold face, loaded under the names the styles use, and the licence screen has the SIL Open Font License of both (spec 190)', () => {
    const families = Object.values(typography.family).flatMap((f) => Object.values(f));
    expect(Object.keys(FONT_FILES).sort()).toEqual([...families].sort());
    for (const file of Object.values(FONT_FILES)) expect(file).toBeTruthy();
    expect(Object.values(fonts).map((f) => f.fontFamily).sort()).toEqual([...families].sort());
    for (const name of ['@expo-google-fonts/inter', '@expo-google-fonts/noto-sans-jp']) {
      const entry = licenses.packages.find((p) => p.name === name)!;
      expect(entry.license).toBe('MIT AND OFL-1.1');
      expect(licenses.texts[entry.text!]).toContain('SIL Open Font License');
    }
  });
});
