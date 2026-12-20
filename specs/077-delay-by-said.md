---
id: 077
title: The time before the answer gets shorter, phrase by phrase, as the phrase is said
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/077-delay-by-said.md
irreversible: []
issues: [304]
human_check: [the owner practises on a build after the merge with a phrase said four times or more and checks that 「3秒に短縮」 (or 2秒) under the bar is easy to read and that the shorter wait feels right]
---

## Purpose

The more often a phrase has been said, the sooner its answer flows in: 5, then 3, then 2 seconds (#304). The time chosen in the settings stays, as the longest time. A short note under the bar shows that the time was shortened, so getting faster is seen.

## Scope

- In scope: a new `src/answerDelay.ts` and `src/answerDelay.test.ts`; `src/Practice.tsx`; `src/Settings.tsx`; `src/Practice.test.tsx` and `src/App.test.tsx` (new tests at the end of each)
- Out of scope: the stored setting and its choices (3, 5, 7, 9 seconds); the 3-second challenge; the pattern card; the word steps (0.24 s); `docs/`

## The changes

1. **The rule.** `answerDelayFor(settingMs, saidCount)` in `src/answerDelay.ts`: said 0–1 times → the setting; 2–3 → the shorter of the setting and 5000; 4–5 → the shorter of the setting and 3000; 6 or more → the shorter of the setting and 2000.
2. **Practice.** For the phrase shown, `saidCount` is the number of its `ok` results among the attempts given when practice began (the `before` state), so a phrase keeps its time through one practice. The answer's steps and the time bar use `answerDelayFor(setting, saidCount)` in place of the setting. Phrase practice and pattern practice alike.
3. **The note.** When that time is shorter than the setting, a `Text` with `testID` `delay-note` reads 「〈seconds〉秒に短縮」 right under the time bar, in `type.soft` at size 14, centred; its opacity follows the bar (1 while waiting, 0 after). When not shorter, it is not rendered.
4. **The settings.** Under 「日本語が出てから、英語が流れはじめるまで。」, a `type.soft` text with `testID` `delay-auto`: 「言えた回数が増えると、フレーズごとに5秒・3秒・2秒と短くなります。」

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `answerDelayFor` gives 7000/7000/5000/5000/3000/3000/2000/2000 for a setting of 7000 and 0/1/2/3/4/5/6/20 said; 5000 for 9000 and 5000 with 2 said; 3000 for 3000 with 2 and 4 said; 2000 for 3000 with 6 said | `src/answerDelay.test.ts`: "a setting of %i ms, said %i times: %i ms" (13 cases) |
| AC-2 | With the default setting and phrase `a` said 4 times (and missed 3 times), `Animated.timing` of the bar is called with `duration: 3000`, `delay-note` reads 「3秒に短縮」 in `fonts.body`, `palette.textSoft`, size 14 with opacity 1; no word at 2999 ms, the first word fresh at 3000 ms, and then the note has opacity 0; after 「もう一度」 the bar again runs 3000 ms, the note has opacity 1, and the first word comes at 3000 ms, not before | `src/Practice.test.tsx`: "a phrase said four times waits three seconds, and says so while waiting" |
| AC-2b | `delay-note` comes right after the bar in tree order (`time-left`, `time-left-fill`, then `delay-note`) and is centred (`textAlign: 'center'`) | `src/Practice.test.tsx`: "the note sits right under the bar, centred" |
| AC-2c | In pattern practice, with the first phrase of the first pattern said 4 times, after the 3000 ms pattern card the phrase shows `delay-note` 「3秒に短縮」 and its first word turns fresh at 3000 ms, not before | `src/Practice.test.tsx`: "pattern practice shortens the time too, after the pattern card" |
| AC-3 | With `a` said once and `b` said 6 times, `a` (shown first) has no `delay-note` and its first word comes at 7000 ms, not before | `src/Practice.test.tsx`: "a phrase said less than twice waits the time of the settings, with no note" |
| AC-4 | With a setting of 3000 and `a` said 4 times: no `delay-note`, the first word at 3000 ms | `src/Practice.test.tsx`: "the settings stay the longest time" |
| AC-5 | With a setting of 3000 and `a` said 6 times: `delay-note` 「2秒に短縮」, the first word at 2000 ms, not before | `src/Practice.test.tsx`: "a phrase said six times waits two seconds, from three in the settings" |
| AC-6 | The settings show `delay-auto` with the text of change 4, after 「日本語が出てから、英語が流れはじめるまで。」 in tree order, and every text is themed | `src/App.test.tsx`: "the settings say the time gets shorter as a phrase is said" |
| AC-7 | No existing test changes | `git diff -U0 origin/main...HEAD -- src/Practice.test.tsx src/App.test.tsx` deletes nothing and adds lines only after the last line of each file on `origin/main` |
| AC-8 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only the files of the scope, `specs/077-delay-by-said.md`, `work-items/077-delay-by-said.md`, and files under `.koba/evidence/077/` |
| AC-9 | The checks pass | `.koba/verify.sh` passes |

(A prototype on main was tried before writing this spec: no existing test fails; with the new tests all pass, and typecheck and lint pass. Without the change, the tests of AC-2, AC-2b, AC-2c, AC-5 and AC-6 fail; those of AC-3 and AC-4 pass, as they guard what stays.)

## Decisions for a human

- None open. The steps (2, 4 and 6 times said; 5, 3 and 2 seconds) follow the example in #304; counting only the results from before the practice keeps a phrase's time steady within one practice. `docs/requirements.ja.md` (「既定で7秒」) is left for the owner.
