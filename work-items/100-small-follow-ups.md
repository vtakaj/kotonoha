# Work item 100: Two small follow-ups of specs 098 and 099

## Request

#426 (verifier of spec 099): the test "no 続きを言う without the chunk set" checks "only own phrases" on an empty database; it should add at least one own phrase first. #423 (verifier of spec 098): the screenshot `008-list` of `e2e/attempts.yaml` is now taken in 自分のフレーズ and could be renamed like 012-set and 013-set.

## Decisions

1. The own phrase is registered with the existing helper `addPhrase`, and the test asserts the 練習する button before the absence of 続きを言う, so the check is made on a home with a phrase on (assistant's choice).
2. `008-list` becomes `008-set` (assistant's choice, as 012-set and 013-set).
