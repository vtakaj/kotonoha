# Evidence: spec 020 write all phrases out as text

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.10.2
- Date and time: 2026-12-13T13:23:37Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Three phrases give three `native<TAB>target\n` lines in order; an empty list gives `''` | `src/exportText.test.ts` "one line for each phrase" | met | Compared with the literal `'おはよう\tGood morning\nありがとう\tThank you\nまたね\tSee you\n'`, and `exportText([])` with `''`. Passes in verify.log |
| AC-2 | A tab, line feed or carriage return inside a sentence becomes a space | "a sentence stays on its line" | met | `あ\tい\r\nう` / `a\n\nb` compared with `'あ い う\ta b\n'`. Passes |
| AC-3 | A tab line is one pair as written, `unpaired` 0 | `src/pastePairs.test.ts` "a line with one tab is one pair as written" | met | All four lines of the criterion give exactly the expected pair, `unpaired` 0 each; list marker, `**`, backticks, quotation marks kept. Passes |
| AC-4 | The swap of spec 012 stays | "a tab line with English first" | met | Swapped pair compared exactly, `unpaired` 0. Passes |
| AC-5 | Lines with two tabs, or a tab and nothing after it, are read as before | "only a line with exactly one tab and two sides is taken whole" | met | Both cases compared with the one expected pair. Passes |
| AC-6 | A tab pair counts for duplicates | "a tab pair can be a duplicate" | met | Same line twice: one pair, `duplicates` 1; equal to a registered pair: no pair, `duplicates` 1. Passes |
| AC-5b | A tab line stands between its neighbours; `123<TAB>456` gives no pair | "a tab line does not join its neighbours" | met | One pair and `unpaired` 2; `123\t456` gives `[]`. Passes |
| AC-7 | Round trip of five phrases | `src/exportText.test.ts` "what is written out is read back" | met | The five phrases cover the four required kinds; `pairs` `toEqual(list)`, `unpaired` and `duplicates` 0. Passes |
| AC-8 | The tests of spec 012 are not edited | `git diff --numstat origin/main...HEAD -- src/pastePairs.test.ts` | met | Prints one line `42	0`; `npm run verify` passes (13 suites, 205 tests) |
| AC-9 | 書き出す ends the list | `src/App.test.tsx` "書き出す ends the list" | met | Absent with no phrase; under a ScrollView, in no `phrase-card`, after the last 直す, before フレーズを足す; outline. Passes |
| AC-10 | Pressing calls `Share.share` once with `{ message }`; screen unchanged after shared / dismissed | "書き出す hands the text to the share sheet" | met | `jest.spyOn(Share,'share')`; call count and `toHaveBeenLastCalledWith({ message: exportText(shownPhrases) })`; two cards, 書き出す shown, no error text. Passes (weak point below) |
| AC-11 | A failed share shows 書き出せませんでした; it is gone at the next press before the call finishes | "a failed share" | met | Error text after 書き出す in tree order; second call held open by the test, text gone before and after it resolves. Passes |
| AC-12 | The look | "the look of 書き出す" | met | `expectEveryTextThemed()`, `expectButton('書き出す','outline')`, `expectText('書き出せませんでした','textSoft','body')`. Passes |
| AC-13 | No dependency added; storage, E2E flows and `app.json` untouched | `git diff --name-only origin/main...HEAD -- package.json package-lock.json app.json src/storage e2e` | met | Prints nothing |

## Files touched

- Added: `src/exportText.ts`, `src/exportText.test.ts`
- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/pastePairs.ts`, `src/pastePairs.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: no (`.koba/verify.sh`, `.koba/config.json`, lint settings and `.claude/settings.json` unchanged; existing lines of `src/pastePairs.test.ts` unchanged)

## Screenshots

None. The E2E check is off the gate and the spec asks for no screenshot; the spec's author attaches one to the pull request by hand.

## Verifier's findings

- Weak test, AC-10: after each share it checks only `ありがとう` and `Good morning` are still shown, not `Thank you` or `おはよう`, although the criterion says "the two `phrase-card`s with their sentences". The card count of 2 covers this only in part.
- Weak test, AC-10 / AC-11 / AC-12: `share.mockRestore()` runs at the end of each test, not in `afterEach`. If an assertion fails partway, the spy stays in place for later tests. This does not affect whether the criteria are met.
- Points that could not be checked from the evidence: the `human_check` items (share sheet, tab surviving a save and paste).
- Conditional instructions in the spec: none for the implementation.

## Things for a human to check

- The screenshot attached by hand to the pull request shows 書き出す at the end of the list
- On the simulator, pressing 書き出す opens the share sheet with one line for each phrase
- Leaving the results of practice out of the copy is what the owner wants
- A line with one tab is now read as one pair without further splitting (a side effect: a spreadsheet header such as `Japanese<TAB>English` is now offered as a pair)
- On a simulator or a device, a copy saved through the share sheet (to Notes, for example) and pasted on まとめて足す reads back every phrase, with the tabs intact

## Follow-ups

- `src/App.test.tsx`, "書き出す hands the text to the share sheet" (AC-10): also check `Thank you` and `おはよう` after each share, so that all four sentences are covered as the criterion says.
- `src/App.test.tsx`, the tests that replace `Share.share` (AC-10/11/12): restore the spy in `afterEach` or `try/finally`, so a failing assertion does not leave the mock in place for later tests.
