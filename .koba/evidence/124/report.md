# Evidence: spec 124 練習する starts with today's pattern, then today's share; the notice starts with no card

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: human_review false, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-24T07:32:28Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/124-press-starts-from-pattern.patch` and patch-ids compared | met | The reverse check succeeds. `git diff origin/main...HEAD -- src` and the patch give the same patch-id, `99d210d24179db823ec879a1a44b901a0b2a2a44`. origin/main is c9fc56c, which includes spec 123. |
| AC-2 | 練習する shows the pattern card, its two sentences with the chip, then 8 of today's share; the pattern is the one on the card | Both `-t` filters re-run and the two tests read | met | Each run passes 1 test, matching `ac2.txt`. The first test runs 10 marks; it checks the first sentences equal `chunk.phrases`, the chip only on the pattern's sentences, 10 different sentences, and 「10フレーズ、口に出した！」 at the end. The second checks the label of `today-card` matches `firstOf(chunk.pattern)`. |
| AC-3 | With no chunk on, 練習する starts at the first sentence with no card and no chip | Test re-run and read | met | 1 passed. It checks no 「この型を1回、声に出そう」 card and no `pattern-chip`, with only an own phrase. It also passes on the base `src/App.tsx` and `src/Practice.tsx`, as intended (it guards behaviour that must not change). |
| AC-4 | A tapped notification starts at the chunk's first sentence, with the chip, no card, 残り 10 | `-t "the daily notification"` re-run and diff read | met | 15 passed, none failed, matching `ac4.txt`. The renamed test checks the chunk's first sentence, no card, the chip, and 「残り ${PRACTICE_SIZE}」. |
| AC-5 | `Practice` puts patterns before phrases; `noCard` drops the card | `src/Practice.test.tsx -t "spec 124"` re-run | met | 2 passed, matching `ac5.txt`. Exact order and text checked: card, know1, know2 with the chip, then おはよう and ありがとう with no chip; `noCard` gives no card and the first sentence at once. |
| AC-6 | The sentences of 練習する do not stay for a later practice of today's pattern | Test re-run and read | met | 1 passed. It opens 練習する, quits with やめる, presses ▶ on `today-card`, and checks the card with 「残り 2」. |
| AC-7 | The new tests fail without the change | Base files swapped in with `command cp -f` as the spec says | met | `npx jest -t "spec 124"` gave `6 failed, 762 skipped, 1 passed`, matching `ac7.txt`; the 1 passing is the AC-3 test. After restoring, `git status` is clean apart from the evidence folder and the patch-id equals the AC-1 id again. |
| AC-8 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Only the 4 files in Scope: `src/App.tsx`, `src/Practice.tsx`, `src/App.test.tsx`, `src/Practice.test.tsx`. |
| AC-9 | The checks pass and no test is removed | `.koba/verify.sh` re-run and the test diff checked | met | Exit 0, `Tests: 769 passed`, matching `verify.log`. The diff adds 6 tests (4 in App, 2 in Practice) and renames 1; none removed, so main has 763. |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`
- Changes not in the spec: no (the only commit, f6e96e0, touches only the 4 files in Scope)
- Changes to tests or verification settings: tests changed as the spec lists (6 added, 1 renamed and rewritten, 5 changed in place). No assertion dropped; `.koba/`, `package.json` and the lint settings are unchanged. The diff equals the approved patch.

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: AC-6 (the 4th new test in `src/App.test.tsx`) covers only quitting 練習する with やめる and then pressing ▶ of 今日のひとこと目. Item 5 of the change has more parts, none of them tested:
  - the practice ending normally, which should clear the left-over sentences and `noCard`
  - pattern practice and scene practice starting with no left-over sentences
  - `noCard` not staying after a notice practice ends

  The assertion is also only 「残り 2」: enough to catch left-over phrases, but nothing beyond that.
- Points that could not be checked from the evidence: "Do not run `npm ci` or `npm install`" cannot be verified directly; `package.json` and the lock file are unchanged.
- Conditional instructions in the spec:
  - "If the patch does not apply, stop and write a record": the patch applied (identical patch-id, reverse check succeeds), so the record branch was not taken; `.koba/log/` does not exist, consistent with that.
  - "Spec 123 must be done first": origin/main c9fc56c is the merge of PR #527 (spec 123).
- Conflicts with the project's testing rules: none (no E2E or screenshots asked; timing driven by `passCard` and `advance(3000)`; the AC-6 test presses two different elements; every changed existing test is named in the spec, per issue #174).

## Things for a human to check

- The spec's `human_check`, on the simulator with the chunk set on:
  - 練習する on home: the card 「この型を1回、声に出そう」 shows the pattern of 今日のひとこと目, then its two sentences with the 型 chip, then today's share with no chip, and 残り starts at 10.
  - Only 自分のフレーズ on: 練習する starts at the first sentence with no card.
  - A tapped daily notification: practice opens at the first sentence of its chunk, with the 型 chip and no card.
  - The operator attaches screenshots of the three starts in a comment on the pull request.
- The decisions in the spec: today's share follows the notice; the ▶ of 今日のひとこと目 stays; a sentence of the pattern that is also in today's share is shown once.

## Follow-ups

- Spec 124, item 5: add unit tests to `src/App.test.tsx` showing that the sentences of 練習する and `noCard` are cleared when a practice ends normally, and that pattern practice, scene practice and a later notice practice start without left-over sentences or a stale `noCard`. Today only the やめる → ▶ path is covered.
