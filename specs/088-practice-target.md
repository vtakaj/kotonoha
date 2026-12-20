---
id: 088
title: Above 練習する, two lines say how many phrases it practises from, how many questions, and in which order
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/088-practice-target.md
irreversible: []
issues: [341]
human_check: [the owner checks on a device that the two lines above 練習する each fit on one line on a 375-point-wide iPhone (no wrap, no cut), with the two numbers standing out, that they sit close above the button and read well, and that they are gone when no phrase is on]
---

## Purpose

Home has 練習する, but nothing says what it practises (#341): from which phrases, how many questions, and in which order. The owner decided on #344 (#8): above 練習する, two lines, the count and the order, as `.target` of frame 1 of `design/home-nav.html`. The order line follows `selectPractice` of `src/practiceSelection.ts` as it is since spec 083, not the older order of the mock.

This spec applies after the implementation of spec 085 (PR #361) is merged: it changes the home that spec 085 leaves. It is independent of spec 086 (the calendar only) and of spec 087 (the leaves panel and its sheet).

## Scope

- In scope: `src/App.tsx`; `src/App.test.tsx`
- Out of scope: `src/practiceSelection.ts` (`PRACTICE_SIZE` and the order are read, not changed), `src/leafState.ts`, `src/dashboard.ts`, `src/Practice.tsx`, `src/Challenge.tsx`, `src/ui.tsx` and every other file under `src/`; the storage; `docs/`; `design/`; `e2e/`. Not in this spec: the criteria under the leaf counts and the ？ sheet (087), the raised and flat looks (089), the calendar (085, 086)

## The changes

1. **The two lines (`PracticeTarget`, testID `practice-target`).** In the bottom area of home, right above the row of 練習する (`home-bottom`), 4 points above it (the gap of the bottom area, 12 today, becomes 4; the area held only the row, so nothing else moves). Each line is body font, `textSoft`, size 13, line height 17, centred, with no `numberOfLines`:
   - `practice-target-count`: 「オンのフレーズ集の **N** フレーズから **M** 問」, where N (`practice-target-on`) is the number of phrases on (`onPhrases.length`, the phrases 練習する chooses from) and M (`practice-target-size`) is `min(PRACTICE_SIZE, N)` (`PRACTICE_SIZE` is 10 today), the number `selectPractice` gives. The two numbers are heavy, `text`, size 13, nested in the line; the spaces around them are as in the mock.
   - `practice-target-order`: 「はじめて → 言えず → もうちょい → 言えた の順」. These are the groups of `selectPractice`: never practised; last attempt missed (whatever the leaf); もうちょい (the turning leaf, last attempt said); 言えた (turned, due first).
2. **When.** The lines are there exactly when 練習する is: on home, when at least one phrase is on. Not with no phrase on, not on the calendar, in practice, or in the 3-second challenge. The row of 練習する keeps its one child and its height.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | With three phrases on, `practice-target` reads, in order, 「オンのフレーズ集の 」「3」「 フレーズから 」「3」「 問」「はじめて → 言えず → もうちょい → 言えた の順」; both lines body `textSoft` 13 centred with no `numberOfLines`; both numbers heavy `text` 13; the block is after the dashboard and before `home-bottom`, whose parent has gap 4 and which keeps one child; every text is themed | `src/App.test.tsx`, describe "what 練習する practises": "above 練習する, two soft centred lines say how many phrases are on, how many questions, and the order" |
| AC-2 | With the default set, the patterns and two phrases of one's own on, N is the default set's phrase count + `CHUNK_SET.chunks.length * 2` + 2 (96 on main today) and M is `PRACTICE_SIZE`; with both sets off, the lines read 2 and 2 | same describe: "the count is the phrases on, and the questions are PRACTICE_SIZE at most" |
| AC-3 | The order line is that of change 1; and 練習する with a new phrase, one missed before it was ever said (まだ), one missed after it turned (もうちょい), one said on one day, a turned one due and a turned one not due shows them as new, the two missed (older first), said on one day, due, not due | same describe: "the order line follows the selection of 練習する" |
| AC-4 | No lines with no phrase on (and no 練習する); none on the calendar, in practice, or in the 3-second challenge; back on home after practice they are there again | same describe: "the lines are only with 練習する: not with no phrase on, on the calendar, in practice or in the 3-second challenge" |
| AC-5 | No existing test changes | `git diff -U0 origin/main...HEAD -- src/App.test.tsx` adds only the new describe, and removes nothing |
| AC-6 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/088-practice-target.md`, `work-items/088-practice-target.md`, and files under `.koba/evidence/088/` |
| AC-7 | The checks pass | `.koba/verify.sh` passes |

No existing test changes: the bottom area held only the row of 練習する, and the tests of spec 085 look at the row, not at its parent.

(A prototype on the implementation of spec 085 was tried before writing this spec: all 536 tests pass (532 there, 4 new), and typecheck and lint pass; the 4 new tests fail with `src/App.tsx` of spec 085.)

## Decisions for a human

- The order line is 「はじめて → 言えず → もうちょい → 言えた の順」, not the mock's 「まだ → もうちょい → 言えた の順に出る」. The mock's line is not true since spec 083: a phrase missed after it turned is もうちょい on home but comes in the missed group, before every もうちょい said on one day, and mixed with the missed まだ by time; a missed まだ comes after every new one. The new line names the four groups of `selectPractice` in its order, as the sheet of spec 087 does in long form (「はじめてのフレーズ → 最後に言えなかったフレーズ → もうちょい → 言えた」), with 「言えず」 for 「最後に言えなかった」 as in the まだ criterion of 087 (「はじめて／言えず」). It does not say that a 言えた due comes before one not due (the sheet of 087 does).
- 「言えず」 here means "missed last time", including a もうちょい that was missed; under the まだ count of 087 it means a miss before the phrase was ever 言えた. A longer 「はじめて → 言えなかった → もうちょい → 言えた の順」 is about 324 points wide in the body font at 13 (the content is about 327 on a 375-point iPhone), too tight; the chosen line is about 285 (measured from the advance widths of M PLUS Rounded 1c Medium). 「に出る」 was dropped for the same reason.
- 「の順」 without 「に出る」: the first line already says what is given (「…から M 問」).
- The spaces around the numbers follow the mock; elsewhere the app writes 「30フレーズ」 with no space. A one-line change either way.
- The gap between the lines and 練習する is 4, as in the mock (`.bottom { gap: 4px }`); the bottom area had a gap of 12 with nothing to space.
- 「オンのフレーズ集」 counts the phrases of one's own too (they are always on); the mock's wording is kept.
