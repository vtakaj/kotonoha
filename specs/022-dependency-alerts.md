---
id: 022
title: Dependencies — clear the seven alerts on glob, minimatch and css-what
status: approved          # draft / approved / done (only a human can set approved)
work_item: work-items/022-dependency-alerts.md
irreversible: [dependencies]   # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
issues: [60]             # numbers of the issues this spec resolves. The pull request closes them when it is merged
human_check: ["The app, built from the work branch, starts in the iOS simulator; the list and a practice work as before"]   # what a human has to look at before the merge (the look of a screen, wording). Empty: the machine checks are enough
---

## Purpose

The owner's repository shows no open dependency alert: every copy of `glob`, `minimatch` and `css-what` that the app or its tools install is a version without the reported weaknesses. A user sees nothing new.

## Scope

- In scope: an `overrides` entry in `package.json` for the three packages, and `package-lock.json` as `npm install` rewrites it
- Out of scope: any other dependency, the versions of Expo and React Native that `expo-doctor` reports, the code and the tests of the app

The three packages are indirect dependencies. `glob` and `minimatch` come with Jest and with `@expo/fingerprint`; `css-what` comes with `react-native-svg` through `css-select`. Their parents ask for older major versions, so only an override moves them.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `package.json` has `overrides` with exactly these three entries: `glob` at `^14.0.6`, `minimatch` at `^11.0.8`, `css-what` at `^8.1.0`. The block stands directly before the `"jest"` key, so that no existing line changes. Nothing else in `package.json` changes | Read `package.json`; `git diff --numstat origin/main...HEAD -- package.json` prints one line whose numbers are `5` and `0` (five lines added, none removed) |
| AC-2 | No copy of `glob` older than 14.0.6 is installed | `npm ls "glob@0 - 14.0.5" --all` prints `(empty)` |
| AC-3 | No copy of `minimatch` older than 11.0.8 is installed | `npm ls "minimatch@0 - 11.0.7" --all` prints `(empty)` |
| AC-4 | No copy of `css-what` older than 8.1.0 is installed | `npm ls "css-what@0 - 8.0.99" --all` prints `(empty)` |
| AC-5 | `package-lock.json` matches `package.json`, so a clean install succeeds | `npm ci --dry-run` ends with code 0 |
| AC-6 | Outside `.koba/`, `specs/` and `work-items/`, only `package.json` and `package-lock.json` are in the diff from the base branch | `git diff --name-only origin/main...HEAD -- . ":!package.json" ":!package-lock.json" ":!.koba/**" ":!specs/**" ":!work-items/**"` prints nothing |
| AC-9 | In `package-lock.json` no other dependency moves: every `node_modules/…` entry that is added, removed or changed is `glob`, `minimatch`, `css-what`, or a package that only they depend on (before or after) | The verifier reads `git diff origin/main...HEAD -- package-lock.json` and names in the report every entry that is not one of the three |
| AC-7 | The checks pass and the tests are the ones on the base branch: no line that starts a test is added or removed, and all pass | `.koba/verify.sh` passes; `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- src` prints nothing |
| AC-8 | The tests pass with coverage too (coverage is where Jest uses `glob` and `minimatch`) | `npx jest --coverage --coverageDirectory dist/coverage` ends with code 0 (`dist` is ignored by git, so the output cannot be committed) |

## Notes

- Tried before this spec was written, on a copy of `main` (2026-12-13): with the three overrides, `npm install` resolves `glob@14.0.9`, `minimatch@11.0.13` and `css-what@8.1.0`; lint, the type check and the 205 tests pass; the tests pass with coverage; `npx expo export --platform ios` builds the bundle. The lockfile loses only the packages that the old copies of `glob` brought with them
- Use `npm install` to rewrite the lockfile. Do not run `npm audit fix`, and do not change a version by hand in `package-lock.json`
- `npm ls` ends with a non-zero code when it finds nothing; `(empty)` in its output is the check. The commands use no variable, pipe or redirect
- AC-7 does not fix the number of tests: other work may be merged before this (record `2026-12-13-03`)
- If `npm install` cannot reach the registry from the sandbox, stop and write a record of `kind: stopped`
- If a check fails with the overrides, stop and write a record of `kind: stopped`; do not loosen an override or pin an older version to get past it
- No E2E flow is run and no screenshot is taken by the run (see `CLAUDE.md`)

## Decisions for a human

- `irreversible: [dependencies]`: the parents of the three packages (`test-exclude`, `@jest/reporters`, `jest-config`, `@expo/fingerprint`, `css-select`) declare older major versions. An override makes them run with a major version they did not ask for. The checks above passed in the trial, but a path that no check runs could behave differently. Taking the override out again is a change to `package.json` and one `npm install`
- When a parent releases a version that asks for a fixed version itself, the override for that package should be removed. Nothing reminds anyone of this; it is a point for a later look at the dependencies
- `human_check`: the bundle was built in the trial, but the app was not started with it. After the run the assistant builds the app from the work branch, starts it in the simulator and attaches a screenshot to the pull request. The owner asked for screenshots on pull requests; this is that, not a criterion of the gate. It shows that the native build (where `@expo/fingerprint` uses `minimatch`) and the start still work. It says nothing about `css-what`: the app draws with `Svg`, `Path`, `Circle` and `G` only and does not use the part of `react-native-svg` that reads CSS
- The alerts are seven, not the four in the title of issue #60: three on `css-what` were reported after the issue was written. Whether GitHub closes all seven after the merge is checked after the merge; it is not confirmed here
- The other way to make the alerts go away is to dismiss them as not reachable (the three packages read file patterns and CSS selectors that come from this repository, not from a user). This spec does not do that: dismissing an alert is the owner's call
