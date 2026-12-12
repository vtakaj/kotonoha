# Evidence: spec 009 the top screen is the list; registering is its own screen

- Verification: passed (koba-verify exit code 0, run started 2026-12-12T00:48:22Z at `d9033db`)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review: false` in result.json)
- koba version: v0.8.0
- Date and time: 2026-12-12T00:55:00Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Top screen has no `native-input`, `target-input` or 「登録」 | "the top screen has no form" | met | It asserts all three are absent, both on the empty screen and after a phrase is added. Passed |
| AC-2 | 「葉を足す」 always shown, with the required colors and min height | "葉を足す is always on the top screen" | met | `expectButton` flattens the button's style and checks background `#FFFFFF`, border `#1F6F4A`, min height ≥ 56 and text `#1F6F4A`, with and without phrases. `009-home-empty.png` and `009-home.png` match |
| AC-3 | 「練習する」 styled, shares a row with 「葉を足す」 (葉を足す first), hidden with no phrases | "練習する is shown only when there are phrases" | met | Checks absence when empty, the colors and height, `flexDirection: 'row'` on the nearest view containing both buttons, and tree order. `009-home.png` shows the buttons side by side |
| AC-4 | Empty-state text 「最初の1枚から。」, old text gone, neither shown with phrases | "the empty top screen" | met | `findByText` waits for the list to be read. Both texts are absent after a phrase is added |
| AC-5 | Registration screen contents and order; top-screen elements hidden | "the registration screen" | met (weak points below) | Header, label Texts, testIDs, 「登録」, 「閉じる」, labels before fields in tree order, and the app name, tagline, both buttons and empty-state text gone. Placeholders were removed, so `getByText` matches only the labels. `009-register.png` matches |
| AC-6 | 「登録」 is `#1F6F4A` / `#FFFFFF`, min height ≥ 56 | "the registration screen" | met | `expectButton('登録', '#1F6F4A', '#FFFFFF')` |
| AC-7 | Save, empty both fields, show 「足しました」, stay open; typing in either field removes it | "a phrase is registered and the screen stays open" | met (weak point below) | Empty field values, 「足しました」 shown, header still there, removed on typing in `native-input` and in `target-input` |
| AC-8 | Two in a row; after 「閉じる」 both listed, newest first, each with a pale leaf | "several phrases in a row" | met | Exact order `['ありがとう','おはよう']` and exactly 2 `leaf-pale` |
| AC-9 | Empty field shows the error, saves nothing, no 「足しました」 | "nothing is registered when a field is empty" | met | Blank target and blank native tried. After 「閉じる」 the empty state shows, no 「練習する」, no `phrase-native` |
| AC-10 | 「閉じる」 returns; reopening is clean | "the registration screen starts clean" | met | Covers a leftover error, leftover draft text, and leftover 「足しました」 after a save |
| AC-11 | E2E: register on the device, survives a restart, screenshots | `e2e/register.yaml` and 3 screenshots | met | The flow checks 「最初の1枚から。」 and no 「練習する」, registers, 「足しました」, 「閉じる」, list with `leaf-pale`, `stopApp`/`launchApp`, phrase still there. `[Passed] register`. `009-home-empty`, `009-register` (with 「足しました」), `009-home` (pale leaf). `004-list` no longer referenced |
| AC-12 | Practice flows still pass, changed only as allowed | diff of `e2e/attempts.yaml` and `e2e/practice.yaml` | met | Only 「葉を足す」 before the fields, 「閉じる」 after 「登録」, and `assertVisible: '登録'` → `'葉を足す'`. Both passed. `006-revealed`, `008-end`, `008-list`, `004-revealed` present |
| AC-13 | App name and tagline still shown, `smoke.yaml` unedited | diff and `smoke-top.png` | met | `e2e/smoke.yaml` has no diff. `[Passed] smoke`. Screenshot shows kotonoha and 「言えるまで、口に出す。」 |
| AC-14 | No change to `src/storage/` or dependencies | `git diff --stat 4b0a552 HEAD -- src/storage package.json package-lock.json` | met | Printed nothing |

## Files touched

- `src/App.tsx`, `src/App.test.tsx`, `e2e/register.yaml`, `e2e/attempts.yaml`, `e2e/practice.yaml` (changed); `.koba/log/2026-12-12-01.md` (added, stop record from the earlier run)
- Changes not in the spec: no. The input placeholders were removed (follows from AC-5's visible labels); the old `button` style was replaced by `primary`/`secondary`; `Practice.tsx` is untouched
- Changes to tests or verification settings: tests rewritten to go through the registration screen, as the spec's notes ask, keeping their names and their list and leaf assertions. No change to `.koba/verify.sh`, `.koba/config.json`, `.claude/`, lint or Jest config, `package*.json` or `e2e/smoke.yaml`

## Screenshots

![Empty top screen](009-home-empty.png)
![Registration screen after 「登録」, with 「足しました」](009-register.png)
![Top screen with one phrase and a pale leaf](009-home.png)
![Smoke: app name and tagline](smoke-top.png)
![Practice: revealed (attempts flow)](004-revealed.png)
![Practice: revealed (practice flow)](006-revealed.png)
![Practice: end](008-end.png)
![List after practice](008-list.png)

## Verifier's findings

- Weak test, AC-5: 「フレーズを足す」 is found by text only; `accessibilityRole="header"` is set in the code but not asserted
- Weak test, AC-5: "the list is not shown" is only checked from the empty state; no test opens the registration screen with phrases present and asserts `phrase-native` is absent (the implementation returns a separate tree, so it holds in practice)
- Weak test, AC-7: the named test does not itself check that the phrase was saved; saving is shown by "several phrases in a row" and "a registered phrase is listed…"
- `004-revealed.png` and `006-revealed.png` are byte-identical; plausible (same screen, same data) but the pair does not tell the flows apart
- Conditional instructions: the spec has none. The run's earlier stop at verification is recorded in `.koba/log/2026-12-12-01.md`; a later `koba-verify` at `d9033db` passed
- No conflicts with the project's testing rules (no E2E timing assertions, no double press on an unmounting element, storage via the gateway)

## Things for a human to check

- Bottom buttons while scrolling (the spec's decision for a human): in `009-home.png` they sit at the bottom, outside the `ScrollView` in the code; with one phrase, staying put while scrolling can only be judged by eye
- Wording: 「葉を足す」, 「フレーズを足す」, 「足しました」, 「閉じる」, 「最初の1枚から。」
- `run.md` and `run.json` describe the earlier stopped run (code uncommitted, E2E never ran); `result.json` and this page describe the passing run at `d9033db`
- Open record `.koba/log/2026-12-12-01.md`: the cause of the earlier silent `koba-verify` is unconfirmed
