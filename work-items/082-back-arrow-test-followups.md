# Work item 082: Test follow-ups of spec 075

## Request

Follow-up issue #324 (spec 075): the tests of the back arrow should check the arrow's icon, and that まとめて足す opens on the text step again after the arrow.

## Decisions

1. One test-only spec for both points, as both are in the describe "the back arrow on the screens under another" of `src/App.test.tsx`.
2. The icon is checked as the settings test does today (the width of `icon-back` and the stroke colour under it).
