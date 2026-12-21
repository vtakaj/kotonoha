# Evidence: spec 091 the phrase sets show the footer, with フレーズ集 as the tab shown

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-21T12:47:52Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | On the phrase sets: the header フレーズ集, no back arrow, the footer with フレーズ集 shown, the list above it | The test checks the header フレーズ集, that `back-button` and the button 戻る are absent, the tabbar role and style (`card`, 2-point `line` top border, `marginHorizontal: -24`), `expectTabShown('tab-sets')` (pill, border, icon stroke, label font and colour for all three tabs), `sets-list` `{flex: 1, gap: 16}`, that `sets-list` does not hold `tabbar`, and the tree order of `set-default` and `set-create` before `tabbar` | met | `src/App.test.tsx:5829`. The test is in verify.log (578/578 passed), and the verifier's own run of App.test.tsx passed 221/221 |
| AC-2 | From the phrase sets, ホーム and カレンダー go straight there | ホーム leads to `dashboard` with ホーム shown and the sets gone. カレンダー leads to `calendar` with カレンダー shown and the sets gone | met | Test "from the phrase sets, ホーム and カレンダー go straight there", passes |
| AC-3 | Moving between the three tabs shows the footer and the tab of each place | The test walks the exact route of the criterion. At each step it checks the place's testID, `tabbar`, and `expectTabShown`. It also presses フレーズ集 once first, which does no harm | met | Test "moving between the three tabs…", passes |
| AC-4 | Pressing フレーズ集 on the phrase sets keeps them and the chosen filter | With the tag 会議 chosen, the test checks the filter's selected state, the message 「会議」のフレーズ集 1つ, that `set-chunks-1` is hidden, and that neither dashboard nor calendar shows. It checks these before and after pressing フレーズ集 | met | Test "pressing フレーズ集 on the phrase sets leaves them as they are", passes |
| AC-5 | The contents of a set have no footer; their back arrow returns to the phrase sets | On the contents of a set: no `tabbar`, and `back-button` is present. Pressing it brings back `set-default`, removes the contents, and shows フレーズ集 | met | Test "the contents of a set have no footer…", passes |
| AC-6 | The Android back on the phrase sets goes to home | Back from the sets is handled (`true`) and goes to home with ホーム shown. The same holds when the sets were opened from the calendar. On home, `pressBack()` returns `false` | met | Test "the Android back on the phrase sets goes to home…", passes. Code: `setTab('home')` at `src/App.tsx:547` |
| AC-7 | The back arrow is gone from the phrase sets, and the look of the footer is not changed | `git grep` for `back-button` or `onBack` in `src/PhraseSets.tsx` prints nothing. The App.tsx hunks are at lines 547, 820, 1341, 1346 and 1514, and `const tabs = StyleSheet.create({` starts at 1370 and is untouched. "the footer has ホーム, カレンダー and フレーズ集, with ホーム shown" (line 5466) is in no hunk | met | Commands run by the verifier |
| AC-8 | The existing tests listed change only as described; every other existing test passes unchanged | Every hunk in `git diff -U0 origin/main...HEAD -- src/App.test.tsx` maps to a place the spec allows: `goHome`, "back from the phrase sets", "the book opens…", "turning a set off and on" ×2, "nothing to practise…", "自分のフレーズ off" ×2, "自分のフレーズ off, the app's phrases on", "turning a set of one's own off", "no screen shows kotonoha" (second press only), "home has no 復習する…", the renamed footer-not-shown test, the renamed calendar test, "pressing a day chooses it…", and the new describe. Each changed test does what the spec says | met | One small placement mismatch: the new describe is not at the very end of "the footer and the calendar". The test "the Android back on the calendar…" (line 5922) still follows it. No hunk lies outside the allowed places |
| AC-9 | Nothing else changes | `git diff --name-only origin/main...HEAD` lists only `src/App.test.tsx`, `src/App.tsx` and `src/PhraseSets.tsx`. The spec and work item were already merged to main (b0eb12c = origin/main) | met | Command output |
| AC-10 | The checks pass | verify.log shows lint, type check, and 35 suites / 578 tests passed, with E2E skipped (off the gate per CLAUDE.md). result.json has `ok: true` and head 4f74db5, which matches HEAD. The verifier's re-run of lint, typecheck and App.test.tsx passed | met | `.koba/evidence/091/verify.log`, `.koba/evidence/091/result.json` |

## Files touched

- Changed: `src/App.tsx`, `src/PhraseSets.tsx`, `src/App.test.tsx`
- Changes not in the spec: no. The code changes match "The changes" 1–6, including the root getting `styles.screen` and the make-a-set sheet staying rendered over everything
- Changes to tests or verification settings: no weakening. `.koba/verify.sh`, `.koba/config.json` and the lint settings are unchanged, and no tests are skipped or narrowed. Every existing assertion that was changed was replaced with one that is equal or stronger (for example, "back from the phrase sets" now asserts that `back-button` is absent)

## Screenshots

None. E2E is off the gate and the spec asks for no screenshot.

## Verifier's findings

- Weak tests: none that block. The AC-5 test checks only that `back-button` exists, not its role or label; the criterion does not ask for more
- Points that could not be checked from the evidence: the `human_check` items, which need an iPhone
- Conditional instructions in the spec: none. The prototype note is a statement, not an instruction
- Conflicts with the project's testing rules: none. No criterion asks for E2E or a screenshot; the time-dependent part uses `setNow`; no test repeats a press on an element that the first press removes

## Things for a human to check

From `human_check`, on a 375 x 812 iPhone:

- The footer sits at the foot of the phrase sets, above the home indicator, as on home and the calendar
- フレーズ集 has the yellow pill
- The title フレーズ集 stays centred, with no back arrow
- Moving between ホーム, カレンダー and フレーズ集 feels like moving between places of the same level
- With every set in (and a set of one's own), nothing the learner needs is hidden under the footer (the list does not scroll, as today)

## Follow-ups

- AC-8 (spec 091): in `src/App.test.tsx`, the describe "the footer on the phrase sets" sits before the test "the Android back on the calendar goes to home, and on home is left to the system", not at the end of "the footer and the calendar" as the spec says. Move it, or relax the wording in future specs.
