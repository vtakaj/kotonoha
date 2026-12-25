# Evidence: spec 144 chips that read well, a chosen count in the text colour, and the small breaks at large text

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-25T23:47:28.058Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Re-ran `git apply --check -R work-items/144-chips-read-well.patch` and both `git patch-id --stable` commands | met | The reverse apply succeeds. Both commands print `a7cfb1d1708801988b2d8183418c1b6ab1e9c0e8`, the id the spec gives. The merge-base is `origin/main` (3484245), which adds only the spec, work-item and patch files on top of f987042, so `src` there is the same as f987042 |
| AC-2 | The new tests pass | `ac2.txt`, `ac2-full.txt`, and the 5 test bodies in `src/App.test.tsx` | met | `ac2.txt`: `Tests: 852 skipped, 5 passed, 857 total`, no `●` line. Each test compares against fixed expected values (`palette.text` / `palette.textSoft`, contrast ≥ 4.5, the labels `'すべて、32個の型'`, `'進み具合を伝える、11個の型'`, `'会議で、7個の型'`, cap `1.4`, margin `-24` and padding `24`, words `['口に出した','フレーズ']`); none is skipped or conditional |
| AC-3 | The new tests fail without the change, and the evidence names them | `ac3.txt`, `git status --short -- . ':!.koba'`, whether `.bak` exists | met | `ac3.txt`: `Tests: 5 failed, 852 skipped, 857 total`, all 5 new tests named, each on a line of its own (twice: summary and detail). The restored patch-id line `a7cfb1d1…` is appended. The status command prints nothing, and `.bak/` is gone |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Prints only `src/App.test.tsx` and `src/App.tsx`. The spec, work-item and patch files are already on main through PR #605 |
| AC-5 | The checks pass, with 5 tests more than main | `verify.log`, `result.json`; re-ran lint, the type check and `npx jest` | met | `verify.log`: lint and type check pass, `Tests: 857 passed, 857 total`; `result.json`: `ok: true`, `exit_code: 0`. Re-run gives 50 suites, 857 tests passed. Baseline 852 is the spec's figure; `src` is identical between f987042 and origin/main, and `src/App.test.tsx` has exactly 5 more `test(` calls than on main (338 against 333) |

## Files touched

- `src/App.tsx` (changed)
- `src/App.test.tsx` (changed)
- Changes not in the spec: no. The `src/App.tsx` diff makes exactly the five changes the spec lists: the chosen chip's count in `palette.text`; the label `${name}、${count}個の型`; the cap on `pattern-note`; `SCREEN_SIDE` with the chip row's margin and padding; `week-phrases-label` with its two texts. The test diff matches the spec's lists: 5 added, 1 renamed, 10 changed, none removed
- Changes to tests or verification settings: tests yes, verification settings no. `.koba/`, `package.json`, the lint and Jest settings are unchanged. The one loosened assertion is in the spec 143 cap test, which now leaves `pattern-note` out of the texts checked as uncapped; the spec asks for exactly this, because the note is capped now

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests (minor, not blocking):
  - "the look of the scenes": the expected label is built with the same template the implementation uses (`` `${name}、${count}個の型` ``). New test 2 fixes the exact strings, so the label is still pinned
  - New test 5 (この7日間): checks the figure's `accessibilityLabel` only with a regex (`\d+`). The exact string `'この7日間、口に出したフレーズ 2フレーズ'` is still checked in the spec 134 test
  - New test 1 (chip count colour): computes the 4.5:1 contrast only for `palette.text` on `palette.accent`. For a chosen scene chip it checks the colour but not the contrast on that scene's colour. The spec states those colours are already above AA with the soft colour
- Points that could not be checked from the evidence: jest does no layout. The chip row being cut at the screen edge and フレーズ wrapping whole cannot be shown in jest; the spec leaves both to the human check
- Conditional instructions in the spec: "If the patch does not apply, stop and write a record instead of changing it." The condition did not hold: AC-1 shows the patch applied unchanged (reverse apply succeeds, same patch-id), so the no-record branch was taken, consistent with no `.koba/log/`. No `npm ci` / `npm install` change: `package.json` and the lockfile are not in the diff
- Conflicts with the project's testing rules: none. No E2E or screenshot asked; every changed existing test is named in the spec (issue #174); no test depends on the moment; no press goes to an unmounted button

## Things for a human to check

On an iOS simulator (iPhone 14 class) with the chunk set on (the spec's `human_check`):

1. At the standard size, open 型をえらぶ: the count 32 of すべて is in dark text on the orange fill and the other counts are in the soft colour; the first chip lines up with 場面でしぼる; scrolled sideways, the chips are cut at the screen edge, not at the 24 padding
2. With VoiceOver, the chips read 「すべて、32個の型」 (said to be selected), 「会議で、7個の型」, 「進み具合を伝える、11個の型」 and 「考えを伝える、6個の型」
3. At accessibility-extra-extra-extra-large, 次の5つの型を練習します is no larger than the title 型をえらぶ
4. At the same size, この7日間 on home shows 口に出した / フレーズ with no ズ alone
5. Whether the spec's Decisions for a human are acceptable: the label split into two words, the text colour for a chosen scene chip's count, and item 3 of #602 left out

## Follow-ups

- New test 1 in `src/App.test.tsx` (spec 144, "the count of the chosen chip is in the text colour…"): also check that `palette.text` is at least 4.5:1 on each `SCENE_COLOURS` fill, so a later palette change cannot make a chosen scene chip's count unreadable without a failing test.
