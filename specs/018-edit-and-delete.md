---
id: 018
title: Correct and remove a registered phrase
status: done              # draft / approved / done (only a human can set approved)
work_item: work-items/018-edit-and-delete.md
irreversible: [removing a phrase deletes it and its saved results from the device with no undo, two new methods in src/storage (update and remove) that the screens call]         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
issues: [55]             # numbers of the issues this spec resolves. The pull request closes them when it is merged
human_check: [the button 直す on a card in 018-home.png, the screen フレーズを直す in 018-edit.png, the question before removing in 018-confirm.png, the words listed under Decisions for a human, that removing the results together with the phrase is what the owner wants]
---

## Purpose

The user corrects a typing mistake in a registered phrase, and removes a phrase that is no longer wanted.

## Scope

- In scope: a button on each card of the top screen; the screen 「フレーズを直す」; two methods of the phrase repository
- Out of scope: undo, removing several phrases at once, correcting from inside practice, a check for duplicates after a correction, `docs/requirements.md`. The database schema does not change (`SCHEMA_VERSION` stays 1)

## Rules

1. **The button.** Each card of the top screen (`phrase-card`) has an outline button with the label and accessibility label 「直す」, after the two sentences. The card itself is not a button and is not `accessible`, so that its leaf and its two sentences stay elements of their own
2. **The screen.** 「直す」 opens the screen 「フレーズを直す」 (the header) for that phrase: the label 「母国語」 and a text field (testID `edit-native-input`, accessibility label 「母国語」) holding the native sentence; the label 「学習中の言語」 and a text field (testID `edit-target-input`, accessibility label 「学習中の言語」) holding the target sentence; then the buttons 「保存」 (primary), 「このフレーズを消す」 (outline) and 「閉じる」 (outline)
3. **Saving.** 「保存」 with both fields non-empty after trimming saves the two trimmed sentences and shows the top screen with the list read again. Nothing else of the phrase changes: its `id`, `nativeLang`, `targetLang`, `createdAt`, its place in the list, its results and its leaf. With a field empty after trimming nothing is saved, the screen stays and shows 「両方の欄を入力してください」; the text goes away when a field is changed
4. **Closing.** 「閉じる」 shows the top screen and saves nothing. Opening the screen again shows the saved sentences, not what was typed before
5. **Asking.** 「このフレーズを消す」 removes nothing. It replaces the three buttons with the texts 「このフレーズを消しますか？」 and 「練習の記録も消えます。元に戻せません。」 and the buttons 「消さない」 (primary) and 「消す」 (secondary), in that order. The text fields stay. 「消さない」 brings the three buttons back and removes nothing
6. **Removing.** 「消す」 removes the phrase and every result saved for it, and shows the top screen with the list read again. The results of other phrases stay
7. **Failures.** When saving fails, the screen stays with what was typed and shows 「保存できませんでした」. When removing fails, the screen stays on the question and shows 「消せませんでした」, and the phrase and its results are all still there. A second press of 「保存」 or of 「消す」 before the first has finished does nothing
8. **The repository.** `phraseRepository` gets `update(id, { native, target })`, which trims and saves the two sentences of that phrase and nothing else, and `remove(id)`, which deletes the phrase and its results inside one transaction, as `addMany` does: when a statement fails, neither the phrase nor any result is gone. Both reject for an `id` that is not there, and change nothing
9. **The look** is that of spec 013: the text fields as on the registration screen, every text with a colour of the palette and a typeface of `fonts`, the buttons of their kind

## Acceptance criteria

