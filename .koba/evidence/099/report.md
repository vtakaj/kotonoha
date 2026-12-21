# Evidence: spec 099 続きを言う

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, with no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-21T15:19:18Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `selectContinue` over all chunks returns 10 items from 10 different chunks, each with `opening` = `firstOf(pattern)` and `examples` = the chunk's two targets | Named test in `src/practiceSelection.test.ts` | met | The test checks the length (10), that the 10 chunk ids are different, and opening and examples against `CHUNK_SET`. It also compares one `about-to` item against a literal value. The suite passes. |
| AC-2 | The only pattern starting with `~` is `turned-out-to-be`, and it is never given | Named test | met | The test asserts `starting` equals `['turned-out-to-be']`. It checks that this chunk is missing over 30 seeds, and that a round with only that chunk on gives `[]`. |
| AC-3 | Only chunks with a phrase on count; duplicates and unknown ids are ignored; 3 chunks give 3 items; none gives `[]` | Named test | met | The test uses a duplicated entry and an unknown id and expects exactly the 3 ids. It expects `[]` both for no entries and for an unknown id only. |
| AC-4 | The order follows the random function | Named test | met | The same seed gives the same order, different seeds give different orders, and `()=>0` and `()=>0.999999` give different orders. A spy confirms `Math.random` is used when no function is passed. |
| AC-5 | Before 例を見る: 「残り 10」, the heading, the opening, no examples, natives or gloss, only fixed Japanese, both marks enabled | Named test in `src/ContinueIt.test.tsx` | met | The test checks each of these. |
| AC-6 | After 例を見る: the two examples equal the chunk's targets in order, 例を見る is gone, still no other Japanese | Named test | met | The test compares the `continue-example` children with `chunk.phrases.map(p=>p.target)` using `toEqual`. |
| AC-7 | A mark moves to the next opening with the examples hidden; the screen takes only `items` and `onClose` | Named test and the signature `git grep -nF` | met | The verifier's own `git grep -nF` printed 1 line (`src/ContinueIt.tsx:11`). The test checks 残り 9, then 残り 8, the next opening, and that the examples are gone. A `@ts-expect-error` on an `onMark` prop backs up the type check. |
| AC-8 | 6 言えた and 4 言えなかった give 「6 / 10 言えた」; ホームへ calls `onClose` once | Named test | met | The test asserts the exact score string and `toHaveBeenCalledTimes(1)`. |
| AC-9 | やめる closes the screen in 3 places: on a question, with the examples shown, and on the end screen | Named test | met | The test loops over all three stages, using a Harness that unmounts the screen on close, and expects 1 close call each time. |
| AC-10 | One flat look on the question, after 例を見る and on the end screen; the card and the panel are styled as specified with no border; the 4 button kinds are right; every text is themed | Named test | met | The test covers all three stages with `expectOneFlatLook`, `expectButton` and `expectEveryTextThemed`. It also checks that no border key is set on the card or the panel. |
| AC-11 | Home has one `continue-entry`; its place among the dashboard's children; opening it hides the dashboard, tab bar and header; the opening matches the chunk of the examples shown; no other Japanese; やめる brings home back | Named test in `src/App.test.tsx` | met | The test checks all of these. |
| AC-12 | A whole round from home: 10 different chunks, 「7 / 10 言えた」, back home, attempts stay 0, figures unchanged, no last-said row | Named test | met | The test reads `attemptCount(db)` (0 before and after) and compares the `figures()` taken before and after (leaves, today, streak). |
| AC-13 | The hardware back button closes the screen | Named test | met | The test invokes the registered BackHandler handlers. It checks that one handled the press, the card is gone, and the dashboard is back. |
| AC-14 | No card with only own phrases, and none with the chunk set off | Named test | met (weak test) | The "chunk set off" case is real: it inserts a row into `set_off`. The "only own phrases" case uses `sharedDatabase()` → `createTestDatabase()`, which is an empty database after migration, with no own phrases at all (see Weak tests). |
| AC-15 | The card has the style of `challenge-entry` with face `sticker5`; it ends in `continue-entry-mark` with the challenge mark's style and `icon-play` 16; one flat look on home and on the screen | Named test | met | The test compares `styleOf(entry)` with the challenge-entry style plus `backgroundColor: sticker5` using `toEqual`, compares the mark's style with `toEqual`, and checks the icon width is 16. |
| AC-16 | The screen does not touch storage or the leaves, does not speak and has no timer | `git grep` of the forbidden words; diff of `src/storage` | met | The verifier's own `git grep` printed nothing (exit 1). `git diff --name-only origin/main...HEAD -- src/storage` printed nothing. |
| AC-17 | Existing tests change only in the 4 order lines | `git diff --numstat` | met | numstat shows `practiceSelection.test.ts` with 72 added and 0 deleted, and `App.test.tsx` with 173 added and 4 deleted. All 4 deleted lines are `expect(X.indexOf('scene-row')).toBe(X.indexOf('challenge-entry') + 1);` with X = `contents` once and `children` 3 times. |
| AC-18 | Base test count plus 16 | Jest run at the merge base and at HEAD | met | The verifier exported the merge base `b0182df` to the scratchpad and ran `npx jest` there: `Tests: 623 passed`. HEAD gives `Tests: 639 passed` (the verifier's run and `verify.log`). 639 − 623 = 16, and the diff adds exactly 16 `test(` calls, with no test removed. |
| AC-19 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | It lists only the 6 `src/` files. The spec and the work item were already merged on main (#424), so they do not appear. |
| AC-20 | The test items are 10 chunks with their first words as opening and their two targets as examples | Named test | met | The test checks the 10 items against `CHUNK_SET`. |
| AC-21 | `.koba/verify.sh` passes | `verify.log`, `result.json` | met | `verify.log` shows lint, type check and unit tests passing (639/639), and `result.json` has `ok: true, exit_code: 0` at HEAD 26c29de. The verifier's own run of `.koba/verify.sh` also passed with 639 tests. |

## Files touched

- `src/App.tsx`
- `src/App.test.tsx`
- `src/ContinueIt.tsx` (added)
- `src/ContinueIt.test.tsx` (added)
- `src/practiceSelection.ts`
- `src/practiceSelection.test.ts`
- Changes not in the spec: no. Every edit in `src/App.tsx` is needed for the entry card, the open/close state, the back handler, hiding the header and tab bar, and the `!continuing` guard on the rules sheet. The guard on the rules sheet keeps the challenge's behaviour for the new screen.
- Changes to tests or verification settings: no change to verification settings (`.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint/tsconfig settings are unchanged). In existing tests, only the 4 order lines the spec names were replaced, each split into 2 stricter lines. No existing assertion was removed or loosened.

## Screenshots

None. E2E is off the gate and the spec asks for no screenshot.

## Verifier's findings

- Weak test, AC-14, "no 続きを言う without the chunk set" (`src/App.test.tsx`): the first half is meant to cover "only own phrases", but it uses `sharedDatabase()`. That is `createTestDatabase()`, a database with migrations only and no own phrases. So the test shows that no card appears on an empty home, not on a home that has own phrases and no chunk set. The second half (chunk set turned off through `set_off`) does cover the criterion's other case.
- Points that could not be checked from the evidence: none beyond the `human_check` items.
- Conditional instructions in the spec: none. The spec has no "if X cannot be done, do Y" instructions, and no record is required in `.koba/log/`.
- Conflicts with the project's testing rules: none. No E2E flow or screenshot is required; `render` is awaited throughout; no test presses a button twice after the first press removed it; the spec names the 4 changed lines.

## Things for a human to check

The `human_check` in the spec, on a 375 x 812 iPhone:

- The card 続きを言う sits right under 3秒で言える？, with the same shape, in sticker5, with the white 「…」 pill and the subtitle style.
- Home still fits on one screen down to the leaves bar. This was not measured.
- The question screen shows no Japanese apart from the fixed labels, and the long openings (heavy 36) read well.
- The 例を見る panel looks right, and 言えた / 言えなかった feel right with and without looking at the examples.
- The end screen 「n / 10 言えた」 and ホームへ look right.
- The ten items stay the same while the screen is open. No criterion covers this; the code holds them in `useState(items)`.

## Follow-ups

- AC-14 test "続きを言う › no 続きを言う without the chunk set" in `src/App.test.tsx` uses an empty database for "only own phrases". It should add at least one own phrase before asserting that `continue-entry` is missing.
