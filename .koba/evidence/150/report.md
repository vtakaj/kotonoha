# Evidence: spec 150 a short encouragement right after 言えなかった

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-26T03:21:56Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/150-encouragement-after-missed.patch` succeeded. `git diff origin/main...HEAD -- src \| git patch-id --stable` gives `0e28b49f24e59e3f1215a84e3cbb029cb573c4e9`, the same id as the patch and as the spec. | met | The verifier's own runs agree with `ac1.txt` |
| AC-2 | The new tests pass | `ac2.txt` reads `Tests: 857 skipped, 14 passed, 871 total` and has no `●` line. Re-run of `npx jest src/useEncouragement.test.tsx`: 14 of 14 passed. The test file has the 14 test names of the spec list (one `test.each` makes two of them); none is skipped or conditional. | met | `ac2.txt`, `ac2-full.txt`, the verifier's re-run |
| AC-3 | The new tests of the screens fail without the change of the screens | `ac3.txt` reads `12 failed, 857 skipped, 2 passed`. It names all 12 screen tests (each twice, summary and detail) and leaves out the first two. After the four files were put back, the patch-id line `0e28b49f…` was appended. `.bak/` does not exist; `git status --short` shows only `.koba/evidence/150/`. | met | `ac3.txt`, `ac3-full.txt`, `ls .bak`, `git status` |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` lists only the seven `src/` files in Scope. The spec, work item and patch were already merged to main in #612, so they do not show in this diff. | met | The verifier's run, `ac4.txt` |
| AC-5 | The checks pass | `verify.log` shows lint, the type check and the unit tests passing, with `Tests: 871 passed, 871 total`; E2E skipped, as the project rules expect. The only test file changed is the new one, with 14 tests, so `origin/main` has 857, matching the 857 skipped in `ac2.txt`. | met | `verify.log`, `ac2.txt`, diff stat |

## Files touched

- Changed: `src/Practice.tsx`, `src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/SceneSay.tsx`
- Added: `src/useEncouragement.ts`, `src/EncouragementLine.tsx`, `src/useEncouragement.test.tsx`
- Changes not in the spec: no (the content is exactly the patch)
- Changes to tests or verification settings: no (`.koba/verify.sh`, `.koba/config.json`, `package.json`, lint settings and existing tests unchanged; one new test file)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests:
  - "practice: a failed save of 言えなかった shows no line until 次へ goes on (spec 150)" covers only the 次へ path. Item 4 of the spec also says the line comes when a successful もう一度 goes on, and no test covers that.
  - On the screens, `Math.random` is mocked to 0, so the screen tests only see lines 0 and 1 alternate. Acceptable: the unit test of `pickEncouragement` covers the full range and the rule that the line before is never chosen.
- Points that could not be checked from the evidence: how the line looks, how much the card moves, and what VoiceOver says (nothing on screen was looked at).
- Conditional instructions in the spec:
  - "If the patch does not apply, stop and write a record": the patch applied (the reverse-apply check succeeds and the patch-id matches), so the fallback was not taken; `.koba/log/` does not exist.
  - "Do not run `npm ci` or `npm install`": `package.json` and the lock file are unchanged; nothing in the evidence shows either was run.
- Conflicts with the project's testing rules: none (timing checked with Jest's fake timers, `render` awaited, no press on a removed button, no E2E or screenshot asked for).

## Things for a human to check

- On the iOS simulator (an iPhone of 6.1", for example iPhone 14) with the chunk set on:
  1. In 練習する, press 言えなかった: the next card comes at once with one small calm line above it, and no red cross, sound or score; the line stays until the next mark, and 言えた takes it away
  2. Press 言えなかった several times: the same line never shows twice in a row
  3. The same in 3秒チャレンジ, 続きを言う and 質問に答える
  4. With ひと言目 mode on: the answer shows for the same 1.5 seconds as before, then the next card with the line
  5. With VoiceOver on: the line is heard after 言えなかった
- Whether what Decisions for a human leaves to the owner is acceptable: the line 大丈夫、また出てくるからね where the card does not come back, the line on the end screen, the small move of the card when the line appears

## Follow-ups

- `src/useEncouragement.test.tsx`: add a test that after a failed save of 言えなかった, a successful もう一度 shows the line (item 4 of spec 150). Today only the 次へ path is tested.
