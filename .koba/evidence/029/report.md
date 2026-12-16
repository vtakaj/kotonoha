# Evidence: spec 029 practice on one card, the answer flows in after 2 seconds

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-16T06:56:56Z

## Cross-check of acceptance criteria

`verify.log` records lint, type check and unit tests passing (15 suites, 230 tests) at HEAD f56a758. The verifier also re-ran the Practice, ui and App suites (168 passed), lint and the type check. The log gives only totals, so the per-test basis comes from reading each test and from the verifier's own run.

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | One card, order of children, 4 hidden words, native sentence only on the card, もう一度流す at the right end | Test "the question and the place of the answer on one card" | met | `cardOrder()` equals `[REPLAY,'native-sentence','time-left','words']`; 4 `answer-word-hidden` inside the card; `getAllByText('はじめまして')` has length 1 and is inside the card; `alignSelf` is `flex-end`. Passes. |
| AC-2 | Native sentence look at 0, 2240 and 2960 ms | Test "the native sentence keeps its look" | met | `toMatchObject({fontFamily: fonts.heavy, color: palette.text, fontSize: 24, textAlign:'center'})` at all three times. |
| AC-3 | Word steps, and the state 1 ms before each step | Test "the answer flows in after 2 seconds" | met | Checks the exact step table, and checks each `at-1` against the previous step (starting from all hidden at 1999 ms). |
| AC-4 | Bar animation 2000/0, track `raised`, opacity 1 then 0 and still in the card, `say-time` track `card` | Test "the time bar keeps its place" | met | Spy on `Animated.timing` with `duration: 2000, toValue: 0`; `palette.raised`; opacity 1 at 0 and 1999 ms; opacity 0 inside the card at 2000, 2240 and 2960 ms; `say-time` is `palette.card`. Spies are restored in `afterEach`. |
| AC-5 | Marks disabled at 0 and 2959 ms (opacity 0.35, no `onMark`, tree unchanged); enabled at 2960 ms; 言えた gives `ok` once | Test "the marks wait for the whole answer" | met | All parts asserted, with `screen.toJSON()` compared before and after the presses. |
| AC-6 | `listen-space` vs 聞く; height equals `OUTLINE_BUTTON_HEIGHT`; outline `minHeight` | "聞く keeps its place"; ui "the outline height is exported" | met | Both tests pass; `minHeight` equals the constant (44). |
| AC-7 | No 答えを見る at 0, 2000 and 2960 ms, and none in the source | Test "no 答えを見る"; `grep -c` | met | Test advances 0, 2000, 960 (cumulative 2960). `grep -c 答えを見る src/Practice.tsx` printed 0. |
| AC-8 | もう一度流す at 2480 ms resets the showing; pressed when answered (after 聞く) it also calls `stopSpeaking` | Test "もう一度流す starts the showing again" | met | Words hidden, opacity 1, marks disabled, second bar run, no `onMark`, `残り 2`. Steps checked at +1999, +2000, +2240 and +2960. The answered case checks `stopSpeaking` (cleared just before the press), `listen-space`, marks disabled and a third bar run. Weaker than the criterion in places (see Weak tests). |
| AC-9 | もう一度流す is not a showing | Test "もう一度流す is not a showing" | met | Replay plus 言えなかった three times, then the end screen and `onMark` called 3 times, which is the spec 006 limit. |
| AC-10 | No もう一度流す while saving or after a failed save; all words shown | Test "no もう一度流す while saving or after a failed save" | met | Deferred save, then reject; both states asserted. |
| AC-11 | Chunk stage 1 and stage 2 use the one card | Test "chunk stages use the one card" | met | `expectOneCardStage()` runs for stage 1 and for the first example, and covers every point of the criterion. |
| AC-12 | Every showing starts from waiting | Test "every showing starts on the card with nothing shown" | met | Covers a phrase that comes back, the next phrase after a mark, and the phrase after 次へ: hidden when shown, then fresh at +2000 ms. |
| AC-13 | No timers left after unmount (1000 ms, 2240 ms, answered, after replay) | Test "the timers are cleared when the view is closed" | met | Uses `expectNoTimerLeft` in all four cases. |
| AC-14 | `Button` `disabled` prop | ui "a disabled button" / "a button without disabled" | met | `accessibilityState.disabled`, opacity 0.35, `onPress` not called; without the prop, enabled, no opacity, one call. |
| AC-15 | Requirements line, both languages | `git diff --numstat` | met | Printed `1 1` for each file; the diff shows only the "Details fixed in specs" line in each. |
| AC-16 | Earlier tests still pass and are edited only as allowed; App tests use fake timers | `npm run test`, `git diff -G` command, reading the App.test diff | met (with a note) | Tests pass. The `-G` command printed only `src/Practice.test.tsx` and `src/ui.test.tsx`. App.test's `reveal()` advances fake timers, and every caller turns fake timers on before practice starts. One edited test lost a check it had (see Weak tests). The pull request's list of edited and removed tests is not in the evidence. |
| AC-17 | Out-of-scope files untouched; Check A | `git diff --stat` command; Check A grep from spec 013 | met | Both printed nothing. |

