# Evidence: spec 047 ON/OFF per phrase set

- Verification: passed (exit code 0)
- Verifier's verdict: reject
- Human approval: required (`src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts` match the rule `src/storage/**`)
- koba version: v0.11.0
- Date and time: 2026-12-18T08:10:20Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Schema version 7 adds `set_off`, keeps rows | "version 7 adds set_off" (`user_version` 7, columns, empty table); "version 6 to 7 keeps rows" (`fullRows`, attempts, tags identical; `set_off` empty) | met | Verifier's re-run; verify.log 355/355 passed |
| AC-2 | `list()` gives `on`, `setOn` | "list gives on"; "setOn turns a set off and on"; "setOn rejects an unknown id" | met | Verifier's re-run |
| AC-3 | `offPhraseIds` | "offPhraseIds" (sorted ids vs SQL, length = count, own phrase excluded, empty when all on) | met | Verifier's re-run |
| AC-4 | The masked leaf | "the masked leaf"; "a decorative masked leaf"; svg mock gained `Rect` | met | Verifier's re-run |
| AC-5 | `leafOff` colour | "the all-season palette" (`#D6D6E0`, count 19) | met | Verifier's re-run |
| AC-6 | The sets in the app | "the sets in the app" (sticker, border, switch role/label/state/size ≥ 44, track and knob styles, old texts and ids gone) | met | Verifier's re-run |
| AC-7 | Turning a set off and on | "turning a set off and on" (`pressTwice`, one `setOn`, dashed card, mask, 64 `leaf-off`); "a masked leaf keeps its count" (`1回`) | met | Verifier's re-run |
| AC-8 | A failed switch | "a failed switch" (switch back on, message in `type.soft`, `set_off` empty) | met | Verifier's re-run |
| AC-9 | Practice leaves out a set that is off | "practice leaves out a set that is off"; "nothing to practise with every set off" | met | Verifier's re-run |
| AC-10 | Narrowing by a tag | "narrowing by a tag" | met | Verifier's re-run |
| AC-11 | The phrase sets row | "the phrase sets row" (「2つ」), "counts the sets that have phrases" (「1つ」), "with no set" (「なし」) | met | Verifier's re-run |
| AC-12 | Themed text | "the switches look themed" (`expectEveryTextThemed()`); Check A of spec 013 prints nothing | met | Verifier's re-run |
| AC-13 | Tests change only as "Existing tests this spec changes" says | Test diff against `origin/main` | not met | See "Changes not in the spec" |
| AC-14 | Decision 004 row; out-of-scope paths untouched | `grep -c set_off` gives 1 per file; `git diff --stat` over out-of-scope paths is empty | met | Verifier's re-run |

## Files touched

- `docs/decisions/004-data-on-device.md`, `docs/decisions/004-data-on-device.ja.md`, `src/App.tsx`, `src/App.test.tsx`, `src/Leaf.tsx`, `src/Leaf.test.tsx`, `src/PhraseSets.tsx`, `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts`, `src/theme.ts`, `src/theme.test.ts`
- Changes not in the spec: yes. In the production code, none: all 13 files are in scope. In the tests, these edits fall outside "Existing tests this spec changes":
  - `src/App.test.tsx` "the tag row": the order assertion pointed at 「入っているフレーズ集」 (removed by change 4) and now points at `#set-default`. Not in the list
  - `src/App.test.tsx` "no set in" was renamed "no set" (the spec lists it as rewritten under the old name)
  - `src/storage/phraseSetRepository.test.ts` "add puts a set back once": `.in` became `.on`. The spec says it "stays unchanged", but AC-2 removes `in`
  - `src/storage/phraseSetRepository.test.ts` "list" was renamed "list gives on". The spec names "list" as rewritten; AC-2 names "list gives on"
  - `src/storage/database.test.ts`: the `oldDatabase(5)` helper now runs `DROP TABLE set_off` before setting version 5. The spec says "nothing else"; without it, migrating again would create `set_off` twice
  - `src/Leaf.test.tsx`: the `react-native-svg` mock gained `Rect`, needed by `leaf-mask` (AC-4 says the existing tests pass unchanged)
- Changes to tests or verification settings: tests yes (above); verification settings no (`.koba/verify.sh`, `.koba/config.json`, lint and type-check settings and `package.json` are unchanged)

## Screenshots

None in the evidence. E2E is off the gate; the `human_check` screenshots are attached by the operator to the pull request.

## Verifier's findings

- Weak tests:
  - AC-7, "turning a set off and on" (`src/App.test.tsx` around line 2580): it inserts an attempt and has a comment about the count, but never asserts the count. The count is checked only in "a masked leaf keeps its count"
  - AC-1, "version 6 to 7 keeps rows": the version-6 database is built by migrating to 7 and dropping `set_off`, not from a real version-6 schema
  - verify.log only has totals (355 passed, 0 failed); the per-test results come from the verifier's re-run with `--json`
- Changes that weaken verification: none. The removed tests are exactly those the spec removes; no `.skip`, `.only` or conditional test
- Points that could not be checked from the evidence: the appearance on a device
- Conditional instructions in the spec: none
- Every deviation under AC-13 is forced by the spec's own changes (the removed label, the renamed field, the new table in `migrate`, the new `Rect`), and none weakens a check. The defect is in the spec's list of existing tests that change, not in the code

## Things for a human to check

- `human_check`: on the simulator, the phrase sets screen with both sets on, the same screen after 型で言う was turned off, and the home list with a masked leaf (the operator attaches screenshots in a comment on the pull request)
- `human_check`: the points under "Decisions for a human" (a set taken out before stays out; a set that is off stays on the home list; the tag sheet goes now)
- Whether to accept the AC-13 deviations as forced, or to amend spec 047's "Existing tests this spec changes" to name them and re-check AC-13
- The storage changes (`src/storage/**`), which need human approval

## Follow-ups

- `src/App.test.tsx` "turning a set off and on" (AC-7): add an assertion on `said-count` for the masked chunk phrase, or remove the dangling comment about the count.
- `src/storage/database.test.ts` "version 6 to 7 keeps rows" (AC-1): build the version-6 database from a real version-6 schema instead of dropping `set_off` from a version-7 one.
