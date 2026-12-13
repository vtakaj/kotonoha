---
id: 024
title: Tests — the three points the verifier left on specs 021 and 023
status: done              # draft / approved / done (only a human can set approved)
work_item: work-items/024-test-follow-ups.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
issues: [91, 97]         # numbers of the issues this spec resolves. The pull request closes them when it is merged
human_check: []          # what a human has to look at before the merge (the look of a screen, wording). Empty: the machine checks are enough
---

## Purpose

Three tests check what their criteria say, and one of them no longer holds a check that nobody knows to work. A user sees nothing new.

## Scope

- In scope: changes inside three existing tests, in `src/speech.test.ts`, `src/storage/phraseRepository.test.ts` and `src/appConfig.test.ts`
- Out of scope: the app, `app.json`, new tests, the E2E flows

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | It is found out, by a run, what makes "an error of the library is swallowed" fail when a rejected `stop()` is not caught. For that run only, two things are taken out: `.catch(() => {})` in `quietly` of `src/speech.ts`, and the line `expect(unhandled).not.toHaveBeenCalled();` of the test. The Jest output of the run is saved | `.koba/evidence/024/ac1-without-catch-and-assertion.txt` exists and holds the line of Jest that marks "an error of the library is swallowed" as passed or as failed, Jest's summary line and, if the test failed, its whole failure message with the stack |
| AC-2 | The test keeps only what works. If the run of AC-1 failed, Jest itself fails a test on an unhandled rejection: the listener on `process` (`unhandled`, `process.on`, `process.off`, its assertion) is removed, the wait of one turn of the event loop stays, and a comment at the wait says that Jest fails the test if the rejection is not handled. If the run of AC-1 passed, the listener is what catches it: it stays, and a comment at it says so | `src/speech.test.ts`: "an error of the library is swallowed". `git grep -c "process.on(" -- src/speech.test.ts` prints nothing in the first case and a count in the second; the verifier reads the saved output and checks that the test matches the case. In the first case the test fails because of the rejection (`no voice` in the saved message), not for another reason, and one more run is saved: the test in its final form, with `.catch(() => {})` taken out of `quietly` again, fails with `no voice` (`.koba/evidence/024/ac2-final-without-catch.txt`, same content as for AC-1) |
| AC-3 | After AC-1, `src/speech.ts` is as on the base branch | `git diff --name-only origin/main...HEAD -- src/speech.ts` prints nothing, and so does `git status --porcelain src/speech.ts` |
| AC-4 | "a removed phrase takes its results with it" shows its setup before the removal: for each of the three phrases it asserts that the list of results holds exactly two with that phrase's id, one 言えた (`ok`) and one 言えなかった (`ng`). The assertion of the total (6) may stay | `src/storage/phraseRepository.test.ts`: "a removed phrase takes its results with it" |
| AC-5 | "the launch screen is the leaf on the ground colour" compares the whole `expo-font` entry of `expo.plugins` with `toEqual`: the name and an options object that holds `fonts` with the two paths and nothing else | `src/appConfig.test.ts`: "the launch screen is the leaf on the ground colour" |
| AC-6 | Nothing else changes. Outside `.koba/`, `specs/` and `work-items/`, only the three test files are in the diff from the base branch, and no line that starts a test or a group is added or removed | `git diff --name-only origin/main...HEAD -- . ":!src/speech.test.ts" ":!src/storage/phraseRepository.test.ts" ":!src/appConfig.test.ts" ":!.koba/**" ":!specs/**" ":!work-items/**"` prints nothing; each of `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- src`, `git diff -G "^[[:space:]]*it[.(]" --name-only origin/main...HEAD -- src` and `git diff -G "^[[:space:]]*describe[.(]" --name-only origin/main...HEAD -- src` prints nothing |
| AC-7 | The checks pass | `.koba/verify.sh` passes |

## Notes

- AC-1 comes from the output saved for spec 021 (`.koba/evidence/021/ac11-without-catch.txt`): with the `.catch` taken out, the test failed with the error of the rejection itself (`no voice`), not with a failed assertion on the listener. So Jest may be what fails it, and the listener may never be called. The run of AC-1 settles which
- Run only that file for AC-1 (`npx jest src/speech.test.ts`) and put both files back before going on. The saved output may be shortened to the lines of the tests, the failure message with its stack, and the summary
- The number of tests is not fixed here: other work may be merged first (record `2026-12-13-03`)
- If a new assertion fails against the app as it is, stop and write a record of `kind: stopped`: this spec does not allow a change to the app
- No screenshot is taken and no E2E flow is added or changed

## Decisions for a human

- `human_check` is empty: everything is in tests
- `issues: [91, 97]`: merging the pull request of the work closes both. #91 point 1 is AC-1 to AC-3, #91 point 2 is AC-4, #97 is AC-5
- AC-2 lets the run decide between two forms of the test. Both are written out, so the choice is not the implementer's
