---
id: 069
title: Older test follow-ups — an explicit version 5 database, an attempt on a pattern, named rows, every icon path, the exact transparent choice, and the old name in any case
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/069-old-test-followups.md
irreversible: []
issues: [174, 181, 183, 185, 193]
human_check: []
---

## Purpose

The points of the older follow-ups (#174, #181, #183, #185, #193) that still apply to the code are closed. The app does not change. The points that no longer apply are closed in their issues (see "Decisions for a human").

## Scope

- In scope: `src/storage/database.test.ts`, `src/Icon.test.tsx`, `src/App.test.tsx`
- Out of scope: any file that is not a test; other tests

## The changes

1. **An explicit version 5 database** (#193; `src/storage/database.test.ts`, `oldDatabase`). A constant `SCHEMA_V5_ONLY` is `SCHEMA_V4_ONLY` followed by the version 5 step of `src/storage/database.ts` written out (`CREATE TABLE set_tags …`, the two `INSERT INTO set_tags …` lines, `PRAGMA user_version = 5;`). `oldDatabase(5, …)` runs it like the other versions; the branch that calls `migrate` and then drops `set_off` and `phrase_sets` is removed, so `oldDatabase` no longer calls `migrate`.
2. **An attempt on a pattern** (#193; `oldDatabase` and `expectNewPatternsAdded`). When `chunksIn`, `oldDatabase` also adds attempt `a2` (`ng`, `2026-01-04T00:00:00.000Z`) on the first `chunks-1` phrase (by `rowid`). The attempt list asserted in `expectNewPatternsAdded` gains `{ id: 'a2', phraseId: before[1].id, result: 'ng', at: '2026-01-04T00:00:00.000Z' }` after `a1`. This covers "version 5 to 6 adds the new patterns", "version 4 to 6 adds the new patterns" and "version 3 to 6 adds the new patterns once". Changes 1 and 2 also change the setup of "version 5 to 6 with the set out adds nothing", "adding the new patterns is all or none" and "a second prepare at version 6 adds nothing"; their code stays and they still pass.
3. **Named rows** (#183; "an existing database keeps its phrases and gets the chunk set"). `expect(all.slice(2).every((r) => r.setId === 'chunks-1' && r.chunkId !== null)).toBe(true)` becomes `expect(all.slice(2).map((r) => ({ setId: r.setId, chunkIdIsNull: r.chunkId === null }))).toEqual(Array(64).fill({ setId: 'chunks-1', chunkIdIsNull: false }))`, and the same change is made to the `v1Rows.slice(2).every(…)` line of the same test. The `emptyRows.every(…)` line stays.
4. **Every icon path** (#181; `src/Icon.test.tsx`, "chevron and trash"). For each icon: the parts with a `d` are exactly the listed paths, in order (`['M9 5l7 7-7 7']`; `['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13', 'M10 11v5M14 11v5']`); the parts without a `d` (the group that carries the stroke) are exactly one (`toHaveLength(1)`), and it has `stroke: '#123456'`, the width (2.4; 2) and `fill: 'none'`. The "greater than 0" counts on stroke, width and fill are removed; the check that no part has another fill stays.
5. **The exact transparent choice** (#174; `src/App.test.tsx`, "the look of the choices"). `expect([undefined, 'transparent']).toContain(style.backgroundColor)` becomes `expect(style.backgroundColor).toBe('transparent')`.
6. **The old name in any case** (#185; "no screen shows kotonoha"). `queryByText('kotonoha')` becomes `queryByText(/kotonoha/i)`, so the name inside a longer string, or in another case, is caught. (The settings screen is already checked before the phrase sets.)

(All six were tried on main before writing this spec: `src/storage/database.test.ts` 27, `src/Icon.test.tsx` 9 and the two App tests pass.)

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | No migrate-then-drop fixture | `grep -n "DROP TABLE set_off" src/storage/database.test.ts` prints nothing; `SCHEMA_V5_ONLY` contains `CREATE TABLE set_tags` and `PRAGMA user_version = 5`; `oldDatabase` runs `SCHEMA_V5_ONLY` for version 5 and does not call `migrate` |
| AC-2 | The pattern attempt is kept | `oldDatabase` adds `a2` when `chunksIn`; `expectNewPatternsAdded` asserts both `a1` and `a2` |
| AC-3 | Rows are compared as a list | The test named in change 3 uses `chunkIdIsNull` and `Array(64).fill(` for both `all` and `v1Rows`; `all.slice(2).every(` and `v1Rows.slice(2).every(` are gone |
| AC-4 | Every icon path is checked | "chevron and trash" asserts the exact `d` lists asserts one group per icon and checks it with `toMatchObject`; no `.length).toBeGreaterThan(0)` is left for stroke, width or fill in that test |
| AC-5 | Transparent, exactly | "the look of the choices" asserts `toBe('transparent')`; `[undefined, 'transparent']` is gone from it |
| AC-6 | The old name in any case | "no screen shows kotonoha" uses `/kotonoha/i` |
| AC-7 | Only the named tests change | `git diff --name-only origin/main...HEAD` prints only the three test files, `specs/069-old-test-followups.md`, `work-items/069-old-test-followups.md`, and files under `.koba/evidence/069/`; every hunk falls inside the tests or helpers named in changes 1–6 |
| AC-8 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None. Points closed without a change were commented on in their issues by the spec author before the run: #181 points 1 and 3 ("putting a set back" and "taking a set out" no longer exist since spec 047), #174 point 2 (a rule for writing specs, now in `CLAUDE.md` from #174), and all of #188 (closed).
