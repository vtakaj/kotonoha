# Evidence: spec 165 the e2e flows follow the app again

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-21-ge9d8deb
- Date and time: 2026-12-27T01:17:32Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/165-e2e-follow-the-app.patch` and `git diff origin/main...HEAD -- e2e src \| git patch-id --stable` against the patch file, re-run by the verifier | met | Both give `db2fcc9ce99938bc8d5dcbd0f9d019a655844096`, the id the spec names; the reverse check succeeds |
| AC-2 | The test of spec 161 passes with the new line | `ac2.txt`, `ac2-full.txt`, the spec's `grep -c`, and a re-run of the jest command | met | `ac2.txt`: `Tests: 360 skipped, 1 passed, 361 total`, no `●` lines, no `failed`; `grep -c` prints `1`; the line sits after the `today-plan` assertion and before the press of 練習する |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` and `--numstat -- src` | met | Eight files: the seven flows in Scope and `src/App.test.tsx`; numstat `1	0	src/App.test.tsx`. The spec, work item and patch are already on origin/main (36593b8) |
| AC-4 | The new line catches a today's amount that reaches the ten | `ac4.txt` | met | Step 2: +1 −1, then 1 failed with `Expected: < 10`, `Received: 10`. Step 3: 1 deletion, then 1 passed. Step 4: patch id equals AC-1's; the tree is clean apart from `.koba/` and `.bak/` is gone (the `git status` output itself is not in the log; checked by the verifier on the tree) |
| AC-5 | No flow keeps the old selector; each practising flow taps 案内を閉じる | Both greps, re-run by the verifier | met | `grep -l '\[0-9\]+問' e2e/*.yaml` prints nothing; the `案内を閉じる` count is `1` for attempts, hint, listen, practice and look |
| AC-6 | The checks pass, and the tests are as many as before | `verify.log` against `baseline.txt` | met | Lint, type check and unit tests pass: `Tests: 960 passed, 960 total`, the same as `baseline.txt` |

The verifier also checked the values the flows assert against the app source: the home plan `10問・約3分。10問で終わります` (`src/App.tsx:1503`), the pill `T問中N問目` (`src/Practice.tsx:417`), the button name `案内を閉じる` (`src/onboarding.ts:17`), and `testID="practise-button"` (`src/App.tsx:925`).

## Files touched

- Changed: `e2e/attempts.yaml`, `e2e/default-set.yaml`, `e2e/hint.yaml`, `e2e/listen.yaml`, `e2e/look.yaml`, `e2e/paste.yaml`, `e2e/practice.yaml`, `src/App.test.tsx`
- Changes not in the spec: no (the diff of `e2e` and `src` is exactly the patch)
- Changes to tests or verification settings: yes — one assertion added to `src/App.test.tsx` and the seven Maestro flows changed, as the spec asks. Nothing changed in `.koba/verify.sh`, `.koba/config.json`, the lint settings or `.github/`

## Screenshots

None: E2E is off the gate, and the spec asks for no screenshot.

## Verifier's findings

- Weak tests: none that block the merge. The spec itself notes that `practice.yaml` keeps a weak `extendedWaitUntil: visible: 'Hello-en'` (Decisions for a human).
- Points that could not be checked from the evidence: the run of the ten Maestro flows. The spec says the step lines are kept in `.koba/evidence/165/e2e.txt`, but that file is not in the evidence folder; the passing of the flows rests only on the spec's text.
- Conditional instructions in the spec: "Before this spec" — `grep -c 'export const SAY_HEADING' src/sceneQuestions.ts` prints `1` and the patch went in unchanged (patch ids match, the reverse check succeeds), so the branch with no stop and no record was taken. Step 4 of AC-4 — `.bak/s165` is removed and the tree is clean apart from `.koba/`.

## Things for a human to check

- On a Mac with Xcode and Maestro, with a Release build of this branch installed on an iPhone simulator (the commands of "Running the flows by hand" in `specs/165-e2e-follow-the-app.md`), run each of the ten flows of `e2e/` with `maestro --device <the simulator> test e2e/<name>.yaml` and check that each ends without a FAILED step. No run of the flows is in this evidence: `e2e.txt`, which the spec names, is not in the folder.
- Say whether the e2e flows may stay off the CI gate as they are now (`.koba/verify.sh`, `.github/workflows/koba.yml`), or when they should be run (for example nightly, or before a release).
- Say whether what "Decisions for a human" in the spec leaves to the owner is acceptable: the button found by its id, the weak `Hello-en` assertion kept in `practice.yaml`, no new flow for 型をえらぶ / 質問に答える, and the long single line of #680 counting every phrase rather than the switched-on ones.

## Follow-ups

- Spec 165 says `.koba/evidence/165/e2e.txt` holds the Maestro step lines of the flow runs, but the file is missing from the evidence folder. Either add the file or stop referring to it in later specs.
