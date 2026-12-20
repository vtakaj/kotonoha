# Work item 074: Closing まとめて足す

## Request

#306 (owner, found while making the wireframes of #297): closing まとめて足す returns to the contents. Check whether that is natural, and fix where it goes if needed.

## What we know

- まとめて足す is opened only from フレーズを足す. `openPaste` sets `registering` to `false`, so closing it falls through to the contents.
- Everywhere else, 閉じる and the Android back go to the screen before.
- After a successful save the contents are the right place: they show the new phrases.

## Decisions

1. 閉じる and the back go to フレーズを足す, with its fields as they were.
2. A successful save still goes to the contents.
