---
id: 068
title: The phrase-set tests check the exact colours and sizes, every chevron, the top row of 自分のフレーズ, and practice with only 自分のフレーズ off
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/068-phrase-set-test-followups.md
irreversible: []
issues: [208, 211, 216]
human_check: []
---

## Purpose

The test follow-ups of specs 047 (#208), 048 (#211) and 049 (#216) are closed: checks of the phrase-set screens that pass too easily are made strict, and one missing case is added. The app does not change.

## Scope

- In scope: `src/App.test.tsx` only
- Out of scope: any file that is not a test; other tests

## The changes

1. **Unchecked tag chip** (#216; helper `expectChoice`). For an unchecked chip, `expect([undefined, 'transparent']).toContain(styleOf(chip).backgroundColor)` becomes `expect(styleOf(chip).backgroundColor).toBe('transparent')`.
2. **The edit button's size** (#216; "editing a set"). The two `>= 44` checks of `set-edit` (`hit.width ?? hit.minWidth`, `hit.height ?? hit.minHeight`) become `expect(styleOf(edit)).toMatchObject({ width: 44, height: 44 })`.
3. **Every chevron** (#211; "the sets in the app"). `expect(propsUnder('icon-chevron').map((p) => p.stroke)).toContainEqual(…textSoft…)` becomes: the defined strokes under `icon-chevron` are at least 3 (one per card), and every one equals `{ type: 0, payload: processColor(palette.textSoft) }`.
4. **The top row of 自分のフレーズ** (#211; "the contents of 自分のフレーズ"). After the existing `settings-button` check, walk up from `back-button` to the nearest ancestor that also holds the header 「自分のフレーズ」, and assert that the only button in it is `back-button` (`within(top).getAllByRole('button')` equals `[back-button]`).
5. **自分のフレーズ off with the app's phrases on** (#211). A new test "自分のフレーズ off, the app's phrases on", placed right after "自分のフレーズ off": the database keeps the `default` set's phrases and has one own phrase (`own-1`, おはよう / Good morning) with `createdAt` `2000-01-01T00:00:00.000Z`, older than every `default` phrase, so that `selectPractice` (never practised first, oldest first) would put it in the session if the switch were ignored. 自分のフレーズ is switched off and `default` stays on; then 練習する is pressed and the session is gone through to its end (each card revealed and marked). Exactly `PRACTICE_SIZE` (10) cards are shown, and no card's `native-sentence` is おはよう.
6. **The leaf of an on card** (#208; "the sets in the app"). For each card in the loop over `SETS` (all on), and for `set-mine` (also on), `within(card).getByTestId('leaf-body', { includeHiddenElements: true }).props.fill` equals `{ type: 0, payload: processColor(palette.leafTurning) }`.

(Changes 1–4 and 6 were tried on main before writing this spec: all 157 tests of `src/App.test.tsx` pass.)

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The unchecked chip is transparent | `expectChoice` asserts `toBe('transparent')`; `[undefined, 'transparent']` is gone |
| AC-2 | The edit button is 44 × 44 | "editing a set" asserts `toMatchObject({ width: 44, height: 44 })` on `set-edit`; its `>= 44` checks are gone |
| AC-3 | Every chevron is textSoft | "the sets in the app" asserts the count (>= 3) and each stroke; `toContainEqual` on the chevron strokes is gone |
| AC-4 | One button in the top row | "the contents of 自分のフレーズ" asserts the top row's buttons equal `[back-button]` |
| AC-5 | Own phrases stay out while app phrases are practised | The new test "自分のフレーズ off, the app's phrases on" passes, uses `createdAt` `2000-01-01T00:00:00.000Z` for `own-1`, shows exactly 10 cards, and asserts no `native-sentence` of おはよう over the whole session |
| AC-6 | The on card's leaf is turning | "the sets in the app" asserts the `leaf-body` fill `palette.leafTurning` for every card of `SETS` and for `set-mine` |
| AC-7 | Only the named tests change | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx`, `specs/068-phrase-set-test-followups.md`, `work-items/068-phrase-set-test-followups.md`, and files under `.koba/evidence/068/`; every hunk of `src/App.test.tsx` falls inside `expectChoice`, "editing a set", "the sets in the app", "the contents of 自分のフレーズ", or the new test |
| AC-8 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None
