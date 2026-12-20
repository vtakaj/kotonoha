---
id: 070
title: The icon tests check the one group that carries stroke and fill, the pencil's colour inside its own button, and the count before practice
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/070-icon-colour-followups.md
irreversible: []
issues: [164, 169]
human_check: []
---

## Purpose

The points of the follow-ups of specs 037 (#164) and 038 (#169) that still apply are closed: checks that pass when only some element has the right colour are made exact, and a check that is true for any reason is moved to where it means something. The app does not change. Points that no longer apply are commented on in the issues.

## Scope

- In scope: `src/Icon.test.tsx`, `src/App.test.tsx`
- Out of scope: any file that is not a test; other tests

## The changes

1. **One group per icon** (#164, #169; `src/Icon.test.tsx`, "the pencil icon", "the plus icon", "the refresh, speaker and door icons"). In each, the "greater than 0" counts on `stroke`, `fill` and `strokeWidth` (and `parts.length`) are replaced by: the parts without a `d` are exactly one (`toHaveLength(1)`), and it matches `{ stroke: '#123456', strokeWidth: <width>, fill: 'none' }` (2 for pencil, refresh, speaker and door; 2.4 for plus); there is at least one part with a `d`, and every such part has no `stroke` and no `fill` of its own. The rest of each test (sizes, the second render of the pencil) stays.
2. **The pencil's colour in its own button** (#164; `src/App.test.tsx`, "a card is corrected with the pencil"). `expect(propsUnder('icon-pencil').map((p) => p.stroke)).toContainEqual(…palette.text…)` becomes: walk from `pencil` (the icon found `within(button)`) and collect each defined `stroke`; there is at least one, and every one equals `{ type: 0, payload: processColor(palette.text) }`.
3. **No count before practice** (#164; `src/App.test.tsx`, "the count follows a practice"). `await startPractice()` is replaced by its steps written out, and `expect(screen.queryByTestId('said-count')).toBeNull()` moves to right after `await screen.findByText('Good morning')` (the list of 自分のフレーズ, before any practice), with a comment saying so; then `goHome()`, 練習する and `reveal()` as in `startPractice`. The rest of the test stays. `startPractice` itself does not change.

(All three were tried on main before writing this spec: the named tests pass, and `npm run typecheck` and `npm run lint` are clean.)

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | One group carries stroke and fill | The three icon tests named in change 1 assert `toHaveLength(1)` on the parts without a `d`, `toMatchObject` with stroke, width and `fill: 'none'` on it, at least one path, and no own `stroke`/`fill` on each path; none of them keeps a `.filter(…).length).toBeGreaterThan(0)` count on `stroke`, `fill` or `strokeWidth` |
| AC-2 | The pencil's colour is read in the button | "a card is corrected with the pencil" no longer calls `propsUnder('icon-pencil')`, and asserts every stroke under `pencil` equals `palette.text` (at least one) |
| AC-3 | The count is absent before practice | In "the count follows a practice" the `said-count` null check comes before 練習する is pressed; the test no longer calls `startPractice()` |
| AC-4 | Only the named tests change | `git diff --name-only origin/main...HEAD` prints only `src/Icon.test.tsx`, `src/App.test.tsx`, `specs/070-icon-colour-followups.md`, `work-items/070-icon-colour-followups.md`, and files under `.koba/evidence/070/`; every hunk falls inside the five named tests |
| AC-5 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None. Commented in the issues by the spec author before the run: #164 point 1 (`add-button` is gone from home), #164 point 5 (E2E is outside the gate), #169 point 2 (`expectIcon` already reads within the button).
