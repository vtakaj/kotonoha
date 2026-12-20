---
id: 060
title: Home shows the phrase said most recently, in words — 「昨日言えた」 and the phrase
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/060-last-said.md
irreversible: []
issues: [252]
human_check: [the owner looks at home on a build after the merge and compares the 「昨日言えた」 row with design/home-first-words.html (PR #255; if not merged, on its branch)]
---

## Order

This spec needs the code of spec 059 (`today-card`) on the base branch: it is run only after the implementation of spec 059 is merged.

## Purpose

Someone who opens home sees their progress as a sentence they managed to say, not only as numbers: 「昨日言えた」 and the phrase.

## Scope

- In scope: a new module `src/lastSaid.ts` and its test `src/lastSaid.test.ts`; `src/App.tsx` (one row on home); new tests in `src/App.test.tsx`
- Out of scope: the card of today's first words (spec 059) and everything else on home; practice; `src/storage/**`; `src/dashboard.ts`; a tap on the row (it does nothing in this spec)

## The changes

1. **The phrase said last.** `lastSaid({ phrases, attempts, now })` returns `undefined` when no attempt of a phrase in `phrases` has the result `ok`. Otherwise it takes the `ok` attempt with the latest `at` among the phrases in `phrases` (a later one wins; equal times: the one later in `attempts`) and returns `{ phrase, at, label }`, with `label` by the local date of `at` against the local date of `now`:
   - the same day: 「今日言えた」
   - one day before: 「昨日言えた」
   - n days before (n ≥ 2): 「n日前に言えた」
2. **The row.** When `lastSaid` gives a phrase, home shows a row (`testID="last-said"`) in the dashboard: directly below `today-card` when that card is there (spec 059), otherwise at the top, above `dash-leaves`. It is a white card (`palette.card`) with the line colour border, as in the mock: the leaf (`Leaf`, state `turned`, size 30, decorative) on the left, and beside it `label` (soft, 13, `testID="last-said-label"`) over the phrase's `target` (heavy, 20, one line, cut with `…` at the end when too long, `testID="last-said-target"`).
3. **Nothing said yet.** When `lastSaid` gives `undefined`, there is no row. (The dashed placeholder of the mock's first launch is left for later.)
4. **The phrases.** `phrases` is the list home already uses for the figures (`onPhrases`), so a phrase of a set that is off is not shown.
5. **The day.** The label follows `now`, so at midnight (spec 057) 「今日言えた」 becomes 「昨日言えた」 without a reload.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | No attempts, or only `ng` attempts → `undefined` | `src/lastSaid.test.ts`: "nothing until something was said" |
| AC-2 | With `ok` attempts of phrases A (day 1, 10:00) and B (day 2, 09:00) and an `ng` of A (day 2, 20:00), the result is B; with an `ok` of a phrase not in `phrases` later still, the result is still B; with two `ok` attempts at the same `at`, the one later in `attempts` wins | `src/lastSaid.test.ts`: "the phrase said last" |
| AC-3 | The label: `now` on the same local day → 「今日言えた」; the next day (including 00:00) → 「昨日言えた」; three days later → 「3日前に言えた」 | `src/lastSaid.test.ts`: "the label by the day" |
| AC-4 | After a phrase is said (`ok`) in practice and practice is closed, home shows `last-said` with 「今日言えた」 and that phrase's target | `src/App.test.tsx`: "home shows the phrase said last" |
| AC-5 | With no `ok` attempt there is no `last-said`; when the only phrase said is in a set that is then turned off, there is no `last-said` either | `src/App.test.tsx`: "no row before anything was said" and "a phrase of a set that is off is not shown" |
| AC-6 | With the chunk set on (so `today-card` is there), `last-said` comes after `today-card` and before `dash-leaves`; with it off, `last-said` comes before `dash-leaves` | `src/App.test.tsx`: "the row sits under today's card" (the order of the dashboard's children, as the panel-order test of spec 051 does) |
| AC-7 | At local midnight, without a reload, the label moves from 「今日言えた」 to 「昨日言えた」 | `src/App.test.tsx`: "the row moves to yesterday at midnight" (fake timers, as spec 057) |
| AC-8 | The looks: background `palette.card` and border colour `palette.line`; `last-said-label` soft at 13; `last-said-target` heavy at 20 with `numberOfLines` 1 and `ellipsizeMode` `tail`; one `Leaf` of state `turned` at 30 inside the row; every text has a palette colour and the typeface; nothing in the row has the `button` role or an `onPress` | `src/App.test.tsx`: "the look of the row" |
| AC-9 | Existing tests are not changed | `git diff --numstat origin/main...HEAD -- src/App.test.tsx` shows 0 deleted lines |
| AC-10 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/lastSaid.ts`, `src/lastSaid.test.ts`, `src/App.tsx`, `src/App.test.tsx`, `specs/060-last-said.md`, `work-items/060-last-said.md`, and files under `.koba/evidence/060/` |
| AC-11 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None open. The owner asked (2026-12-20) to work through the issues without stopping for questions; the choices are in the work item and on PR #255 (point 5), and can be changed there.
