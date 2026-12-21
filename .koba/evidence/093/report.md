# Evidence: spec 093 one flat 2D look

- Verification: passed (exit code 0 of koba-verify; lint, type check, 587/587 unit tests; E2E skipped, off the gate)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-21T13:30:47Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Home, rules sheet, calendar, settings pass `expectOneFlatLook()`; listed ids have border 2 `text`, no bottom width; 練習する is primary; listed panels are `flat` | New describe "one flat look on every screen", "home, the rules sheet, the calendar and the settings…": `expectOneFlatLook()` on each screen with `toBeGreaterThan(0)`; the 7 ids; `expectButton('10問 練習する','primary')`; last-said, dash-leaves, dash-today, dash-streak, dash-month, day-said `flat` with no edges | met | `verify.log` 587/587 passed; verifier's re-run 587/587 |
| AC-2 | Sets, a set, sheet, delete dialog, registering, pasting, editing pass `expectOneFlatLook()` | "the phrase sets, a set, its sheet and the delete dialog…": contents of 自分のフレーズ, registering, まとめて足す, the 3 pairs read, 直す, the sets, the create sheet, a set of one's own, the edit sheet, the delete dialog | met | Same runs |
| AC-3 | Practice and challenge pass `expectOneFlatLook()`; 言えた equals 言えなかった except `backgroundColor`; 聞く outline; `answer-card` is `card` | `expectOnePair` compares the full styles without `backgroundColor` and checks the backgrounds differ; before/after the answer, pattern practice before the answer, the challenge before and after 3 s (fake timers); pattern card, end screen, `expectButton('聞く','outline')`, `answer-card` | met | Same runs |
| AC-4 | Every `Button` kind: border 2 `text`, no side widths/colours, no shadow; faces `accent`/`raised`/`card`; heights 56/56/44 | `expectButton` checks each face and calls `expectTappable` (border 2, `palette.text`, side widths and colours undefined, no shadow or elevation); existing callers pass unchanged | met | Same runs. Heights are only checked with `>=` (see findings) |
| AC-5 | Exact values of changes 3 to 9, bubble with no border, challenge bar track `flat` | The listed tests cover today-card, challenge-entry, today-play; chips, 復習する, ？; dashboard panels and patterns bar; time bar `flat`; hidden word `card`; answer, pattern and challenge cards; set and phrase cards; tag chips; sheet and dialog; pair-card; choices; day tags. New test "the bubble … and the track of the challenge bar are flat" passes; source confirms `today-first`'s parent is the bubble and `challenge-bar`'s parent is the track | met | Same runs |
| AC-6 | The 3 walking tests fail on an `expect` with the `src/` files of origin/main | Temporary worktree of HEAD at `$TMPDIR/v093`, `node_modules` linked, 9 non-test `src/` files from origin/main (1527ca4); `npx jest src/App.test.tsx -t "one flat look on every screen"`: 4 failed, 224 skipped. The 3 walking tests fail on an `expect` (a side width at home, a white border on `phrase-card`, a white border on `answer-card`). Worktree removed, `git status` unchanged | met | Run by the verifier |
| AC-7 | Existing tests change only as listed | Every hunk of the test and helper diff mapped to its enclosing test or helper: all in the listed tests or helpers, `expectButton` (with `KINDS` and constants), the new helpers, the import line, or the new describe | met | Read by the verifier |
| AC-8 | Raised look and white borders gone | The `git grep` printed nothing (exit 1) | met | Run by the verifier |
| AC-9 | Only Scope files change | `git diff --name-only origin/main...HEAD` lists only the 13 Scope files; the evidence folder was untracked | met | Run by the verifier. `git fetch` failed (no access), but origin/main equals the merge base 1527ca4 |
| AC-10 | The checks pass | `.koba/verify.sh`: lint, typecheck, 587 tests | met | `verify.log`, `result.json` (ok, exit 0, head 96a52be), verifier's re-run |
| AC-11 | One shared `TAPPABLE` style | `...TAPPABLE` counts: ui 3, App 3, LeafRules 1, PhraseSets 3, SetContents 1, Settings 1; no test or helper uses `TAPPABLE`; no `borderWidth: 2` line also has `borderColor: palette.text` | met | Run by the verifier. The grep is weaker than it looks (see findings) |

