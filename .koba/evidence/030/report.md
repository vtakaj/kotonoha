# Evidence: spec 030 Look A — a light ground, sticker colours and the M PLUS Rounded 1c typeface

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`app.json`, `package.json`, `package-lock.json`: the font dependency is replaced and the `expo-font` plugin names the new font files)
- koba version: v0.11.0
- Date and time: 2026-12-16T07:20:08.725Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `palettes.allSeason` has exactly the 18 roles and colours of the table; `palette` is `palettes.allSeason`; every palette has the same roles | `src/theme.test.ts` "the all-season palette" compares all 18 roles exactly, the count of 18 and `palette === palettes.allSeason`; "every palette has every role" unchanged | met | diff of `src/theme.ts` and `src/theme.test.ts`; verify.log 249/249 passed; re-run by the verifier |
| AC-2 | `fonts` per platform (iOS PostScript names, Android file names) | "two typefaces" loads `theme.ts` again inside `jest.isolateModules` with `Platform.OS` mocked and compares the exact `{body, heavy}` for iOS and Android | met | `src/theme.test.ts`; the tests pass |
| AC-3 | No colour written outside `src/theme.ts`, the tests and `src/storage/` | Check A run by the verifier, printed nothing | met | command output |
| AC-4 | Phrase cards with 7 phrases are sticker1..5,1,2 with a 4-wide `card` border and radius ≥ 18; pair cards follow the same rule | "phrases are stickers" adds 7 phrases and compares a literal list; "pairs are stickers" does the same for 7 pairs | met | `src/App.test.tsx`; the tests pass |
| AC-5 | `answer-card` sticker1 with a 4-wide `card` border; answer word colours while waiting, hinting, answered; chunk `pattern-card` / `pattern-chip` sticker1, pattern text `pattern`, stage-1 words `pattern` / `text` | "the answer card is a sticker" checks the card and each word's colour by kind in the three states; "the chunk stickers" checks `pattern-card`, `pattern-chip`, `answer-card`, the `pattern` text colour and stage-1 words `[pattern×3, text×2]` | met | `src/Practice.test.tsx`; the tests pass |
| AC-6 | Every button has the background, label colour, border width and colour of its kind; `minHeight` / `borderRadius` stay; disabled opacity 0.35 unchanged | `expectButton` also checks `borderColor` / `borderWidth` 3 for primary and secondary, 2 in `line` for outline; label colours follow the table; 言えた primary, 言えなかった secondary in "buttons of practice"; opacity 0.35 check still present (`src/Practice.test.tsx:1505`) | met | `src/lookHelpers.testutil.ts`, the two named tests |
| AC-7 | Every `Text` / `TextInput` has a palette colour, `fonts.body` or `fonts.heavy`, no `fontWeight`; primary label `text`, tagline `textSoft`, answer `text` | `expectEveryTextThemed` checks a palette colour, `fonts.body` / `heavy` and no `fontWeight`; the primary labels, tagline and answer checked with `expectText` | met | `src/App.test.tsx`, `src/Practice.test.tsx` |
| AC-8 | `leaf-body` fill by state, stroke `text`, width 2.4; face strokes `text`, fills `text` or `none`; three faces unchanged | `leaf-body` has `stroke` = `text`, `strokeWidth` 2.4; face strokes and fills are `text` or `none`; "three faces" unchanged | met | `src/Leaf.test.tsx`; the tests pass |
| AC-9 | Time bars fill `text`, `time-left` track `raised`, `say-time` track `card`; chunk steps current `accent` / `text`, others `card` / `textSoft`; dots done `accent`, not done `line` | "the time bars" and "the steps of chunk practice"; the dots are checked before and after one repetition with fake timers | met | `src/Practice.test.tsx` |
| AC-10 | Text fields have background `card` and a border ≥ 2 in `line` on registration, paste and edit | "the fields" checks the three screens' inputs | met | `src/App.test.tsx` |
| AC-11 | The status bar is dark on every screen of the spec 013 test | Test renamed to "the status bar is dark", every check expects `dark`; all 5 `StatusBar` uses in `App.tsx` are `dark` | met | diff |
| AC-12 | `expo-font` names exactly the two M PLUS Rounded 1c files, which exist; dependency `0.4.4` (`^0.4.4` allowed), no zen-maru-gothic; no font loaded at run time | The `appConfig.test.ts` test compares the exact paths and checks existence; check C printed the 2 file names only; check D printed nothing; `grep -c zen-maru-gothic` prints 0 for `package.json` and `app.json`; `^0.4.4` in `package.json`, 0.4.4 installed, lockfile has no zen-maru | met | command output |
| AC-13 | Earlier tests still pass; assertions edited only for values this spec changes; splash line becomes "stays `#1E1B4B`, differs from `palette.ground`"; no test removed; the PR lists each edited assertion | `npm run test` 249/249 (re-run); test counts origin/main → HEAD: theme 3→3, App 71→74, Practice 92→96, Leaf 5→5, appConfig 6→7; edited assertions change only colours, typefaces or paths of this spec, or make a check stricter; splash line changed as specified. The PR's list cannot be checked: no PR yet | met | git grep counts, diff |
| AC-14 | What the screens do is unchanged | `git diff --stat origin/main...HEAD -- …` prints nothing | met | command output |
| AC-15 | R-18 in `docs/requirements.md` and `.ja.md` names M PLUS Rounded 1c | numstat `1 1` for both files; both R-18 lines contain M PLUS Rounded 1c and neither Zen Maru | met | command output |

