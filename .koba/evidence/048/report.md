# Evidence: spec 048 open a phrase set, and 自分のフレーズ

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts`: rule `src/storage/**`; the storage gateway gains `phraseIds()` and 「自分のフレーズ」 (`mine`) in `mine()`, `setOn` and `offPhraseIds`)
- koba version: v0.11.0
- Date and time: 2026-12-18T08:40:39Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `mine()` count and `on`; `setOn('mine', false/true)` and `offPhraseIds()` | Tests "mine" and "mine off and on" in `src/storage/phraseSetRepository.test.ts` | met | Both compare exact values: `{count, on}`, the `set_off` rows, `offPhraseIds()` equal to `[own.id]`, and that turning it back on clears it. The full suite passed on the verifier's re-run (369/369), as in `verify.log`. |
| AC-2 | `phraseIds()` for `default` and `mine`, in `phrases.list()` order; `'nope'` rejects | Test "phraseIds" | met | Checks `default`, `chunks-1` and `mine` against the phrases table, the order against `phrases.list()`, expects `mine` to have 3, and expects `'nope'` to reject. The expected sets come from a query shaped like the implementation's (see Weak tests). |
| AC-3 | The sets screen with `set-mine`, open buttons, chevrons, the switch outside, off look | "the sets in the app" (changed) and "自分のフレーズ on the sets screen" (new) | met | Covers card order default < chunks-1 < mine; role and label of `set-open-<id>`; the switch sitting outside the open button; chevron width 22; `sticker1`; 「2フレーズ」; the label of the switch; no `remove-mine`, `tags-mine` or 「直す」; the 会議 filter hiding the card; the dashed look and masked leaf when off. The chevron colour check is loose (see Weak tests). |
| AC-4 | No set and no own phrase: `set-mine` with 「0フレーズ」, no 「ありません」 | "no set" (rewritten) | met | No 「ありません」, 「0フレーズ」 shown in `set-mine`, exactly 1 switch, and neither app set present. |
| AC-5 | Contents of `default` | "the contents of a set of the app" | met | Pressing the switch twice does not open the contents. Then checks the header and its style, the tag chips, 30 cards equal to `phraseIds`, `stickerAt(i)` on each card, each native text in order, `said-count` 1回 (only one), no 直す, add button, 書き出す or switch, the `type.soft` notice, and that the chevron opens the screen. |
| AC-6 | Contents of 「自分のフレーズ」: add, edit, delete, まとめて足す, nothing at top right | "the contents of 自分のフレーズ", "adding, editing and deleting from 自分のフレーズ", "adding several from 自分のフレーズ" | met | Exact order of native texts after each add, edit and delete, and after 「まとめて足す」 with 2 pairs. For the top-right part, the test only checks that `settings-button` is absent; the implementation has an empty spacer `View` there. |
| AC-7 | Empty 「自分のフレーズ」 | "an empty 自分のフレーズ" | met | 「最初の1枚から。」 shown in `type.soft`, `set-add-phrase` present, no cards. |
| AC-8 | Contents of an off set show masked leaves | "the contents of a set that is off" | met | 64 cards with 64 `leaf-off` for chunks-1, and 2 with 2 for mine. |
| AC-9 | 戻る and the back key from the contents and from add / まとめて足す / edit | "back from the contents" and "back to the contents" | met | Both 戻る and the back key return to the sets screen. The back key on the add, 「まとめて足す」 and edit screens returns to `set-contents`. |
| AC-10 | 「自分のフレーズ」 off in practice and on home | "自分のフレーズ off" | met | With only own phrases, turning mine off hides 「練習する」 and shows 1 `leaf-off` on home. Turning it on again lets practice show おはよう. The mixed case is not exercised (see Weak tests). |
| AC-11 | Every text themed on both contents screens | "the contents look themed" plus Check A of spec 013 | met | The test calls `expectEveryTextThemed()` on both screens. The verifier re-ran Check A and it printed nothing. |
| AC-12 | Tests change only as the spec says, and pass | `git diff --name-only origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` and the diff of both test files | met | Only those two files changed. Edits to existing tests are limited to "the sets in the app" (hunk at line 2432, inside the test that starts at line 2397) and "no set", plus a `stickerAt` import. Everything else is added. The tests pass. |
| AC-13 | Nothing outside the scope changes | The `git diff --stat` command from the spec | met | It printed nothing. |

## Files touched

- `src/App.test.tsx` (changed)
- `src/App.tsx` (changed)
- `src/PhraseSets.tsx` (changed)
- `src/SetContents.tsx` (added)
- `src/storage/phraseSetRepository.test.ts` (changed)
- `src/storage/phraseSetRepository.ts` (changed)
- Changes not in the spec: no. Two changes are not described in the spec but follow from it: `TagChips` in `src/PhraseSets.tsx` is now exported so the contents screen can reuse it; in the Android back handler in `src/App.tsx`, the `setsOpen` and `settingsOpen` checks now come after `editing`, `pasting` and `registering` (without this, the back key from an edit opened in the contents would not work; the existing back-key tests for home still pass).
- Changes to tests or verification settings: tests yes (as allowed by the spec: "the sets in the app" and "no set" changed, new tests added); verification settings no (`.koba/`, lint, tsconfig, jest settings and `package.json` unchanged; no test skipped or `.only`).

## Screenshots

None in the evidence folder. The spec asks for no E2E or screenshot; the simulator screenshots are a `human_check` item, attached to the pull request by the operator.

## Verifier's findings

- Weak tests
  - AC-3: the chevron colour check uses `toContainEqual`, so one chevron in `palette.textSoft` is enough, while the spec wants it on every card (3 chevrons).
  - AC-6: "no button at the top right" is checked only by the absence of `settings-button`. Any other button there would not be caught.
  - AC-10: the test removes every phrase of the app sets instead of turning those sets off. It never shows that, with the app sets on and mine off, practice leaves out only the own phrases.
  - AC-2: the expected id sets come from `SELECT id FROM phrases WHERE setId = ? / IS NULL`, which mirrors the implementation's query. The order is checked against `phrases.list()`, which is independent.
  - AC-5: the target text is checked on the first card only.
- Points that could not be checked from the evidence: the VoiceOver order and the look on the simulator (see below).
- Conditional instructions in the spec: none.
- Conflicts with the project's testing rules: none. Pressing the switch twice is safe: it stays mounted after the first press.

## Things for a human to check

- With VoiceOver on the simulator, `set-open-<id>` and the switch are reached one by one, and the chevron is skipped.
- Screenshots on the simulator, attached to the PR by the operator: the sets screen with 自分のフレーズ, the contents of 会議のひとこと, and the contents of 自分のフレーズ with 「＋ フレーズを足す」.
- The "Decisions for a human" in the spec, for example that the settings row still says 「2つ」 while the screen shows three cards.
- The change to the storage gateway (`src/storage/phraseSetRepository.ts`), which needs human approval.

## Follow-ups

- In `src/App.test.tsx` "the sets in the app" (AC-3), check that every chevron's stroke is `palette.textSoft`, not just that one is (replace `toContainEqual`).
- In `src/App.test.tsx` "the contents of 自分のフレーズ" (AC-6), assert the top row of `set-contents` holds exactly one button (戻る), not only that `settings-button` is absent.
- In `src/App.test.tsx` "自分のフレーズ off" (AC-10), add a case with `default` on and mine off, and check that practice never shows an own phrase while app phrases are still practised.
