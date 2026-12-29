// Writes src/licenses.json: the name, version, license and license text of every package the app depends on (#475).
// The packages are those of package-lock.json that are neither dev nor optional (optional ones are the build tools'
// binaries for one platform). Run `npm run licenses` after a change of dependencies; a test checks that the list and
// package-lock.json agree.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));

// LICENSE_FONT too: a package of fonts keeps the license of its code in LICENSE and the SIL Open Font License of the
// fonts it bundles in LICENSE_FONT (spec 190), and the app has to show both.
const TEXT_FILE = /^(licen[cs]e|copying)([._-]|$)/i;

function licenseText(dir) {
  if (!existsSync(dir)) return null;
  const files = readdirSync(dir).filter((f) => TEXT_FILE.test(f)).sort();
  return files.length > 0 ? files.map((f) => readFileSync(join(dir, f), 'utf8').trim()).join('\n\n') : null;
}

const byKey = new Map();
for (const [path, entry] of Object.entries(lock.packages)) {
  if (path === '' || entry.link || entry.dev || entry.optional) continue;
  const name = path.slice(path.lastIndexOf('node_modules/') + 'node_modules/'.length);
  const key = `${name}@${entry.version}`;
  if (byKey.has(key)) continue;
  byKey.set(key, { name, version: entry.version, license: entry.license ?? null, text: licenseText(join(root, path)) });
}

// The same text is kept once: a package names it by its place in `texts` (null: no license file).
const sorted = [...byKey.values()].sort((a, b) => a.name.localeCompare(b.name, 'en') || a.version.localeCompare(b.version, 'en'));
const texts = [];
const packages = sorted.map(({ text, ...p }) => {
  if (text === null) return { ...p, text: null };
  let at = texts.indexOf(text);
  if (at < 0) at = texts.push(text) - 1;
  return { ...p, text: at };
});
writeFileSync(join(root, 'src', 'licenses.json'), `${JSON.stringify({ packages, texts }, null, 1)}\n`);
console.log(`src/licenses.json: ${packages.length} packages, ${texts.length} texts, ${packages.filter((p) => p.text === null).length} without a license file`);