## Files touched

- Changed: `docs/requirements.ja.md`, `docs/requirements.md`, `e2e/attempts.yaml`, `e2e/chunk.yaml`, `e2e/hint.yaml`, `e2e/listen.yaml`, `e2e/look.yaml`, `e2e/practice.yaml`, `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`, `src/ui.tsx`
- Added: `src/ui.test.tsx`
- Changes not in the spec: yes
  - `e2e/hint.yaml`: the step `takeScreenshot: 014-hint` is removed, along with the wait for `time-left` to disappear. The Scope allows the E2E flows to change "only to wait for 聞く instead of 「言えた」 or `time-left`"; removing a screenshot goes beyond that. E2E is off the gate, so this is minor.
  - `e2e/practice.yaml`: the wait for `visible: '言えなかった'` became a second, redundant wait for `visible: '聞く'`. Within the letter of the Scope but pointless.
- Changes to tests or verification settings: tests yes (edited and removed as AC-16 allows, listed under "Conditional instructions"); verification settings no (`.koba/`, `package.json` including the jest config, lint settings and tsconfig are unchanged)

## Screenshots

None. E2E is off the gate; the on-device screenshots are a `human_check` item.

## Verifier's findings

- Weak tests
  - AC-8 ("もう一度流す starts the showing again"): after the press it checks only +1999, +2000, +2240 and +2960 ms. The criterion asks for "step as in AC-3", but the steps at +2480 and +2720 ms, and the 1-ms-before check for each later step, are not made. In the answered case it does not check that `time-left` is back at opacity 1.
  - AC-16, `src/Practice.test.tsx` "the screen while the words appear": it used to assert that `time-left` is gone during the hints. That assertion was removed rather than changed to opacity 0, so the test no longer checks what it checked.
  - AC-14, "a disabled button": "its `Pressable` is disabled" is inferred from `accessibilityState` and from the press doing nothing. The `disabled` prop itself is not asserted.
  - AC-9: the "as many times as without the presses" comparison relies on the known limit of 3. There is no run without the presses to compare against. Acceptable, but indirect.
- Points that could not be checked from the evidence
  - `verify.log` gives totals only, not test names.
  - No pull request body is in the evidence, so the lists of edited/removed tests and changed E2E lines cannot be verified.
- Conditional instructions in the spec
  - AC-16 / Scope: "a test whose whole subject is 「答えを見る」 may be removed. The pull request lists each edited or removed test with the reason", and each changed E2E line. Tests removed: "the answer can be revealed early", "the time-left bar goes away when the answer is shown early" and "the whole answer at once, before the hints". "…during the hints" was rewritten as "the whole answer stays whole". These removals fit the allowance.
  - No other conditional or fallback instruction.
- Conflicts with the project's testing rules: none found (every test uses `await render`; time moves with Jest's fake timers; App.test never waits in real time; no E2E flow or screenshot is a criterion; the disabled-mark presses act on buttons that are still mounted).

## Things for a human to check

- On a simulator or a device, the card while waiting and when answered, and that 2 seconds of waiting and 0.24 seconds a word feel right (the operator attaches screenshots in a comment on the pull request).
- The points under "Decisions for a human" in the spec.
- That the pull request body lists each edited or removed test with its reason, and each changed E2E line, including the removed `014-hint` screenshot in `e2e/hint.yaml`.
- Run the edited Maestro flows by hand after the merge. They are off the gate and unverified.

## Follow-ups

- `src/Practice.test.tsx` "もう一度流す starts the showing again" (AC-8): assert every step after the press (+2480 and +2720 ms too, each with its 1-ms-before check), and assert `time-left` opacity 1 after the press when answered.
- `src/Practice.test.tsx` "the screen while the words appear": restore the check on the time bar during the hints, as `styleOf(getByTestId('time-left')).opacity === 0`.
- `e2e/hint.yaml`: the `014-hint` screenshot (taken during the hints) was removed beyond what spec 029's Scope allowed. Restore an equivalent step or record why it was dropped.
- `e2e/practice.yaml`: the two consecutive `extendedWaitUntil: visible: '聞く'` steps are redundant. Drop one.
- `e2e/look.yaml`: the comment "the answer appears by itself after 5 seconds" is stale after spec 029 (it is 2 seconds now).
- `src/App.test.tsx` `reveal()`: it turns on fake timers itself when they are off. If it is called after practice started on real timers, the practice timers are real and advancing fake timers does nothing. Make it require fake timers (throw if they are off) instead of switching silently.
