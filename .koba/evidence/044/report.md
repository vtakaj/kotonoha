# Evidence: spec 044 tags on phrase sets

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (risk in result.json: `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts` match `src/storage/**`; schema version 5 adds the table `set_tags`, and a database at version 5 is not opened by an older build)
- koba version: v0.11.0
- Date and time: 2026-12-17T14:12:31Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | A new database migrates to `user_version` 5 with `set_tags` holding the first tags of change 1; a database at version 4 migrates to 5, keeps its rows and gets the same tags | `src/storage/database.test.ts`: every `toBe(4)` became `toBe(5)`, including `SCHEMA_VERSION`. "version 5 adds set tags" checks the columns, the primary-key positions and the exact rows of change 1. "version 4 to 5 keeps rows" builds a version 4 database with rows in phrases, attempts and settings, migrates it, and checks that the rows are kept and the same tags are added | met | Verifier's re-run with `--json`: both tests passed. `verify.log`: 334/334 passed |
| AC-2 | `list()` gives `tags` `['ビジネス','会議']` for `default` and `['ビジネス','日常']` for `chunks-1`, also for a set that is out | "list gives the tags" compares `{default:['ビジネス','会議'],'chunks-1':['ビジネス','日常']}` before and after `remove('default')`, and checks that `in` is false | met | Re-run: passed |
| AC-3 | `setTags('default', [' 旅行 ', '', '会議', '旅行'])` gives `['旅行','会議']`, leaves `chunks-1`; a failure in the middle leaves the tags; an unknown id rejects | "setTags replaces the tags" uses the exact input from the spec, expects `['旅行','会議']` with `chunks-1` unchanged, and expects an unknown id to reject with the tags unchanged. "setTags is all or none" makes the 2nd INSERT throw and checks that `set_tags` equals the earlier state | met | Re-run: passed |
| AC-4 | `Icon` draws `tag` with the path, the circle and stroke 2 (`icon-tag`) | `src/Icon.test.tsx` "tag" checks the exact path `d`, the circle `cx 7.5 / cy 8.5 / r 1.5`, the stroke colour, `strokeWidth` 2 and `icon-tag` at size 22 | met | Re-run: passed |
| AC-5 | The phrase sets screen shows `tag-filter-all` (selected) and `tag-filter-ビジネス`, `tag-filter-会議`, `tag-filter-日常` in that order, with the looks of change 4 | "the tag row" checks the testID order exactly; role `button`; `selected` true on すべて and false on the others; height 40 and radius 20; accent with accentEdge plus heavy text on the chosen chip; and a 2-wide `line` border, transparent background and `textSoft` text on the others | met | Re-run: passed |
| AC-6 | Narrowing by 会議 shows only `set-default` and the count; pressing again or すべて restores; with `default` out it shows under 足せるフレーズ集 | "narrowing by a tag" checks that only `set-default` shows; the exact count text in `type.soft`; that pressing the chip again and pressing すべて each restore both sets and hide the count; and that with `default` out, the set appears under 足せるフレーズ集 and ありません shows under 入っているフレーズ集 | met | Re-run: passed |
| AC-7 | Each card shows `set-tags-<id>` with themed chips, and `tags-<id>` (role, label, 44 × 44, `icon-tag`), on cards in and out | "the tags on the cards" walks the tree. For each chip it checks radius 10 with `overflow` hidden, a layer of `palette.card` at opacity 0.7, and text at 12 in `textSoft` with `opacity` undefined. For `tags-<id>` it checks the role, the label, 44 × 44 and `icon-tag` at 22 | met | Re-run: passed. On a card that is out, the test is weaker (see Weak tests) |
| AC-8 | The tag sheet: looks, input, initial checks, toggling, adding 旅行, saving `['ビジネス','日常','旅行']`, closing, and the row updating with 会議 gone and すべて selected | "tagging a set" checks the sheet style (ground, top border 4 of card, both top radii 32), the title at heavy 18, the label and placeholder of the input, the initial checked states, the toggles, the added 旅行 chip being checked with the input cleared, the `setTags` call `['default',['ビジネス','日常','旅行']]`, the sheet closing, and the filter row becoming all/ビジネス/日常/旅行 with 会議 gone and すべて selected. It also checks 旅行 on the card and the database rows | met | Re-run: passed |
| AC-9 | やめる and the Android back key close without saving; blank adds nothing; an existing tag turns on; two presses of 保存 in one `act` save once | "the sheet without saving": やめる closes the sheet and saves nothing; `pressBack()` returns true and closes the sheet; blank text adds no chip; " 日常 " adds no second chip and turns 日常 on. "one save" uses `pressTwice` (one `act`) and expects exactly one call | met | Re-run: passed |
| AC-10 | When `setTags` fails, 保存できませんでした shows in `type.soft`, the sheet stays open, and the screen keeps the old tags | "a failed save of tags": the gateway throws, the test finds 保存できませんでした in `type.soft` inside the open sheet, and the card still shows 会議 with `tag-filter-会議` still present | met | Re-run: passed |
| AC-11 | Every text uses the palette and the typeface, with the tag row and with the sheet open | "the tags look themed" calls `expectEveryTextThemed()` on the screen narrowed by 会議 and again with the sheet open. Check A of spec 013 printed nothing | met | Re-run: passed. Check A: empty output |
| AC-12 | The tests of earlier specs still pass; existing tests change only as allowed | `npm run test`: 334 passed. The pathspec diff lists exactly the 4 allowed test files. The only existing assertions that changed are the 4→5 version checks and the `list` expectations, which gained `tags` | met | `verify.log` and the verifier's commands |
| AC-13 | Decision 004 says change 8, and nothing else changes | `grep -c` printed 1, and the table has rows for versions 4 and 5. The `git diff --stat` over the forbidden paths printed nothing. Under `docs/`, only the two decision 004 files changed. The English and Japanese files are in sync | met | The verifier's commands |

