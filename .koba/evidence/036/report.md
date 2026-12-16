# Evidence: spec 036 Listen uses an English voice

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-16T09:11:18Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `en-US` voice passed, Enhanced over Default | `speaks in the language of the phrase` mocks Japanese, `en-GB` (Enhanced), `en-US` Default and `en-US` Enhanced voices, and asserts `{ language: 'en-US', voice: 'us-enhanced' }` with `toEqual` | met | Default comes before Enhanced and `en-GB` is also Enhanced, so the test tells "prefer Enhanced" from "take the first one" and "prefer en-US" from "any English voice". The verifier re-ran it (13/13 in this file); `verify.log`: 278/278 |
| AC-2 | Another English voice when no `en-US` | `another English voice is used when no en-US voice is installed` (Japanese and `en-GB` only) expects `voice: 'gb'` | met | Exact `toEqual`, passed |
| AC-3 | No English voice or a failing list: `language: 'en-US'`, no `voice` key, no throw | `no voice key when no English voice is installed or the list fails` (Japanese only) and `no voice key when the list of voices fails` (list rejects); both expect `{ language: 'en-US' }` and check the only key is `language` | met | Both passed. In `src/speech.ts` the `getAvailableVoicesAsync` call is in try/catch and `quietly` wraps the speak call. One gap is listed under weak tests |
| AC-4 | Found voice reused; empty, no-English or failure not kept | `the list of voices is asked for once when an English voice was found` (3 calls, 1 list request); `an empty list or a failure is not kept` | met | Both passed |
| AC-4b | Stop or newer speak while pending cancels the speech | `a stop while the voices are pending cancels the speech`, `a newer speech while the voices are pending cancels the older one` | met | They assert `Speech.speak` is never called, or is called once with only `'Second.'`. Both passed |
| AC-4c | Non-English: only `language` | French assertion in `speaks in the language of the phrase` unchanged: `['Merci.', { language: 'fr' }]` | met | Diff checked, test passed |
| AC-5 | Stop before each speech; library failure swallowed | `stops` unchanged; `an error of the library is swallowed` passes; `speaks in the language of the phrase` keeps its name, with only the expected options changed | met | Diff checked and tests re-run. The order change in `an error of the library is swallowed` is covered below |
| AC-6 | `expo-speech` only in `src/speech.ts` | `git grep -l "expo-speech" -- src` | met | Lists only `src/speech.test.ts` and `src/speech.ts` |
| AC-7 | No test removed or renamed | The three `git diff -G` commands against `origin/main...HEAD` | met | They list only `src/speech.test.ts`. No `test(` line is removed or renamed; the one `-test(` line is the same name with `async` added |
| AC-8 | Checks pass | `verify.log`: lint, type check, unit tests, "Tests: 278 passed, 278 total" | met | `result.json`: `ok: true`, `exit_code: 0`, `head` 368e688 = current HEAD, nothing uncommitted. The verifier re-ran lint and type check: exit 0 |

## Files touched

- `src/speech.ts` (changed), `src/speech.test.ts` (changed)
- Changes not in the spec: no. `resetVoiceCache()` is a new export in `src/speech.ts`, used only so tests can reset state
- Changes to tests or verification settings: tests in `src/speech.test.ts` added and changed (see the verifier's findings). `.koba/verify.sh`, `.koba/config.json`, the lint settings and the Jest settings are unchanged

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- In the existing test `an error of the library is swallowed`, `[speak(...), stopSpeaking()]` became `[stopSpeaking(), speak(...)]`. AC-4b makes this necessary: a stop after a speech that is still waiting now cancels it. Both orders still exercise a rejecting `Speech.stop`, the final `expect(library.speak).toHaveBeenCalled()` is kept, and the test gained `toHaveBeenCalledTimes(1)` after the list resolves. No net weakening.
- Weak test: `no voice key when no English voice is installed or the list fails` covers only the "no English voice" case, despite its name. The failing-list case is in a separate test. It also does not check that `speak` does not throw in its own case, which AC-3 asks for in both cases.
- Weak test: `no voice key when the list of voices fails` does not install an `unhandledRejection` listener the way `an error of the library after the voice list resolved is swallowed` does. It relies on Jest failing the test on an unhandled rejection.
- Conditional instructions in the spec: none.
- Run history: the first cross-check (at 6459d24) rejected AC-5. After the change, `an error of the library is swallowed` no longer made a throwing `Speech.speak` run on the English path. Fix 1 (368e688) made that test wait for the list so the throwing call runs, and added `an error of the library after the voice list resolved is swallowed`. It also split the AC-3 cases into two tests.

## Things for a human to check

- From the spec's `human_check`: the owner taps 「聞く」 on their iPhone in a TestFlight build with this change and hears the English phrase in an English voice (stated in a comment on the pull request). Unit tests cannot show which voice iOS actually uses.

## Follow-ups

- In `src/speech.test.ts`, rename `no voice key when no English voice is installed or the list fails` to match what it covers (no English voice only), and add `expect(() => speak(...)).not.toThrow()` for that case, as AC-3 asks.
- In `src/speech.test.ts`, `no voice key when the list of voices fails` should register an `unhandledRejection` listener and assert it was not called. Then AC-3's "no unhandled rejection" would not depend on how Jest reports rejections by default.
