# Evidence: spec 076 the contents hide each answer until the card is tapped

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review: false` in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-20T07:05:39Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Both cards start hidden (opacity 0, hint 「タップで答え」 absolute at 0/0, label 「…の答えを見る」, `expanded: false`), every text themed; a tap shows that card only; hint and target are `fonts.body`/`palette.textSoft`/14; a second tap hides it; nothing is saved; 直す still opens フレーズを直す | "a tap shows the answer of that card only, and a second tap hides it" (`src/App.test.tsx`, describe "the answers in the list"): on load both cards are hidden with the hint, label, `expanded: false` and role button; `expectEveryTextThemed()`; hint/target font, colour and size; a tap on card 1 gives opacity 1, no hint, label 「おはようの答え Good morning」, `expanded: true`, while card 0 stays hidden; a second tap hides it; `mockUpdateCalls`/`mockRemoveCalls` `toEqual([])`; 直す opens the 「フレーズを直す」 header | met | `verify.log`: 466/466 passed; the verifier's re-run of the describe gave 3 passed; every check compares against a concrete expected value |
| AC-2 | After showing an answer, leaving for home and opening 自分のフレーズ again shows it hidden | "the contents open with every answer hidden again": show an answer, `goHome()`, `openSet('mine')`, both cards hidden | met | Same as above |
| AC-3 | In `default`, every `phrase-target` has opacity 0 and the first card is hidden as in AC-1 | "the sets of the app hide their answers too": every `phrase-target` opacity 0; the first card's native and target read from the DB and passed to `expectHidden` | met | Same as above |
| AC-4 | No existing test changes | `git diff -U0 origin/main...HEAD -- src/App.test.tsx` has a single hunk `@@ -4892,0 +4893,91 @@`; nothing deleted; `origin/main:src/App.test.tsx` is 4892 lines long | met | git output |
| AC-4b | The flows are changed as in change 4 and nowhere else | The `e2e/` diff touches only register 24–25 and 32–33, edit 20, 31–32, 35 and 45, listen 20, practice 32; content matches change 4. `src/App.tsx:552` replaces the list with the edit screen (early return), so after 保存 the list remounts hidden and the next `tapOn: 'Hello-jaの答えを見る'` is consistent. The flows were not run | met | git diff |
| AC-5 | Nothing else changes | `git diff --name-only origin/main...HEAD` lists only `src/SetContents.tsx`, `src/App.test.tsx` and the four flows; spec and work item are already on main through #315; only `.koba/evidence/076/` is untracked | met | git output, `changed_files` in result.json |
| AC-6 | The checks pass | `verify.log`: lint, type check, unit tests (32 suites, 466 tests passed), E2E skipped as off the gate; result.json `ok: true`, `exit_code: 0`, head `0b785dc` matches HEAD; the verifier's re-run of lint and typecheck printed no errors | met | `.koba/evidence/076/verify.log`, `result.json` |

## Files touched

- Changed: `e2e/edit.yaml`, `e2e/listen.yaml`, `e2e/practice.yaml`, `e2e/register.yaml`, `src/App.test.tsx`, `src/SetContents.tsx`
- Changes not in the spec: no. `src/SetContents.tsx` follows changes 1–3 and 5: the state is a `Set` in `useState`, not saved; the `phrase-reveal` Pressable has its role, state and labels; the target keeps its style with an opacity toggle; the hint uses `[styles.target, styles.hint]`, absolute at 0/0 inside a wrapper View
- Changes to tests or verification settings: no. Nothing changed under `.koba/`, `package.json`, the lint settings or tsconfig, and no existing test was modified

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests:
  - AC-3 guards with `expect(targets.length).toBeGreaterThan(0)` before looping over every target. Acceptable because the criterion is "every", and the first card is then checked in full.
  - The spec says the new tests fail without the change. That claim comes from the prototype and is not shown in the evidence; the verifier did not re-check it, as that would mean changing the working tree. The assertions (opacity 0, the `phrase-hint` testID, the new labels) cannot pass against the old component, which had no `phrase-hint` or `phrase-reveal`.
- Points that could not be checked from the evidence: the four changed Maestro flows were not run.
- Conditional instructions in the spec: none. 「the owner may re-run the flows」 is a choice for the owner, not a branch the implementer had to take.
- Conflicts with the project's testing rules: none. No E2E run or screenshot is asked for; no existing test is changed (issue #174 rule satisfied trivially); the second-tap test presses a button that stays mounted; no timing dependence.

## Things for a human to check

- Per `human_check`: on a build, check that 「タップで答え」 reads as a hint, that a tap shows and hides a card's answer, and that the card does not change height.
- The four changed Maestro flows (`e2e/register.yaml`, `e2e/edit.yaml`, `e2e/listen.yaml`, `e2e/practice.yaml`) were not run. Re-run them by hand on the iOS simulator.

## Follow-ups

None
