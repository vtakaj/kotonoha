# Evidence: spec 164 質問に答える names its scene in Japanese and says 英語で答えよう

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0-21-ge9d8deb
- Date and time: 2026-12-27T00:30:57Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/164-answer-scene-in-japanese.patch`, and the patch-id of `git diff origin/main...HEAD -- src` compared with the patch's | met | The reverse check passed. Both patch-ids are `5b3f02eb6ed4c4d7f2013191cca7725abf2ad9ef`, the id the spec gives. |
| AC-2 | The four new tests pass | The four named tests: where they are, what they assert, and whether they pass | met (on the verifier's re-run) | The evidence folder has no `ac2.txt` or `ac2-names.txt`. The verifier ran the spec's jest command with output to its scratchpad: exit 0, `Tests: 536 skipped, 4 passed`, and each of the four names is listed `passed`. They also run inside the full suite in `verify.log` (960 passed). Each test compares literal expected values: the five Japanese names, `英語で答えよう`, the `SCENE_COLOURS` and sticker colours, heavy 24 / heavy 18, 12×12 with `PILL`, `maxFontSizeMultiplier` undefined, and the order in the tree. |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Only the seven `src/` files in Scope changed. The spec and work-item files were already merged into main (#690), so they do not show in this diff, which still fits the "only" rule. `git status` shows only `.koba/evidence/164/` as untracked. |
| AC-4 | The new tests catch each of the six breaks | Steps 2 to 7 of "Breaking the app" | met (on the verifier's re-run) | The evidence folder has no `ac4.txt`. The verifier ran each step on a copy of the repository in its scratchpad, so the working tree was not touched. Every step matched the spec. Step 2: 10 changed lines (5+5), 4 failed. Step 3: 1+1, 2 failed (tests 2 and 4). Step 4: 1+1, 1 failed (test 3). Step 5: 1+1, 1 failed (test 3). Step 6: 1+1, 1 failed (test 3). Step 7: 2+2, 1 failed (test 2). Afterwards the three source files were byte-identical to HEAD again. |
| AC-5 | The checks pass, and the tests are 4 more | `verify.log` against `baseline.txt` | met | The baseline ran on main 71b3375 with exit 0: `Tests: 956 passed, 956 total`. `verify.log` has lint, type check and unit tests passing with `Tests: 960 passed, 960 total`, which is 4 more. `result.json` gives `ok: true`, `exit_code: 0`, and `head` 6a16804, which is HEAD. |

## Files touched

- Changed: `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`, `src/SceneSay.test.tsx`, `src/SceneSay.tsx`, `src/sceneQuestions.test.ts`, `src/sceneQuestions.ts`
- Changes not in the spec: no (the diff is exactly the patch, as AC-1 shows)
- Changes to tests or verification settings: tests yes, verification settings no. `.koba/verify.sh`, `.koba/config.json`, the lint settings and `package.json` are not changed. One existing test, "every scene has three to five English questions, a label and a look", lost its checks for the English labels and for "no Japanese in the label"; the spec names that change, and the new test 1 now checks the five Japanese names exactly. The `FIXED` lists gained `SAY_HEADING` and the five scene names, as the spec says. Nothing else was relaxed.

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests:
  - `src/App.test.tsx`, spec 164 test: `expect(chips.has(name))` only checks that the shown name belongs to some chip, not to the question's own scene. The following ring-colour check limits the risk, and test 2 in `src/SceneSay.test.tsx` checks the right name for each scene exactly.
  - `src/App.test.tsx`, spec 164 test: `expect(seen.size).toBeGreaterThan(1)` is loose. It is a side check, not the criterion.
  - `src/Practice.test.tsx`, spec 164 test: it covers two of the five scenes, as the spec chose. Step 5 of AC-4 shows that the second scene is needed to catch a wrong dot colour.
- Points that could not be checked from the evidence: `ac2.txt`, `ac2-names.txt` and `ac4.txt` are not in the evidence folder; AC-2 and AC-4 are met on the verifier's own re-run.
- Conditional instructions in the spec ("Before this spec"): on `origin/main` (71b3375) both `grep -c` print `1`, so spec 163 is merged. The patch-id match shows the patch applied unchanged, so the "apply" branch was taken and no record was needed. `.koba/log/` does not exist, which is consistent with no fallback being taken. No evidence file shows that the checks were run before the patch was applied; the outcome is the same either way.
- Conflicts with the project's testing rules: none. No E2E flow or screenshot is asked for; `render` is awaited everywhere; no test presses a button whose first press removes it.

## Things for a human to check

- From the spec's `human_check`, on the iOS simulator or an iPhone (development or Release build) with the chunk set on:
  1. 質問に答える from home: for each question, the white disc with its ring in the colour of the scene, under it the Japanese name of the scene (会議で, 進み具合を伝える, 考えを伝える, 雑談で or 旅行で) and no English name, then 「英語で答えよう」, then the English question.
  2. 型をえらぶ, same scene: its chip has the same colour as the ring of (1) and the same name.
  3. 練習する on home, step 質問に答える of the ladder: the pink pill 質問に答える, under it a small dot in the colour of the scene with its Japanese name, then 「英語で答えよう」 and the question. Step 続きを言う shows no scene and 「自分の言葉で続けよう」 as before.
  4. On the step of the scene 進み具合を伝える, its dot is the same pink as the pill 質問に答える (progress = `sticker3`, `PRACTICE_COLOURS.say` = `sticker3`): decide whether that is acceptable.
  5. With VoiceOver on, the name of the scene and 「英語で答えよう」 are read as text before the question.
  6. At the largest accessibility text size, the name of the scene and 「英語で答えよう」 grow with the text, the question stays reachable by scrolling, and やめる and the marks stay in place.
  7. Whether the wording, the place of the line, the dot of the ladder, and what the spec's "Decisions for a human" leaves to the owner are acceptable.
- AC-2 and AC-4 are marked met only because the verifier re-ran them; the output files the spec's procedures name (`ac2.txt`, `ac2-names.txt`, `ac4.txt`) were not saved in the evidence folder.

## Follow-ups

- The koba run for spec 164 did not save the AC-2 and AC-4 outputs (`ac2.txt`, `ac2-names.txt`, `ac4.txt`) in `.koba/evidence/164/`. The run should produce them so the verifier does not have to re-run the mutations.
- `src/App.test.tsx`, spec 164 test: check that each shown scene name is the name of that question's own scene (look the question up in `SCENE_QUESTIONS`), not just any chip's name.
