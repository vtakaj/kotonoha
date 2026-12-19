# Evidence: spec 056 the settings screen shows the version and the build number

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-19T06:28:28.329Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The label follows change 1 for each platform | `src/appVersion.test.ts`: "the label names the version and the build of each platform". It reads `app.json` with `fs` and compares exact strings for `ios`, `android` and `web`; the expected values come from `app.json`, not from the implementation | met | The verifier re-ran the test and it passed. The full suite passed in `verify.log` (29 suites, 423 tests) |
| AC-2 | The settings screen shows the line | "the settings screen" now ends with checks for the text, the style `{ ...type.soft, textAlign: 'center' }`, that the role is not `button`, that there is no `onPress`, and the tree order of the hint before `#app-version`. "a failed save of the delay" gains one line checking that 「保存できませんでした」 comes before `#app-version`. The diff only adds lines; no existing line changed. In `src/App.tsx:721-731`, `Settings` is the last content before `StatusBar`, so the line really is at the bottom | met | The verifier re-ran both tests and they passed. They are also in the full run in `verify.log` |
| AC-3 | No new dependency | `git diff origin/main...HEAD -- package.json package-lock.json` prints nothing. The `grep -c` prints 0 for `src/appVersion.ts` and 0 for `src/Settings.tsx` | met | The verifier ran both commands |
| AC-4 | Nothing else changes | `git diff --name-only origin/main...HEAD` lists only `src/App.test.tsx`, `src/Settings.tsx`, `src/appVersion.test.ts` and `src/appVersion.ts`. The spec and the work item are already on `origin/main` (PR #242), so they are not in the diff. That is still inside the allowed list | met | The verifier ran the command; `changed_files` in `result.json` agrees. Caveat: `git fetch` failed in the sandbox, so the comparison is against the local `origin/main` (9574adb) |
| AC-5 | The checks pass | `.koba/verify.sh` runs lint, the type check and the unit tests. It skips E2E, which matches the project's rule | met | `verify.log` shows lint, the type check and the unit tests passing. `result.json` has `ok: true`, `exit_code: 0`, and its `head` (3381bbd) is the current HEAD with no uncommitted files |

## Files touched

- `src/App.test.tsx` (changed)
- `src/Settings.tsx` (changed)
- `src/appVersion.test.ts` (added)
- `src/appVersion.ts` (added)
- Changes not in the spec: no
- Changes to tests or verification settings: no change to verification settings (`.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint settings are unchanged). The two existing tests named in the spec only gain lines; no test line was removed or loosened

## Screenshots

None in the evidence folder. E2E is off the gate; the screenshot for `human_check` is attached by the operator in a comment on the pull request.

## Verifier's findings

- Weak tests: AC-2: the expected text is `versionLabel(Platform.OS)`, which is the same call the screen makes. The spec asks for this, and AC-1 checks the function on its own, so it is acceptable. However, jest-expo runs with `Platform.OS === 'ios'`, so the Android label is only checked at the function level, never on the rendered screen.
- Points that could not be checked from the evidence: AC-4 was compared against the local `origin/main` (9574adb), because `git fetch` failed in the sandbox.
- Conditional instructions in the spec: none. `.koba/log/` does not exist.
- Conflicts with the project's testing rules: none. All checks are unit tests; the spec lists both existing tests it changes (issue #174); nothing depends on time.

## Things for a human to check

- From the spec's `human_check`: on the simulator, the settings screen with the new line at the bottom (the operator attaches a screenshot in a comment on the pull request)

## Follow-ups

- None
