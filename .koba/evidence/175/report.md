# Evidence: spec 175 the scenes × steps of #730 as data

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-28T00:25:45Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The reverse apply check, and the branch's patch-id against the patch file's | met | `ac1.txt` records `ok` and the same id twice, `70f08ebbd1df83bbdc4fd9287f70b58a3adfd7e4`. The verifier re-ran both: `git apply --check -R` succeeds, and both patch-ids match that id, which is also the one the spec names. |
| AC-2 | The new tests pass | `ac2.txt` exists and holds `Tests: 5 passed, 5 total`, with no `●` lines and no `failed` | met | Re-ran `npx jest src/paths.test.ts` and got 5 of 5 passing. The five test titles match the spec word for word. |
| AC-3 | Only the files in Scope change | The changed file names, and which files import `./paths` | met | `ac3.txt` lists only `src/paths.test.ts` and `src/paths.ts`, and only `src/paths.test.ts` imports `./paths`. `origin/main` is now 64bc963, which already holds the spec and work item. Against 766b9dd the diff is the spec, the work item, its patch and the two `src` files, all allowed. There is no `App.tsx`, `App.test.tsx` or `package*.json` in the diff. |
| AC-4 | The tests catch the five breaks | `ac4.txt` from the break steps | met | `st` printed `1 1` in every step. Step 2 had 2 failed and 3 passed, with the two named tests failing. Steps 3, 4, 5 and 6 each had 1 failed and 4 passed, and the failing test is the one the spec names each time. The final patch-id equals the AC-1 id. `git status` is clean apart from `.koba/evidence/175/`, and there is no `.bak/`. |
| AC-5 | The checks pass, and the tests are 5 more | `verify.log` against `baseline.txt` | met | The baseline ran at 64bc963 with exit 0: `Tests: 971 passed, 971 total`. `verify.log` shows lint and type check run and `Tests: 976 passed, 976 total`, which is exactly 5 more. `result.json` reports `ok: true`. |

## Files touched

- Added: `src/paths.ts`, `src/paths.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: no (nothing under `.koba/`, `package.json` or the lint/jest settings changed; no existing test changed or removed)

## Screenshots

None (no screen changes; E2E is off the gate).

## Verifier's findings

- Weak test: in "the example of a scene is the sentence of CHUNK_EXAMPLES…", the line `expect(example).toBe(CHUNK_EXAMPLES[scene.example])` repeats what `exampleOf` does. The final `toEqual` on the two literal sentences makes up for it, so this does not block.
- The spec says the example sentences are not practised sentences. No test checks this, but it is not an acceptance criterion.
- Conditional instruction ("Before this spec": if `git apply --check` fails, stop and record): the success branch was taken. The committed `src` diff has the same patch-id as the patch file, and no record was written. `grep -c '^export const SCENES' src/scenes.ts` prints `1` on the branch.
- The concrete values agree with the source: 仕事 holds the patterns of meeting, progress and thoughts (27); 日常生活 those of chat and travel (10); both example sentences are in `src/phraseSets/chunkExamples.ts`; icons `calendar` and `bubble`.

## Things for a human to check

- No screen changes in this spec; `human_check` is empty.
- The spec's "Decisions for a human" remain for the owner: two scenes first (仕事, 日常生活), the steps built from the five existing practices (会話で使う is two practices), the card examples taken from `CHUNK_EXAMPLES`, the icons `calendar` and `bubble`, and the ids `work`, `daily`, `basic`, `widen`, `talk`, `use` (spec 176 will save a scene id, which then becomes hard to change).

## Follow-ups

- `src/paths.test.ts`: add an assertion that the `example` sentence of each scene in `PATH_SCENES` is not among that pattern's practised sentences in `CHUNK_SET`. The spec 175 text claims this, but no test enforces it.
