# Work item 005: Show whether the practice result was saved

## Request

When the user marks 「言えた」 or 「言えなかった」, the screen says 「記録しました」 only after the result is really saved. If saving fails, the screen says so and offers to try again. A result that was saved is counted in the list even when the user leaves practice right after marking.

## Requirements served

R-3 in [docs/requirements.md](../docs/requirements.md), and the gap listed there: "A failed save of a practice result shows nothing on screen".

## Background

Today the practice screen shows 「記録しました」 as soon as a mark button is pressed, without waiting for the save, and ignores a failure. Two things follow: a result can be lost with the screen saying it was recorded, and the list can be read before the last save has finished, so the newest count is missing until the app is started again. Both were reported by the verifier (spec 003 and spec 004) and left as homework.

## What is already decided

- Practice comes first: a failed or slow save never stops the user from going on to the next phrase or ending practice
- The data shapes and `src/storage/` do not change
- The flow and the words of specs 002 to 004 stay, apart from what this item adds
- A failure cannot be caused from an E2E flow on the Release build, so the failure path is checked in unit tests only
