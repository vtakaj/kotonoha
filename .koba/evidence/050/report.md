# Evidence: spec 050 the leaf states are called 言えた／もうちょい／まだ

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-18T09:19:25Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The leaves of the three states carry the labels 「まだ」, 「もうちょい」, 「言えた」 | `src/Leaf.test.tsx` "the label names the state" now expects `['まだ', 'もうちょい', '言えた']` with `toEqual`. `src/leafState.ts` `LEAF_LABEL` is exactly `{ pale: 'まだ', turning: 'もうちょい', turned: '言えた' }` | met | Diff read. verify.log shows 25 suites and 369 tests passed. The verifier re-ran the 3 affected suites: 213 passed |
| AC-2 | On the list, a phrase with no attempt has a leaf labelled 「まだ」, and after one 「言えた」 today 「もうちょい」 | `src/App.test.tsx` "the list shows the leaf of each phrase" asserts `toBe('まだ')` on both pale leaves. After one 言えた it asserts `toBe('もうちょい')` | met | Diff read; tests pass (verify.log and the verifier's re-run) |
| AC-3 | A masked leaf is still labelled 「OFF」 and the decorative leaf beside the app name has no label | `src/Leaf.test.tsx` "the masked leaf" still asserts `'OFF'`, and so does `src/App.test.tsx:2610`. "a decorative leaf" and "the top screen has the new look" assert no accessibility label and `queryByLabelText('言えた')` is null | met | Tests read; they pass |
| AC-4 | After practice, the phrases whose leaf rose are headed 「今日、言えた」 in the heavy face and the text colour, and 「今日、色づいた葉」 is shown nowhere | `src/Practice.tsx` heading is now `今日、言えた`, with the style unchanged (`styles.endHeading`). `src/Practice.test.tsx` has `expectText('今日、言えた', 'text', 'heavy')`. The three `git grep` checks on `src` print nothing, and neither does a wider check for `色づ` and `淡い` in `src` | met | Commands run; tests pass |
| AC-5 | The e2e flows and decision 008 change as "The changes" says | `git grep -c "今日、言えた"` gives `e2e/attempts.yaml:1` and `e2e/look.yaml:1`. `git grep -n "色づ" -- e2e` prints nothing. Both decision 008 files give 1. `色づいた葉` is gone from both. The numstat is 3/3 for look.yaml and 1/1 for attempts.yaml. The decision item was added as item 8 in both languages and taken out of "Not decided here" | met | Commands run; diff read |
| AC-6 | Every text still uses the palette and the typeface | Check A of spec 013 (`specs/013-new-look.md` lines 101-103) | met | It prints nothing |
| AC-7 | The tests change only as "Existing tests this spec changes" says, and pass | `npm run test` passed in verify.log. The `-G "^[[:space:]]*test[.(]"` diff prints nothing. The test files changed are exactly `src/App.test.tsx`, `src/Leaf.test.tsx` and `src/Practice.test.tsx`. All 20 changed test lines read; each is one of the listed replacements, including the optional comment change | met | Commands run; diff read |
| AC-8 | Nothing outside the scope changes | `git diff --name-only origin/main...HEAD` lists the 9 files the spec allows and nothing else (`origin/main` = merge-base = d2bae76) | met | Command run |

## Files touched

- `docs/decisions/008-home-dashboard-and-phrase-sets.ja.md`
- `docs/decisions/008-home-dashboard-and-phrase-sets.md`
- `e2e/attempts.yaml`
- `e2e/look.yaml`
- `src/App.test.tsx`
- `src/Leaf.test.tsx`
- `src/Practice.test.tsx`
- `src/Practice.tsx`
- `src/leafState.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: tests changed only by the replacements the spec lists; verification settings: no

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none that block this merge. The absence checks `queryByLabelText('言えた')` (in `src/Leaf.test.tsx` "a decorative leaf" and `src/App.test.tsx` "the top screen has the new look") now use the same word as the practice button. Both run on screens where that button is not mounted, so they still check what they did before.
- Points that could not be checked from the evidence: the changed Maestro flows were not run (E2E is off the gate).
- Conditional instructions in the spec: none. The only optional item, the comment 「drawn as 言えた」 in `src/App.test.tsx`, was done, as the spec allows.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- From the spec's `human_check`:
  - Is the heading 「今日、言えた」 right, given that a phrase that only rose to もうちょい is also listed under it?
  - In practice, a leaf at 言えた and the button 「言えた」 now share one word. VoiceOver reads 「言えた」 and 「言えた、ボタン」.
- The wording of item 8 in the Japanese decision 008 (the spec gave only the English meaning).
- No one has run the changed Maestro flows `e2e/attempts.yaml` and `e2e/look.yaml`. Run `npm run e2e:ios` by hand to confirm that `extendedWaitUntil: visible: '今日、言えた'` and the `tapOn: '言えた'` steps still behave as intended.

## Follow-ups

- None