`e2e/edit.yaml` types ASCII only, as `e2e/register.yaml` does.

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `update` saves the trimmed sentences and nothing else: after `update(id, { native: ' あ ', target: ' a ' })` the list has the phrase with `native` 「あ」 and `target` `a`, with the `id`, `nativeLang`, `targetLang` and `createdAt` it had, at the same place among three phrases; the other two are unchanged | `src/storage/phraseRepository.test.ts`: "a phrase is updated in place" |
| AC-2 | `remove` deletes the phrase and its results only: with two phrases that have two results each, after `remove` of the first, `phrases.list()` holds the second only and `attempts.list()` holds the two results of the second only | `src/storage/phraseRepository.test.ts`: "a removed phrase takes its results with it" |
| AC-3 | `remove` is all or nothing: with a database whose `runAsync` throws on the second statement of the removal, `remove` rejects, and afterwards the phrase and both of its results are still listed | `src/storage/phraseRepository.test.ts`: "a failed removal removes nothing" (the failing database is built as in "a failed save keeps none of the batch") |
| AC-4 | `update` and `remove` reject for an unknown `id`, and the lists of phrases and results are as before | `src/storage/phraseRepository.test.ts`: "an unknown phrase is refused" |
| AC-5 | The schema is unchanged | `git diff --name-only origin/main...HEAD -- src/storage/database.ts` prints nothing |
| AC-6 | The top screen with two phrases shows two buttons 「直す」 of the kind outline, one inside each `phrase-card`, after the two sentences in the order of the rendered tree; the card has no `accessibilityRole` and is not `accessible`; the leaf, `phrase-native` and the target sentence of each card are found as before | `src/App.test.tsx`: "each card has 直す" |
| AC-7 | Pressing 「直す」 of the second card opens the screen of rule 2 for the second phrase: the header 「フレーズを直す」, the visible labels 「母国語」 and 「学習中の言語」, the two fields with the testIDs, accessibility labels and values of rule 2, and the three buttons of their kinds. The list and 「練習する」 are not shown | `src/App.test.tsx`: "直す opens the phrase" |
| AC-8 | Saving: with the fields changed to ` おはよう！ ` and ` Morning! `, 「保存」 calls `update` once with the phrase's `id` and the two sentences, and the top screen shows 「おはよう！」 and `Morning!` in the same card position, with the leaf the phrase had (a phrase with results that make it 色づき始め keeps `leaf-turning`) | `src/App.test.tsx`: "a corrected phrase keeps its place and its leaf" |
| AC-9 | An empty field: with the target field holding spaces only, and again with the native field holding spaces only, 「保存」 does not call `update`, the screen stays and shows 「両方の欄を入力してください」; changing a field removes the text | `src/App.test.tsx`: "both fields are needed to save" |
| AC-10 | Closing: after typing in a field, 「閉じる」 shows the top screen with the old sentences and `update` is not called; 「直す」 again shows the saved sentences in the fields | `src/App.test.tsx`: "closing saves nothing" |
| AC-11 | Asking: 「このフレーズを消す」 does not call `remove`; the two texts and the two buttons of rule 5 are shown, 「消さない」 before 「消す」, of the kinds primary and secondary; 「保存」, 「このフレーズを消す」 and 「閉じる」 are not shown; the two fields are. 「消さない」 brings the three buttons back, the two texts are gone, and `remove` is not called | `src/App.test.tsx`: "removing asks first" |
| AC-12 | Removing: 「消す」 calls `remove` once with the phrase's `id`; the top screen is shown without the phrase and with the other. With the only phrase removed, the top screen shows 「最初の1枚から。」 and no 「練習する」 | `src/App.test.tsx`: "a removed phrase leaves the list" and "removing the last phrase" |
| AC-13 | Failures: when `update` rejects, the screen stays, the fields hold what was typed and 「保存できませんでした」 is shown. When `remove` rejects, the question stays and 「消せませんでした」 is shown; after 「消さない」 and 「閉じる」 the top screen still lists the phrase | `src/App.test.tsx`: "a failed save of a correction" and "a failed removal" |
| AC-14 | One press counts: two presses of 「保存」 before the first save has finished call `update` once; two presses of 「消す」 before the removal has finished call `remove` once | `src/App.test.tsx`: "two presses save once" and "two presses remove once" (the press handler is called twice inside one `act`, before the re-render, as in "asks for one save per mark") |
| AC-15 | The look: on the screen 「フレーズを直す」, before and after 「このフレーズを消す」, every `Text` and `TextInput` has a colour of the palette and a typeface of `fonts`; the two fields have the background `card`, a border in `line` at least 2 wide and a `borderRadius` of at least 12; the root background is `ground` | `src/App.test.tsx`: "the look of フレーズを直す" (it uses `expectEveryTextThemed`, `expectButton` and `rootBackground`) |
| AC-16 | On the app, a phrase is corrected and it stays corrected: `e2e/edit.yaml` registers `Hello-ja` / `Hello-en`, takes the screenshot `018-home` on the top screen, taps 「直す」, asserts 「フレーズを直す」 and takes `018-edit`, erases the target field and types `Hi-en`, taps 「保存」, asserts `Hi-en` visible and `Hello-en` not visible, stops and launches the app again, and asserts `Hi-en` | `e2e/edit.yaml` passes; the two screenshots are in the evidence folder |
| AC-17 | On the app, a phrase is removed and it stays removed: the same flow then taps 「直す」 and 「このフレーズを消す」, asserts 「このフレーズを消しますか？」 and takes `018-confirm`, taps 「消さない」 and asserts 「保存」, taps 「このフレーズを消す」 and 「消す」, asserts 「最初の1枚から。」 and `Hello-ja` not visible, stops and launches the app again, and asserts 「最初の1枚から。」 | `e2e/edit.yaml` passes; the screenshot is in the evidence folder |
| AC-18 | The flows of earlier specs pass unchanged | `e2e/smoke.yaml`, `e2e/register.yaml`, `e2e/attempts.yaml`, `e2e/practice.yaml`, `e2e/paste.yaml`, `e2e/look.yaml`, `e2e/hint.yaml` and `e2e/chunk.yaml` pass; `git diff --name-only origin/main...HEAD -- e2e` prints `e2e/edit.yaml` and nothing else |
| AC-19 | The screen does not use the database directly, as before, and no dependency is added | `src/storage/boundary.test.ts` passes; `git diff --name-only origin/main...HEAD -- package.json package-lock.json app.json` prints nothing |

## Notes

- Every state the flow asserts or captures stays until the user acts: nothing in this spec is timed
- Maestro's `hideKeyboard` taps the middle of the screen (see the comments in `src/App.tsx` and `e2e/register.yaml`). Lay out 「フレーズを直す」 so that no button is there while the keyboard is up, as the registration screen does
- With several phrases the text 「直す」 is on the screen more than once; the flow has one phrase when it taps it
- The commands of AC-5, AC-18 and AC-19 use no variable, pipe or redirect

## Decisions for a human

The owner reads the pull request of the work and decides there. These are proposals of the spec's author:

- **Removing takes the results with it**, and there is no undo. The alternative, keeping the results of a removed phrase, leaves data that is shown nowhere
- **Correcting keeps the results and the leaf.** The alternative, starting the phrase over after a correction, would punish fixing a typing mistake
- **One question before removing**, on the screen itself and not in a system dialog, with 「消さない」 as the prominent button
- **A button 「直す」 on every card**, not a tap on the card: a card that is a button would hide its leaf and sentences from the accessibility tree and from the E2E flows
- **The words**: 「直す」, 「フレーズを直す」, 「保存」, 「このフレーズを消す」, 「このフレーズを消しますか？」, 「練習の記録も消えます。元に戻せません。」, 「消す」, 「消さない」, 「保存できませんでした」, 「消せませんでした」
- **No colour for danger.** The palette has none; 「消す」 is a secondary button
