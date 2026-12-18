# Evidence: spec 051 home becomes a dashboard

- Verification: passed (koba-verify exit code 0; lint, type check, unit tests 26 suites / 405 tests; E2E skipped, off the gate)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-18T13:37:37Z (verified at HEAD `5b9e7d9`)

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Leaves of the given phrases only; `gainThisWeek` counts this week, not before Monday | `src/dashboard.test.ts` "leaves" (phrase `x`, not in the given phrases, is not counted) and "gain this week" (Wed 2026-07-01; a: Mon+Tue counts, b: Thu+Fri before does not, c: Sun before + Mon counts, d: Sat+Sun before does not; expects `gainThisWeek` 2). Times are built as local dates. | met | Exact expected values, written independently of the code. Suite passes in verify.log and in the verifier's re-run. |
| AC-2 | `today` counts today's attempts and those `ok` | "today": attempts at 00:00, 09:00 and 18:00 today, plus 23:00 yesterday and 01:00 tomorrow; expects `{tries:3, said:2}`. | met | Exact values. Passes. |
| AC-3 | Streak current and longest | "streak": [-1,0,1]→3; [-2,-1,0]→3; [-2,-1]→0; a run of 5 on 21–25 June gives longest 5. | met | Exact `toEqual`. Passes. |
| AC-4 | 28 days, Monday three weeks back to this Sunday, `future` | "four weeks": 28 entries, first `2026-06-08`, last `2026-07-05`, 4 future dates listed by name, tries checked across 30 June / 1 July. | met | Exact values. Passes. |
| AC-5 | `patterns` distinct chunkIds and those turned | "patterns": `{said:2,total:3}`, and `{0,0}` with no patterns. | met | Exact values. Passes. |
| AC-6 | Home shows the dashboard panels in order, counts follow the seed | "the dashboard": panel order, no `phrase-card`, no 書き出す, no `add-button`; exact texts of `dash-leaves`, `dash-today`, `dash-streak` and `dash-weeks` (12, 回練習, 言えた 9回, current 3, longest 5, 今週 +1); a second database with nothing turned this week shows no `dash-gain`. | met | Exact lists of texts. `dash-patterns` is not in this seed. Its order is checked in "the look of the dashboard". Its "only these texts" is not checked (see Weak tests). |
| AC-7 | Sets that are off leave the leaves and patterns, still count in today/streak/cell | "the dashboard leaves out sets that are off": counts 1/0/29, the patterns panel is gone, 今日 1 comes only from the set that is off, streak 3, today's cell is labelled `7月1日 1回`. Clock set with fake timers. | met | Exact values. Passes. |
| AC-8 | The look of panels, cells and bars | "the look of the dashboard": panel style; leaf bar segments with flex 3/1/90 in the three colours; cells for 0, 1, 4, 5, 9 and 10 tries; today's border (3, accent); 4 transparent future cells; patterns bar width `3.125%`. | met | The no-phrase bar and the pattern set on with no phrase are checked in an extra test, "the look of the dashboard with nothing in it", not in the test the spec names. The behaviour is covered. |
| AC-9 | Cell labels; decorative leaves | "the dashboard reads aloud": exact labels, 4 future cells with no label and not accessible; the 3 leaves in the panel are hidden, with no label. | met | Passes. |
| AC-10 | `sets-button` opens the phrase sets; back returns | "the book opens the phrase sets": role, label, 56×56, `icon-book` 26; opens the sets; the back button returns to `dashboard`; the Android back returns true and then false on home. | met | Passes. |
| AC-11 | 型の練習 in `dash-patterns` | "型の練習 in the patterns panel": exactly one 型の練習, inside `dash-patterns`; pressing it shows the pattern card. The changed pattern tests pass. | met | Passes. |
| AC-12 | Settings has no `phrase-sets-row` | `git grep -n "phrase-sets-row" -- src` prints nothing. "the settings screen" checks `queryByText('フレーズ集')` is null. The `Settings.tsx` diff only removes the row, its props and their styles. | met | Re-run by the verifier. |
| AC-13 | End of practice says ホームに戻る and returns home | `Practice.tsx` label is ホームに戻る; the 8 listed tests in `Practice.test.tsx` changed; App tests press ホームに戻る and then wait for `dashboard` or 練習する. | met | Diff read; tests pass. |
| AC-14 | `Icon` draws `book` | `Icon.test.tsx` "book": both exact paths, plus stroke, width, caps and joins, no fill. | met | Passes. |
| AC-15 | Every text themed on home | "the dashboard looks themed" calls `expectEveryTextThemed()` with `dash-gain` and `dash-patterns` shown. Check A of spec 013 prints nothing (re-run by the verifier). | met | |
| AC-16 | Tests change only as listed, and pass | `npm run test` gives 405/405 (verify.log and the verifier's re-run). The test files changed are exactly the 4 allowed. The removed `test(` lines are exactly the seven listed. The whole diff of `src/App.test.tsx` was matched hunk by hunk against "Existing tests this spec changes". Line moves (for example "nothing is registered…", "the gear opens…", "no screen shows kotonoha") give the same net result as the listed edits. The removed `shownPhrases` and the `exportText` import served only the removed tests. | met | No change found outside the list. |
| AC-17 | Nothing outside the scope changes | `git diff --name-only origin/main...HEAD` lists only the allowed `src` files, the two decision files and `.koba/evidence/051/*`. | met | |
| AC-18 | Decision 008 records the two decisions | Both greps print lines 9 and 10, naming 「書き出す」 and 「型の練習」. Both "Not decided here" sections now hold only the daily goal. | met | |

## Files touched

- Changed or added (changed_files in result.json): `docs/decisions/008-home-dashboard-and-phrase-sets.md`, `docs/decisions/008-home-dashboard-and-phrase-sets.ja.md`, `src/App.tsx`, `src/App.test.tsx`, `src/Icon.tsx`, `src/Icon.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`, `src/Settings.tsx`, `src/dashboard.ts` (new), `src/dashboard.test.ts` (new)
- Changes not in the spec: no
- Changes to tests or verification settings: tests, yes, as the spec lists (seven tests removed whole, the listed helpers and tests changed, new tests added). Verification settings, no: `.koba/verify.sh`, `.koba/config.json`, `package.json`, `tsconfig.json` and the lint settings are unchanged.

## Screenshots

None. E2E is off the gate (decision of 2026-12-13); the screenshot of home is the operator's, attached to the pull request (`human_check`).

## Verifier's findings

- Weak tests
  - AC-6: the check that a panel holds only its own texts, with no title, is never made for `dash-patterns`. "the dashboard" seeds no pattern set. "型の練習 in the patterns panel" only checks that some texts are present.
  - AC-8: two parts of the criterion live in "the look of the dashboard with nothing in it", not in the test the spec names: the leaf bar all `leafPale` with no phrase, and no `dash-patterns` when the pattern set has no phrase. Both are covered, just in a different test.
  - `src/Icon.test.tsx` "book": the stroke, width and caps checks use `length > 0` instead of checking every part. The exact path checks carry the test.
  - "a failed share" (`src/App.test.tsx`): its name no longer matches what it checks. It only asserts that the share sheet is never called from home (the spec prescribes this change).
- Points that could not be checked from the evidence
  - The look on a device (no screenshot; see `human_check`).
- Conditional instructions in the spec
  - "A test added on the base after this spec was approved may get only the helper changes above": no test changed beyond the listed items and the helper changes, so the permission was not needed.
  - There are no "if X cannot be done, do Y and record it" instructions.
- The evidence folder mixes two runs. `run.md`, `run.json` and `merge.json` are from the first run at 13:22, which stopped with a reject (`merge.json` "blocked"). `result.json`, `verify.log`, this page and `verdict.json` are from this run at HEAD `5b9e7d9`. The stale `run.md` mentions a stop record at `.koba/log/2026-12-18-01.md` that belonged to that earlier run.
- Conflicts with the project's testing rules: none. Time-dependent figures use Jest fake timers and local dates; no E2E flow or screenshot is asked for.

## Things for a human to check

- On the simulator, home with some practice behind it (the operator attaches a screenshot in a comment on the pull request).
- The points under "Decisions for a human" in the spec: which figures count sets that are off, 「今週 +N」, the streak counting through yesterday, the calendar levels 1–4/5–9/10+, dropping 書き出す and placing 型の練習, and 「ホームに戻る」.
- The e2e flows that use the list on home are broken and out of scope; per the spec they are fixed in a follow-up.
- Do not read the stale `run.md` from the first run as this run's result.

## Follow-ups

- `src/App.tsx`: the dashboard's `now` is set only in `reload()`. If the app stays open past midnight, 今日, the streak and today's cell show stale values until the next reload.
- `src/App.test.tsx` "a failed share": rename it, or remove it, since 書き出す is gone and it now only checks that `Share.share` is never called from home.
- `src/App.test.tsx` "the dashboard" (AC-6): add a seed with the pattern set on, and check that `textsIn('dash-patterns')` holds only the count, 「 / N の型が言えた」 and 型の練習.
- `src/Icon.test.tsx` "book": check stroke, width, caps and joins on every drawn part, not `length > 0`.
