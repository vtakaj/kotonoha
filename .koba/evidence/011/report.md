# Evidence: spec 011 a pale leaf has no vein; seven weak tests are strengthened

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.8.1
- Date and time: 2026-12-12T06:22:56Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | A pale leaf contains no element with the testID `leaf-vein` | The new test "a pale leaf has no vein" renders a pale leaf and checks `queryByTestId('leaf-vein')` is null, after first finding `leaf-pale`. | met | `src/Leaf.test.tsx`. In `src/Leaf.tsx` the vein is now drawn only when `state !== 'pale'`. verify.log shows 71/71 unit tests passing, and the verifier's re-run of the three files passed 37/37. |
| AC-2 | A turning leaf and a turned leaf each contain one `leaf-vein`, not accessible, background `#FFFFFF`, height 2, width 36–46, rotated `-45deg` | For turning and turned, "a vein runs from tip to tip" now also checks there is exactly one `leaf-vein`. It still checks the exact background `#FFFFFF`, height 2, width from 36 to 46, and transform `[{rotate:'-45deg'}]`. "one shape, three fills" checks `accessible === false` for those two states. | met | `src/Leaf.test.tsx`. The only skip is `if (state === 'pale') continue`, which the spec allows for pale. |
| AC-3 | The leaf keeps, in all three states, its testID, border color, size, radii, centering and fills | Border color, the shape comparison (border width, width, height, four radii) and the three fills are unchanged. "the tips are at the bottom left and the top right" is unchanged. Centering is still checked for all three states, before the pale skip. The only assertion removed is the vein `accessible` check on pale, which the spec allows. | met | The diff of `src/Leaf.test.tsx` |
| AC-4 | The accessibility label is exactly 「淡い」「色づき始め」「色づいた」 | The labels of the three states are compared with `toEqual(['淡い','色づき始め','色づいた'])`. | met | `src/Leaf.test.tsx`, "the label names the state" |
| AC-5 | On the app, a pale leaf is still found by its id, and the screenshot is taken as `011-home` | `e2e/register.yaml` changes only one line, `009-home` to `011-home`, and keeps `assertVisible: id: 'leaf-pale'`. verify.log shows `[Passed] register`. `011-home.png` is in the evidence: a white leaf with an unbroken green border and no diagonal line. `008-list.png` still shows a turning leaf with its vein. | met | The diff, verify.log, and both images |
| AC-6 | 「フレーズを足す」 has the accessibility role `header` | The test uses `getByRole('header', { name: 'フレーズを足す' })`. In `src/App.tsx`, line 90 has `accessibilityRole="header"`. | met | `src/App.test.tsx`, "the registration screen" |
| AC-7 | With phrases registered, the registration screen shows no `phrase-native` | The test registers one phrase and checks `phrase-native` exists, then opens the registration screen. There it checks the heading is shown and `queryByTestId('phrase-native')` is null. | met | `src/App.test.tsx`, "the registration screen hides the list" |
| AC-8 | After 「登録」 and 「閉じる」, the list shows both sentences of the registered phrase | Text that was typed but not registered is entered, then 「閉じる」 is pressed. The test finds both sentences of both registered phrases, and checks the unregistered texts are absent. | met | `src/App.test.tsx`, "a phrase is registered and the screen stays open" |
| AC-9 | With ≤10 phrases, every phrase once; with more, 10 different phrases | For 3 and 10 phrases, the sorted ids are compared with the input's. For 25, the test checks the length is 10, the Set size is 10, and every id belongs to the input. | met | `src/practiceSelection.test.ts`, "at most ten" |
| AC-10 | The selection is the same for at least three orders, one neither given nor reversed | Four orders are compared with `first`, whose value is fixed: the given order, the reverse, a written-out permutation `[3,0,6,1,7,4,2,5]` (with a permuted attempt order), and `[5,2,4,7,1,6,0,3]`. The test checks the first permutation is neither the given order nor its reverse. Nothing is random. | met | `src/practiceSelection.test.ts` |
| AC-11 | With >10 new phrases, the oldest phrase's native sentence is shown before 「答えを見る」, and its learned-language sentence is not | Before 「答えを見る」 is pressed, `日本語0` is found and `English 0` is null. After the press, both are found. | met | `src/App.test.tsx`, "practice starts with ten phrases, the oldest new one first" |
| AC-12 | `src/App.tsx`, `src/Practice.tsx`, `src/practiceSelection.ts`, `src/leafState.ts`, `src/storage/`, `package.json`, `package-lock.json` are unchanged | `git diff --stat 08fcbcd HEAD -- …` printed nothing. `08fcbcd` is the commit `git merge-base origin/main HEAD` prints. | met | A command the verifier ran |

## Files touched

- `e2e/register.yaml`, `src/App.test.tsx`, `src/Leaf.test.tsx`, `src/Leaf.tsx`, `src/practiceSelection.test.ts` (changed)
- Changes not in the spec: no
- Changes to tests or verification settings: tests yes (strengthened as the spec asks; the only removed assertions are the pale-leaf vein checks the spec allows); verification settings no

## Screenshots

![Home with a pale leaf, no vein](011-home.png)

![List with a turning leaf, vein kept](008-list.png)

## Verifier's findings

- Weak tests: none found. Not a finding: `verify.log` records only totals (71 tests, 4/4 flows), not test names; the verifier's own re-run of the three files passed 37/37. Not a finding: in AC-7's test, `toBeGreaterThan(0)` only checks the list was shown before the screen opens; the criterion's own assertion is exact.
- Points that could not be checked from the evidence: none.
- Conditional instructions in the spec: "If one of the strengthened tests fails against the current app, leave it failing, write a `kind: stopped` record, and stop." This did not happen: all tests pass with the AC-12 files unchanged (verify.log, the verifier's re-run, the empty AC-12 diff). No new record is in `.koba/log/`.
- Conflicts with the project's testing rules: none. No E2E step asserts on a moment in time; AC-11 sets the clock with `setClock`.

## Things for a human to check

- Required by `human_check`: whether the border of the pale leaf is unbroken at both corners in `011-home.png`. The verifier saw a continuous border with no white specks, but the spec leaves this judgement to a human.
