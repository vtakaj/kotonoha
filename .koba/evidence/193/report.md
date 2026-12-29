# Evidence: spec 193 domutils held at 4.1.0 or later

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: required (`package-lock.json`, `package.json`: dependency files, rule of the same name in result.json)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-29T13:46:05Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The verifier ran `git apply --check -R work-items/193-domutils-advisories.patch` and `git patch-id --stable` on both sides | met | The reverse check succeeds. Both sides print `5d28c8b5a0e8bef573b665283661b9a3ac34fed6`, the id the spec names. `origin/main` = `main` = merge base = `7471fdc` |
| AC-2 | Only domutils 4.1.0 or later is installed | `ac2.txt`, and both `npm ls` commands re-run | met | `npm ls domutils --all` exits 0 and has one `domutils@` line: `domutils@4.1.2` under `css-select@5.2.2`. No line says `invalid`. The range query prints `(empty)`. `node_modules/domutils/package.json` is 4.1.2 |
| AC-3 | Only the files in Scope change, and in them only what "The change" names | `git diff --name-only` and `--numstat` against `origin/main`; the whole `package-lock.json` diff read | met | Only `package-lock.json`, `package.json` and `src/licenses.json` changed. Numstat is `1 0`, `86 16` and `16 4`. Lockfile entries touched: `node_modules/dom-serializer`, `dom-serializer/node_modules/{domelementtype,domhandler,entities}`, `node_modules/domutils`, `domutils/node_modules/{domelementtype,domhandler}`. All are `domutils`, `dom-serializer` or under them. No other entry changes |
| AC-4 | The advisories of domutils are gone from the audit | `ac4.txt`; `npm audit --omit=dev --json` and `npm audit --json` re-run; the base lockfile audited with `--package-lock-only` as a control | met | After the change all six lookups print `null`, and `--omit=dev` metadata is `total: 0`. On the base lockfile, `--omit=dev` lists exactly `css-select`, `domutils` and `react-native-svg` (3 high), so the database flags them and the change removes them |
| AC-5 | css-select still loads and selects under Node | `ac5.txt`; the exact `node -e` command re-run (Node v25.6.1) | met | Prints `1` and exits 0 |
| AC-6 | The bundle of the app does not take in domutils | `ac6.txt`; sources of `dist/export193/.../index-b354b7370929025e70b08c6356db9eb4.js.map` re-counted (export not re-run) | met | The map was written after the HEAD commit. It has 932 sources; the three paths count `0`, `0`, `0`. Control: `node_modules/react-native-svg` counts 112. `dist` is ignored by git |
| AC-7 | The checks pass, and the tests are the ones on `origin/main` | `verify.log`, `baseline.txt`, `result.json`; `src/licenses.test.ts` re-run | met | Lint, type check and unit tests pass with `Tests: 1056 passed, 1056 total`, the same as baseline (1056 at `7471fdc`). `src/licenses.test.ts` passes 3 of 3. `result.json` has `ok: true`, `exit_code: 0` |

## Files touched

- Changed: `package.json`, `package-lock.json`, `src/licenses.json`
- Changes not in the spec: no (the three files match the patch exactly, same patch-id)
- Changes to tests or verification settings: no

## Screenshots

None (the spec asks for none).

## Verifier's findings

- Weak tests: none. The spec adds and changes no tests; the criteria are checked by commands with exact expected values.
- Points that could not be checked from the evidence: none. The orchestrator's run of the precondition checks of "Before this spec" is not in the evidence folder; the verifier re-ran them.
- Conditional instructions in the spec: "Before this spec" says to stop and write a record if spec 190 is not merged or `git apply --check` fails. On `origin/main` the inter grep prints `1`, the css-what grep `1`, the domutils grep `0`, the lockfile has only `node_modules/domutils` 3.2.2, and the patch applied cleanly (identical patch-id). The normal branch was taken and no record was needed.
- Evidence notes: in `ac2.txt` the machine's "failed to copy trust settings of system certificate" lines were filtered out of the `npm ls` output; in `ac6.txt` the source map is an indexed map, so sources were read from `.sections[].map.sources`. The export's attempt to reach `cdp.expo.dev` was denied by the sandbox; the export still exited 0.

## Things for a human to check

- This change touches `package.json` and `package-lock.json` (an `overrides` entry `"domutils": "^4.1.0"`), so it needs a human's approval.
- The audit figures in the spec's "Seen when this spec was written" are out of date: the spec expected `npm audit --omit=dev` to go from 27 entries to 24 (`node-forge` and `expo` remaining). On today's `origin/main` the base has only the 3 entries of the domutils chain, and after the change there are 0. Other work fixed those advisories since; the criterion is unaffected.
- `react-native-svg/css` with `domutils` 4 has not been run on a device, as the spec says. Nothing in `src/` imports it.

## Follow-ups

- None
