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
- Add an Expo package with `npx expo install NAME`. Where that cannot reach its host (the implementer's sandbox denies `api.expo.dev`), read the version for this SDK from `node_modules/expo/bundledNativeModules.json` and run `npm install NAME@VERSION --cache "$TMPDIR/npmcache"`. This fallback is standing: a spec does not have to repeat it, and it needs no record. Say in the run's report which of the two was used (records 2026-12-13-02 and 2026-12-13-04)
- Unit tests use Jest with `jest-expo` and React Native Testing Library (`src/**/*.test.ts(x)`). `render` is async: `await render(...)`
- `fireEvent` ignores, without a warning, an element that is no longer mounted. A test that presses a button twice, where the first press removes the button, checks nothing with the second press: call the press handler twice inside one `act`, before the re-render (`src/Practice.test.tsx`, "asks for one save per mark"; record 2026-12-11-01)
- E2E is off the gate for now (decided by the owner on 2026-12-13): `koba-verify` and CI run lint, the type check and the unit tests only. A spec does not ask for an E2E flow or a screenshot; what a screen shows is checked in unit tests. The Maestro flows (`e2e/*.yaml`) stay and are run by hand against a Release build on an iOS simulator; a change that breaks one is not caught until someone runs them. Android is not verified yet
- E2E screenshots are taken with `takeScreenshot: NAME` in a flow; a run by hand copies them to `build/evidence`
- Maestro cannot advance time. Check time-dependent behavior in unit tests with Jest's fake timers; in E2E, check only that it happens, and do not assert on the exact moment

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

<!-- koba -->
## Working with koba (software factory)

This repository is developed on koba. Work on the assumption that no human is present.

- Order of work: spec (`/koba:spec`) → human approval → `koba-run NNN` (implementation, verification, evidence, and the merge gate, all inside a worktree)
- Do not ask a human to confirm. There are three choices: "allowed", "not possible", and "record and stop"
- Inside a work branch (`koba/*`), you may freely edit, add dependencies, and commit. `koba-run` runs the merge gate, pushes the work branch, and opens the pull request after the agent finishes
- Changes reach main only through a pull request whose required checks (`koba / verify`, `koba / gate`) pass. A human approves by merging it; where the project turned `auto_merge` on, a change with nothing hard to undo and an empty `human_check` in its spec is merged by the factory when the checks pass. Do not run `git merge`, push to main, or force-push
- The owner follows the work on the remote, through issues and pull requests, not in the terminal: `koba-run` opens an issue when a run stops, and `koba-merge` puts the run's figures in the pull request and opens an issue for the verifier's follow-ups
- Pass/fail is decided by the exit code of `koba-verify`. The verification itself (`.koba/verify.sh`), `.koba/config.json`, `.claude/settings.json`, and approved specs cannot be changed
- When you cannot proceed, when a human fixed something, or when something slipped past verification, record it in `.koba/log/` with `/koba:record`
- Run one work item at a time. `koba-run NNN MMM` runs several approved specs one after another, each after the pull request of the one before it is merged; it never runs two at once
- Language: write repository content (code comments, docs, specs, records, commit messages) in English. User-facing docs also have a Japanese version (`*.ja.md`), kept in sync. Reply to a person in that person's language
- Changing the data shape (`src/storage/`) or the verification or build settings means waiting for human approval before the merge
