# Evidence: spec 206 the model of 続きを言う

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: human_review false, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-30T05:34:08Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Whether the branch change is exactly the patch | met | `ac1.txt` shows `git apply --check -R` ok, and the branch diff and the patch file both give patch-id `9ce4bff7a24e895d6b7782042feb35c1e3673a3f`, the id the spec names. The verifier re-ran both and got the same result. The merge base is `c5e8901`, which is `origin/main`. |
| AC-2 | The tests of the changed files pass | The tests of the 5 changed files, and the 4 new tests on their own | met | `ac2.txt`: `Tests: 605 passed, 605 total`, with no `●` failure lines. `ac2-spec206.txt`: `575 skipped, 4 passed` (re-run by the verifier: 4 passed). The skips come from the `-t` filter the spec asks for. All four new tests are unconditional. |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | Changed files, `phraseSets`, test counts, removed lines per file | met | `ac3.txt` lists only the 9 Scope files. The `phraseSets` diff is empty. Removed test/it/describe lines: 0. Added: 7. Removed lines per file are 3/4/1/1/1/0/0/0/0, as the spec says. The spec, work item and patch files do not appear because they are already on `origin/main` (c311cae, merged in c5e8901). |
| AC-4 | The tests catch a 続きを言う with no model, a model not shown on its screen, a model not shown on its step in a ladder, and a model that is one of the pattern's sentences | Whether the tests catch each of the 4 breaks | met | `ac4.txt`: `st` printed `1 1` before every run. Step 2: 6 failed, 1085 passed; step 3: 2 failed, 1089 passed; step 4: 1 failed, 1090 passed; step 5: 6 failed, 1085 passed. The failing tests are the ones the spec names, each listed once, and every run had 1091 tests. The final patch-id equals the AC-1 id. `.bak/` is gone, and `git status` shows only `.koba/evidence/206/` as untracked. |
| AC-5 | The checks pass, and the tests are 4 more | `verify.sh` passes and has 4 more tests than the baseline | met | `verify.log`: lint, type check and unit tests, `Tests: 1091 passed`. `result.json`: `ok: true, exit_code: 0`. `baseline.txt` (koba-run, exit 0, at `c5e8901`): `Tests: 1087 passed`, so +4. |

## Files touched

- Changed: `src/practiceSelection.ts`, `src/talkSteps.ts`, `src/ContinueIt.tsx`, `src/Practice.tsx`, `src/practiceSelection.test.ts`, `src/talkSteps.test.ts`, `src/ContinueIt.test.tsx`, `src/Practice.test.tsx`, `src/App.test.tsx`
- Changes not in the spec: no. `src/phraseSets`, `src/extensionCard.ts` and `src/answerBlocks.ts` are unchanged
- Changes to tests or verification settings: tests yes, as the spec lists (4 new tests; 2 existing tests each get one line adding `model` to the expected value of a `toEqual`). Verification settings no (`.koba/verify.sh`, `.koba/config.json`, `package.json`, lint settings unchanged)

## Screenshots

None. The spec asks for none (E2E is off the gate; what a screen shows is checked in unit tests).

## Verifier's findings

- Weak tests: `src/App.test.tsx` "例を見る on the screen of 続きを言う shows the extension … (spec 206)" checks that the model text is correct and absent before 例を見る, but not that it comes before the two sentences or that it is in heavy type. `src/ContinueIt.test.tsx` covers both, so this is minor.
- The expected values come from the data (`CHUNK_EXTENSIONS[...].target`) and from literal values in the 2 changed tests; none copies the implementation.
- Conditional instructions in the spec: "Before this spec" says to stop and write a record if `extensionCardOf` changed shape or `git apply --check` failed. Neither happened, so the normal branch was taken (apply the patch, no record). Basis: `src/extensionCard.ts` exists on `origin/main` and still exports `extensionCardOf(chunkId): Phrase | undefined`; `git grep -l 'spec 206' origin/main -- src` finds 0 files; the applied change has the patch's own patch-id (AC-1).
- Project testing rules: no conflict. No E2E or screenshot is asked for, `render` is awaited, no test presses a removed button again, the spec names both changed existing tests (issue #174) and uses the `':(glob)…'` pathspec (issue #171). The 4 new tests take 2 to 134 ms each.

## Things for a human to check

- On a device, 練習する on the screen of a scene → 会話で使う → 続きを言う: the opening (e.g. I'm about to...) and 「自分の言葉で続けよう」 are as before; after 例を見る the panel shows first, in heavy type, the extension of the pattern (I'm about to join a meeting with the client.), then the two sentences of the pattern in the usual type. Does the first line read as the model to aim for, with no label?
- The same in a ladder: 練習を始める on home, after the sentences, the extension (spec 204) and the swaps, the step 続きを言う shows the same model first after 例を見る; the step 質問に答える after it shows its examples only, as before.
- With the largest text size, the panel of three sentences still scrolls with the card, and やめる and the marks stay on the screen (spec 140).
- The openings Ideally, we'd..., Recently, I've been..., Once we know..., Please..., Looks like there's..., ~ turned out to be...: are they preambles or fillers that #806 wants replaced, and by what?
- The spec's other decisions for a human: keep the model rather than retiring free continuation (R-28, R-37); three lines rather than the model alone; no label such as 「お手本」; the heading 「自分の言葉で続けよう」 stays; 3秒で言える？ keeps showing 出だしはこれ with `firstOf`.

## Follow-ups

- `src/App.test.tsx`, test "例を見る on the screen of 続きを言う shows the extension of the pattern of the opening first (spec 206)": it could also check that `continue-model` comes before the first `continue-example`, so the app-level test covers the order as `src/Practice.test.tsx` does.
