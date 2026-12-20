---
id: 063
title: The tests of specs 059 and 060 state their expected values and check the leaf is decorative
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/063-059-060-test-followups.md
irreversible: []
issues: [262, 265]
human_check: []
---

## Order

This spec needs the code of spec 060 (`last-said` and its tests) on the base branch: it is run only after the implementation of spec 060 is merged. At the start of the run, `CHUNK_SET` still has 32 chunks in the order the values below assume.

## Purpose

The follow-ups of specs 059 (#262) and 060 (#265) are closed: the tests of today's card name the pattern they expect instead of working it out with a copy of the formula, two formatting slips are gone, and the row of spec 060 is checked to hide its leaf from accessibility.

## Scope

- In scope: `src/App.test.tsx` only
- Out of scope: any file that is not a test; tests of other specs

## The changes

1. **Expected values written out.** In `src/App.test.tsx` the helpers `dayNumberOf` and `chunkOfDay` are removed, and the tests that used them name the pattern of their fixed date:
   - "home opens with today's first words", "the card practises today's pattern" and "the leaf cheers once something was said" (the spec 059 tests at `WEDNESDAY`, 2026-07-01, all 32 chunks on): the chunk with id `feel-like` (pattern `I feel like ~`, first words `I feel like...`), found by id in `CHUNK_SET` for its gloss and native
   - "the card moves to the next day at midnight" (three chunks on): `I'm still working on...` at 2026-07-01 23:59 and `I'm figuring out how to...` at 2026-07-02 00:00, written as strings
2. **Formatting.** `const some =((await` becomes `const some = ((await`, and `const first =firstOf(` becomes `const first = firstOf(`, or the line is gone with change 1.
3. **The leaf of the row.** In "the look of the row" (spec 060), the leaf inside `last-said` is found without `includeHiddenElements`: `within(getByTestId('last-said')).queryByTestId('leaf-mark')` (or the leaf's own test id) is `null` by default and found with `includeHiddenElements: true`, so the leaf is hidden from accessibility (decorative).

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The formula copies are gone | `grep -n "dayNumberOf\|chunkOfDay" src/App.test.tsx` prints nothing |
| AC-2 | The 059 tests assert the written-out values | "home opens with today's first words" and "the card practises today's pattern" contain `expect(todayFirst()).toBe('I feel like...')` (or the same string as the expected first words); "the card moves to the next day at midnight" contains `toBe("I'm still working on...")` and `toBe("I'm figuring out how to...")`; no copy of the day formula (`86400000` or `Date.UTC`) is left in `src/App.test.tsx` |
| AC-3 | The formatting slips are gone | `grep -nE "= ?\(\(await|=[A-Za-z(]" src/App.test.tsx \| grep -E "const (some\|first) =[^ ]"` prints nothing |
| AC-4 | The row's leaf is decorative | "the look of the row" asserts that the leaf in `last-said` is not found without `includeHiddenElements` and is found with it |
| AC-5 | Only `src/App.test.tsx` changes among the code, and only in the spec 059 and 060 tests and the two helpers | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx`, `specs/063-059-060-test-followups.md`, `work-items/063-059-060-test-followups.md`, and files under `.koba/evidence/063/`; every hunk of `git diff -U0 origin/main...HEAD -- src/App.test.tsx` falls inside "home opens with today's first words", "the card practises today's pattern", "the leaf cheers once something was said", "the card moves to the next day at midnight", "the look of the row", or the removed helpers |
| AC-6 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None
