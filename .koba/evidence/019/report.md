# Evidence: spec 019 hear the answer in the system voice

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`package.json`, `package-lock.json`: a new dependency, `expo-speech`)
- koba version: v0.10.2
- Date and time: 2026-12-13T11:12:24.510Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `speak` calls `stop`, then `speak` with `{language:'en-US'}`; `'fr'` passes `{language:'fr'}` | `src/speech.test.ts` "speaks in the language of the phrase" | met | Checks call counts, exact arguments with `toEqual`, and the call order through `invocationCallOrder`. The verifier's re-run passed. |
| AC-2 | `stopSpeaking` calls `stop` once and `speak` never | "stops" | met | Asserts `toHaveBeenCalledTimes(1)` and `not.toHaveBeenCalled()`. Passed. |
| AC-3 | Neither function throws or rejects when the library throws | "an error of the library is swallowed" | met | Covers `speak` throwing, `stop` throwing, and `stop` returning a rejected promise. Both functions return `void`. Passed. |
| AC-4 | Only `speech.ts` and its test name `expo-speech` | "only the speech module uses the library" | met | Walks every `.ts`/`.tsx` file under `src/` and expects exactly `['speech.test.ts','speech.ts']`. Passed. |
| AC-5 | 「聞く」 hidden at 0 ms and 5000 ms; shown as outline when the marks appear (by time and after 「答えを見る」); placed after `answer-card` and before 「言えなかった」 | "聞く comes with the whole answer" and "...after 答えを見る" | met | Hidden at 0, 5000 and 8199 ms; shown at 8200 ms; `expectButton(...,'outline')` passes. The order check uses the card's last word `you`, not the `answer-card` testID (weak test 1). In `src/Practice.tsx` lines 284-316 the button sits outside the card. |
| AC-6 | Two presses give two `speak('Good morning','en')` calls; card and marks stay; `onMark` not called | "聞く speaks the answer" | met | Exact counts and arguments asserted. The button stays mounted between the presses, so the second `fireEvent` is real. |
| AC-7 | Chunk practice: hidden during the saying, while waiting and while hinting; correct sentence per composition; hidden on the end screen | "聞く in a group" | met | Hidden at 0 and 8999 ms of the saying. In each composition it is hidden before and after `advance(5000)`, and `toHaveBeenLastCalledWith(SENTENCES[i],'en')` holds for compositions 1-4. Hidden on the end screen. |
| AC-8 | No `speak` call without a press | "nothing is spoken by itself" | met | A full practice of two phrases (one with a chunk) ends with `expect(speak).not.toHaveBeenCalled()`. |
| AC-9 | `stopSpeaking` on each mark, 次へ, もう一度, やめる, 一覧に戻る, and on unmount | describe "speech stops when the showing changes" | met | The `pressing` helper asserts exactly before + 1 for each case. Passed. |
| AC-10 | Palette and fonts; 「聞く」 is outline | "the look of 聞く" | met | Calls `expectEveryTextThemed()` and `expectButton`. Passed. |
| AC-11 | `e2e/listen.yaml` passes; `019-listen.png` in the evidence | Flow file, `verify.log`, the image | met | The flow matches the scenario step for step (`extendedWaitUntil` with timeout 20000; it never taps 答えを見る). `verify.log` shows `[Passed] listen (28s)`. The screenshot shows Hello-en in the card, an outline 「聞く」 button, and both marks below it. |
| AC-12 | Earlier flows pass; only `e2e/listen.yaml` changed | `verify.log`; `git diff --name-only origin/main...HEAD -- e2e` | met | 10/10 flows passed. The diff prints only `e2e/listen.yaml`. |
| AC-13 | `package.json` gains 1 line and loses 0, naming `expo-speech` | `git diff --numstat` and the diff itself | met | Prints `1 0 package.json`. The added line is `"expo-speech": "~58.0.4"`. |
| AC-14 | Storage, `App.tsx`, `chunks.ts` and `app.json` untouched | `git diff --name-only ...` | met | Prints nothing. |

## Files touched

- `.koba/log/2026-12-13-02.md` (added)
- `e2e/listen.yaml` (added)
- `package-lock.json` (changed)
- `package.json` (changed)
- `src/Practice.test.tsx` (changed)
- `src/Practice.tsx` (changed)
- `src/speech.test.ts` (added)
- `src/speech.ts` (added)
- Changes not in the spec: no (the record and `package-lock.json` are allowed by the spec)
- Changes to tests or verification settings: no. `.koba/verify.sh`, `.koba/config.json`, `.claude/`, the lint settings and the existing tests are not in the diff. In `src/Practice.test.tsx`, only `jest.mock('./speech')`, `jest.clearAllMocks()` and new tests were added.

## Screenshots

![The answer with the button 聞く under it and the marks below](019-listen.png)

## Verifier's findings

- Weak test, AC-5: the position check compares against the last word of the answer (`order.lastIndexOf('you')`), not the `answer-card` element the criterion names. It is good enough here because the code places the button outside the card.
- Weak test, AC-3: for a rejected `stop`, the test only checks that both functions return `undefined` and that `speak` was still called. Nothing would catch an unhandled rejection directly; the `.catch(() => {})` in `src/speech.ts` covers it in the code.
- All unit criteria: `verify.log` gives only totals (193 passed, 12 suites), not test names. The verifier re-ran `npx jest src/speech.test.ts src/Practice.test.tsx -t ...`: 18 matching tests passed and none were skipped by `skip` or `only`.
- Conditional instruction "if the library needs a change to `app.json`, stop and write a `kind: stopped` record": the branch taken was "no change needed". `node_modules/expo-speech` has no `app.plugin.js` (only `expo-module.config.json`), and `app.json` is not in the diff. The API used matches the installed types (`speak(text, options?)`, `stop(): Promise<void>`, the `language` option).
- Rule 6, "added with `npx expo install expo-speech`": not followed literally. Record `.koba/log/2026-12-13-02.md` (`kind: note`) says `expo install` was blocked: the sandbox denied api.expo.dev and the npm cache was not writable. The implementer ran `npm install expo-speech@~58.0.4`, taking the version from `node_modules/expo/bundledNativeModules.json`; the verifier confirmed line 87 of that file says `"expo-speech": "~58.0.4"`, so the result is the version `expo install` would have chosen. The only evidence that `expo install` failed is the implementer's record. Treated as a finding, not a reason to reject.
- Conflicts with the project's testing rules: none. The E2E flow waits with `extendedWaitUntil` and asserts only states that persist; time-dependent behaviour uses fake timers; the double press of a mark uses `pressTwice` (record 2026-12-11-01).

## Things for a human to check

- The button 聞く under the answer in `019-listen.png`, and its look
- On a device or the simulator: that pressing 聞く is heard, and that the voice and its speed are acceptable (the E2E cannot hear)
- That speaking on a press and not by itself is what the owner wants
- The new dependency `expo-speech` `~58.0.4` in `package.json`, and that it was installed with `npm install` instead of `npx expo install` (record `.koba/log/2026-12-13-02.md`)

## Follow-ups

- AC-5 test "聞く comes with the whole answer" in `src/Practice.test.tsx` checks the button's position against the last answer word, not the `answer-card` testID the criterion names; it should check against `answer-card`.
- AC-3 test "an error of the library is swallowed" in `src/speech.test.ts` does not actually catch an unhandled rejection from a rejected `stop()`; it should add a check that would fail if one happened.
