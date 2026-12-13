# Work item 018: Correct and remove a registered phrase

## Request

A registered phrase can be corrected and removed (issue #55). Today a typing mistake stays for good.

## Requirements served

- Purpose 1 in `docs/requirements.md` (thorough practice of output): a phrase with a mistake in it is practised wrong, and a phrase no longer wanted takes practice time
- The request is not in `docs/requirements.md` yet (it lists editing and deleting as left out of specs 001 to 003); it is part of version 1.0 (issue #54)

## Background

Phrases are registered one at a time (spec 009) or pasted in bulk (spec 012). The top screen lists them as cards (spec 013). Results of practice are saved for each phrase (spec 003) and decide its leaf (spec 007).

Issue #55 leaves two points for the spec: what happens to the saved results of a removed phrase, and whether removing asks for confirmation.

## What is already decided

By the owner:

1. A phrase can be corrected and removed (issue #55)
2. The owner reads the pull request of the work, not the spec: the choices below are approved or turned down there

Proposed here:

3. Each card of the top screen gets a small button 「直す」, which opens a screen 「フレーズを直す」 with the two sentences in text fields
4. Correcting keeps everything else of the phrase: its place in the list, its results and so its leaf. A corrected typing mistake does not start the phrase over
5. Removing asks once, on the same screen, and says that the results go too. There is no undo
6. Removing a phrase removes its results with it, in one step: results of a phrase that no longer exists would be shown nowhere and could not be removed later
7. The words on the screen: 「直す」, 「フレーズを直す」, 「保存」, 「このフレーズを消す」, 「このフレーズを消しますか？」, 「練習の記録も消えます。元に戻せません。」, 「消す」, 「消さない」, 「保存できませんでした」, 「消せませんでした」

## Not in this work

- Undo, a trash, and removing several phrases at once
- Correcting a phrase from inside practice
- A check for a phrase that equals another after the correction
- Bringing `docs/requirements.md` up to date (issue #61)
