# Evidence: spec 163 型をえらぶ lets you pick a pattern

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`src/storage/settingsRepository.ts`, `src/storage/settingsRepository.test.ts` match `src/storage/**`: the change adds the settings row `patternScene`, which the spec lists as irreversible)
- koba version: v0.11.0-21-ge9d8deb
- Date and time: 2026-12-27T00:17:22Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/163-pick-a-pattern.patch` succeeded; `git diff origin/main...HEAD -- src design \| git patch-id --stable` compared with `git patch-id --stable < work-items/163-pick-a-pattern.patch` | met | Both give `f2b403e3cf865d91d4ee93ae4bff191298676731`, the id the spec names; the same id is the last line of `ac4.txt` (step 9) |
| AC-2 | The seven new tests pass | `ac2.txt`, `ac2-names.txt`, and the verifier's own re-run of the `-t "spec 163"` command | met | `ac2.txt`: `Tests: 543 skipped, 7 passed, 550 total`, no `failed`; all seven named tests are `passed` in `ac2-names.txt`; the re-run gave the same line. Each test compares expected values (pattern order `[third, ...rest]`, the exact label, `残り 10`, the stored row `['chat']` / `['']` / `['nowhere']`, the exact sticker colours, the exact bubble path and stroke, `onQuit`/`onClose` call counts) |
| AC-3 | Only files in Scope change | `git diff --name-only origin/main...HEAD` and `git status --short` | met | Only the 10 files in Scope changed; the spec and work-item files are already on main (#687); the only untracked folder is `.koba/evidence/163/`; nothing under `e2e/`, `docs/`, `.koba/`, `package.json` or the lint settings changed |
| AC-4 | Breaking the app fails the named tests | `ac4.txt`, steps 2 to 9 | met | Steps 2, 3, 4, 7, 8 each show `1 insertion(+), 1 deletion(-)`, step 6 shows 2 and 2. Failures match the spec: step 2 test 1, step 3 test 2, step 4 test 3, step 5 tests 1 and 3, step 6 the two changed icon tests with 0 passed, step 7 test 5, step 8 tests 2 and 4. Step 9 gives the AC-1 id, and the tree is clean apart from the evidence folder |
| AC-5 | The checks pass, and the tests are 7 more | `verify.log`, `baseline.txt`, `result.json` | met | Baseline at main 75099df (spec 162 merged): `Tests: 949 passed, 949 total`, exit 0. After the change: `Tests: 956 passed, 956 total`, `"ok": true`, `exit_code 0`: +7, with lint and the type check passing |

## Files touched

- `design/kit.js`, `src/App.tsx`, `src/Practice.tsx`, `src/Icon.tsx`, `src/theme.ts`, `src/storage/settingsRepository.ts`
- Tests: `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Icon.test.tsx`, `src/storage/settingsRepository.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: yes, only the ones the spec names. `.koba/verify.sh`, `.koba/config.json`, the lint settings and the jest config are unchanged. The nine changed existing tests are exactly those in the spec's table; none was renamed or removed. "one flat look on every screen" now checks the pattern rows with `expectTapped` instead of `expectFlat`, as the spec asks

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: test 1 builds the note and the `残り` value from the data (`chat.length`, `chat.length * 2`) rather than writing `5` and `10`. Not a real gap: test 3 and the changed spec 143 and 144 tests check the literal `次の5つの型（10問）を練習します`, and the existing spec 143 test fixes chat at five patterns.
- The spec admits two points have no test: a scene chosen before the `patternScene` read finishes wins, and a failed save is ignored. Neither is an acceptance criterion.
- Conditional instructions: "if `git apply --check` fails after spec 162, stop and write a record". Spec 162 was merged first (the baseline at 75099df has 949 = 942 + 7) and the patch applies unchanged (same patch id), so the success branch was taken; no record was needed. "Only the counts of AC-5 are taken from the new baseline": done, 956 against 949.
- Conflicts with the project's testing rules: none. No E2E flow or screenshot is asked for; the timed practice in test 1 uses Jest fake timers; in the `onQuit` test, `onQuit` is a mock, so `Practice` stays mounted and the later presses do check something.
- First round of the cross-check rejected because `ac4.txt`, `ac2.txt` and `ac2-names.txt` were missing; they were produced by running the spec's commands, and the second round passed. The code did not change between the rounds.

## Things for a human to check

This change adds the settings row `patternScene` (`src/storage/**`), which cannot be undone, so it needs a human's approval. The owner checks, on the iOS simulator or an iPhone with a development or Release build and the chunk set on:

1. 型をえらぶ shows each pattern as a card with a border and a ＞ that looks pressable, with the note 「次の5つの型（10問）を練習します」.
2. Choose 雑談で, press its third pattern: the practice starts on the card of that pattern with 「残り 10」, then the other four patterns in the order of the list.
3. やめる goes back to 型をえらぶ with 雑談で still chosen; 戻る goes home; opening 型をえらぶ again shows 雑談で chosen; after quitting the app completely from the app switcher and starting it again, 雑談で is still chosen.
4. On Android (if at hand), the system back during a practice of 型をえらぶ goes back to 型をえらぶ.
5. Saying the practice of 型をえらぶ to the end, ホームに戻る goes home.
6. On home, the tag icon on 型をえらぶ and the speech bubble on 質問に答える are readable at 20 points and not mistaken for フレーズ集 of the footer.
7. In 練習する, the pill of 続きを言う is green and the pill of 質問に答える pink, while 替えて言う stays yellow.
8. With VoiceOver on, a pattern is read as 「<pattern>、<meaning>。この型から練習する」 as a button.
9. At the largest accessibility text size, a pattern card grows with its text and the ＞ stays at its right.
10. Whether the wording, the icons, the colours and what "Decisions for a human" in the spec leaves to the owner are acceptable.

Also note: AC-5's literal "949 against 942" was written before spec 162 was merged; the actual counts are 956 against 949, still +7, as the spec's conditional allows.

## Follow-ups

None
