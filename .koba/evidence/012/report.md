# Evidence: spec 012 register many phrases at once by pasting text in any shape

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`src/storage/phraseRepository.ts` and `src/storage/phraseRepository.test.ts` match the rule `src/storage/**`; the gateway gains `addMany`, a batch insert in one transaction. The tables and the `Phrase` type are unchanged)
- koba version: v0.9.0
- Date and time: 2026-12-12T13:05:07.617Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | One line, one pair, with each separator | `src/pastePairs.test.ts` "one line, one pair, with each separator" | met | Runs all 12 separators, including tab. Compares the exact pair and checks that `unpaired` and `duplicates` are 0. Passed in a re-run with `--json`. |
| AC-2 | English first, and brackets | "English first, and brackets" | met | The 3 English-first lines and `Got it (I think) / 了解です` are each compared to the exact pair. |
| AC-3 | A Markdown table | "a Markdown table" | met | Both pairs are compared in order, `unpaired` is 0, and `日本語 / English\n---` gives one pair. |
| AC-4 | List markers, emphasis and quotation marks | "list markers, emphasis and quotation marks" | met | The 3 exact pairs are compared in order. |
| AC-5 | Alternating lines | "alternating lines" | met | The plain, blank-line and swapped versions all equal the AC-3 pairs. |
| AC-6 | A separator inside one language | "a separator inside one language" | met | All 3 cases compare the full pair, which covers the native 「3時に会いましょう」. |
| AC-7 | Pieces without a partner | "pieces without a partner" | met | 1 pair and `unpaired` 2. Adding `---- 12 ----` leaves the pairs and the count the same. |
| AC-8 | A chat reply | "a chat reply" | met | The 7 lines give the 3 pairs in order and `unpaired` 2. |
| AC-9 | Duplicates | "duplicates" | met | 1 pair with duplicate count 2; `了解です / Understood.` gives 1 pair with count 0. |
| AC-10 | Nothing to pair | "nothing to pair" | met | An empty text and `Hello.\nThanks!` both give `[]`. |
| AC-11 | Several phrases saved in order by one gateway call | `phraseRepository.test.ts` "several phrases are saved in the given order" | met | Order is above the earlier phrase, values are trimmed, `ja`/`en` are set, there are 4 distinct ids, and the earlier phrase is unchanged. |
| AC-12 | A failed save keeps none of the batch | "a failed save keeps none of the batch" | met | `runAsync` throws on params containing 「二」. Inserts go last-first, so 「三」 is written before the failure; `list()` being `[]` proves the rollback. |
| AC-13 | The registration screen offers pasting | "the registration screen offers pasting" plus the spec 009 tests | met | `expectButton` checks `#FFFFFF`, `#1F6F4A` and size ≥56; tree order is 登録 < まとめて足す < 閉じる. "the registration screen" and "a phrase is registered and the screen stays open" pass. 012-register.png matches. |
| AC-14 | The paste screen | "the paste screen" | met | Header, label before the field, multiline field, height ≤160 (it is 140), 読み取る with `#1F6F4A` and ≥56 after the field, 閉じる present. Absences are checked too. |
| AC-15 | The pairs are shown before saving | "the pairs are shown before saving", "no count line without a count" | met | All texts are checked, there are 3 「外す」 labels, sentence order is checked with `treeOrder`, and the field and 読み取る are absent. |
| AC-16 | The register button is outside the scrolling list | "the register button is outside the scrolling list" | met | With 30 pairs, a pair is inside the ScrollView, and the two buttons are outside it with size ≥56. |
| AC-17 | A pair can be removed | "a pair can be removed" | met | Texts change to 2組, the second pair is gone, and removing every pair shows 「登録する組がありません」 with no register button. |
| AC-18 | The pairs are registered in pasted order, one save | "the pairs are registered in pasted order", "asks for one save of the batch" | met | Order is checked above the earlier phrase, there are 3 `leaf-pale`, no 「足しました」. The double press is two handler calls inside one `act`, and `addMany` is called once. |
| AC-19 | A failed save can be tried again | "a failed save of the batch can be tried again" | met | Message shown, pairs stay, the message is gone on the second press, and the pairs are listed afterwards. |
| AC-20 | A failed save saves nothing | "a failed save of the batch saves nothing" | met | After 閉じる the top screen is empty. |
| AC-21 | Nothing was read | "nothing was read" (3 cases) | met | Message shown, field value kept, no register button, the right count lines, and typing clears them all. |
| AC-22 | Back to the text, and closing | "back to the text, and closing" | met | The field comes back with the pasted text. Closing from the field and from the list saves nothing (`addMany` is called 0 times), and reopening shows an empty field. |
| AC-23 | E2E flow | `e2e/paste.yaml`, verify.log `[Passed] paste`, 4 screenshots | met | The flow follows the scenario. It does not assert that 聞き取れなかった is above もう一度お願いします, but 012-home.png shows that order. The order in the list is also unit-tested (AC-18). |
| AC-24 | Earlier flows unchanged and passing | verify.log: practice, attempts, register and smoke passed; the git diffs | met | The diff of smoke, attempts and practice against `2d6ef47` is empty. In register.yaml only one comment line changes (`#` on both the − and + lines). |
| AC-25 | No change to tables, types or dependencies | `git diff --stat 2d6ef47 -- database.ts types.ts package.json package-lock.json` | met | Empty. "the screen does not use the database directly" passes. |

