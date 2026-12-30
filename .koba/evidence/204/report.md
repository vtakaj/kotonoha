# Evidence: spec 204 the extension between the steps of a ladder

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-30T04:39:51Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Whether the reverse patch applies, and whether the patch-id of the branch matches the patch-id of the patch | met | `ac1.txt` shows the reverse check "ok", and both ids are `abec6215160e655c7efc31164ffceed2207d2c5e`, the id the spec names. The verifier re-ran both and got the same result. `origin/main` = `main` = merge base `02b2a13`. |
| AC-2 | The tests of the changed files pass | The commands under "The tests (AC-2)" | met | `ac2.txt` reads `Tests: 585 passed, 585 total`, with no failures. `ac2-spec204.txt` reads `175 skipped, 7 passed`; the skips are the `-t "spec 204"` filter at work. The verifier re-ran the five files and got 585 passed. |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | Which files changed, `src/phraseSets`, the added and removed test-definition lines, and the removed lines per file | met | `ac3.txt` and `git diff --stat main...HEAD` show only the 8 files in Scope. The spec, the work item and the patch were already on main (#821), so they are not in the diff. `src/phraseSets` diff is empty. Removed lines: 0. Added lines: 10. Per file: 6, 5, 27, 6, then 0 for each of the others. All match the spec. |
| AC-4 | The tests catch the five breaks | The five breaks in `ac4.txt` | met | `st` printed `1 1` for steps 2–5 and `0 1` for step 6. Step 2 had 33 failed (Practice 22, useEncouragement 1, App 10), step 3 had 24 (11+13), step 4 had 15 (6+9), step 5 had 5, step 6 had 2. These counts match the spec, and so do the named tests, including the two spec 139/140 tests the spec says are left out of step 2. The patch-id after the breaks equals the AC-1 id. `.bak/` is gone. |
| AC-5 | The checks pass, and the tests are 7 more | The `Tests:` line in `verify.log` against `baseline.txt` | met | `verify.log` reads 1087 passed (77 suites), lint and type check passed, and E2E was skipped as the project rule allows. `baseline.txt` reads 1080 passed (76 suites) at `02b2a13`. The difference is +7. |

## Files touched

- Added: `src/extensionCard.ts`, `src/extensionCard.test.ts`
- Changed: `src/Practice.tsx`, `src/answerBlocks.ts`, `src/Practice.test.tsx`, `src/App.test.tsx`, `src/answerBlocks.test.ts`, `src/useEncouragement.test.tsx`
- Changes not in the spec: no (the source diff is exactly the patch, AC-1)
- Changes to tests or verification settings: tests yes, as the spec lists (7 new tests; 38 existing tests changed only to pass the extension, none removed or renamed). Verification settings no (`.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint config unchanged)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests:
  - Two expected values are built the same way the implementation builds its output, so a shared mistake would pass both: in `src/extensionCard.test.ts` the expected phrase object is put together from `CHUNK_EXTENSIONS` field by field, just as `extensionCardOf` does; in `src/answerBlocks.test.ts` the expected value is `[splitWords(core).length, splitWords(target).length]`, the same rule the code uses. Mitigated because `src/Practice.test.tsx` checks a literal case: "Once we know the cause, I'll fix it | right away.", with 8 core words, 2 chunk words, and timings of 7000/500/240 ms.
  - The `App.test.tsx` helper `passSwaps` now also skips any card whose Japanese is an extension, so 5 App tests go on whether or not the extension is there. The spec says so, and other tests catch a missing extension (break step 2).
- Points that could not be checked from the evidence: the behaviour on a device (the app was not run on a device or simulator).
- Conditional instructions in the spec: "Before this spec" said to stop and write a record if `git apply --check` failed or spec 203 changed the shape of `CHUNK_EXTENSIONS`. The condition did not arise: the patch applies and its patch-id matches (AC-1); `src/phraseSets/chunkExtensions.ts` was last changed by spec 202 (`ffdd8fe`), so spec 203's patch is not merged. The normal path was taken, and no record was written.
- Conflicts with the project's testing rules: none. Time-dependent behaviour is checked with Jest fake timers; no test is over 2000 ms (slowest changed test: spec 125, 1439 ms).

## Things for a human to check

- On a device, 練習を始める on home: after the two sentences of today's pattern and before its first card of 替えて言う comes one more card, the extension (on Wednesday 1 July 2026 in the tests, 昼食のあとで手順を順に説明します → I'll walk you through the steps after lunch.), with the 型 chip and no label. Does it read as the next step without a label, or should it have one?
- The timing with the delay of the settings (7 s by default): the core (I'll walk you through the steps) alone at the end of the wait, after lunch. half a second later, the marks a quarter of a second after that; in first-words mode only its first words come, a word at a time.
- Marked and not recorded: 言えた and 言えなかった go on at once; the extension is not in 練習したフレーズ of the end screen, 「N / 10」 keeps the number of the sentence before it, and a missed extension comes back at the end. The same in 表現を広げる and after a tapped notification; 型をえらぶ shows no extension.
- How the 37 extensions of spec 202 read as they are practised (each one after the sentences of its own pattern).
- The spec's "Decisions for a human": where the card goes (after the sentences), which practices (not 型をえらぶ), not recording it, no label, no hint when a missed one comes back, the `from` sentence not being required, and the stale header comment "Nothing reads this file yet" in `src/phraseSets/chunkExtensions.ts` (for spec 203 or later).

## Follow-ups

- `src/extensionCard.test.ts` and `src/answerBlocks.test.ts` (spec 204) build their expected values the same way the implementation does. Add one literal case to each, for example `extension:walk-you-through` with its literal target, and `[6, 8]` blocks for "I'll walk you through the steps after lunch."
