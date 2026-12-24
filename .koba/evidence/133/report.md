# Evidence: spec 133 言えなかった goes on at once

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-24T13:54:26Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Re-ran `git apply --check -R work-items/133-missed-goes-on.patch`; compared the patch-id of `git diff origin/main...HEAD -- src` with the patch file's | met | The reverse check succeeds. Both patch-ids are `d2b36eb437dee19cfea4fa30715ba470f32cb2e5`, as in the spec. `origin/main` is 3965ffd, the parent of HEAD (a `git fetch` failed on access rights; the comparison does not depend on it) |
| AC-2 | In `Practice`, 言えなかった goes on at once on a sentence, a swap, 続きを言う and 場面で言う | `ac2.txt`; re-ran `npx jest src/Practice.test.tsx -t "spec 133"`; read the 6 tests at `src/Practice.test.tsx:2107-2226` | met | `Tests: 140 skipped, 6 passed, 146 total`, same on re-run. The tests compare real values: the next native sentence, exactly one `ng` in `onMark`, no 言い直した / 次へ, the missed phrase back at the end with a fresh wait, 1499/1500 ms in first-words mode with 聞く, no `talk-examples` after a miss |
| AC-3 | In 練習する, 言えなかった on every ladder step goes on at once; only sentences saved, as missed | `ac3.txt`; re-ran `npx jest src/App.test.tsx -t "spec 133"`; read `src/App.test.tsx:9168-9220` | met | `Tests: 306 skipped, 1 passed, 307 total`, same on re-run. Asserts each step comes next, `attempts` holds `[{result:'ng'}]` after the first miss, and the count is 2 at the end |
| AC-4 | The changed tests pass | `ac4.txt` | met | `Tests: 453 passed, 453 total` (146 + 307); the verifier's full run also passes |
| AC-5 | The new tests fail without the change | `ac5.txt` | met | `Tests: 7 failed, 807 skipped, 814 total`, none passed; after restoring, the patch-id line `d2b36eb4… 0000…` is recorded. Only an empty `.bak/s133` folder is left |
| AC-6 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Prints only `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx` (the spec and work-item files were already on main through #552) |
| AC-7 | The checks pass, 3 tests fewer than main | `verify.log`, `result.json`; re-ran lint, type check and jest on HEAD; counted tests on an `origin/main` copy | met | `Tests: 814 passed, 814 total`, `ok: true, exit_code 0`. `origin/main` gives 817, HEAD 814. No `src` change between fb68b66 and `origin/main` |

## Files touched

- `src/Practice.tsx` (changed)
- `src/Practice.test.tsx` (changed)
- `src/App.test.tsx` (changed)
- Changes not in the spec: no (the `src` diff has the same patch-id as the patch)
- Changes to tests or verification settings: tests changed as listed in the spec (10 removed, 7 added, the listed ones changed; 817 − 10 + 7 = 814). `.koba/`, lint settings, `package.json` and the jest configuration are unchanged

## Screenshots

None (E2E is off the gate; no criterion asks for a screenshot).

## Verifier's findings

- Weak test: `src/App.test.tsx:9210`, the spec 133 test: the `while (screen.queryByTestId('talk-label') !== null)` loop over 続きを言う / 場面で言う would pass with zero runs if those steps never appeared; it does not check how many steps ran or their labels. `src/Practice.test.tsx:2217` covers both labels directly, so AC-3 is still met.
- Conditional instruction "If the patch does not apply, stop and write a record": the patch applied (reverse `--check` succeeds, patch-id matches), so the fallback was not taken; `.koba/log/` does not exist.
- Project testing rules: no E2E or screenshot asked for; the double press uses `pressTwice` (handler twice inside one `act`, record 2026-12-11-01); timing uses fake timers (`advance(1499)` / `advance(1)`).

## Things for a human to check

- From `human_check`: on the simulator with the chunk set on, press 練習する and mark 言えなかった on a sentence of today's pattern, on a card of 替えて言う, on 続きを言う and on 場面で言う; each time the next step comes at once, with no 次へ / 言い直した and no examples; the missed sentence and the missed swap (with 「もとの文」) come back after today's share; in ひと言目 mode 言えなかった shows the whole answer for 1.5 s with 聞く, then goes on. Also judge whether the tempo is right and whether the examples of 続きを言う / 場面で言う are missed after a miss.
- `e2e/attempts.yaml:33-34` still presses 次へ after 言えなかった, so that flow stops when run by hand (left to the owner by the spec).
- R-32 in `docs/requirements*.md` and `docs/store-listing.ja.md` line 45 need the owner's requirements pull request.

## Follow-ups

- `src/App.test.tsx:9210`, the spec 133 test: make sure the 続きを言う / 場面で言う loop runs exactly twice with those labels, so it cannot pass with zero runs.
