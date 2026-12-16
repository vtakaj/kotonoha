# Work item 033: The E2E flows with the default set

## Request

Since spec 032, a new install starts with the 30 phrases of the default set. Nine Maestro flows assume a new install starts empty and now fail (issue #130).

## Requirements served

- Keeps the end-to-end check of R-1, R-2, R-3, R-5, R-14, R-16, R-17 and R-18 usable (the flows run by hand, off the gate)
- R-19: one flow checks that a new install shows the default set

## Background

The flows start with `launchApp` and `clearState: true`, which gives the app a new database, and spec 032 adds the default set to every new database. The practice picks never-practised phrases oldest first (spec 010), so the 30 older phrases of the set come before the phrase a flow registers, and the empty top screen 「最初の1枚から。」 no longer appears.

The flows that fail: `attempts.yaml`, `chunk.yaml`, `edit.yaml`, `hint.yaml`, `listen.yaml`, `look.yaml`, `paste.yaml`, `practice.yaml`, `register.yaml`. `smoke.yaml` still passes.

## What is already decided

By the owner:

1. The E2E check is off the gate; it runs by hand with `npm run e2e:ios`
2. The default set goes into every new install (spec 032)

Proposed here:

3. A flow can ask for a new database without the default set, through a launch argument. Maestro passes `arguments` of `launchApp` to an iOS app as launch arguments (the key, then the value); iOS puts a pair in the user defaults when the key starts with `-`, so the flows write the key with a leading `-`; React Native's `Settings` reads the user defaults on iOS. No dependency is added. Android does not read it (there is no Android E2E script)
4. The argument is named `kotonohaE2eNoDefaultSet`. It only takes effect when the database is created new, so a user cannot lose phrases through it
5. The nine flows pass this argument wherever they use `clearState: true`; nothing else in them changes
6. A new flow `e2e/default-set.yaml` starts a new install without the argument and checks that the first pair of the set is on the top screen

## Not in this work

- Android E2E
- Changing the order of practice or the default set
