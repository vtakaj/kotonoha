# kotonoha — Working rules

An app where you register phrases you want to remember, look at the native-language side, and practice whether you can say it in the language you are learning before the answer appears. It is built as a web app (PWA) for use on a phone. The owner has since asked for native Android and iPhone apps and ruled out a PWA (R-11 and R-12 in [docs/requirements.md](docs/requirements.md)); the web app is to be replaced by Expo (React Native) apps ([decision 001](docs/decisions/001-native-app-with-expo.md)). The Tech and Commands sections below still describe the web app, and stay true until the work item that moves it. Do not add features to the web app.

## Stages

The requirements, and which stage each belongs to, are in [docs/requirements.md](docs/requirements.md). A work item names the requirement it serves.

1. Registration, practice with delayed reveal, saving of records (data stays on the device only)
2. Sharing and copying of phrase collections, an API for registering from ChatGPT
3. Likes, hot, standards

## Tech

- Vite + React + TypeScript. The package manager is npm
- Unit tests use Vitest (`src/**/*.test.ts(x)`). IndexedDB runs on fake-indexeddb
- E2E uses Playwright (`e2e/*.spec.ts`). It serves the built output and checks that
- E2E screenshots are kept with `evidence(page, name)` in `e2e/evidence.ts`
- Time-dependent behavior is checked by advancing time with Playwright's `page.clock` or Vitest's fake timers. Do not wait for real time

## Commands

| Command | What it does |
|---|---|
| `npm run verify` | Runs lint, unit tests, and E2E (including type checking and the build) together |
| `npm run lint` | oxlint (warnings also fail) |
| `npm run test` | Unit tests |
| `npm run e2e` | E2E |

## Language

- Repository content (code comments, docs, specs, records, commit messages) is written in English
- User-facing docs also have a Japanese version (`*.ja.md`), kept in sync with the English one
- The app's UI text is Japanese
- Replies to a person follow that person's language

## Writing

- Saving does not touch IndexedDB directly from the screen; it goes through the gateway (`src/storage/`). This is so it can be swapped for a server in stage 2
- Write comments only where the reason for doing it that way is not clear from reading the code

<!-- koba -->
## Working with koba (software factory)

This repository is developed on koba. Work on the assumption that no human is present.

- Order of work: spec (`/koba:spec`) → human approval → `koba-run NNN` (implementation, verification, evidence, and the merge gate, all inside a worktree)
- Do not ask a human to confirm. There are three choices: "allowed", "not possible", and "record and stop"
- Inside a work branch (`koba/*`), you may freely edit, add dependencies, and commit. `koba-run` runs the merge gate, pushes the work branch, and opens the pull request after the agent finishes
- Changes reach main only through a pull request whose required checks (`koba / verify`, `koba / gate`) pass. A human approves by merging it. Do not run `git merge`, push to main, or force-push
- Pass/fail is decided by the exit code of `koba-verify`. The verification itself (`.koba/verify.sh`), `.koba/config.json`, `.claude/settings.json`, and approved specs cannot be changed
- When you cannot proceed, when a human fixed something, or when something slipped past verification, record it in `.koba/log/` with `/koba:record`
- Run one work item at a time
- Language: write repository content (code comments, docs, specs, records, commit messages) in English. User-facing docs also have a Japanese version (`*.ja.md`), kept in sync. Reply to a person in that person's language
- Changing the data shape (`src/storage/`) or the verification or build settings means waiting for human approval before the merge
