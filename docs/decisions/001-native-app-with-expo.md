English | [日本語](001-native-app-with-expo.ja.md)

# Decision 001: Build the native apps with Expo (React Native)

Status: approved by the owner on 2026-12-09 (the merge of the pull request that added this file). The base and the verification were moved on the same day; the features of specs 001 to 003 are rebuilt by spec 004.

## Decision

The Android and iPhone apps (R-11) are built from one code base with Expo (React Native) in TypeScript. The web app built in specs 001 to 003 is replaced, not kept alongside (R-12).

## Why

- **The language stays TypeScript.** The data shapes (`Phrase`, `Attempt`), the rule that screens use only the storage gateway, and the way tests are written carry over. With Flutter, or with separate Swift and Kotlin apps, nothing carries over
- **Text-to-speech from the operating system (R-14) is available.** `expo-speech` uses `AVSpeechSynthesisVoice` on iOS and the device's text-to-speech engine on Android ([Expo Speech](https://docs.expo.dev/versions/latest/sdk/speech/))
- **Unit tests still run in Node.** `jest-expo` mocks the native part of the Expo SDK ([Unit testing with Jest](https://docs.expo.dev/develop/unit-testing/)), so most of the verification keeps running without a simulator

Not checked: Flutter's and Kotlin Multiplatform's current state. They were ruled out on the first point alone.

## What changes

| Part | Today | After |
|---|---|---|
| Screens | React (DOM) | React Native. Rewritten |
| Saving | IndexedDB through `src/storage/` | SQLite on the device ([Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/)) behind the same gateway. Rewritten |
| Unit tests | Vitest, fake-indexeddb | Jest with `jest-expo` |
| End-to-end checks | Playwright in a browser | Maestro on an iOS simulator and an Android emulator ([Expo's example](https://docs.expo.dev/eas/workflows/examples/e2e-tests/)) |
| CI | Linux runner | A macOS runner for iOS ([GitHub-hosted runners](https://docs.github.com/en/actions/reference/runners/github-hosted-runners)). Cost for this repository not checked |

What stays: the acceptance criteria of specs 001 to 003, the data shapes, the storage gateway as the only way to save, and the koba cycle. The existing code is about 800 lines including tests.

## What this decision does not settle

- **The order of the move.** Proposal: the first work item rebuilds specs 001 to 003 on Expo against the same acceptance criteria, before any new requirement is started
- **How verification runs.** `.koba/verify.sh`, `.koba/ci-setup.sh`, and the evidence screenshots assume a browser. A simulator does not start inside the agent's sandbox (checked on this machine: CoreSimulator refuses the connection), so verification has to run outside it, as it does for the browser today. Verification will take minutes, not seconds
- **Whether both platforms are verified on every run**, or iOS on every run and Android less often
- **Accounts, the server, and the AI service** (R-10, R-15). Separate decisions

## What the owner's machine needs

Checked on 2026-12-09. These need a password or an installer, so the factory cannot do them.

- Xcode 27.2 is installed but not selected: `xcode-select` points at the command line tools. The iOS 26.5 simulator runtime is there, with no iPhone device available yet
- No Android SDK, emulator, or `adb`
