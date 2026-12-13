---
id: 021
title: Tests — the points the verifier left on specs 012 to 020
status: done              # draft / approved / done (only a human can set approved)
work_item: work-items/021-test-follow-ups.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
issues: [48, 52, 66, 70, 78, 81, 85]   # numbers of the issues this spec resolves. The pull request closes them when it is merged
human_check: []          # what a human has to look at before the merge (the look of a screen, wording). Empty: the machine checks are enough
---

## Purpose

Eleven tests check what their names and their criteria say, and the helper of the look tests is named as a test file. A user sees nothing new.

## Scope

- In scope: changes inside existing tests of `src/App.test.tsx`, `src/Practice.test.tsx`, `src/storage/phraseRepository.test.ts` and `src/speech.test.ts`; the new name of `src/lookHelpers.ts`; one `testID` in `src/Practice.tsx`
- Out of scope: any other change to the app, new tests, the E2E flows (their three points moved to issue #86)

Words are used as in the earlier specs: the phases of a showing (waiting, hinting, answered), "the pill" (the 「残り N」 label at the top of practice), "the decorative leaf" (the one leaf of the top screen, `leaf-mark`).

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | "back to the text, and closing" can fail: after 「貼り直す」, it asserts that no text matching the regular expression `/読み取りました/` is shown. The exact-string query `queryByText('読み取りました')` is gone from that test | `src/App.test.tsx`: "back to the text, and closing" |
| AC-2 | The helper file is `src/lookHelpers.testutil.ts`; `src/lookHelpers.ts` does not exist. Its exports and their behaviour are unchanged, and both test files import from the new name | `git ls-files src/lookHelpers.ts` prints nothing; `git diff -M --name-status origin/main...HEAD -- src/lookHelpers.ts src/lookHelpers.testutil.ts` prints one line that starts with `R100` (the file is renamed and no line of it changes) |
| AC-3 | Under `src/`, only files named `*.test.ts`, `*.test.tsx` or `*.testutil.ts` mention `@testing-library/react-native` | `git grep -l "@testing-library/react-native" -- src ":!src/**/*.test.ts" ":!src/**/*.test.tsx" ":!src/*.test.ts" ":!src/*.test.tsx" ":!src/**/*.testutil.ts" ":!src/*.testutil.ts"` prints nothing |
| AC-4 | "the top screen has the new look" checks the colour of the decorative leaf: among the props of the elements under `leaf-mark`, at least one has a `fill` that is `palette.leafTurned`, either as that string or in the form `processColor(palette.leafTurned)` gives (under Jest, react-native-svg turns a colour into `{ type: 0, payload: <number> }`) | `src/App.test.tsx`: "the top screen has the new look" |
| AC-5 | The pill has the `testID` `remaining-pill`. It is the view whose background is `palette.card` and which holds the text 「残り N」. Nothing else about it changes | `src/Practice.test.tsx`: "the look before the answer" (finds the pill with `getByTestId('remaining-pill')`, asserts its background, and asserts that 「残り 2」 is inside it with `within`; the test no longer reads `.parent`) |
| AC-6 | "every showing starts with no hint, after a mark and after 次へ" follows the showing after 「次へ」 to its first hint, as it does after a mark: after the existing assertions that follow the press of 「次へ」, 4999 ms pass and no word element is shown; 1 ms more passes and the first word is fresh and every other word is hidden | `src/Practice.test.tsx`: "every showing starts with no hint, after a mark and after 次へ" |
| AC-7 | "an unknown phrase is refused" names the error: both `update` and `remove` with an unknown `id` are asserted to reject with a message that contains `unknown phrase` | `src/storage/phraseRepository.test.ts`: "an unknown phrase is refused" |
| AC-8 | "a removed phrase takes its results with it" leaves no phrase without results: before the removal, each of the three phrases has two results (one 言えた, one 言えなかった). After `remove` of the first, the list of results equals the four results of the other two phrases, and the first phrase is not in the list of phrases | `src/storage/phraseRepository.test.ts`: "a removed phrase takes its results with it" |
| AC-9 | "聞く comes with the whole answer" places the button against `answer-card`, as AC-5 of spec 019 says: 「聞く」 is not inside `answer-card`, and in the order of the texts of the rendered tree it comes after every text inside `answer-card` and before 「言えなかった」 | `src/Practice.test.tsx`: "聞く comes with the whole answer" (the texts inside the card are read from `answer-card` itself, not written out as `'you'`) |
| AC-10 | "an error of the library is swallowed" would fail on an unhandled rejection: while `stop()` of the library returns a rejected promise, the test listens for `unhandledRejection` on `process`, calls `speak` and `stopSpeaking`, lets one full turn of the event loop pass, asserts that the listener was not called, and removes the listener whether the test passes or fails | `src/speech.test.ts`: "an error of the library is swallowed" |
| AC-11 | The check of AC-10 is shown to be able to fail. With `.catch(() => {})` taken out of `quietly` in `src/speech.ts` for a moment, the test fails; `src/speech.ts` is then put back, unchanged | The Jest output of that failing run is saved as `.koba/evidence/021/ac11-without-catch.txt`. The file holds the name of the test (`an error of the library is swallowed`) on a line that marks it as failed, and the summary line of Jest with `1 failed`. `git diff --name-only origin/main...HEAD -- src/speech.ts` prints nothing, and so does `git status --porcelain src/speech.ts` |
| AC-12 | The app changes in one place only: the `testID` of AC-5. Outside `.koba/`, `specs/` and `work-items/`, the diff from the base branch holds only the four test files, the two names of the helper, and `src/Practice.tsx`; in `src/Practice.tsx` one line is changed or added | `git diff --name-only origin/main...HEAD -- . ":!src/App.test.tsx" ":!src/Practice.test.tsx" ":!src/storage/phraseRepository.test.ts" ":!src/speech.test.ts" ":!src/lookHelpers.ts" ":!src/lookHelpers.testutil.ts" ":!src/Practice.tsx" ":!.koba/**" ":!specs/**" ":!work-items/**"` prints nothing; `git diff --numstat origin/main...HEAD -- src/Practice.tsx` prints one line whose two numbers are each `0` or `1` and are not both `0` |
| AC-13 | No test is added, removed or renamed: no line that starts a test (`test(` or `test.each`, indented or not; the test files use no other form) is added or removed under `src/` | `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- src` prints nothing |
| AC-14 | The checks pass and the number of tests is unchanged: 205 | `npm run test` passes and its summary line reads `Tests:       205 passed, 205 total`; `.koba/verify.sh` passes |
| AC-15 | "書き出す hands the text to the share sheet" covers the four sentences of AC-10 of spec 020: after each of the two shares it also asserts that 「おはよう」 and `Thank you` are shown, next to the existing assertions of 「ありがとう」 and `Good morning` | `src/App.test.tsx`: "書き出す hands the text to the share sheet" |
| AC-16 | The three tests that replace `Share.share` ("書き出す hands the text to the share sheet", "a failed share", and the test after it that calls `jest.spyOn(Share, 'share')`) give it back when an assertion fails too: the spy is restored in a `finally` block of the test or in an `afterEach` of the file, not by a last statement that a failure would skip. An `afterEach` that restores it does not restore or reset any other mock of the file | `git grep -n "^  share.mockRestore();" -- src/App.test.tsx` prints nothing (a restore at the two-space indent of a test body is a plain statement; inside `finally` it is indented further). The verifier reads the three tests and any changed `afterEach`. `npm run test` passes |

## Notes

- The commands use no variable, pipe or redirect, so that they run as written inside the sandbox. `origin/main...HEAD` compares with the commit the branch started from. `git grep` and `git ls-files` end with a non-zero code or print nothing when there is no match; "prints nothing" is the check
- AC-2: rename with `git mv` and change no line of the file, its first comment included. If a tool of the project (jest, oxlint, tsc, Metro) treats `*.testutil.ts` differently from a plain `.ts` file in a way that breaks a check, stop and write a record of `kind: stopped` instead of changing the configuration: this spec does not allow it
- AC-6: which phrase is shown after 「次へ」 follows from the existing rules of the queue; the test asserts the hint through `kinds()` and the helper `mark`, with as many `'hidden'` as that phrase has further words
- AC-10 and AC-11: `unhandledRejection` is raised after the microtasks have run, so two `await Promise.resolve()` are not enough; wait with a real `setImmediate` or `setTimeout(…, 0)`. If the test cannot be made to fail under jest when the `.catch` is taken out (jest may keep the event from `process`), stop and write a record of `kind: stopped`; do not leave a check that cannot fail
- If any new assertion fails against the app as it is, stop and write a record of `kind: stopped`: apart from the `testID`, this spec does not allow a change to the app
- No screenshot is taken and no E2E flow is added or changed: no screen changes (see `CLAUDE.md`)

## Decisions for a human

- `human_check` is empty: a `testID` is not shown, and everything else is in tests
- `issues: [48, 52, 66, 70, 78, 81, 85]`: merging the pull request of the work closes the seven issues. Their points go as follows
  - Done here: #48 point 1 (AC-1); #52 points 2, 3, 4 (AC-2 to AC-5); #66 point 2 (AC-6); #78 both (AC-7, AC-8); #81 both (AC-9 to AC-11); #85 both (AC-15, AC-16)
  - Done earlier, in pull request #72 (spec 016): #70 points 1, 2 and 4, already ticked in the issue
  - Moved to issue #86, because the E2E flows are off the gate (#82): #48 point 2, #52 point 1, #70 point 3
  - Closed without work: #66 point 1 (`expectNoTimerLeft`). The issue offered two ways, and the second is already there: the comment above the helper says why one millisecond passes before the count is read (zero-delay timers of the test library itself)
- The helper keeps its name and gains `.testutil` (proposal of this spec; the issue gave it as one of two examples). A folder such as `src/__tests__/` would also do; the suffix keeps the two imports one word away from what they were
- Amended after the first run stopped (record `2026-12-13-03`, issue #88): pull request #84 was merged before this spec, so `main` has 205 tests, not 193 (AC-14). With the tests of spec 020 on `main`, the two points of issue #85 are added (AC-15, AC-16). AC-4 now allows the form a colour takes under Jest, which the first run found
