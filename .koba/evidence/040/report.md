# Evidence: spec 040 settings — the seconds before the answer, and the time bar in the accent

- Verification: passed (koba-verify exit code 0; lint, type check, 304/304 unit tests; iOS E2E skipped, off the gate)
- Verifier's verdict: pass
- Human approval: required. `src/storage/**` changed: `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/index.ts`, `src/storage/settingsRepository.ts`, `src/storage/settingsRepository.test.ts` (schema version 4 adds the `settings` table and a new gateway entry)
- koba version: v0.11.0
- Date and time: 2026-12-16T22:09:58Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `time-left-fill` and `say-time-fill` have `backgroundColor` `palette.accent` | Both fills use `palette.accent` (`Practice.tsx` `fill` style, shared by `time-left-fill`). "the look before the answer" and "the time bar keeps its place" now expect `palette.accent`; new test "the pattern card bar is in the accent" checks `say-time-fill` | met | Tests pass on the verifier's re-run; verify.log: 304 passed |
| AC-2 | With `answerDelayMs` 3000 the answer waits 3000 ms; existing 2000 ms tests pass unchanged | "the answer waits for the delay given": hidden at 2999 ms, fresh at 3000, next word at 3240, `Animated.timing` with duration 3000 and never 2000. Existing 2000 ms timing tests not changed | met | Passes on re-run |
| AC-3 | New database migrates to `user_version` 4 with `settings(key, value)`; 3 → 4 keeps rows, adds no set | Every version-3 assertion now says 4, including line 255 (`migrate(v2)`), covered by the spec's "every". "version 4 adds settings" checks columns via `pragma_table_info`. "version 3 to 4 keeps rows and adds no set" checks rows are exactly `['p1']`, the attempt unchanged, `settings` empty | met | Passes on re-run |
| AC-4 | `answerDelayMs()` / `setAnswerDelayMs()` behaviour | New `src/storage/settingsRepository.test.ts`: no row; `'4000'`, `'x'`, `''`, `'3000.5'`, `'03000'`; each of the four; set 3000 then read; 4000 rejected with the table still empty | met | Five tests pass |
| AC-5 | `Icon` draws `gear` and `back` with the paths of `design/kit.js` | "gear and back": exact gear path, `circle 12/12/3`, stroke widths 2 and 2.4, round caps and joins, no fill. Both paths compared with lines 39–40 of `design/kit.js`: same | met | Passes |
| AC-6 | `settings-button` in the list header as change 5 says; absent elsewhere | "the gear opens the settings": role, label, 44×44, absolute right 0 / top 0, `icon-gear` width 24 stroke `textSoft`, row keeps `justifyContent: center`; absent while registering, on paste input and preview, while editing and while practising | met | Passes |
| AC-7 | The settings screen, and back to the list | "the settings screen": top row, 「設定」 header (heavy, 20), label, 4 radios with only 2000 checked, height 48 / radius 24, panel card colour / radius 24 / padding 16, hint in `type.soft`, list and 練習する gone. "back from the settings": `back-button` and simulated Android back handler; the list keeps the back key afterwards | met | Both pass |
| AC-8 | 「3秒」 is checked at once, saved, used, kept after reload; a practice before the read uses 2000 | "the chosen delay is used and kept": checked before the save finishes, stored `'3000'`, no word at 2999 ms, fresh word at 3000 ms, new `App` on the same database shows 3秒 checked. The 2000 ms part is in a separate test, "a practice started before the stored delay is read uses 2000" (deferred read, checks 1999 / 2000 ms) | met | Both pass |
| AC-9 | Failed save shows 「保存できませんでした」 and restores the choice; a later success removes it | "a failed save of the delay": message in `type.soft`, below the hint (tree order), 2000 checked again, a later successful save of 5000 removes the message | met | Passes |
| AC-10 | Colours of the chosen and other choices; Check A of spec 013 prints nothing | "the look of the choices": colours and borders of chosen and other choices, `expectEveryTextThemed`. Verifier ran Check A of spec 013: no output | met | Passes; Check A output empty |
| AC-11 | Earlier tests pass; existing tests change only as AC-1 and AC-3 say | `npm run test` 304/304. `git diff --name-only` lists only allowed files. Two existing tests not named by AC-1 changed (see findings) | met (see note) | Verifier's re-run and the diff command |
| AC-12 | Nothing else changes | The AC-12 `git diff --stat` prints nothing | met | Verifier's run (`main` = `origin/main` = merge base 8a61bfd) |

## Files touched

- Added: `src/Settings.tsx`, `src/storage/settingsRepository.ts`, `src/storage/settingsRepository.test.ts`
- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/Icon.tsx`, `src/Icon.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`, `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/index.ts`
- Changes not in the spec: yes
  - In `src/Practice.test.tsx`, two existing tests that AC-1 does not name also change from `palette.text` to `palette.accent`: "the time bars" (`time-left-fill`) and "the pattern card comes first" (`say-time-fill`). Change 1 forces both edits and they make the tests no weaker; still, AC-11 says existing tests change "only as AC-1 and AC-3 say", so the spec under-specified this
  - `src/Practice.test.tsx` has an extra test, "a delay of one second"
  - The `react-native-svg` mock in `src/Icon.test.tsx` gains `Circle`, needed by the gear drawing
- Changes to tests or verification settings: tests yes (colour swaps and 3→4 version changes only; no test removed or skipped); verification settings no (`.koba/`, `package.json`, lint config, `tsconfig` unchanged)

## Screenshots

None. E2E is off the gate, so the evidence folder has no screenshots.

## Verifier's findings

- Weak tests
  - AC-10, "the look of the choices": for the choices not chosen, it accepts `backgroundColor` of either `undefined` or `'transparent'`. The criterion says transparent. The implementation does set `'transparent'`
  - AC-5, "gear and back": stroke, width, caps and fill are checked with `.some` / `length > 0` across the drawn parts instead of on the group that holds the path. It still compares exact values
- Points that could not be checked from the evidence: the appearance on a device (see below)
- Conditional instructions in the spec: none. The spec says a delay changed during a phrase "takes effect from the next phrase shown, or not at all"; the implementation takes the second option (`useState(answerDelayMs)` keeps the delay fixed for the whole practice)
- Conflicts with the project's testing rules: none found (no E2E or screenshot asked for, timing checked with fake timers, `render` awaited, no press on an element its earlier press unmounted)

## Things for a human to check

- `human_check`: on the simulator, screenshots of the home screen with the gear, the settings screen with 3秒 chosen, and the practice screen with the accent bar running; attach them in a pull request comment
- This change cannot be undone: schema version 4 adds the `settings` table, and a build older than this one will not open a database that has reached version 4. `result.json` flags `src/storage/**` for human review
- The spec's "Decisions for a human": the accent colour for the bar, the choices 1/2/3/5 seconds with 2 as the default, a gear at the right of the header, and a new table instead of a new dependency

## Follow-ups

- AC-10, `src/App.test.tsx` "the look of the choices": the background check for the choices not chosen should assert exactly `'transparent'` instead of also allowing `undefined`.
- AC-11, `specs/040-settings-answer-delay.md`: AC-1 should have named "the time bars" and "the pattern card comes first" in `src/Practice.test.tsx`, which change 1 forces to change. Later specs that change a shared style should list every existing test that asserts it.