All 97 unit tests pass, none skipped (re-run by the verifier with `npx jest --json`). verify.log shows lint, type check, the unit tests and 5/5 Maestro flows passing. result.json has `ok: true` for HEAD `bc2692e`.

## Files touched

- Added: `e2e/paste.yaml`, `src/pastePairs.ts`, `src/pastePairs.test.ts`
- Changed: `e2e/register.yaml` (first comment line only), `src/App.tsx`, `src/App.test.tsx`, `src/storage/phraseRepository.ts`, `src/storage/phraseRepository.test.ts`
- Changes not in the spec: yes. In `src/App.tsx`, 閉じる on the spec 009 registration screen got `closeApart: { marginTop: 40 }`. The comment says this keeps it away from where Maestro's `hideKeyboard` taps. The spec says the single registration screen stays as it is, apart from the new button. The gap shows in 012-register.png. It is small and visual, but no criterion asked for it.
- Changes to tests or verification settings: no. No changes to `.koba/`, `.claude/`, lint, jest, tsconfig, `app.json` or the specs. The earlier flows are unedited, apart from the comment AC-24 allows.

## Screenshots

![Registration screen with 「まとめて足す」](012-register.png)

![Paste screen with the keyboard up](012-typed.png)

![List of pairs with the two count lines](012-preview.png)

![Top screen after registering the batch](012-home.png)

## Verifier's findings

- Weak test, AC-22, `src/App.test.tsx` "back to the text, and closing": `expect(screen.queryByText('読み取りました')).toBeNull()` uses an exact match. The real text is 「3組を読み取りました」, so this line can never fail. The check on the field value covers what the criterion needs.
- Weak test, AC-23, `e2e/paste.yaml`: only `assertVisible` is used for both sentences, so the order 「聞き取れなかった」 above 「もう一度お願いします」 is not asserted. The order is seen only in 012-home.png and in the unit test for AC-18.
- Conditional instructions in the spec: none. The spec has no "if X cannot be done, do Y" instruction.
- Conflicts with the project's testing rules: none found. The E2E flow asserts only on states that stay until the user acts. The double press follows the `CLAUDE.md` rule (both handler calls inside one `act`); the handler is found through `unstable_fiber`, which relies on React internals but is within the rule.

## Things for a human to check

- `human_check` items (the verifier's reading in brackets):
  - The button 「まとめて足す」 on the registration screen in 012-register.png (shown between 登録 and 閉じる)
  - The paste screen with the keyboard up in 012-typed.png, 「読み取る」 not covered (the keyboard is up and 読み取る is fully visible above it)
  - The list of pairs and the two count lines in 012-preview.png (2 pairs, the two count lines, and the buttons pinned at the bottom)
  - The new words listed under "Decisions for a human" in the spec (needs a human decision)
- The new gateway call `addMany` in `src/storage/phraseRepository.ts` (flagged `human_review: true` under `src/storage/**`): a batch insert in one transaction, with no change to the tables or the `Phrase` type.
- The 40pt gap above 閉じる on the registration screen (see "Changes not in the spec").

## Follow-ups

- `src/App.test.tsx` "back to the text, and closing": change `queryByText('读み取りました')` to a regex such as `/読み取りました/` so the check can fail (AC-22).
- `e2e/paste.yaml`: assert that 「聞き取れなかった」 is above 「もう一度お願いします」 on the top screen, for example with a relative-position selector, instead of relying on 012-home.png (AC-23).
