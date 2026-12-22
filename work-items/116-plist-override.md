# Work item 116: plist held at 5.0.1 or later

## Request

#474: hold `plist` at 5.0.1 or later with `overrides`, before release 0.13.0 (the owner's decision on the issue).

## Decisions

1. `overrides` rather than a parent update: `xcode` 4.0.0 and `simple-plist` 1.3.1 are the latest, and `simple-plist` asks for `plist ^3.0.5` (assistant's check).
2. The range is `^5.0.1`, which resolves to 5.2.2 today; not 6, which is outside what the alert asks for (assistant's choice).
3. The change is kept as `work-items/116-plist-override.patch`, so the lockfile is the one that was tested (assistant's choice).
