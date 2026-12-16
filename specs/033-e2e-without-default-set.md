---
id: 033
title: The E2E flows with the default set
status: done             # draft / approved / done (only a human can set approved)
work_item: work-items/033-e2e-without-default-set.md
irreversible: []
issues: [130]
human_check: [before the merge the assistant runs npm run e2e:ios on the simulator outside the agent's sandbox and saves its output with tee as .koba/evidence/033/e2e-ios.txt on the branch; the owner reads that file and finds every flow in e2e/ passed including default-set.yaml]
---

## Purpose

The Maestro flows pass again now that a new install starts with the default set: a flow can ask for a new database without the set, and one flow checks the set itself.

## Scope

- In scope: an option of `prepareDatabase` in `src/storage/phraseSets.ts`; reading the launch argument in `src/storage/openDatabase.ts` through a pure function in `src/storage/e2eOptions.ts`; the nine flows `e2e/attempts.yaml`, `e2e/chunk.yaml`, `e2e/edit.yaml`, `e2e/hint.yaml`, `e2e/listen.yaml`, `e2e/look.yaml`, `e2e/paste.yaml`, `e2e/practice.yaml`, `e2e/register.yaml`; a new flow `e2e/default-set.yaml`; unit tests in `src/storage/e2eOptions.test.ts`, `src/storage/openDatabase.test.ts`, `src/storage/database.test.ts` and `src/App.test.tsx` (added tests only); for AC-9 the test builds its own database that has not been migrated, and `src/storage/testDatabase.ts` does not change
- Out of scope: any screen file, the default set, the order of practice, Android E2E, `.koba/e2e-ios.sh`, any new dependency

## Rules

1. **The option.** `prepareDatabase(db, options?)` takes an optional `{ skipDefaultSet?: boolean }`. When `skipDefaultSet` is `true` and the call creates the database (it was at version 0), the database gets no phrase of any set: neither the default set (spec 032) nor the chunk set (spec 034), so that a flow starts from an empty list. When the database already existed, the option has no effect: the call does exactly what it does without the option (amended 2026-12-16, after spec 034)
2. **Reading the argument.** `src/storage/e2eOptions.ts` exports `skipDefaultSetFrom(os: string, get: (key: string) => unknown): boolean`. It is `true` only when `os` is `'ios'` and `get('kotonohaE2eNoDefaultSet')` is `true`, `1`, `'true'`, `'1'` or `'YES'`; for anything else, and for any other `os`, it is `false`, and on another `os` it does not call `get`
3. **Wiring.** `openDatabase()` calls `prepareDatabase(db, { skipDefaultSet: skipDefaultSetFrom(Platform.OS, (key) => Settings.get(key)) })`, with `Platform` and `Settings` from `react-native`. `Settings` is only called on iOS (rule 2)
4. **The nine flows.** In each of the nine flows, every `launchApp` that has `clearState: true` also has `arguments:` with `'-kotonohaE2eNoDefaultSet': true`. The key starts with `-` because Maestro passes each argument to the iOS app as the key followed by the value, and iOS puts only `-key value` into the user defaults (found when the flows were run for this spec, 2026-12-16). No other line of these flows changes
5. **The new flow.** `e2e/default-set.yaml` (appId `com.vtakaj.kotonoha`) launches with `clearState: true` and no `arguments`, then checks that 「聞き取れませんでした。もう一度言ってもらえますか」 and 「練習する」 are visible and 「最初の1枚から。」 is not

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | On an empty in-memory database, `prepareDatabase(db, { skipDefaultSet: true })` leaves the same `PRAGMA user_version` as `prepareDatabase` gives on another empty database, and no phrase; `prepareDatabase(db)` and `prepareDatabase(db, { skipDefaultSet: false })` each leave the same number of phrases as `prepareDatabase(db)` gives on another empty database, and that number is more than 0 | `src/storage/database.test.ts`: "a new database can skip the default set" |
| AC-2 | The option does not change an existing database: (a) a database already prepared without the option keeps all its phrases after `prepareDatabase(db, { skipDefaultSet: true })`; (b) a database built with the version 1 schema (written out in the test) and holding one phrase, prepared with `{ skipDefaultSet: true }`, ends with the same `user_version` and the same phrases (compared by `native`, `target` and `setId`) as an identical version 1 database prepared without the option | `src/storage/database.test.ts`: "skipping does not touch an existing database" |
| AC-3 | `skipDefaultSetFrom('ios', get)` is `true` for each of `true`, `1`, `'true'`, `'1'`, `'YES'` and `false` for `undefined`, `null`, `false`, `0`, `'false'`, `'no'`, `''`; `skipDefaultSetFrom('android', get)` is `false` with a `get` that returns `true`, and that `get` is not called | `src/storage/e2eOptions.test.ts`: "the launch argument is read on iOS only" |
| AC-4 | `openDatabase.ts` passes the result of `skipDefaultSetFrom` with `Platform.OS` and `Settings.get` | `src/storage/openDatabase.test.ts`: "the launch argument reaches prepareDatabase" (with `expo-sqlite`, `react-native` and `./phraseSets` mocked: on `Platform.OS` `'ios'` with `Settings.get` returning `true` for `kotonohaE2eNoDefaultSet`, `prepareDatabase` is called with `{ skipDefaultSet: true }`; on `'android'` it is called with `{ skipDefaultSet: false }` and `Settings.get` is not called) |
| AC-5 | The nine flows ask for the argument, and only that changed in them | For each of the nine files, the count from `grep -c "clearState: true"` equals the count from `grep -c "'-kotonohaE2eNoDefaultSet': true"`; in `git diff origin/main...HEAD` of each of the nine files there is no deleted line, and every added line is either `+    arguments:` (four spaces, at the depth of `clearState: true`) or `+      '-kotonohaE2eNoDefaultSet': true` (six spaces), placed right after a `clearState: true` line |
| AC-6 | The new flow is as rule 5 says | `grep -c "clearState: true" e2e/default-set.yaml` prints at least 1; `grep -c arguments e2e/default-set.yaml` prints 0; `grep -c "assertVisible: '聞き取れませんでした。もう一度言ってもらえますか'" e2e/default-set.yaml`, `grep -c "assertVisible: '練習する'" e2e/default-set.yaml` and `grep -c "assertNotVisible: '最初の1枚から。'" e2e/default-set.yaml` each print at least 1 |
| AC-7 | No screen file changes, no dependency is added, and no existing test is removed or renamed | `git diff --name-only origin/main...HEAD -- src/App.tsx src/Practice.tsx src/ui.tsx src/Leaf.tsx package.json package-lock.json app.json .koba/e2e-ios.sh` prints nothing; `git diff -G "^[[:space:]]*it[.(]" --name-only origin/main...HEAD -- src`, `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- src` and `git diff -G "^[[:space:]]*describe[.(]" --name-only origin/main...HEAD -- src` list only new test files and files whose diff has no deleted line matching `^-[[:space:]]*(it|test|describe)[.(]` |
| AC-8 | The checks pass | `.koba/verify.sh` passes |
| AC-9 | A new install shows the default set, as a screen test: rendering the app on a test database prepared with `prepareDatabase` (no option) shows `DEFAULT_SET.phrases[0].native` and 「練習する」 and not 「最初の1枚から。」 | `src/App.test.tsx`: "a new install shows the default set" |

## Decisions for a human

- An exception to the rule in `CLAUDE.md` that a spec does not ask for an E2E flow: this spec exists to repair the flows that spec 032 broke (issue #130), so it changes nine flows and adds one. What the screen shows is also checked by a unit test (AC-9). The owner approves this exception by merging the spec
- That Maestro's `arguments` reach `Settings.get` on iOS is not confirmed by a unit test; the run of the flows in `human_check` confirms it
