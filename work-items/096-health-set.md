# Work item 096: One more phrase set of the app, 体調が悪いとき

## Request

#407: the owner wants a set for the days the learner is not well, 体調が悪いとき, with ten candidates (English and Japanese). #411: two test-only follow-ups of spec 094: the screen tests should seed the new install through `prepareDatabase`, and the 会議 filter test should check the four cards left by id, not only their count.

## Decisions

1. The set is added as a set of the app with all ten candidates (none repeats a phrase of the app; checked in the spec), tag 日常 (owner's request on #407; the tag is the assistant's proposal, taken from the tags the sets already have).
2. It reaches new and existing devices through schema version 10, off (assistant's proposal, as the eight sets of spec 094): 練習する does not change until the learner turns it on.
3. It is a plain phrase set like the eight of 094. The eight sets, 型で言う, the scenes and the list screen do not change; the colour is `sticker2`, the next in the turn.
4. The follow-ups of #411 change tests only (`src/App.test.tsx`), and the existing tests that count rows, versions or sets change by the values listed in the spec.
