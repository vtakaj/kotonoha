# Evidence: spec 017 two assertions the verifier asked for in chunk practice tests

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review: false`, no reasons)
- koba version: v0.10.2
- Date and time: 2026-12-13T08:16:51.048Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | "the pattern stays in view" asserts, for compositions 1 to 4, after `advance(5000)` and before 「答えを見る」 is pressed: 「言えた」 not shown, 「言えなかった」 not shown, 「答えを見る」 shown | Commit `cf01c9d` adds the three lines to `phasesOf`, after `await advance(5000)` and before `await reveal()` (which presses 「答えを見る」); `phasesOf` runs for compositions 1, 2, 3 and 4 | met | The diff; `verify.log` (159 passed); the verifier's own run of the test (2 passed) |
| AC-2 | "a turned phrase still gets the group" asserts 「ちょうど出かけるところです」 is shown after the 9000 ms of the saying and before any mark, next to `leaf-turned` | `expect(screen.getByText('ちょうど出かけるところです')).toBeTruthy()` right after `leaf-turned`, after `toFirst()` (`advance(9000)`) and before `finishFirst`; the text is `headOut.native`; `getByText` matches exactly and fails on several matches | met | The diff; `verify.log`; the verifier's own run of the test (passed) |
| AC-3 | Only lines added, only in `src/Practice.test.tsx` | `git diff --numstat origin/main...HEAD -- src/Practice.test.tsx` printed `4	0	src/Practice.test.tsx`; the exclusion command printed nothing; `origin/main` is the merge base (`4e8aaff`) | met | Both commands run as the spec writes them |
| AC-4 | Tests pass, count unchanged at 159 | Summary line `Tests:       159 passed, 159 total`; lint, type check and E2E (8/8 flows) also passed | met | `verify.log`; `result.json` (`ok: true`, `exit_code: 0`, head `cf01c9d`) |

## Files touched

- Changed: `src/Practice.test.tsx` (4 lines added, none removed)
- Changes not in the spec: no
- Changes to tests or verification settings: yes, only the four test lines the spec asks for. `.koba/verify.sh`, `.koba/config.json` and the lint settings were not touched, and no existing assertion was changed

## Screenshots

The spec takes no screenshot. These are the regular E2E screenshots from the flows of earlier specs, taken again in this run.

![smoke: top](smoke-top.png)
![004: revealed](004-revealed.png)
![006: revealed](006-revealed.png)
![008: end](008-end.png)
![008: list](008-list.png)
![009: home, empty](009-home-empty.png)
![009: register](009-register.png)
![011: home](011-home.png)
![012: home](012-home.png)
![012: preview](012-preview.png)
![012: register](012-register.png)
![012: typed](012-typed.png)
![013: answer](013-answer.png)
![013: ask](013-ask.png)
![013: end](013-end.png)
![013: home](013-home.png)
![013: preview](013-preview.png)
![013: register](013-register.png)
![014: answer](014-answer.png)
![014: hint](014-hint.png)
![015: answer](015-answer.png)
![015: ask](015-ask.png)
![015: changed](015-changed.png)
![015: say](015-say.png)

## Verifier's findings

- Weak tests: none that matter. All new assertions compare a definite state (null, or present) and run every time, with no condition around them. In AC-1, 「答えを見る」 alone would also be visible in the waiting phase; the test still pins the phase to hinting because the existing line `wordElements().length > 0` sits just before the new ones
- Points that could not be checked from the evidence: none. One `grep` written with a relative path after `cd` was denied by the permission system; the verifier ran the same reads again with absolute paths, and the verdicts do not depend on the blocked command
- Conditional instructions in the spec:
  - "If one of the new assertions fails against `src/Practice.tsx`, stop and write a `kind: stopped` record": did not occur. The new assertions pass and `src/Practice.tsx` is not in the diff. No record was written for 017 (the newest record, `2026-12-13-01`, belongs to spec 015)
  - "No screenshot is taken": none was taken for 017; the PNG files above are the regular E2E screenshots
- Conflicts with the project's testing rules: none. Time is advanced with Jest fake timers through `advance`; no E2E flow was changed; no button is pressed twice

## Things for a human to check

- None. `human_check` is empty, and nothing a user sees changes

## Follow-ups

- None