## Files touched

- docs/decisions/004-data-on-device.ja.md
- docs/decisions/004-data-on-device.md
- src/App.test.tsx
- src/App.tsx
- src/Icon.test.tsx
- src/Icon.tsx
- src/PhraseSets.tsx
- src/storage/database.test.ts
- src/storage/database.ts
- src/storage/phraseSetRepository.test.ts
- src/storage/phraseSetRepository.ts
- Changes not in the spec: yes
  - `src/PhraseSets.tsx`: `new-tag-input` has `onSubmitEditing={add}`, so the keyboard's return key also adds a tag. The spec defines adding only through `new-tag-add`
  - `src/PhraseSets.tsx`: the sheet is wrapped in a `KeyboardAvoidingView` (padding on iOS). Layout only, inside the in-scope file
  - A chosen chip has `borderWidth: 3`. The spec gives no width for the chosen border, so this does not conflict
  - No changes outside the in-scope files
- Changes to tests or verification settings: no weakening. `.koba/`, `package.json`, the lint settings, tsconfig and the jest config are unchanged. No test is skipped and none uses `.only`. In `src/App.test.tsx`, the existing `jest.mock` of `phraseSetRepository` only gained a `setTags` pass-through spy and its reset in `afterEach`

## Screenshots

None. E2E is off the gate, and no criterion asks for a screenshot. The `human_check` screenshots are attached by the operator in a comment on the pull request.

## Verifier's findings

- Weak tests
  - AC-7 ("the tags on the cards"): on a card that is out, the test checks only that `tags-default` and `icon-tag` exist and that the chip texts are right. It does not check the role, the label or 44 × 44 there, even though the criterion says "on cards in and out". Both kinds of card render the same `TagsButton`, so the real risk is low
  - AC-8 ("tagging a set"): for the shade, the test only checks that some element with `palette.text`/0.45 exists. It does not check that the shade is behind the sheet
  - AC-4 ("tag"): stroke 2 is checked with `filter(...).length > 0` rather than on each part. This matches the style of the existing icon tests
- Points that could not be checked from the evidence
  - `verify.log` records only the suite totals (25 suites, 334 tests), not the test names. The verifier confirmed each named test by re-running
- Conditional instructions in the spec: none. There is no `.koba/log/` record, and none is required
- Conflicts with the project's testing rules: none (no E2E or screenshot asked; double presses use `pressTwice` in one `act`; the spec names the existing tests it changes (#174); the pathspec uses `':(glob)…'` (#171))

## Things for a human to check

- `human_check`: on the simulator, the phrase sets screen with the tag row, narrowed by 会議, and the sheet that tags a set with a new tag added (the operator attaches screenshots in a comment on the pull request)
- `human_check`: the points under "Decisions for a human" in the spec
- The change is irreversible: schema version 5 adds `set_tags`, and an older build will not open a version 5 database. `result.json` flags `src/storage/**` for human review
- The return key in `new-tag-input` also adds a tag (`onSubmitEditing`). Decide whether to keep this

## Follow-ups

- In `src/App.test.tsx` "the tags on the cards" (AC-7), also check the role, the label and 44 × 44 of `tags-default` when the set is out.
- In `src/App.test.tsx` "tagging a set" (AC-8), check that the spec 041 shade sits inside the sheet's overlay, behind `tags-sheet`, not just that it exists somewhere.
- In `src/PhraseSets.tsx`, adding a tag with the return key (`onSubmitEditing` on `new-tag-input`) is not covered by any spec or test. Either specify it and test it, or remove it.
