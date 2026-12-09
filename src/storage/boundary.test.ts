import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sourceFiles(join(dir, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [join(dir, e.name)] : [],
  );
}

const usesSqlite = (file: string) => /['"]expo-sqlite(\/[^'"]*)?['"]/.test(readFileSync(file, 'utf8'));

test('the screen does not use the database directly', () => {
  const src = join(__dirname, '..');
  const outside = sourceFiles(src).filter((f) => !f.startsWith(__dirname + '/'));
  expect(outside.length).toBeGreaterThan(0);
  expect(outside.filter(usesSqlite)).toEqual([]);
  // The gateway itself is the one place that does use it.
  expect(usesSqlite(join(__dirname, 'openDatabase.ts'))).toBe(true);
});
