# Evidence: spec 007 a phrase is a leaf that turns as it is said

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.7.3
- Date and time: 2026-12-11T15:42:37Z (verification), 2026-12-11T15:46:38Z (cross-check)

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | A phrase with no results is `pale` | `src/leaf.test.ts` "no results is pale" expects `pale` for `[]` | met | Re-run with `npx jest --json`, passed |
| AC-2 | Newest result 「言えなかった」 is `pale` | "a miss at the end is pale": a lone miss, and ok, ok, ng across three days | met | Passed on re-run |
| AC-3 | Run of 「言えた」 within one day is `turning` | "said within one day is turning": runs of 1 and 3 on one day, and a run after an earlier miss | met | Passed on re-run |
| AC-4 | Run over two or more days is `turned`; a miss breaks the run | "said on two days in a row is turned" (also non-adjacent days after a miss); "a miss breaks the run" (ok day 1, ng and ok day 2 gives `turning`) | met | Passed on re-run |
| AC-5 | A day is a local calendar day | "a day is a local calendar day": 23:55 and 00:05 give `turned`; 00:30 and 23:30 on one day give `turning`; dates built from local date parts | met | Passed on re-run |
| AC-6 | Time passing alone changes nothing | "time passing alone changes nothing": `jest.setSystemTime` at 2026-06-03 and 2027-06-03, `turned` both times | met | Passed on re-run |
| AC-7 | One accessible leaf per phrase with testID and label | `src/App.test.tsx` "the list shows the leaf of each phrase": two leaves, testID, label 「淡い」/「色づき始め」, `accessible === true`, parent (the row View) not accessible | met | Passed on re-run; the row View in `src/App.tsx` has no `accessible` |
| AC-8 | One shape, three fills | `src/Leaf.test.tsx` "one shape, three fills": border color in all states, equal width, height, border width and four radii, the three fills | met | Passed on re-run |
| AC-9 | No counts in the list | "the list shows no counts": `/練習 \d+ 回/` and `/言えた \d+ 回/` absent after a saved 「言えた」 | met | Passed on re-run |
| AC-10 | End of practice lists the leaves that rose | "the end of practice lists the leaves that turned": one phrase said, one missed 3 times; exactly one `leaf-turning`, both sentences of the said phrase, none of the missed one, no 「おつかれさまでした」 | met | Passed on re-run |
| AC-11 | No leaf rose: 「今日も口に出した。」 | "the end of practice with no leaf turned": message shown; heading, 「おつかれさまでした」 and all leaf testIDs absent | met | Passed on re-run |
| AC-12 | A failed save does not count | "a failed save does not turn a leaf": save rejected, 「次へ」; not listed, list stays `leaf-pale` | met | Passed on re-run |
| AC-13 | 「一覧に戻る」 returns to the list with new states | "the list shows the new state after practice": `leaf-turning`, no `leaf-pale` | met | Passed on re-run |
| AC-14 | New tagline, old one gone | The test checks presence of the new tagline and absence of the old | met | Passed on re-run; `smoke-top.png` |
| AC-15 | Colors of 「答えを見る」, the bar and 「一覧に戻る」 | `src/Practice.test.tsx` "the other practice buttons and the bar use the agreed colors": `time-left-fill` background; 「答えを見る」 background, border, text color, border width equal to 「言えなかった」 and above 0; 「一覧に戻る」 background and white text (end screen is drawn in `Practice.tsx`) | met | Passed on re-run |
| AC-16 | On the app: end of practice and `leaf-turning` survive a restart | `e2e/attempts.yaml`: waits for 「今日、色づいた葉」, asserts `Hello-en`, takes `007-end`, asserts `leaf-turning`, takes `007-list`, restarts the app, asserts `leaf-turning` again | met | `verify.log`: `[Passed] attempts`; `007-end.png`, `007-list.png` |
| AC-17 | On the app: a new phrase is `leaf-pale` | `e2e/register.yaml` adds `assertVisible: id: 'leaf-pale'` | met | `[Passed] register`; `004-list.png` |
| AC-18 | On the app: new tagline | `e2e/smoke.yaml` assertion changed | met | `[Passed] smoke`; `smoke-top.png` |
| AC-19 | `src/storage/` unchanged, no new dependency | `git diff --stat 563bfd3 -- src/storage package.json package-lock.json` | met | Prints nothing (merge base = origin/main = 563bfd3) |

result.json head is `58d07f3` (the current HEAD), `ok: true`, `exit_code: 0`, nothing uncommitted. `verify.log` shows lint, type check, 49/49 unit tests and 4/4 Maestro flows passing. It does not list test names, so the verifier re-ran the unit tests: 49 pass, every named test exists, no `.skip`/`.only`.

## Files touched

- Added: `src/leafState.ts`, `src/Leaf.tsx`, `src/leaf.test.ts`, `src/Leaf.test.tsx`
- Changed: `src/App.tsx`, `src/Practice.tsx`, `src/App.test.tsx`, `src/Practice.test.tsx`, `e2e/attempts.yaml`, `e2e/register.yaml`, `e2e/smoke.yaml`
- Changes not in the spec: no. One extra unit test, "the end of practice lists only the phrases whose state rose" in `src/Practice.test.tsx`, covers an already `turned` phrase not being listed
- Changes to tests or verification settings: tests yes, verification settings no. The count-based tests and 「おつかれさまでした」 checks were rewritten to the leaf state, as the spec's Notes ask. `.koba/`, `.claude/`, lint, Jest and TS config, `package.json` and `src/storage/` are unchanged

## Screenshots

![End of practice: 「今日、色づいた葉」 with the turning leaf](007-end.png)

![List with a turning leaf](007-list.png)

![List with a newly registered (pale) leaf](004-list.png)

![Top screen with the new tagline](smoke-top.png)

![Answer revealed (spec 004 flow)](004-revealed.png)

![Answer revealed (spec 006 flow)](006-revealed.png)

## Verifier's findings

- Weak tests: no serious problems
  - Minor: AC-7's "not grouped" check looks only at the leaf's direct parent, not all ancestors. Today the leaf is a direct child of the row, so it covers the criterion
  - Minor: in "a phrase that was said does not come back" (`src/Practice.test.tsx`), `queryByText('おはよう')` is null was changed to `getAllByText('Good morning')` length 1, because the end screen now lists the phrase. The new form is fair
- Points that could not be checked from the evidence: test names are not in `verify.log`; checked by re-running the unit tests
- Conditional instructions in the spec: AC-15 allows the 「一覧に戻る」 part in `src/App.test.tsx` if the end of practice is drawn there. It is drawn in `src/Practice.tsx` and tested in `src/Practice.test.tsx`, which is consistent. No other conditional instructions; no record needed
- Project testing rules: no conflicts (E2E asserts only states that stay until the user acts; no device clock changes; time-dependent unit tests use fake timers; no double press on a removed element)

## Things for a human to check

- Whether the shape reads as a leaf: `004-list.png` (pale), `007-list.png` (turning), `007-end.png`
- `src/Practice.tsx` stamps each successful save with its own `new Date()` when the save resolves, not the time stored by the gateway. A save resolving just after midnight could put the result on a different day than the stored attempt. Only the end screen is affected; the list uses the stored attempts. Not covered by any criterion
- `Practice` freezes the `attempts` passed in at mount (`useState(attempts)`). If a save from an earlier practice quit with 「やめる」 resolves during a new practice, the end screen compares against slightly old data. Edge case, no criterion covers it
