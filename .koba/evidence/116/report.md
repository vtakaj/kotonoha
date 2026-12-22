# Evidence: spec 116 plist is held at 5.0.1 or later

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: required (`package.json`, `package-lock.json`: dependency change, rules `package.json` and `package-lock.json` in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-22T10:33:29Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The verifier re-ran both commands. | met | `git apply --check -R work-items/116-plist-override.patch` succeeded. Both patch-id commands printed the same id, `861073202935502f07771cca6b145534bf3537df`. The diff adds `"plist": "^5.0.1"` to `overrides`. In the lockfile, `node_modules/plist` goes from 3.1.1 to 5.2.2 and its `base64-js` dependency is removed. |
| AC-2 | Only plist 5.0.1 or later is installed | Re-ran `npm ls plist --all` without reinstalling anything and read `ac2.txt`. | met | Exit 0. The only `plist@` line is `plist@5.2.2`, under `simple-plist@1.3.1`. No line says `invalid`. `node_modules/plist/package.json` has version 5.2.2. The current `ac2.txt` matches. The committed `ac2.txt` (`plist@ extraneous`) came from the broken earlier run and is replaced by the uncommitted version. |
| AC-3 | The alert is gone from the audit | Re-ran both audits through `jq` and read `ac3.txt`. | met | For `--omit=dev`, `.vulnerabilities.plist` is `null` and there are no other vulnerabilities. For the full audit it is also `null`; the remaining entries are jsdom/jest only. The registry did answer, since the full audit returned entries. |
| AC-4 | simple-plist still reads and writes plist files | Re-ran the round-trip command from the repository root and read `ac4.txt`. | met | It printed `round trip ok` and exited 0. Local Node is v25.6.1. |
| AC-5 | Only the files in Scope change | Ran `git diff --name-only origin/main...HEAD` and `git status`. | met | Committed changes: `package.json`, `package-lock.json`, and `.koba/evidence/116/{ac2.txt,result.json,run.json,run.md}`. Uncommitted: `ac2.txt` and `result.json` changed, `ac3.txt` and `ac4.txt` are new, all under `.koba/evidence/116/`. Caveat: `git fetch` failed (access error), so the local `origin/main` (`1624397`) was used. That is also the merge-base. |
| AC-6 | The checks pass | Re-ran `.koba/verify.sh` and read `verify.log`. | met | Exit 0: lint and the type check pass, and 43 suites / 748 tests pass, the same count as the spec's prototype on main. `verify.log` records the same result. No test files changed. |

## Files touched

- Changed: `package.json`, `package-lock.json` (changed_files in result.json)
- Evidence: files under `.koba/evidence/116/`
- Changes not in the spec: no
- Changes to tests or verification settings: no

## Screenshots

None (E2E is off the gate; the spec asks for none).

## Verifier's findings

- Weak tests: none. AC-1 to AC-5 are command checks with exact expected outputs, and AC-6 runs the existing suite unchanged.
- One gap: AC-4 checks only a round trip through `simple-plist`. It does not check `expo prebuild`, the real consumer. The spec covers this only by mentioning its prototype, not by a criterion.
- Conditional instructions in the spec:
  - "If it does not apply, stop and write a record." The patch did apply: AC-1's reverse check and the identical patch-ids show it. No record was needed.
  - "If it shows `plist@3.1.1` ... stop and write a record." No 3.1.1 appeared in `npm ls`. No record was needed.
  - "Do not run `npm ci` or `npm install`." The first run did run `npm ci` inside the sandbox, which broke `node_modules` (see `run.md`). That happened before commit 8e385e9 (#483) added this instruction. The first run stopped and, according to `run.md`, wrote record `.koba/log/2026-12-22-01.md`; `.koba/log/` is empty now, presumably filed as an issue by `koba-run` (not confirmed). For the current run there is no sign of a reinstall in the sandbox: `run.json` and `run.md` describe only the first, stopped run, and `node_modules` matches the new lockfile.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- The spec's `human_check` is empty.
- `result.json` flags `package.json` and `package-lock.json` for human review (dependency change).
- plist 5 is ES-modules only. It works because Node 22.12 or later can `require` ES modules. The workflows (`.github/workflows/koba.yml`, `release.yml`) pin Node 24. The repository has no `engines` field or `.nvmrc`, so a developer on an older Node would see `expo prebuild` fail.

## Follow-ups

- `.koba/evidence/116/run.md` and `run.json` are committed but still describe the first, stopped run ("not committed", "verify failed, exit 127"). The evidence for spec 116 therefore contradicts `result.json` (ok: true) and should be regenerated or marked as superseded.
- Spec 116, AC-4: only a round trip through `simple-plist` is checked. Consider a check that `npx expo prebuild --platform ios --no-install` still loads `xcode` with plist 5.
- The repository has no `engines.node` (or `.nvmrc`) requiring Node ≥ 22.12, which plist 5.x needs for `require` of ES modules (spec 116, "Decisions for a human").
