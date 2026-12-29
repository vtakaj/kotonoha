# Evidence: spec 194 the Progress of the design system

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-29T14:26:00Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Reverse apply check and patch-id | met | The verifier re-ran both. `git apply --check -R work-items/194-progress-bar.patch` succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/194-progress-bar.patch` both print `d145fd7e2562728f3ac775eddeb758ccd3ac9684`, the id the spec names. `ac1.txt` records the same result. origin/main is `d5b5275`, which is the merge base. |
| AC-2 | The new tests pass | The 5 new tests in group "the Progress of the design system (spec 194)" | met | `ac2.txt` holds `Tests: 5 passed, 5 total` with no `●` lines. The verifier re-ran the group and all 5 pass. The 5 test names match the spec word for word. |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | Changed files, test-name lines added and removed, removed-line counts per file | met | `git diff --name-only origin/main...HEAD` lists only the 5 src files in Scope (the spec and work item were already merged to main in #791). Removed test-name lines: `1`. Added: `7`. Removed lines per file: Practice.tsx 3, radiusAndLines.test.ts 2, and 0 for Practice.test.tsx and both new files. These match `ac3.txt` and the spec. |
| AC-4 | The tests catch the 7 breaks | The 7 breaks and their failures | met | In `ac4.txt`, `st` prints `1 1` for every step. The `Tests:` lines are 1/1060, 2/1059, 1/1060, 2/1059, 1/1060, 1/1060 and 3/1058, all out of 1061, as the spec says. The `FAIL` files and test names match the lists under step 8. The patch id after the breaks equals the AC-1 id. `.bak/` is gone and `git status` shows only `.koba/evidence/194/`. |
| AC-5 | The checks pass, and the tests are 5 more | verify.sh, and 5 more tests than the baseline | met | `verify.log` shows lint, the type check and the unit tests passing with `Tests: 1061 passed, 1061 total`. `baseline.txt` shows `Tests: 1056 passed` (exit 0, at d5b5275). That is +5. `result.json` has `ok: true`, exit 0. |

## Files touched

- Added: `src/design-system/components/ProgressBar.tsx`, `src/design-system/components/ProgressBar.test.tsx`
- Changed: `src/Practice.tsx`, `src/Practice.test.tsx`, `src/radiusAndLines.test.ts`
- Changes not in the spec: no (the diff has the patch's patch-id and touches only the files in Scope)
- Changes to tests or verification settings: no change to verification settings (`.koba/`, `package.json`, `tsconfig.json` unchanged). Tests changed as the spec lists: the corners test in `src/radiusAndLines.test.ts` is renamed and also accepts `radius.pill` (the token `PILL` is drawn from); the helper `expectCount` in `src/Practice.test.tsx` also checks the progressbar value and the fill

## Screenshots

None. E2E is off the gate (owner's decision of 2026-12-13) and the spec asks for no screenshot.

## Verifier's findings

- Weak tests:
  - "the track is the light green … thin, with round ends": checks `TRACK_HEIGHT <= spacing.sm` (8). The spec fixes the height at 6, so a height of 7 or 8 would pass. Break 7 (24) is still caught.
  - "the label and the count …": checks only that the outer `gap` is `spacing.sm`. The spec also asks for `spacing.sm` between the label and the count (`head.gap`). The source-scan test only requires every gap to be some spacing step, so `head.gap: spacing.md` would pass. Nothing checks that the label is on the left and the count on the right (`justifyContent: 'space-between'`).
  - "the count at the top of a ladder of practice is the Progress …": checks the source text with regexes rather than the rendered result. Nothing checks the `count` style in `Practice.tsx` (`flex: 1`, `marginRight: spacing.lg`, the bar running across the row up to やめる).
- Points that could not be checked from the evidence: the output of the "Before this spec" pre-check commands is not kept (the spec does not ask for it); the clean apply is shown by the patch-id and the reverse check.
- Conditional instructions in the spec: "Before this spec" — if `git apply --check` fails, stop and write a record. The success branch was taken: the branch's src diff has the patch's patch-id and the reverse check succeeds; no record for 194 exists in `.koba/log/`.
- Conflicts with the project's testing rules: none. No E2E or screenshot asked for; `render` is awaited; no double `fireEvent` press; each new or changed test takes 122 ms or less.

## Things for a human to check

- The look of the top of a ladder of practice on an iPhone (375 x 812), from 練習を始める on today's card and from もう少し練習する: in place of the white pill 「1 / 4」, the count in the semibold over a thin bar (6 high, light green track #E5EFE8, deep green fill #245B43), across the row up to やめる; the fill grows as the sentences go (a quarter at 1 / 4, full at 4 / 4) and keeps its place on the swaps and the steps of 続きを言う and 場面で言う. No device or simulator run was done.
- VoiceOver on that count: it still reads 「4問中1問目」, now as a progress bar with its value; it may read the figure twice.
- The spec's "Decisions for a human": no 「今日の練習」 label on the count, the fill counting the sentence in front (a quarter full on the first of four), no white face behind the count, a bar 6 high (or 4?), the faint track on the ground (1.10:1; the fill on it 6.73:1).

## Follow-ups

- `src/design-system/components/ProgressBar.test.tsx`, "the track is the light green …": assert `TRACK_HEIGHT` equals 6, as the spec fixes it, instead of `<= spacing.sm`.
- `src/design-system/components/ProgressBar.test.tsx`, "the label and the count …": assert that the row between the label and the count has `gap: spacing.sm` and `justifyContent: 'space-between'`.
- `src/Practice.test.tsx` (spec 161 group): assert that the count at the top of a ladder has `flex: 1` and `marginRight: spacing.lg`, so it keeps running across the row up to やめる.
