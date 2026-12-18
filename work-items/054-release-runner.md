# Work item 054: Xcode for the release workflow

## Request

Spec 053 was merged on 2026-12-19. Before its first run (build 6), the assistant found that the iOS job runs on `macos-15`, and the verifier left three follow-ups in #233.

## What we know

- `actions/runner-images` (README, 2026-12-19): `macos-15` and `macos-26` carry Xcode 26.x at most (`macos-26-arm64`: 26.0.1 to 26.6). The image `xcode-27` (labels `xcode-27`, `xcode-27-xlarge`; macOS 27.0.1, image 20261216) carries Xcode 27.0, 27.1 (default), 27.2 and 27.3 (release candidate).
- Builds 3 to 5 were made on the owner's Mac with Xcode 27.2 (27B52) and accepted by App Store Connect.
- Not confirmed: whether `xcode-27` is free for a public repository like the other standard labels (`-xlarge` is a larger runner, and is not used).

## Decisions

1. Pin Xcode 27.2, the version that has worked, rather than the image's default or the newest.
2. Do the follow-ups of #233 here, as they touch the same two files.
