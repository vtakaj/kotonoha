# Evidence: spec 132 tests only — the test follow-ups of specs 124 to 131

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-24T10:23:06Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Re-ran `git apply --check -R work-items/132-test-hardening.patch` (exit 0), and the patch-ids of `git diff origin/main...HEAD -- src` and of the patch file | met | Both print `08f73ec65b552b7fb90fc36fc7e0e718d0846162`, the id in the spec; `ac1-ac5-ac6.txt` |
| AC-2 | The new tests pass | Re-ran `npx jest -t "spec 132"` | met | `Tests: 813 skipped, 4 passed, 817 total`, as in `ac2.txt`; the 4 are the three in the new App.test.tsx group and the one in radiusAndLines.test.ts |
| AC-3 | The changed tests pass | Re-ran jest on the four Scope test files | met | `Tests: 471 passed, 471 total`, as in `ac3.txt` |
| AC-4 | The changed tests catch what the old ones let through | Repeated the four `sed` breaks in a copy of HEAD, ran `npx jest`, put back the merge-base test files and ran again | met | New tests: `4 failed, 813 passed, 817 total`, same 4 names as `ac4.txt`; old tests with the app broken: `813 passed, 813 total`; restore patch-id line in `ac4.txt` matches AC-1 |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` and `git status` | met | Only the 4 Scope test files; the only untracked folder is `.koba/evidence/132/` |
| AC-6 | The checks pass, and no test is removed | `verify.log`, re-ran lint and the type check; count on origin/main from the AC-4 run of the merge-base test files | met | `verify.log`: `Tests: 817 passed, 817 total`; merge-base test files give 813 (817 − 813 = 4); the diff removes or renames no `test(` |

## Files touched

- `src/App.test.tsx`, `src/Icon.test.tsx`, `src/Practice.test.tsx`, `src/radiusAndLines.test.ts` (changed)
- Changes not in the spec: no (the diff is exactly the patch; it matches the spec's 4 new tests, 11 changed tests and the helper `missedYesterday`)
- Changes to tests or verification settings: tests yes, as the spec asks (assertions made stricter); verification settings no (`.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint settings are unchanged)

## Screenshots

None (E2E is off the gate; the spec asks for none).

## Verifier's findings

- Weak test: `src/App.test.tsx` "a notice practice after 練習する has ended starts at its own first sentence…" (spec 132) is failed by none of the AC-4 breaks, nor by removing `setLadder(false)` from `closePractice` (only the other new test failed). The spec says this kind of leftover state cannot be seen on screen ("What the tests of #531 can and cannot see"), so the test only guards against regressions. Not a blocker.
- Weak test: in `src/Icon.test.tsx` the expected `d` `'M12 9v4l2.5 2M9 2h6'` is the same string as the implementation. The spec asks for this literal and AC-4 shows the test catches a change to it, so it is acceptable.
- Conditional instruction "If the patch does not apply, stop and write a record": the patch applied (AC-1's reverse check passes, the patch-ids match), so that branch was not taken and no record was needed.
- Conflicts with the project's testing rules: none. No E2E or screenshot is asked for; repeated presses each follow a check of the card shown, so a press on an unmounted card would fail the test; no test depends on real time.

## Things for a human to check

- None (`human_check` is empty; nothing changes on screen)

## Follow-ups

- `src/App.test.tsx` "a notice practice after 練習する has ended starts at its own first sentence with no pattern card, and is ten sentences (spec 132)": no single break of `closePractice` makes it fail (I tried the AC-4 breaks and removing `setLadder(false)`). Either name one app break it is meant to catch and check that it fails on it, or note in the test that it only guards against regressions.
