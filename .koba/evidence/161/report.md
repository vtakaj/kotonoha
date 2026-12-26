# Evidence: spec 161 practice counts its ten sentences at the top (N / 10)

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: human_review false, no reasons)
- koba version: v0.11.0-21-ge9d8deb
- Date and time: 2026-12-26T23:18:53Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Whether the change is exactly the patch | met | `git apply --check -R work-items/161-practice-count-of-ten.patch` succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/161-practice-count-of-ten.patch` both give `092fa0c64241756adf84df05935b11626500ab5d`, the id the spec names. |
| AC-2 | The new tests and the tests of spec 159 and 160 pass | Whether the six named tests ran and passed | met | The spec's command exited 0 with `Tests: 511 skipped, 6 passed, 517 total`, and all six names are `passed` (`ac2.txt`, `ac2-names.txt`, `ac2-full.txt`). `verify.log` shows the full suite passing (942 passed). |
| AC-3 | Only the files in Scope change | Which files changed | met | `git diff --name-only origin/main...HEAD` lists only `src/App.tsx`, `src/Practice.tsx`, `src/App.test.tsx` and `src/Practice.test.tsx`. The spec, work item and patch came in with merge c9b06cc. |
| AC-4 | The new tests catch a wrong count and a ladder without the count; spec 159/160 tests still reproduce #668; no test reads 「今日 N / M」 | Steps 2 to 6 of "Breaking the app" | met | Run by the verifier, each file put back with `git checkout`. Step 2: 1 insertion/1 deletion, 4 failed, 2 passed (both spec 161 tests in `Practice.test.tsx`, the spec 161 test in `App.test.tsx`, the spec 159 test). Step 3: 2 failed (spec 161 App, spec 159), 1 passed. Step 4: 2 failed (spec 159, spec 160), 1 passed. Step 5: `0` for each of the four files and for the spec 159 section. Step 6: patch id matches AC-1, tree clean apart from `.koba/evidence/161/`. |
| AC-5 | The checks pass, and the tests are 1 more | verify.log against baseline.txt | met | `verify.log`: lint, type check and unit tests pass with `Tests: 942 passed, 942 total`. `baseline.txt` (c9b06cc, exit 0): `Tests: 941 passed, 941 total`. |

## Files touched

- Changed: `src/App.tsx`, `src/Practice.tsx`, `src/App.test.tsx`, `src/Practice.test.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: tests changed as the spec lists (13 changed, 4 renamed, 2 removed, 3 added); the spec 129 test gets stronger. No change to `.koba/`, `package.json` or lint settings

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test: the spec 161 test in `src/App.test.tsx` ("the count of the ten sentences in 練習する") is meant to reproduce the #669 case (today's amount fewer than ten on a new install on WEDNESDAY), but never asserts that today's amount is below `PRACTICE_SIZE`. The spec 159 test used to check `total <= PRACTICE_SIZE`, and that check was removed with `today-count`. If the fixtures change, the test could stop covering #669 and still pass.
- Conditional instruction "Before this spec": `grep -c 'todayCount={ladder' src/App.tsx` printed `1` and the patch applied (patch id matches), so the normal branch was taken and no record was needed.
- The AC-2 outputs were missing from the evidence folder at the time of the cross-check and the AC-4 output (`ac4.txt`) is not kept; the verifier re-ran both and got the expected results. The AC-2 outputs were then written to this folder (`ac2.txt`, `ac2-names.txt`, `ac2-full.txt`); `ac2.json` is not kept because it holds absolute local paths.

## Things for a human to check

- spec 161 `human_check`, on the iOS simulator or an iPhone with a development or Release build and the chunk set on:
  1. Home's hero shows 「10問・約3分」 and 「10問で終わります」; after 練習する the top shows 「1 / 10」 on the pattern card and the first sentence, 「2 / 10」 on the second and on the cards of 替えて言う and the steps of 続きを言う and 質問に答える after it, then up to 「10 / 10」 on the last sentence; nothing reads 「今日 N / M」.
  2. After 言えなかった once, the sentence comes back at the end with the count still 「10 / 10」.
  3. On a new install, saying 言えた to the end still shows 「今日の分は終わり」 with the mark and line of はじめて、今日の分が終わった (the tap needs an iPhone).
  4. With VoiceOver on, the pill reads 「10問中3問目」 (for the third).
  5. At the largest accessibility text size, the pill stops growing where 残り and やめる stop.
  6. Whether the wording and the points under "Decisions for a human" are acceptable: with fewer than ten phrases on the device T is smaller while home still says 10問; today's amount is no longer shown during practice; the docs (R-33 and decision 011, English and Japanese) still describe 「今日 N / M」.
- The new pill (「N / T」 and its reading 「T問中N問目」) has only been checked in unit tests, not on a device.

## Follow-ups

- In `src/App.test.tsx`, "the count of the ten sentences in 練習する (spec 161)" should assert that today's amount on the WEDNESDAY new install is below `PRACTICE_SIZE`, so the test keeps reproducing the #669 case if the fixtures change.
