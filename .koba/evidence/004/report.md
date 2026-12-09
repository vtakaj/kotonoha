# Evidence: spec 004 registering, practising, and records on the Expo app

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: required. `risk.human_review` is true for `package.json` and `package-lock.json` (new dependency `expo-sqlite ~58.0.18`, plus its dependency `await-lock`), every file under `src/storage/` (new data shape: DB file `kotonoha.db`, tables `phrases`/`attempts`, `user_version = 1`), and `tsconfig.json` (build setting: `"node"` added to `types`)
- koba version: v0.5.0
- Date and time: 2026-12-09T01:44:37Z
- Commit verified: 938dbf3f789148f62cdfca60685d7906cddbb0e3

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Empty state shown, no 練習する | `e2e/register.yaml` lines 5-8: `clearState`, `assertVisible 'まだフレーズがありません'`, `assertNotVisible '練習する'` | met | verify.log `[Passed] register`; `smoke-top.png` |
| AC-2 | 登録 lists both sentences and empties the fields | E2E checks both sentences visible (does not check the fields are empty); unit test "a registered phrase is listed with both sentences and the fields are emptied" checks both input values are `''` | met (E2E part is weak) | E2E passed; unit re-run passed; `004-list.png` |
| AC-3 | Phrase survives app restart | `stopApp`, `launchApp` without `clearState`, both sentences asserted again | met | `[Passed] register` |
| AC-4 | Empty/whitespace field refused with message | Unit test: native-only and target-only; expects error text, empty-list text, no 練習する | met | Unit re-run passed |
| AC-5 | Newer phrase on top | Unit test `toEqual(['ありがとう', 'おはよう'])` | met | Unit re-run passed |
| AC-6 | Practice starts with native sentence, answer hidden | `practice.yaml`: `assertVisible 'Hello-ja'`, `assertNotVisible 'Hello-en'` | met | `[Passed] practice`; `004-hidden.png` |
| AC-7 | Hidden at 4.9s, shown at 5s, also after 次へ | Fake timers: hidden at 4900ms, shown at 5000ms, for first and next phrase | met | Unit re-run passed |
| AC-8 | Answer appears on the device by itself | `extendedWaitUntil visible 'Hello-en' timeout 10000` | met | `[Passed] practice` |
| AC-9 | 答えを見る reveals at once | Press with no time advanced, expect answer | met | Unit re-run passed |
| AC-10 | No timer left after leaving | Spies on `setTimeout`/`clearTimeout`; 5000ms timer not cleared before unmount, cleared after | met | Unit re-run passed |
| AC-11 | 終わる → おつかれさまでした → 一覧に戻る | E2E asserts each step, then `登録` and `Hello-ja` visible | met | `[Passed] practice` |
| AC-12 | Mark buttons only with answer; 言えた hides them and shows 記録しました | Absent before reveal, present after; 言えた hides both, shows 記録しました, calls `onMark('a','ok')` once | met | Unit re-run passed; `004-revealed.png` |
| AC-13 | 練習 1 回・言えた 1 回 shown and survives restart | `attempts.yaml` asserts the count before and after `stopApp`/`launchApp` (no `clearState`) | met | `[Passed] attempts`; `004-count.png` |
| AC-14 | 言えなかった → 練習 1 回・言えた 0 回; no mark → no count | Exact text; with no mark `queryByText(/練習 \d+ 回/)` is null | met | Unit re-run passed |
| AC-15 | Gateway round-trips phrase (6 fields, trimmed) and attempt (4 fields); unknown result refused | `toEqual` on full objects with UUID and ISO-UTC regexes; `'maybe'` rejected and nothing saved | met | Unit re-run passed (on `node:sqlite` through the same `migrate()`/SQL as shipped code, which the spec allows) |
| AC-16 | Nothing outside `src/storage/` uses the DB | Walks `src/`, no `expo-sqlite` import outside `src/storage/`; checks list non-empty and `openDatabase.ts` matches | met | Unit re-run passed |
| AC-17 | Four screenshots kept | All four files present; verifier read each image | met | `004-list`, `004-hidden`, `004-revealed`, `004-count` |
| AC-18 | `smoke.yaml` and tagline still pass | `git diff main -- e2e/smoke.yaml` empty | met | `[Passed] smoke`; `smoke-top.png` |

## Files touched

- Added: `e2e/attempts.yaml`, `e2e/practice.yaml`, `e2e/register.yaml`, `src/Practice.tsx`, `src/Practice.test.tsx`, `src/storage/attemptRepository.ts`, `src/storage/attemptRepository.test.ts`, `src/storage/boundary.test.ts`, `src/storage/database.ts`, `src/storage/index.ts`, `src/storage/openDatabase.ts`, `src/storage/phraseRepository.ts`, `src/storage/phraseRepository.test.ts`, `src/storage/testDatabase.ts`, `src/storage/types.ts`, `src/storage/uuid.ts`
- Changed: `package.json`, `package-lock.json`, `src/App.tsx`, `src/App.test.tsx`, `tsconfig.json`
- Changes not in the spec: yes. `tsconfig.json` adds `"node"` to `types` (needed for `node:sqlite`/`node:fs` in tests; a build setting, so it needs human approval). `await-lock` comes in as a dependency of `expo-sqlite`. `specs/`, `.koba/`, `.github/`, `.claude/` and `.oxlintrc.json` are unchanged against main.
- Changes to tests or verification settings: no change to `.koba/verify.sh`, `.koba/config.json`, the lint config, or existing tests. One inline lint suppression added in `src/App.tsx` line 29 (`// eslint-disable-next-line react/set-state-in-effect`) for the initial-load effect, with a reason.

## Screenshots

![List with one entry](004-list.png)
![Answer hidden](004-hidden.png)
![Answer shown with the mark buttons](004-revealed.png)
![List with a count](004-count.png)
![Top screen (smoke)](smoke-top.png)

## Verifier's findings

- AC-2 (E2E): `register.yaml` never checks that the fields are empty after 登録, and `assertVisible 'Hello-ja'` would still pass if the text stayed in the input. The unit test and `004-list.png` cover this.
- verify.log has only the Jest totals (5 suites / 18 tests), not the test names. The verifier confirmed the names by re-running with `--json`: all 18 pass. Lint and typecheck also exit 0.
- The gateway unit tests run on `node:sqlite`, not `expo-sqlite`. Whether the shipped module works rests on the E2E persistence checks (AC-3, AC-13), which passed.
- `Practice.tsx` does not wait for `onMark` (`void onMark(...)`). If the insert were slow, pressing 終わる could reload the list before the attempt is written. No test covers this race.
- The verifier noted the implementation was committed together with the spec in one commit. (Note by the runner: the spec came in via PR #9 on main; commit 938dbf3 contains only the implementation, and the spec file is unchanged against main, as the verifier also states.)
- The E2E uses ASCII test data (`Hello-ja`/`Hello-en`). The spec asks for a record when this is done; that record is written in this run under `.koba/log/`.

## Things for a human to check

- Approve the irreversible items: DB file `kotonoha.db`, tables `phrases`/`attempts`, `user_version = 1`, the new `expo-sqlite` dependency, and the `tsconfig.json` change.
- The `void onMark(...)` race described above.
- Japanese text input on the device was not exercised by the E2E (ASCII data used).
- Appearance and wording of the screens in the screenshots.
- An old local `ios/` folder lacks expo-sqlite and must be regenerated once with `npx expo prebuild --platform ios`.
