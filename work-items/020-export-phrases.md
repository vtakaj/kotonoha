# Work item 020: Write all phrases out as text

## Request

All phrases can be written out as text that the paste screen reads back (issue #58). Today a lost phone loses everything.

## Requirements served

- Purpose 1 in `docs/requirements.md` (thorough practice of output): the phrases a user gathered are the material of practice, and they exist on one device only
- Part of version 1.0 (issue #54), where the data stays on the device

## Background

Phrases are pasted in bulk on the screen 「まとめて足す」 (spec 012), which reads text in many shapes by splitting lines at separators and telling Japanese from English. There is no way to get the phrases out.

Issue #58 leaves one point for the spec: whether the saved results are part of the copy.

## What is already decided

By the owner:

1. The copy is text, and the paste screen reads it back (issue #58)
2. The owner reads the pull request of the work, not the spec
3. The E2E check is off the gate (2026-12-13): this work is checked by unit tests

Proposed here:

4. One line for each phrase: the native sentence, a tab, the target sentence. A spreadsheet reads the same text as two columns
5. The text is handed to the system's share sheet, from which it is copied, saved to a file or sent. No dependency is added
6. The results of practice are not part of the copy: the paste screen cannot read them, and the copy is for the phrases. After reading a copy back, every leaf starts pale
7. So that every phrase comes back as it was, the paste reader takes a line with exactly one tab as one pair, without splitting it further. Today a sentence that holds `:` or `(` would be cut there
8. A button 「書き出す」 at the end of the list on the top screen, shown when there is a phrase
9. The words: 「書き出す」, 「書き出せませんでした」

## Not in this work

- A copy of the results of practice, and a file format of its own
- Reading a copy back by itself (the user pastes it on 「まとめて足す」)
- Copies made by themselves, and copies in the cloud
