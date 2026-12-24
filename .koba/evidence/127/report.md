# Evidence: spec 127 one corner for boxes (RADIUS 16) and fully round pills (PILL)

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: human_review false, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-24T08:02:31Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/127-radius-and-lines.patch`; patch-ids of `git diff origin/main...HEAD -- src` and of the patch | met | The reverse check succeeds; both patch-ids are `55d96b51de9e5a756fa0a09876599d3f7e6b5a2f` |
| AC-2 | RADIUS is 16, PILL fully round, every corner is one of them, the calendar's key aside | `src/radiusAndLines.test.ts` with `-t "spec 127"` | met | `ac2.txt`: `Tests: 2 passed, 2 total`. The corner test compares every `border…Radius:` under `src/` with an exact exception list (`[{App.tsx, '3'}]`); a grep shows `swatch ... borderRadius: 3` is the only other corner |
| AC-3 | The entry of 3秒で言える？ is a box of RADIUS with the border; bar round with no line; ▶ round with the border | New test in `src/App.test.tsx` (lines 4902 to 4916) | met | `ac3.txt`: `289 skipped, 1 passed`. Checks the entry `{borderRadius: RADIUS, borderWidth: 2, borderColor: text}`, the bar PILL with `borderWidth` and `borderColor` undefined, the ▶ PILL with the 2-point border |
| AC-4 | Every kind of button is fully round and keeps the 2-point border | New test in `src/ui.test.tsx` | met | Checks primary, secondary and outline against PILL, width 2 and the text colour; the verifier's re-run of the three files with `-t "spec 127"` gave `4 passed`; `verify.log` 780/780 |
| AC-5 | The new tests fail without the change | `.koba/evidence/127/ac5.txt` (not re-run by the verifier) | met | `Tests: 4 failed, 776 skipped, 780 total`, 0 passed; failures come from the assertions (28 instead of PILL, `RADIUS` undefined, a 208-line list of other corners, 24 instead of RADIUS). The patch-id after putting the copies back was checked by the verifier: `55d96b51…`, the same as AC-1; `git status` clean apart from the evidence folder |
| AC-6 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Only the 18 files in Scope; the spec, work item and patch are already on main (8781f58) |
| AC-7 | The checks pass, and no test is removed | `.koba/verify.sh` re-run; `test(` count in the test files | met | 780/780 (776 + 4); `test(` count 760 on origin/main, 764 on HEAD; changed assertions are one-for-one replacements |

## Files touched

- Changed: `src/About.tsx`, `src/App.test.tsx`, `src/App.tsx`, `src/Challenge.tsx`, `src/ContinueIt.test.tsx`, `src/ContinueIt.tsx`, `src/PhraseSets.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`, `src/SceneSay.test.tsx`, `src/SceneSay.tsx`, `src/SetContents.tsx`, `src/Settings.tsx`, `src/lookHelpers.testutil.ts`, `src/theme.ts`, `src/ui.test.tsx`, `src/ui.tsx`
- Added: `src/radiusAndLines.test.ts`
- Changes not in the spec: no (the diff is exactly the patch, AC-1)
- Changes to tests or verification settings: yes, as the spec states. The "at least 24" / "at least 18" assertions became exact `toBe(RADIUS)` (stricter); the rule in `src/lookHelpers.testutil.ts` now leaves out anything with `borderRadius === PILL` (looser, but only as the spec's step 6 states; boxes are checked as before). `.koba/verify.sh`, `.koba/config.json`, lint settings, `package.json` and the Jest config are unchanged

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests:
  - `src/radiusAndLines.test.ts`: `expect(PILL).toBeGreaterThanOrEqual(999)` is a lower bound, not an exact value. It is enough for "fully round", so this is minor.
  - `src/radiusAndLines.test.ts` reads only the files directly under `src/` and does not look in subdirectories. No subdirectory has a style today, so nothing escapes the check now.
- Points that could not be checked from the evidence:
  - "Do not run `npm ci` or `npm install`" cannot be proven from the evidence; `package.json` and the lockfile are unchanged.
  - `ac5.txt` does not record the patch-id after the copies were put back; the verifier checked it directly instead.
- Conditional instructions in the spec:
  - "If the patch does not apply, stop and write a record": the patch applied (the patch-ids match), so the record branch was not taken; `.koba/log/` does not exist.
- Conflict with the project's testing rules (minor, against the spec): issue #174 says a spec names every existing test it changes; this spec gives counts per file instead of names. The counts match the diff (44 deleted lines in `src/App.test.tsx`, one an import) and every changed test passes.

## Things for a human to check

- On the simulator, look at home, the calendar, practice, the 3-second challenge, 場面で言う, 続きを言う, the phrase sets (with the sheet and the dialog) and the settings: every card, panel, cell, field and dialog has the same corner of 16; buttons, chips, tags, tracks and switches are fully round; the bar at the left of 3秒で言える？ has no black line; nothing else looks changed (colours, the 2-point border of what is pressed, the system typeface of R-18); the calendar's key keeps its small corner. The operator attaches screenshots of these screens in a comment on the pull request.
- The spec's "Decisions for a human": the key keeps radius 3, the ▶ marks keep their border, the sheet's name field becomes a pill, the line widths stay, and the helper's rule changes.
- The Maestro flows were not run (E2E is off the gate).

## Follow-ups

- `src/radiusAndLines.test.ts` reads only the files directly under `src/` (non-recursive `readdirSync`), so a style added later in a subdirectory would skip the corner check. Make the scan recursive.
- `.koba/evidence/127/ac5.txt` does not record the patch-id check after the files were put back, which AC-5 asks for. The procedure that writes the evidence should add that line.
