# Evidence: spec 018 correct and remove a registered phrase

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`src/storage/phraseRepository.ts`, `src/storage/phraseRepository.test.ts` match the rule `src/storage/**`: two new repository methods, `update` and `remove`)
- koba version: v0.10.2
- Date and time: 2026-12-13T10:16:31.440Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `update` saves the trimmed sentences and nothing else, in place | `src/storage/phraseRepository.test.ts` "a phrase is updated in place" | met | Three phrases. `update(b.id, {' あ ', ' a '})`, then the whole list is compared to `[c, {...b, native:'あ', target:'a'}, a]`: id, languages, createdAt, place, and the other two unchanged. Passed in verify.log (176/176) and on the verifier's re-run |
| AC-2 | `remove` deletes the phrase and its results only | "a removed phrase takes its results with it" | met | The phrase list equals `['三','二']` and `attempts.list()` equals `[keptOk, keptNg]`. The test uses three phrases, not the two the criterion names (see Weak tests). Passed |
| AC-3 | `remove` is all or nothing | "a failed removal removes nothing" | met | The test database's `runAsync` throws on its 2nd call, and `runs === 2` is asserted. The existence check uses `getAllAsync`, so the 2nd `runAsync` call really is the second statement of the removal. Phrase list and both results equal what they were before. Passed |
| AC-4 | `update` and `remove` reject for an unknown `id` | "an unknown phrase is refused" | met | Both reject for `'missing'`, and both lists equal what they were before. Passed |
| AC-5 | The schema is unchanged | `git diff --name-only origin/main...HEAD -- src/storage/database.ts` | met | Printed nothing |
| AC-6 | Two 「直す」 outline buttons, one inside each card | `src/App.test.tsx` "each card has 直す" | met | 2 buttons, one inside each card; outline style; the card has no role and is not `accessible`; leaf and `phrase-native` found; tree order native < target < 直す. Passed |
| AC-7 | 「直す」 opens 「フレーズを直す」 for that phrase | "直す opens the phrase" | met | Header, both labels, both testIDs, both accessibility labels and the values of the second phrase; `expectButton` checks the kind and order of the three buttons; no card and no 練習する. Passed |
| AC-8 | Saving keeps the place and the leaf | "a corrected phrase keeps its place and its leaf" | met | `mockUpdateCalls` equals `[[id, {おはよう！, Morning!}]]` (exactly one call); card order unchanged; the card keeps `leaf-turning`. Passed |
| AC-9 | An empty field blocks saving | "both fields are needed to save" | met | Both cases tried (target empty, then native empty); `update` never called; the message is shown and disappears when a field changes. Passed |
| AC-10 | Closing saves nothing | "closing saves nothing" | met | After 閉じる the old sentences are shown and `update` was not called; reopening shows the saved values. Passed |
| AC-11 | Removing asks first | "removing asks first" | met | The two texts, the kinds and order of the two buttons, the three buttons hidden and the fields kept; 消さない brings them back; `remove` never called. Passed |
| AC-12 | Removing takes the phrase off the list | "a removed phrase leaves the list", "removing the last phrase" | met | `remove` called once with the right id and the other phrase stays; with the last phrase removed, 最初の1枚から。 is shown and 練習する is not. Both passed |
| AC-13 | Failures keep the screen and show a message | "a failed save of a correction", "a failed removal" | met | The screen stays, typed values kept, message shown; the question stays, and after 消さない and 閉じる the phrase is still listed. Both passed |
| AC-14 | One press counts | "two presses save once", "two presses remove once" | met | Both use `pressTwice` (`src/App.test.tsx` lines 555-561), which calls the press handler twice inside one `act`, as the project's rule asks; each asserts exactly 1 call. Both passed |
| AC-15 | The look of 「フレーズを直す」 | "the look of フレーズを直す" | met | `rootBackground`, `expectEveryTextThemed`, and the background, border width and radius of both fields, before and after the question. Passed |
| AC-16 | On the app, a correction persists | `e2e/edit.yaml`, screenshots | met | Each step of the flow matches the criterion; verify.log shows `[Passed] edit`; `018-home.png` shows the card with 直す; `018-edit.png` shows the edit screen with Hello-ja / Hello-en and the three buttons |
| AC-17 | On the app, a removal persists | `e2e/edit.yaml`, `018-confirm.png` | met | Each step matches, including both restarts; the screenshot shows the question, the warning text, 消さない (primary, yellow) and 消す (secondary) |
| AC-18 | Earlier flows pass unchanged | verify.log, `git diff --name-only origin/main...HEAD -- e2e` | met | All 9 flows passed; the diff lists only `e2e/edit.yaml` |
| AC-19 | No direct database use from the screen, no new dependency | `src/storage/boundary.test.ts`, `git diff` of package.json, package-lock.json, app.json | met | Passed on the verifier's re-run; the diff prints nothing |

The evidence matches the current commit: `result.json` names head `5b3de7a`, the same as HEAD, with no uncommitted changes.

## Files touched

- `e2e/edit.yaml` (added)
- `src/App.tsx`
- `src/App.test.tsx`
- `src/storage/phraseRepository.ts`
- `src/storage/phraseRepository.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: no. `.koba/`, `.claude/`, the lint, Jest and tsconfig settings, `package.json` and the earlier flows are unchanged. No existing test was edited; the test files only gained tests and mocks

## Screenshots

![Top screen with the 直す button on the card](018-home.png)

![The screen フレーズを直す](018-edit.png)

![The question before removing](018-confirm.png)

## Verifier's findings

- Weak tests
  - AC-2: the test sets up three phrases instead of the two in the criterion, and the third has no results. The assertions are exact, so this is a small difference in setup, not a looser check.
  - AC-4: `rejects.toThrow()` accepts any error, so an accidental TypeError would also pass. The checks that the lists are unchanged make up for it.
  - AC-13 "a failed removal": the injected failure happens before the real `remove` runs, so the screen test cannot show that the results survive. AC-3 covers that at the repository level.
- Points that could not be checked from the evidence: none
- Conditional instructions in the spec: none. The Notes are constraints, not conditions with a fallback. The flow taps 直す only while there is a single phrase, and every state it asserts stays until the user acts
- Conflicts with the project's testing rules: none. The "press twice" rule (record 2026-12-11-01) is followed in AC-14; nothing in the E2E flow depends on time; screens go through `src/storage/`, and `boundary.test.ts` passes

## Things for a human to check

- The 直す button on a card in `018-home.png`
- The screen フレーズを直す in `018-edit.png`
- The question before removing in `018-confirm.png`
- The words listed under "Decisions for a human" in the spec: 「直す」, 「フレーズを直す」, 「保存」, 「このフレーズを消す」, 「このフレーズを消しますか？」, 「練習の記録も消えます。元に戻せません。」, 「消す」, 「消さない」, 「保存できませんでした」, 「消せませんでした」
- That removing the results together with the phrase, with no undo, is what the owner wants
- This change touches `src/storage/` (two new methods: `update` and `remove`). By the project's rules it waits for human approval before merging; `result.json` marks it `human_review: true`

## Follow-ups

- AC-4 in `src/storage/phraseRepository.test.ts` ("an unknown phrase is refused"): assert the error message (`unknown phrase`) rather than any error, so an unrelated exception cannot pass the test.
- AC-2 in `src/storage/phraseRepository.test.ts` ("a removed phrase takes its results with it"): match the setup in the criterion (two phrases with two results each), or give the third phrase results too, so the test checks what the criterion describes.
