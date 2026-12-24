# Evidence: spec 135 no lone last character on home tiles and practice cards

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-24T14:30:20Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Reverse apply of the patch, and patch-id of the branch diff compared with the patch | met | `git apply --check -R work-items/135-no-lone-last-char.patch` succeeded. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/135-no-lone-last-char.patch` both print `163ec9d81683b85a21b83f0153bd49d7cf95a07f`, matching the spec |
| AC-2 | The names of the home tiles stay on one line and get smaller to fit, with the same words | "on home, the name of each tile stays on one line and gets smaller to fit, with the same words and look (spec 135)": checks `numberOfLines=1`, `adjustsFontSizeToFit=true`, `minimumFontScale=0.6`, the exact words of all four tiles, and the style (13/16, centred, heavy) | met | `ac2.txt`: `Tests: 312 skipped, 1 passed, 313 total` |
| AC-3 | The sentence of every card breaks without a lone last character and has no line limit | "a long sentence breaks without a lone last character, is never cut, and keeps its look before and after the answer (spec 135)" and "every card of a pattern breaks the same way: its sentences and its cards of 替えて言う (spec 135)": check the text, `lineBreakStrategyIOS='push-out'`, `textBreakStrategy='balanced'`, no `numberOfLines` / `ellipsizeMode` / `adjustsFontSizeToFit`, and `expectNativeLook` before and after the answer; the second walks every card of a pattern (sentences, swap cards, today's phrase) | met | `ac3.txt`: `Tests: 146 skipped, 2 passed, 148 total` |
| AC-4 | The new tests fail without the change | The new tests against the base versions of `src/App.tsx` and `src/Practice.tsx`, then the restore | met | `ac4.txt`: `Tests: 3 failed, 819 skipped, 822 total`, with real failures (`Expected: "push-out" Received: undefined`, `Expected: 1 Received: undefined`); after the restore the patch-id is `163ec9d8…` again. `.bak/` is untracked |
| AC-5 | Only the files in Scope change | Files changed against origin/main | met | `git diff --name-only origin/main...HEAD` lists only `src/App.tsx`, `src/App.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx` |
| AC-6 | The checks pass, and no test is removed | verify run and test count | met | `verify.log`: lint, type check and unit tests pass, `Tests: 822 passed, 822 total`; `result.json` has `ok: true`, `exit_code: 0`. The diff only adds the 3 tests, so main counts 819. The verifier's re-run of `npx jest -t "spec 135"`: 3 passed, 819 skipped, 822 total |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`
- Also listed in `changed_files` of result.json: `.bak/s135/App.tsx.orig`, `.bak/s135/Practice.tsx.orig` (the AC-4 copies, untracked and not committed, as the spec says; removing them was denied by a permission check, so they stay in the working tree)
- Changes not in the spec: no (the diff from origin/main is exactly the patch)
- Changes to tests or verification settings: no (`.koba/verify.sh`, `.koba/config.json`, the lint settings and the existing tests are unchanged; the test diff only adds lines)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: all three new tests check that props are present, not where lines actually break; jest cannot measure layout. The spec says so under Decisions and leaves the real check to the human. Not a defect beyond what the spec accepts.
- Points that could not be checked from the evidence: whether `push-out` treats a lone Japanese character as an orphan; Android on a device.
- Conditional instructions in the spec:
  - "If the patch does not apply, stop and write a record": the patch applied (AC-1 patch-ids match), so the normal branch was taken; `.koba/log/` does not exist, consistent with that.
  - "Do not run `npm ci` or `npm install`": no change to `package.json` or `package-lock.json`; nothing in the evidence shows these commands were run.
- Conflicts with the project's testing rules: none. The second Practice test moves through cards with `passTo` and checks each card's text, so it does not hit the `fireEvent`-on-an-unmounted-element trap.

## Things for a human to check

- The spec's `human_check` (1) to (3), on an iOS simulator (iPhone 6.1"), at the standard text size and at a larger one (two or three steps up, app reopened):
  - (1) The four home tiles 型をえらぶ, 場面で言う, 続きを言う and 3秒で言える？ each fit on one line, 3秒で言える？ whole with no 「…」, tiles as high as before.
  - (2) With the chunk set on, through 練習する (including 「私たちで引き続き様子を見ます」 on a 替えて言う card of 引き続き〜する) and a pattern with long sentences from 型をえらぶ: no line holds one character alone, and no sentence is cut with 「…」.
  - (3) If a lone last character remains, a comment with a screenshot on the pull request. The operator attaches screenshots of home and of that card at both text sizes.
- Whether `push-out` treats a lone Japanese character as an orphan is unconfirmed. Android has not been checked on a device.

## Follow-ups

- None
