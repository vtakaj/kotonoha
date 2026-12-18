# Evidence: spec 047 ON/OFF per phrase set

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: required (`src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts` match the rule `src/storage/**`; schema version 7 cannot be undone: an older build will not open the database)
- koba version: v0.11.0
- Date and time: 2026-12-18T08:18:01Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Schema 7 with an empty `set_off`; version 6 to 7 keeps rows and adds no phrase | `database.test.ts` "version 7 adds set_off" and "version 6 to 7 keeps rows"; `src/storage/database.ts` | met | Test 1 checks the exact `pragma_table_info` (`setId TEXT NOT NULL PK`) and an empty table. Test 2 builds a real version-6 database with no `set_off`, checks the table is missing beforehand, then compares `fullRows` before and after with `toEqual`; also attempts and tags. Both pass |
| AC-2 | `list()` shape and `on`; `setOn` is idempotent; an unknown id rejects | "list gives on", "setOn turns a set off and on", "setOn rejects an unknown id" | met | `toEqual` on whole objects (no `in`, empty set left out); exact `set_off` rows after a second `setOn(false)`; both directions reject an unknown id. All pass |
| AC-3 | `offPhraseIds` gives exactly the `chunks-1` ids, not the own phrase, none when both on | "offPhraseIds" | met | Length equals `count('chunks-1')`, sorted ids equal a SQL query of `setId='chunks-1'`, own phrase excluded, `[]` before and after. Passes |
| AC-4 | Masked leaf: testID, label, fill, mask rect, eyes, loops, pleats; decorative keeps `leaf-mark` | `Leaf.test.tsx` "the masked leaf", "a decorative masked leaf"; diff of existing tests | met | Every value of change 3 asserted under `leaf-face`; the only change to existing tests is `Rect` in the mock |
| AC-5 | `palette.leafOff` is `#D6D6E0` | `theme.test.ts` "the all-season palette" | met | Value in the `toEqual`; role count 18 to 19. Passes |
| AC-6 | Phrase sets screen: cards, switch, track, knob, old controls gone | `App.test.tsx` "the sets in the app" | met | Role, label, checked, at least 44 (`minWidth`/`minHeight`), exact track and knob styles, sticker colours, no dashed border; absence of section titles, hint, `remove-`, `add-`, `tags-`, dialog and sheet. Passes |
| AC-7 | Switch flips at once, one `setOn` for a double press; off look; home shows `leaf-off`, 直す and count; turns back on | "turning a set off and on" | met | `pressTwice` inside one `act`; held deferred save checks the state while saving and that a press meanwhile does nothing; off styles, mask, home `leaf-off` x64, 「直す」 and 「1回」, back on. Passes |
| AC-8 | On failure the switch is checked again; message in `type.soft` | "a failed switch" | met | `checked` true, track and card colours restored, no `set_off` row, message style and position. Passes |
| AC-9 | With `chunks-1` off practice leaves it out and 型の練習 is hidden; both off and no own phrase hides 練習する | "practice leaves out a set that is off", "nothing to practise with every set off" | met | Only 「おはよう」 shows and the session ends after it; the second clause is in a sibling test. Both pass |
| AC-10 | Narrowing by 会議 shows only `set-default` with its switch, on or off | "narrowing by a tag" | met | Asserted on and off. Passes |
| AC-11 | Settings row shows 2つ, 1つ, なし, on or off | "the phrase sets row", "...counts the sets that have phrases", "...with no set" | met | 2つ and 1つ each checked after a set is turned off; なし with no set phrases. All pass |
| AC-12 | Every text themed with one set off; Check A prints nothing | "the switches look themed"; Check A of spec 013 re-run | met | `expectEveryTextThemed()` with `chunks-1` off and after narrowing; Check A printed nothing |
| AC-13 | Tests change only as listed, and pass | Spec's `git diff --name-only ... ':(glob)src/**/*.test.ts*'`; old vs new test names; `npx jest` re-run | met | Exactly the 5 allowed files; every old test in the phrase sets block kept, rewritten or removed as listed; 25 suites, 355 tests passed, same as `verify.log` (HEAD 46a4762) |
| AC-14 | Decision 004 row in both languages; nothing out of scope changes | Spec's `grep -c` and `git diff --stat` | met | grep prints 1 and 1; out-of-scope diff stat prints nothing |

Lint and type check also pass on the verifier's re-run.

## Files touched

- `docs/decisions/004-data-on-device.md`, `docs/decisions/004-data-on-device.ja.md`, `src/App.tsx`, `src/App.test.tsx`, `src/Leaf.tsx`, `src/Leaf.test.tsx`, `src/PhraseSets.tsx`, `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts`, `src/theme.ts`, `src/theme.test.ts`
- Changes not in the spec: none beyond what follows from it. `Chip` in `src/PhraseSets.tsx` loses its `role` prop (only the removed tag sheet needed it); the unused `findStyled` helper is removed from `src/App.test.tsx`
- Changes to tests or verification settings: tests yes, exactly as "Existing tests this spec changes" lists, plus new tests; verification settings no (`.koba/verify.sh`, `.koba/config.json`, lint, jest and tsconfig settings, `package.json` unchanged; no `.skip`, `.only` or `.todo`)

## Screenshots

None in the evidence. E2E is off the gate; the `human_check` screenshots are attached by the operator to the pull request.

## Verifier's findings

- Weak tests:
  - AC-6 ("the sets in the app"): checks that `leaf-mark` exists and has no mask, but not that the leaf is drawn as `turning` (for example, a fill of `palette.leafTurning` under `leaf-mark`)
  - AC-9 and AC-11: part of each criterion is checked in tests the criterion does not name ("nothing to practise with every set off"; "the phrase sets row counts the sets that have phrases" and "the phrase sets row with no set"). The behaviour is covered, but the mapping is not the one the spec wrote
  - AC-10 ("narrowing by a tag"): the rewrite dropped the old assertions that pressing すべて after 日常 shows both sets again and no count line. Minor and allowed, because the spec has the test rewritten
- Points that could not be checked from the evidence: the appearance on a device
- Conditional instructions in the spec: none. The "it may be renamed" notes were taken: "list" became "list gives on", "no set in" became "no set"
- Conflicts with the project's testing rules: none. The double press uses `pressTwice` (one `act`); practice tests use fake timers; no use of the removed controls in `e2e/*.yaml`

## Things for a human to check

- `human_check`: on the simulator, the phrase sets screen with both sets on, the same screen after 型で言う is turned off, and the home list with a masked leaf (the operator attaches screenshots in a comment on the pull request)
- `human_check`: the points under "Decisions for a human" (a set taken out before stays out; a set that is off stays on the home list with a masked leaf; the tag sheet goes now)
- The storage changes (`src/storage/**`), which need human approval; schema version 7 cannot be undone

## Follow-ups

- `src/App.test.tsx` "the sets in the app" (AC-6): also assert that the decorative leaf on an on card is drawn as `turning`, for example a fill of `palette.leafTurning` under `leaf-mark`.
