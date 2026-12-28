import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { PILL, RADIUS } from '../../theme';
import { radius } from './radius';
import { spacing } from './spacing';

// ---- Spec 189 (#769): the spacing and radius tokens of the design system ----

const SRC = join(__dirname, '..', '..');
// The source files of the app (no tests, no test helpers), those in the folders under src too.
const sources = (readdirSync(SRC, { recursive: true }) as string[])
  .filter((f) => /\.tsx?$/.test(f) && !/\.test\.|testutil/.test(f))
  .map((f) => ({ file: f, text: readFileSync(join(SRC, f), 'utf8') }));

describe('the spacing and radius tokens of the design system (spec 189)', () => {
  test('the spacing scale is 4, 8, 12, 16, 24 and 32 (spec 189)', () => {
    expect(spacing).toEqual({ xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 });
  });

  test('the radius tokens: 16 for a card, fully round for a pill and a button (spec 189)', () => {
    expect(radius).toEqual({ card: 16, pill: 999, button: 999 });
  });

  test('RADIUS, PILL and the side of a screen draw from the tokens (spec 189)', () => {
    expect(RADIUS).toBe(radius.card);
    expect(PILL).toBe(radius.pill);
    const app = sources.find((s) => s.file === 'App.tsx')!.text;
    expect(app).toMatch(/^const SCREEN_SIDE = spacing\.xl;$/m);
  });

  test('no file of src writes the number of a corner itself: only radius.ts has them, the key of the calendar aside (spec 189)', () => {
    // A key or a constant whose name holds "radius" set to a number, and the 999 of a pill anywhere.
    const written = sources.flatMap(({ file, text }) => [
      ...[...text.matchAll(/\b\w*radius\w*\s*[:=]\s*(\d[\d.]*)/gi)].map((m) => ({ file, value: m[1] })),
      ...[...text.matchAll(/\b999\b/g)].map(() => ({ file, value: '999' })),
    ]);
    const others = written.filter((w) => w.file !== join('design-system', 'tokens', 'radius.ts'));
    // The key of the calendar is a 12-point sample of a cell, too small for the card radius (spec 127).
    expect(others).toEqual([{ file: 'App.tsx', value: '3' }]);
  });
});
