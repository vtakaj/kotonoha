# Work item 165: the ten Maestro flows follow the app as it is, and the test of spec 161 checks today's amount of its new install

## Request

The Maestro flows of `e2e/` had been broken since before spec 162: they looked for the main button of home by `'[0-9]+問.*練習する'`, but it reads 「練習する」 with no count (decision 011, item 7); and since spec 162 the first sentence of a new install waits under the two lines until 案内を閉じる (#684). The flows are made to follow the app as it is (the button, the lines, the count 「N / T」 of spec 161; specs 163 and 164 touch no flow), and run on the simulator. The verifier of spec 161 asked that its test check that today's amount of its WEDNESDAY new install is below `PRACTICE_SIZE` (#680); that is one line. Tests only: the app does not change.

## Decisions

1. Both issues go in one spec, written as approved (owner's instruction).
2. The main button is found by its test id `practise-button` (it already exists and `register.yaml` used it), not by its words, which change to 「もう少し練習する」 once today's amount is done; `default-set.yaml` and the end of `practice.yaml` also check the words 「練習する」 (assistant's choice).
3. The flows that practise tap `'案内を閉じる'` after the count and before the first wait for the answer; the second practice of `look.yaml` has no lines and no tap. `013-ask` of `look.yaml` is taken before the tap, so it shows the lines (assistant's choice).
4. Right after 練習する, the count at the top is asserted as VoiceOver reads it, 「T問中1問目」 (1 or 3: the practice has that many sentences). `default-set.yaml` asserts the plan of the hero, 「10問・約3分。10問で終わります」, where the old selector looked for a count (assistant's choice).
5. `edit.yaml`, `register.yaml` and `smoke.yaml` pass as they are and do not change. No flow is added for 型をえらぶ or 質問に答える; that is left to the owner.
6. The line of #680 counts today's amount with the functions `src/App.tsx` calls (`todayAmount`, `todayPattern`, `chunkPhrases`) and checks it is below `PRACTICE_SIZE` (7 against 10). It is one line, as asked; nothing else in `src/` changes. No test is added or removed: 960 tests before and after.
7. The flows stay off the gate (`.koba/verify.sh`, the owner's decision of 2026-12-13), and no workflow of `.github/workflows/` runs them; so their run is in `human_check` and "Seen when this spec was written", not an acceptance criterion. The static checks of AC-5 (no old selector, one 案内を閉じる in each flow that practises) are machine-checked.
8. The patch is made on the state of spec 164 (d2f24b2, spec 164 applied to 71b3375), which is merged first; it also applies on 71b3375. If it no longer applies, it is made again on the new `origin/main` and not merged by hand.
9. The weak assertion of `Hello-en` in `practice.yaml` (it passes while the answer is held, the hidden words being in the tree) is left as it was and named in Decisions for a human of the spec.
10. The change is kept as `work-items/165-e2e-follow-the-app.patch` (assistant's choice). `docs/` is not changed.

Refs #684, #680.
