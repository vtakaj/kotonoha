# Work item 024: Tests — the three points the verifier left on specs 021 and 023

## Request

Do the points the verifiers of specs 021 and 023 noted (issues #91 and #97). No screen changes.

## Requirements served

- Purpose 1 in `docs/requirements.md`, through the specs whose tests are tightened: a later change cannot pass these tests by accident

## Background

- Spec 021 added a listener for `unhandledRejection` to a test of `src/speech.ts`. The saved output shows the test failing without the `.catch`, but through Jest's own error, so it is not known whether the listener is ever called (#91)
- The same spec gave all three phrases results in a test of removal, and asserted only their total (#91)
- Spec 023 added a test of `app.json` that compares only the `fonts` of the `expo-font` entry (#97)

## What is already decided

1. No test is added, removed or renamed
2. The app does not change
3. Whether the listener stays is decided by a run, and both outcomes are written in the spec
