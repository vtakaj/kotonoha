import * as fs from 'fs';
import * as path from 'path';
import licenses from './licenses.json';

// src/licenses.json is written by `npm run licenses` (scripts/licenses.mjs, #475). These tests fail when a dependency
// changed and the list was not written again.
type LockEntry = { version: string; dev?: boolean; optional?: boolean; link?: boolean; license?: string };

const lock: { packages: Record<string, LockEntry> } = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package-lock.json'), 'utf8'));

const fromLock = () => {
  const keys = new Map<string, LockEntry>();
  for (const [where, entry] of Object.entries(lock.packages)) {
    if (where === '' || entry.link || entry.dev || entry.optional) continue;
    const name = where.slice(where.lastIndexOf('node_modules/') + 'node_modules/'.length);
    keys.set(`${name}@${entry.version}`, entry);
  }
  return keys;
};

test('the license list has every package of package-lock.json that is neither dev nor optional, once each', () => {
  const listed = licenses.packages.map((p) => `${p.name}@${p.version}`);
  expect(new Set(listed).size).toBe(listed.length);
  expect([...listed].sort()).toEqual([...fromLock().keys()].sort());
});

test('each package has the license of package-lock.json, and its text, if any, is in the texts', () => {
  const lockOf = fromLock();
  for (const p of licenses.packages) {
    expect(p.license).toBe(lockOf.get(`${p.name}@${p.version}`)!.license ?? null);
    if (p.text !== null) expect(typeof licenses.texts[p.text]).toBe('string');
  }
  // Every text is used, and none is kept twice.
  const used = new Set(licenses.packages.map((p) => p.text).filter((t) => t !== null));
  expect(used.size).toBe(licenses.texts.length);
  expect(new Set(licenses.texts).size).toBe(licenses.texts.length);
});

test('the packages are in the order of their names', () => {
  const names = licenses.packages.map((p) => `${p.name} ${p.version}`);
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
});
