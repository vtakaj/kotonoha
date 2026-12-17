# Work item 042: The app is called Hitokotome

## Request

- #160: several apps are called KOTONOHA; rename the app. The owner decided on 「Hitokotome」 (comment on #160, 2026-12-17).

## What we know

- `app.json` `expo.name` is the display name on iOS and Android and the name of the generated Xcode workspace.
- The bundle identifier and package `com.vtakaj.kotonoha` are registered with TestFlight and Play; changing them makes a new app.
- The header text and the smoke flow show the name.

## Decisions

1. Change the shown name only; keep the identifiers, the slug and the database name.
2. Update the release steps for the new workspace name.
