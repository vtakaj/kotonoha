// Corners and lines (decision 011, item 8; spec 127), read from the source: every corner of a style is RADIUS or PILL.
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { PILL, RADIUS } from './theme';

const SRC = __dirname;

// The source files of the app (no tests, no test helpers), those in the folders under src too (spec 132).
const sources = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .filter((f) => /\.(ts|tsx)$/.test(f) && !/\.test\.|\.testutil\./.test(f))
  .map((f) => ({ file: f, text: readFileSync(join(SRC, f), 'utf8') }));

// Every `border...Radius: value` written in a source file, with the value as written.
const corners = sources.flatMap(({ file, text }) =>
  [...text.matchAll(/\bborder\w*Radius:\s*([^,}\n]+)/g)].map((m) => ({ file, value: m[1].trim() })),
);

// The one exception: the key of the calendar is a 12-point sample of a cell, too small for RADIUS (it would turn round).
const EXCEPTIONS = [{ file: 'App.tsx', value: '3' }];

test('the search for corners reads the folders under src too (spec 132)', () => {
  const files = sources.map((s) => s.file);
  expect(files).toEqual(expect.arrayContaining(['App.tsx', join('phraseSets', 'chunkSet.ts'), join('storage', 'types.ts')]));
});

test('RADIUS is 16 and PILL is fully round (spec 127)', () => {
  expect(RADIUS).toBe(16);
  // Above half of the tallest thing with round ends (the 96-point disc of 場面で言う), so it is always cut to a half circle.
  expect(PILL).toBeGreaterThanOrEqual(999);
});

test('every corner in the source is RADIUS or PILL (or radius.card and radius.pill, the tokens they are), or the radius of a button, the key of the calendar aside (spec 127; spec 192; spec 194; spec 195)', () => {
  expect(corners.length).toBeGreaterThan(40);
  // The Button of the design system has corners of its own token, radius.button, and only it (spec 192).
  const button = (c: { file: string; value: string }) => c.file === join('design-system', 'components', 'Button.tsx') && c.value === 'radius.button';
  // The Progress of the design system takes the round ends of its bar from the token PILL is drawn from (spec 194), and
  // the Phrase Card its corners from the token RADIUS is drawn from (spec 195).
  const others = corners.filter((c) => c.value !== 'RADIUS' && c.value !== 'PILL' && c.value !== 'radius.pill' && c.value !== 'radius.card' && !button(c));
  expect(others).toEqual(EXCEPTIONS);
});