The verifier also re-ran lint and the type check; both passed.

## Files touched

- `app.json`, `docs/requirements.ja.md`, `docs/requirements.md`, `package-lock.json`, `package.json`, `src/App.test.tsx`, `src/App.tsx`, `src/Leaf.test.tsx`, `src/Leaf.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`, `src/appConfig.test.ts`, `src/lookHelpers.testutil.ts`, `src/theme.test.ts`, `src/theme.ts`, `src/ui.tsx`
- Changes not in the spec: yes
  - `src/Leaf.tsx`: `strokeLinejoin="round"` added to `leaf-body` (cosmetic only)
  - `src/appConfig.test.ts`: a new test, "the font package is M PLUS Rounded 1c and not Zen Maru Gothic" (extra, supports AC-12)
- Changes to tests or verification settings: yes, tests only. `src/lookHelpers.testutil.ts` (the shared helper naming the old colours) was edited, in scope. No change weakens verification: `.koba/verify.sh`, `.koba/config.json` and lint settings are unchanged; "the strip shows the step" now expects exactly `card` / `textSoft`, and "two typefaces" compares exact names.

### Assertions edited in earlier tests (AC-13)

- `src/App.test.tsx`, `src/Practice.test.tsx`: primary button labels `ground` → `text`; tagline `accent` → `textSoft`; answer words and answer text (`Good morning`) `accent` → `text`; a hidden word `card` → `sticker1`; answer card and pattern card `card` → `sticker1`; pattern text `accent` → `pattern`; time-bar fill `accent` → `text`; the current step's label `ground` → `text`; a phrase card `card` → `sticker1`; pair cards follow the sticker cycle; button checks now include the 3-wide border (outline: 2 in `line`); "the status bar is light" → "the status bar is dark"
- `src/appConfig.test.ts`: the splash colour must differ from `palette.ground` and stay `#1E1B4B`; the adaptive icon background is checked the same way; the font paths are now the M PLUS Rounded 1c files

## Screenshots

None. E2E is off the gate (owner's decision of 2026-12-13); the screenshots are a `human_check` item.

## Verifier's findings

- Weak tests:
  - "pairs are stickers" builds its expected value with the same `(n−1) mod 5 + 1` formula the implementation uses, not a literal list. "phrases are stickers" does use a literal list, so the rule is still pinned.
  - "two typefaces" mocks `Platform.select` with its own copy of the selection logic. The spec allows this.
- Points that could not be checked from the evidence: the PR's list of edited assertions (AC-13), as no PR exists yet; whether iOS accepts the PostScript names (falls back to the system font without a test failing).
- Conditional instructions in the spec: install with `npx expo install`, or with `npm install …@0.4.4 --cache` if the registry cannot be reached. Either branch gives the result found (`^0.4.4` in `package.json`, 0.4.4 in the lockfile and `node_modules`). No record is required. No finding.
- Conflicts with the project's testing rules: none. No criterion asks for E2E or a screenshot; the time-dependent dot check uses Jest fake timers.

## Things for a human to check

- On the simulator or a device, every screen in the new colours and typeface: screenshots of the top screen, registration, practice while waiting and when answered, chunk practice and the end screen, attached in a comment on the pull request
- That every text is in the rounded typeface (a wrong iOS PostScript name `RoundedMplus1c-Medium` / `RoundedMplus1c-ExtraBold` falls back silently)
- That the three leaves can be told apart on the light ground
- That the pattern of chunk practice can be read on the yellow card
- The points under "Decisions for a human" in the spec
- `package.json`, `package-lock.json` and `app.json` are human-review paths

## Follow-ups

- `src/appConfig.test.ts`: the test "the launch screen is the leaf on the ground colour" now asserts that the splash is *not* the ground colour. Rename it, for example to "the launch screen keeps the indigo ground", as AC-13 of spec 030 suggests.
