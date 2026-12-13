# Work item 021: Tests — the points the verifier left on specs 012 to 020

## Request

Do the points the verifiers of specs 012, 013, 014, 018, 019 and 020 noted about unit tests (issues #48, #52, #66, #78, #81, #85), and settle what is left of issue #70. No screen changes.

## Requirements served

- Purpose 1 in `docs/requirements.md` (thorough practice of output), through the specs whose tests are tightened here: a later change cannot pass these tests by accident

## Background

Each verifier passed its spec and left points that did not block the merge. They stayed in follow-up issues of milestone 1.0. Most are a test that checks less than its criterion says:

- an exact-string query that can never match, so the check cannot fail (#48)
- a helper of the tests that sits in `src/` under an app-like name; a colour and a label that the look tests reach indirectly (#52)
- a branch of a test that stops one step before the others (#66)
- two of four sentences left unchecked; a replaced function that a failing assertion would leave replaced (#85)
- an error asserted without its message; a setup that differs from its criterion (#78)
- a position checked against a word, not the card the criterion names; an unhandled rejection that the test would not notice (#81)

Three points are about the E2E flows. The flows are off the gate since #82, so those points moved to issue #86.

## What is already decided

1. No test is added, removed or renamed
2. The app changes in one place only: the pill of practice gains a `testID`
3. The E2E flows are not touched