## Files touched

- Changed: `src/App.test.tsx`, `src/App.tsx`, `src/Challenge.test.tsx`, `src/Challenge.tsx`, `src/LeafRules.tsx`, `src/PhraseSets.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`, `src/SetContents.tsx`, `src/Settings.tsx`, `src/lookHelpers.testutil.ts`, `src/theme.ts`, `src/ui.tsx`
- Changes not in the spec: yes, cosmetic only. `src/theme.ts` lost a space in `const STICKERS =[`; `src/PhraseSets.tsx` writes the `off` style over several lines with the same values
- Changes to tests or verification settings: tests changed as the spec lists; `.koba/verify.sh`, the config and lint settings did not change. The changed tests swap old values for new ones and keep their assertions; some tighten (the outline face is now a fixed `card`)

## Screenshots

None. E2E is off the gate, and no criterion asks for a screenshot.

## Verifier's findings

- Weak tests:
  - AC-4: `expectButton` checks heights with `>= 56/56/44`, but the criterion asks for exactly 56, 56 and 44. This was the same before the change.
  - Several existing tests still expect `borderColor: palette.line` on things that now use `TAPPABLE`: 外す in "buttons of the top, registration and paste screens"; the other choices in "the look of the choices"; the off chips in `expectChip` and `expectChoice`; the ？ in "the ？ is a small button…". They pass only because `palette.line === palette.text` (both `#1D1B2E`). The same equality means the AC-11 grep cannot catch a copied border written with `palette.line`.
  - The new describe's `expectTapped` only checks `borderBottomWidth` among the sides; the other sides are covered by `expectOneFlatLook` on the same screen.
- Points that could not be checked from the evidence: none beyond the human check (appearance on a device).
- Conditional instructions in the spec: none. `.koba/log/` does not exist.
- Conflicts with the project's testing rules: none. No criterion asks for E2E or a screenshot; the challenge after 3 s uses Jest fake timers; the spec lists every existing test it changes (issue #174).

## Things for a human to check

- From the spec's `human_check`: on a 375 x 812 iPhone, on home (今日のひとこと目, 3秒で言える？, the scene chips, 復習する, ？, 練習する), the calendar, practice (the answer card, 聞く, 言えた and 言えなかった, the pattern card), the 3-second challenge, the phrase sets (cards, tag chips, the sheet, the delete dialog), the contents of a set, the paste preview and the settings:
  - what can be tapped reads as tappable by its colour and black border, without the thick bottom edge
  - the white or light grey cards read as only shown
  - the screens do not look heavy
  - 言えた and 言えなかった look like one pair
  - home still fits on one screen down to the bar of the leaves panel

## Follow-ups

- In `src/App.test.tsx`, four tests still assert `borderColor: palette.line` where `TAPPABLE` now applies: 外す in "buttons of the top, registration and paste screens", "the look of the choices", `expectChip` / `expectChoice` in "the phrase sets screen", and "the ？ is a small button with a 2-point border…". They should assert `palette.text`, so that they do not depend on `line` and `text` being equal.
- In `src/lookHelpers.testutil.ts`, `expectButton` should check `minHeight` for equality (56/56/44) instead of `>=`, to match spec 093 AC-4.
- In `src/theme.ts`, restore the space in `const STICKERS =[`.
- In `src/App.tsx`, `challengeMark` and `tabs.pillOn` still write `borderWidth: 2, borderColor: palette.line` by hand. They are out of scope for spec 093, but the AC-11 grep cannot see them because `line` equals `text`. A later spec should decide whether they should use `TAPPABLE` or drop the border.
