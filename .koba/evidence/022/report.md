# Evidence: spec 022 clear the seven alerts on glob, minimatch and css-what

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`package.json`, `package-lock.json`: dependency files, rules `package.json` and `package-lock.json` in result.json)
- koba version: v0.10.2
- Date and time: 2026-12-13T14:08:38Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `overrides` with exactly the three entries, directly before `"jest"`, nothing else changed | Read the `package.json` diff; `git diff --numstat origin/main...HEAD -- package.json` | met | Prints `5	0`. One `overrides` block with `glob ^14.0.6`, `minimatch ^11.0.8`, `css-what ^8.1.0`, directly before `"jest"`; no other line changes |
| AC-2 | No `glob` older than 14.0.6 | `npm ls "glob@0 - 14.0.5" --all` | met | Prints `(empty)`. Only `glob@14.0.9` is installed and it is the only `glob` entry in the lockfile |
| AC-3 | No `minimatch` older than 11.0.8 | `npm ls "minimatch@0 - 11.0.7" --all` | met | Prints `(empty)`. Only `minimatch@11.0.13`, the only `minimatch` in the lockfile |
| AC-4 | No `css-what` older than 8.1.0 | `npm ls "css-what@0 - 8.0.99" --all` | met | Prints `(empty)`. `css-what` moved from 6.2.2 to 8.1.0, under `css-select@5.2.2` |
| AC-5 | Lockfile matches `package.json` | `npm ci --dry-run` | met | Exit code 0 ("up to date"). Only `EBADENGINE` warnings for Expo and Metro on local node v25.6.1, not caused by this change |
| AC-6 | Only `package.json` and `package-lock.json` outside `.koba/`, `specs/`, `work-items/` | The spec's `git diff --name-only ...` command | met | Prints nothing |
| AC-9 | No other dependency moves in the lockfile | Compared every `packages` entry between `origin/main` and HEAD, with dependents before and after | met | Every other changed entry is used only by old or new `glob`/`minimatch`, or nested under such a package (list below) |
| AC-7 | Checks pass; no test added or removed | `verify.log`; re-ran `bash .koba/verify.sh`; `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- src` | met | Lint, type check, 205/205 tests pass (exit code 0); the `git diff -G` command prints nothing |
| AC-8 | Tests pass with coverage | `npx jest --coverage --coverageDirectory "$TMPDIR/cov022"` | met | Exit code 0, 13 suites, 205 tests, coverage table printed. Output sent to `$TMPDIR` instead of `dist/coverage` to keep the tree unchanged; same flag. `verify.log` has no coverage run, so the verifier's run is the only evidence |

### Lockfile entries other than the three (AC-9)

- Changed:
  - `path-scurry` 2.0.2 → 3.0.3. Only `glob` depends on it, before and after
  - `path-scurry/node_modules/lru-cache` 11.5.4 → 11.6.0, nested under `path-scurry`
- Added:
  - `@isaacs/nonrecursive-glob-match` 1.1.0. Only `minimatch@11.0.13` depends on it
- Removed, because only old `glob` 7.2.3 or 10.5.0 used them:
  - `@isaacs/cliui` with its nested `ansi-regex`, `ansi-styles`, `emoji-regex`, `string-width`, `strip-ansi` and `wrap-ansi`
  - `@pkgjs/parseargs`, `jackspeak`, `foreground-child` with its nested `signal-exit`, `package-json-from-dist`, `eastasianwidth`
  - `string-width-cjs`, `strip-ansi-cjs`, `wrap-ansi-cjs` with its nested `ansi-styles`
  - `fs.realpath`, `inflight`, `once`, `wrappy`, `path-is-absolute`
- Removed, because only old `minimatch` 3.x or 9.x used them:
  - `concat-map`
  - the nested `brace-expansion` 1.x/2.x and `balanced-match`, and the nested `path-scurry` 1.11.1, under `@jest/core`, `@jest/reporters`, `jest-config`, `jest-expo`, `jest-runner`, `jest-runtime`, `jest-snapshot` and `test-exclude`

The top-level copies of `signal-exit`, `ansi-regex`, `ansi-styles`, `string-width`, `strip-ansi`, `wrap-ansi`, `brace-expansion` and `balanced-match` are unchanged.

## Files touched

- Changed: `package.json`, `package-lock.json`
- Changes not in the spec: no
- Changes to tests or verification settings: no

## Screenshots

None (the spec asks for no screenshot from the run).

## Verifier's findings

- AC-2 to AC-4 check the installed `node_modules`, not `package-lock.json`. The verifier also checked the lockfile directly; only the new versions appear there. `npm ci --dry-run` reported "up to date", so the installed tree matches the lockfile
- AC-5 runs `npm ci --dry-run` against an existing `node_modules`. It shows the lockfile and `package.json` agree, but it is not a real clean install
- Conditional instructions:
  - "If `npm install` cannot reach the registry, stop and record": the registry was reached (the lockfile has new versions with `registry.npmjs.org` tarballs and integrity hashes), so no record was due, and none exists for 022
  - "If a check fails with the overrides, stop and record": no check failed; the overrides keep the ranges the spec set
  - "Do not run `npm audit fix`, do not edit the lockfile by hand": cannot be proved directly; what is visible is consistent with it (only the target packages and the packages only they use change, and `npm ci --dry-run` accepts the lockfile)
  - "No E2E and no screenshot": none was taken; `verify.log` shows the E2E step skipped

## Things for a human to check

- `human_check`: the app, built from the work branch, starts in the iOS simulator; the list and a practice work as before. There is no screenshot in the evidence folder; the spec leaves that to the assistant after the run
- `irreversible: [dependencies]`: the overrides force major versions that the parent packages did not ask for. Merging accepts that

## Follow-ups

- None
