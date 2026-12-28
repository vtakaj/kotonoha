# Evidence: spec 173 the line of the day at the top of home

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-28T00:09:05Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/173-line-of-the-day.patch` succeeds on HEAD 09b2993. `git diff origin/main...HEAD -- src \| git patch-id --stable` gives the same id as the patch file. | met | Re-run by the verifier. Both ids are `479d7d8a6d70b3ee12a1a9b3737d2e8f79c185d7`, the id the spec records. The last step of `ac4.txt` prints the same id. |
| AC-2 | The new tests and the changed ones pass | `.koba/evidence/173/ac2.txt` exists; the spec's command re-run | met | `ac2.txt` reads `Tests: 359 skipped, 9 passed, 368 total`, with no `●` lines and no `failed`. The re-run gives the same result. The 9 are the 6 new tests and the 3 changed ones. |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Lists only the 6 `src/` files in Scope: heroMessage.ts and .test.ts, HomeHero.tsx and .test.tsx, App.tsx and App.test.tsx. Nothing under `assets/`, and no `package.json` or lock file. The spec and work-item files arrived earlier with 766b9dd, which is on origin/main. |
| AC-4 | The tests catch the five breaks | `.koba/evidence/173/ac4.txt` against the counts the spec requires | met | `st` printed `1 1` in every step. Step 2: 1 failed, 8 passed ("it follows yesterday"). Step 3: 2 failed, 7 passed ("it follows yesterday" and the App test). Step 4: 4 failed, 5 passed (the new App test and the three changed ones). Steps 5 and 6: 1 failed, 8 passed ("with no photo…"). Step 7 printed the AC-1 patch id. `git status` shows only `.koba/evidence/173/`. |
| AC-5 | The checks pass, and the tests are 6 more | `.koba/evidence/173/verify.log`, `baseline.txt` and `result.json` | met | baseline.txt: 971 passed on untouched 766b9dd, exit 0. verify.log: lint and type check sections present, 977 passed, 61 suites. 977 − 971 = 6. result.json: `ok: true`, exit 0, head is 09b2993. |

## Files touched

- Added: `src/heroMessage.ts`, `src/heroMessage.test.ts`, `src/HomeHero.tsx`, `src/HomeHero.test.tsx`
- Changed: `src/App.tsx`, `src/App.test.tsx`
- Deleted: none
- Changes not in the spec: no (the diff from origin/main is exactly the patch; the patch ids match)
- Changes to tests or verification settings: no change to verification settings (`.koba/verify.sh`, `.koba/config.json`, jest settings in `package.json`, lint settings unchanged). The 3 existing tests that changed are exactly the ones the spec's table names; each still checks what it checked before, with the index moved by one for `home-hero`. None was loosened, renamed or removed.

## Screenshots

None. E2E is off the gate and the spec asks for no screenshot; what the screen shows is checked in unit tests.

## Verifier's findings

- Weak tests: none that block the merge.
  - In "it follows yesterday", the `steady` and `back` cases check the kind, but the text only through a prefix or a list. Acceptable, because the spec leaves the words to the owner.
  - Per-test times (jest limit 5 s, 40% is 2 s): slowest overall "home opens with today's first words", 329 ms; slowest new test the photo test in `src/HomeHero.test.tsx`, 128 ms; the new test in `src/App.test.tsx`, 34 ms. All well below 2 s.
- Points that could not be checked from the evidence: `git fetch origin` could not run (no network in the sandbox). The local origin/main, 766b9dd, differs from the patch base 7086bf1 only in the spec and work-item files, so the patch base is effectively the same; it cannot be confirmed that the remote main has not moved since then.
- Conditional instructions in the spec: "If `git apply --check` fails, stop and write a record" — the success branch was taken. The reverse check succeeds and the patch id on HEAD equals the patch file's id, so the patch applied cleanly and unchanged. No record was needed. The pre-check `grep -c 'testID="today-card"'` on origin/main prints `1`, as required.
- Conflicts with the project's testing rules: none. No criterion asks for E2E or a screenshot; time-dependent behaviour is tested with fixed clocks (`setNow`, explicit `Date`); the App test calls `await render`; no test presses a button twice after it has been removed.

## Things for a human to check

- The spec's `human_check` items, on an iPhone (the iOS simulator is enough) with the chunk set on:
  1. Home shows, between the header (Hitokotome and the gear) and the card of 今日のひとこと目, a calm area of about a sixth of the screen in the flat colour, two large pale leaves at its right and one line in large dark text, as in the mock of #730 but with no photo.
  2. The lines of `src/heroMessage.ts` (`HERO_LINES`) read as a quiet word and not as a push; say whether any should change.
  3. On a 375 x 812 screen, 練習する of the card is visible without scrolling.
  4. With VoiceOver on, the line is heard once and nothing for the leaves.
  5. At the largest text size, the line wraps inside the area, which grows with it.
- The spec says "two large leaves… at the right". In `src/HomeHero.tsx` the smaller leaf (64 pt, `right: 104`) sits toward the middle of the area. Only a person looking at the screen can judge whether that matches the mock.
- Remote origin/main was not fetched during the run. Before merging, confirm that nothing reached main after 766b9dd that conflicts with `src/App.tsx` or `src/App.test.tsx`.
- The spec's "Decisions for a human" leave work to the owner: writing the home line into `docs/requirements.md` and decision 011 (item 8, "no greeting").

## Follow-ups

- The comment above `HERO_HEIGHT` in `src/HomeHero.tsx` says "練習を始める". The button on home is 練習する, and `src/App.tsx` has no "練習を始める", so the comment should say 練習する.
