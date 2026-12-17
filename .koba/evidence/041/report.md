# Evidence: spec 041 the phrase sets screen

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`src/storage/index.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts` match the rule `src/storage/**`: a new gateway that deletes and adds rows)
- koba version: v0.11.0
- Date and time: 2026-12-17T12:37:38Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `list()` gives both sets, order, names, sizes; `default` out after remove | `src/storage/phraseSetRepository.test.ts` "list": full `toEqual` on the result, before and after `remove('default')` | met | `verify.log`: 25 suites / 317 tests passed; "list" passed in the verifier's `jest --json` re-run |
| AC-2 | `remove('default')` deletes only that set and its attempts; all or none | "remove deletes the set and its attempts only" (learner phrase, `chunks-1` phrase, corrected `default` phrase; exact ids of attempts left); "remove is all or none" (`DELETE FROM phrases` throws after attempts were deleted; every row equals its snapshot) | met | Both passed in the re-run; BEGIN/COMMIT/ROLLBACK in `src/storage/phraseSetRepository.ts` |
| AC-3 | `add` brings back 30 phrases with no attempts, once; `chunks-1` gets `chunkId`s; unknown id rejects | "add puts a set back once" | met | Passed in the re-run |
| AC-4 | `chevron` and `trash` paths and stroke widths | `src/Icon.test.tsx` "chevron and trash": exact `d` strings, colour, stroke width, size 22, no fill | met | Passed; the stroke-width check is loose (see findings) |
| AC-5 | Settings row: label, role, colours, radius, minHeight, count, chevron; opens the screen; back via 「戻る」 and the back key | "the phrase sets row"; "back from the phrase sets" | met | Both passed |
| AC-6 | Both cards under 「入っているフレーズ集」 with styles and `remove-<id>`; no 「足せるフレーズ集」; hint in every state | "the sets in the app" (and the hint in "no set in") | met | Passed |
| AC-7 | Dialog: shade, styles, text with 30; back key and 「やめる」 change nothing; 「外す」 removes; two presses in one `act` call `remove` once | "taking a set out" (`pressTwice`, `mockSetsRemoveCalls` equals `['default']`) | met | Passed; follows record 2026-12-11-01 |
| AC-8 | Out card styles; `add-<id>` secondary with `icon-plus`, label, height 44; add puts the set back with pale leaves; two presses leave 30 rows | "putting a set back" | met | Passed; the pale-leaf check is loose (see findings) |
| AC-9 | Failures show 「外せませんでした」/「足せませんでした」 in `type.soft`, dialog closed, sets as in the database | "a failed change of sets" | met | Passed |
| AC-10 | No set in: 「ありません」 and 「なし」 | "no set in" | met | Passed |
| AC-11 | Check A of spec 013 prints nothing | The verifier ran Check A; `expectEveryTextThemed()` in "the sets in the app" | met | The command output was empty |
| AC-12 | Earlier tests pass; only allowed test files changed | `git diff --name-only origin/main...HEAD` over test files | met | Prints only `src/App.test.tsx`, `src/Icon.test.tsx`, `src/storage/phraseSetRepository.test.ts`; additions only; 317 passed |
| AC-13 | Nothing else changes | `git diff --stat` over the protected paths | met | The command output was empty |

## Files touched

- Added: `src/PhraseSets.tsx`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts`
- Changed: `src/App.tsx`, `src/Settings.tsx`, `src/Icon.tsx`, `src/storage/index.ts`, `src/App.test.tsx`, `src/Icon.test.tsx`
- Changes not in the spec: yes
  - The gateway gains a fourth method, `phraseSets.count(id)`, used for `<n>` in the dialog (the spec lists only `list`, `remove`, `add`); small, and needed for change 6
  - If reading that count fails when the remove icon is pressed, the screen shows 「外せませんでした」 and no dialog opens; the spec does not describe this case
  - The cards have `minHeight: 72`, and the screen header uses heavy 20; the spec gives no value for either
- Changes to tests or verification settings: no. Existing tests were only appended to. `jest.mock('./storage/phraseSetRepository')` in `src/App.test.tsx` applies to the whole file but passes calls through to the real repository unless a test sets a hook

## Screenshots

None. E2E is off the gate, and the spec asks for no screenshots; the operator attaches simulator screenshots in a comment on the pull request.

## Verifier's findings

- Weak tests
  - AC-8, `src/App.test.tsx` "putting a set back": the pale-leaf check is `getAllByTestId('leaf-pale').length > 0`. The 40 `chunks-1` phrases are already pale, so this would pass even if the restored `default` phrases had another leaf
  - AC-4, `src/Icon.test.tsx` "chevron and trash": stroke colour and width are checked as "at least one path", not every path, and extra paths are not ruled out
  - AC-7, "taking a set out": the shade is found anywhere in the tree; the test does not check that it is behind the dialog or covers the screen
  - `verify.log` records only totals, not test names; the verifier confirmed each named test with its own `jest --json` re-run
- Points that could not be checked from the evidence: the appearance on a device (see below)
- Conditional instructions in the spec: "Run after spec 040 is merged" holds (spec 040 is in the base, merge commit `ffc00dd`). No other conditional instruction

## Things for a human to check

- On the simulator: the settings screen with the フレーズ集 row, the phrase sets screen with both sets in, the confirmation dialog, and the screen after one set was taken out (the operator attaches screenshots in a comment on the pull request)
- Decisions for a human:
  - A set goes in and out as a whole
  - Taking a set out deletes its said counts, and putting it back does not restore them
  - The names 「会議のひとこと」 and 「型で言う」 are the operator's proposals
  - The row sits on the settings screen
- Irreversible: taking a set out deletes its phrases and their attempts
- The extra gateway method `phraseSets.count(id)` and the behaviour when reading the count fails (no dialog, 「外せませんでした」)

## Follow-ups

- In `src/App.test.tsx` "putting a set back" (AC-8), check the pale leaf on a `default` phrase itself (for example the card of `DEFAULT_FIRST`), not any `leaf-pale` on the list.
- In `src/Icon.test.tsx` "chevron and trash" (AC-4), check that every path has the stroke and width, and that there are exactly the listed paths, instead of "at least one".
- In `src/App.test.tsx` "taking a set out" (AC-7), check that the shade comes before `remove-dialog` in the tree and is absolutely positioned over the screen.
