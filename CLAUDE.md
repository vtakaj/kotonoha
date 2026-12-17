# kotonoha — Working rules

An app where you register phrases you want to remember, look at the native-language side, and practice whether you can say it in the language you are learning before the answer appears. It is a native app for iPhone and Android, built from one code base with Expo (React Native) ([decision 001](docs/decisions/001-native-app-with-expo.md)). A PWA is not acceptable.

## Stages

The requirements, and which version each belongs to, are in [docs/requirements.md](docs/requirements.md). A work item names the requirement it serves.

1. Registration, practice with delayed reveal, saving of records (data stays on the device only)
2. Sharing and copying of phrase collections, an API for registering from ChatGPT
3. Likes, hot, standards

## Tech

- Expo (React Native) + TypeScript. The package manager is npm
- The native projects (`ios/`, `android/`) are generated from `app.json` with `expo prebuild` and are not kept in git. Do not edit them by hand; change `app.json` or add a config plugin
- Unit tests use Jest with `jest-expo` and React Native Testing Library (`src/**/*.test.ts(x)`). `render` is async: `await render(...)`
- `fireEvent` ignores, without a warning, an element that is no longer mounted. A test that presses a button twice, where the first press removes the button, checks nothing with the second press: call the press handler twice inside one `act`, before the re-render (`src/Practice.test.tsx`, "asks for one save per mark"; record 2026-12-11-01)
- E2E is off the gate for now (decided by the owner on 2026-12-13): `koba-verify` and CI run lint, the type check and the unit tests only. A spec does not ask for an E2E flow or a screenshot; what a screen shows is checked in unit tests. The Maestro flows (`e2e/*.yaml`) stay and are run by hand against a Release build on an iOS simulator; a change that breaks one is not caught until someone runs them. Android is not verified yet
- E2E screenshots are taken with `takeScreenshot: NAME` in a flow; a run by hand copies them to `build/evidence`
- Maestro cannot advance time. Check time-dependent behavior in unit tests with Jest's fake timers; in E2E, check only that it happens, and do not assert on the exact moment
- Writing specs: a pathspec for the unit tests is written `':(glob)src/**/*.test.ts*'`, because `'src/**/*.test.ts*'` misses the files directly under `src/` (issue #171)
- Writing specs: a spec that changes a style or a behaviour that existing tests assert names every existing test it changes, so that none is left to fail by surprise (issue #174)

## Commands

| Command | What it does |
|---|---|
| `npm run verify` | Runs lint, type check and unit tests. With `KOBA_E2E=1` on macOS, also the iOS E2E (including the build) |
| `npm run lint` | oxlint (warnings also fail) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Unit tests |
| `npm run e2e:ios` | Builds the app, installs it on the simulator `koba-iphone`, and runs the Maestro flows |

The first E2E in a new folder generates the iOS project and installs pods (about 3 minutes); later runs take under a minute. It needs Xcode selected with `xcode-select`, CocoaPods, and Maestro.

CI runs on Linux, on pull requests and after a merge, and stops after the unit tests. Nothing runs the E2E flows by itself.

## Language

- Repository content (code comments, docs, specs, records, commit messages) is written in English
- User-facing docs also have a Japanese version (`*.ja.md`), kept in sync with the English one
- The app's UI text is Japanese
- Replies to a person follow that person's language

## Writing

- Saving does not touch IndexedDB directly from the screen; it goes through the gateway (`src/storage/`). This is so it can be swapped for a server later
- Write comments only where the reason for doing it that way is not clear from reading the code
