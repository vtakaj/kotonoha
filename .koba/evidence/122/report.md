# Evidence: spec 122 a screen reader cannot read the answer in practice while it is hidden

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-23T08:04:56Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/122-hidden-answer-a11y.patch`, and the patch ids | met | The reverse check succeeded. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/122-hidden-answer-a11y.patch` both print `2f30e3ca753ae16db94ba024243f73ebf4187035` |
| AC-2 | The hidden answer is not an accessibility element, and the shown words are | `src/Practice.test.tsx` › "a screen reader cannot read the answer while it is hidden (#507)" (lines 627-634); re-ran the AC-2 command; read `ac2.txt` | met | The test expects `accessible` exactly `false` before the first word, then exactly `true` and the label `'Nice'` after `advance(7000)`. Re-run: `Tests: 130 skipped, 1 passed, 131 total`, same as `ac2.txt` (the 130 skipped are filtered out by `-t`) |
| AC-3 | The test fails without the fix | `ac3.txt`; the working tree afterwards | met | `FAIL` on line 630 (`Expected: false / Received: true`), `Tests: 1 failed`. The working tree is clean again |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Prints only `src/Practice.test.tsx` and `src/Practice.tsx` (the spec and work-item files were already merged into main in 88218b9) |
| AC-5 | The checks pass, and no test is gone | `verify.log`, `result.json`, and the `-G` diff | met | `verify.log` ends with `Tests: 759 passed, 759 total`; `result.json` has `ok: true`, `exit_code: 0`, head `b19c1e0`. The `-G "^[[:space:]]*test[.(]"` diff prints only `src/Practice.test.tsx` |

## Files touched

- `src/Practice.tsx` (changed)
- `src/Practice.test.tsx` (changed)
- Changes not in the spec: no. The branch diff against `origin/main` is exactly the patch: two files, 18 lines added and 1 removed
- Changes to tests or verification settings: no. One test added; no existing test, `.koba/verify.sh`, `.koba/config.json`, lint settings or `package.json` changed

## Screenshots

None (E2E is off the gate; the spec asks for none).

## Verifier's findings

- Weak tests: none. The new test checks exact values (`toBe(false)`, `toBe(true)`, `toBe('Nice')`), runs without conditions, and AC-3 shows it fails without the fix
- Points that could not be checked from the evidence: that `npm ci` / `npm install` was not run. Nothing points to it: `package.json` and the lockfile are unchanged
- Conditional instructions in the spec: "If the patch does not apply, stop and write a record" — the patch applied (AC-1 shows the diff is identical to it), so no record was written
- AC-3 was run before the change was committed, so `git checkout src/Practice.tsx` would have discarded the patch; the line was restored by hand instead. After the commit, AC-1 confirms the committed diff is exactly the patch
- Conflicts with the project's testing rules: none. The test uses fake timers through the `advance` helper; no E2E or screenshot is asked for; the spec names the existing tests it changes (0)

## Things for a human to check

- The spec's `human_check`: on the iOS simulator, the accessibility tree of practice has no answer while the answer is hidden, and has the words shown once they appear (the operator attaches the trees in a comment on the pull request). Unit tests only look at the `accessible` prop, not at what VoiceOver actually reads
- TalkBack on Android is not checked (recorded as a decision in the spec)

## Follow-ups

- None
