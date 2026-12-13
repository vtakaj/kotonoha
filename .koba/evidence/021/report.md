# Evidence: spec 021 Tests — the points the verifier left on specs 012 to 020

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`src/storage/phraseRepository.test.ts` matches the rule `src/storage/**`. Only the test file changed; the data shape is unchanged)
- koba version: v0.10.2
- Date and time: 2026-12-13T13:53:31Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | "back to the text, and closing" can fail | `src/App.test.tsx` "back to the text, and closing" | met | The test now uses `queryByText(/読み取りました/)`. The exact-string query is gone from it |
| AC-2 | The helper is `src/lookHelpers.testutil.ts`, renamed unchanged | The rename and the imports | met | `git ls-files src/lookHelpers.ts` prints nothing. The diff command prints `R100 src/lookHelpers.ts src/lookHelpers.testutil.ts`. Both test files import from `./lookHelpers.testutil` |
| AC-3 | Only test files mention `@testing-library/react-native` | The `git grep` command | met | It prints nothing |
| AC-4 | The top screen test checks the colour of the decorative leaf | "the top screen has the new look" | met | It checks `toContainEqual({ type: 0, payload: processColor(palette.leafTurned) })` over the `fill` props under `leaf-mark`. This is the form the amended criterion allows |
| AC-5 | The pill has the `testID` `remaining-pill` | `src/Practice.tsx` and "the look before the answer" | met | Only `testID="remaining-pill"` was added. The test uses `getByTestId`, checks the background against `palette.card`, and checks `within(pill).getByText('残り 2')`. It no longer reads `.parent` |
| AC-6 | The showing after 次へ is followed to its first hint | "every showing starts with no hint, after a mark and after 次へ" | met | After 「次へ」 the test advances 4999 ms and expects 0 word elements, then 1 ms more and expects `mark('fresh', 'hidden')` |
| AC-7 | The unknown phrase error is named | "an unknown phrase is refused" | met | `update` and `remove` both use `rejects.toThrow(/unknown phrase/)` |
| AC-8 | A removed phrase takes its results, none left without results | "a removed phrase takes its results with it" | met | Two results each are added for a, b and c, and the test checks a total of 6. After the removal it checks that the list equals the four kept results and that `a.id` is not in the phrases |
| AC-9 | 聞く is placed against `answer-card` | "聞く comes with the whole answer" | met | 「聞く」 is checked not to be inside `answer-card`. The card's texts come from the card itself (`textsIn(card)`, which must not be empty). The test checks that 「聞く」 comes after all of them and before 「言えなかった」 |
| AC-10 | The swallow test would fail on an unhandled rejection | `src/speech.test.ts` | met | It listens for `unhandledRejection` on `process`, calls `speak` and `stopSpeaking`, waits one real `setImmediate`, checks the listener was not called, and removes the listener in `finally` |
| AC-11 | The check of AC-10 can fail | `.koba/evidence/021/ac11-without-catch.txt` and the git checks | met (not reproduced) | The file has `● an error of the library is swallowed` and `Tests: 1 failed, 3 passed, 4 total`. Both `src/speech.ts` checks print nothing. The verifier could not repeat the failing run itself: it needed a scratch copy, and that command required approval nobody could give |
| AC-12 | The app changes in one place only | Both diff commands | met | The first prints nothing. The second prints `1 1 src/Practice.tsx` |
| AC-13 | No test is added, removed or renamed | The `-G` diff command | met | It prints nothing |
| AC-14 | The checks pass; 205 tests | `verify.log` and the verifier's own re-run | met | `verify.log` shows `Tests: 205 passed, 205 total`. The verifier's re-run at HEAD 8dcf17e also gave 205 passed, and lint and the type check were clean |
| AC-15 | The share test covers the four sentences | "書き出す hands the text to the share sheet" | met | Inside the loop over both shares, the test now also checks `Thank you` and 「おはよう」 |
| AC-16 | The `Share.share` spy is restored on failure too | The `git grep` command and the three tests | met | `git grep` prints nothing. All three tests restore the spy in `finally`. There is no `afterEach` in `src/App.test.tsx` |

## Files touched

- `.koba/log/2026-12-13-03.md` (record of the first, stopped run)
- `src/App.test.tsx`
- `src/Practice.test.tsx`
- `src/Practice.tsx` (one line: `testID="remaining-pill"`)
- `src/lookHelpers.ts` → `src/lookHelpers.testutil.ts` (renamed, R100)
- `src/speech.test.ts`
- `src/storage/phraseRepository.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: tests only, as the spec asks (existing assertions tightened, none removed). `.koba/verify.sh`, `.koba/config.json`, `.claude/`, `package.json`, `tsconfig.json` and the lint settings are unchanged

## Screenshots

None: no screen changes, and E2E is off the gate (see `CLAUDE.md`).

## Verifier's findings

- Weak tests
  - AC-11: in the saved output, the failure is jest reporting the rejection `no voice` itself, not the new `expect(unhandled).not.toHaveBeenCalled()` line. So the test can fail, but it may be jest's own handler that makes it fail, not the listener the test adds. The criterion is still met, because it only asks that the test fail without `.catch`.
  - AC-11: the evidence file was cut down by hand ("Output shortened"), so it is not the raw Jest output.
  - AC-8: there is no check per phrase that each has two results. The test checks a total of 6, and the setup adds exactly two per phrase.
- Points that could not be checked from the evidence
  - AC-11: the failing run without `.catch` was not reproduced by the verifier.
- Conditional instructions in the spec
  - AC-2 (if a tool treats `*.testutil.ts` differently, stop): the condition did not occur. Lint, the type check and jest all pass with the new name, and no record was needed.
  - AC-10/11 (if the test cannot be made to fail under jest, stop): the evidence file shows a failing run, so the "go on" branch is justified.
  - If any new assertion fails against the app, stop: all 205 tests pass, and the only app change is the `testID`.
  - Earlier stop: the first run stopped on the old count for AC-14 and wrote `.koba/log/2026-12-13-03.md` (kind `stopped`, status `open`). The spec was amended and approved afterwards (c71e898), so that branch is covered.

## Things for a human to check

- `human_check` of the spec: empty.
- `koba-verify` asks for human approval because `src/storage/phraseRepository.test.ts` matches the `src/storage/**` rule. Only a test file changed; the data shape is unchanged.

## Follow-ups

- `src/speech.test.ts` "an error of the library is swallowed": find out whether the `process.on('unhandledRejection')` listener ever fires under jest, or whether jest's own handler is what fails the test (`.koba/evidence/021/ac11-without-catch.txt` shows the `no voice` error, not the listener assertion). If the listener never fires, replace it or remove it.
- `src/storage/phraseRepository.test.ts` "a removed phrase takes its results with it": before the removal, check that each phrase has two results (one `ok`, one `ng`), not only that the total is 6.
