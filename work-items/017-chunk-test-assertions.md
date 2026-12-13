# Work item 017: Chunk practice — two assertions the verifier asked for

## Request

Add the two assertions the verifier of spec 016 noted (issue #73). No screen changes.

## Requirements served

- Purpose 1 in `docs/requirements.md` (thorough practice of output), through specs 015 and 016: their tests check what their names say

## Background

Spec 016 added tests for chunk practice. Its verifier passed it and noted two places where a test could be read as checking more than it does:

- "the pattern stays in view" checks the hinting phase after `advance(5000)`, and asserts only that a word is shown. Nothing shows that the screen is hinting and not answered
- "a turned phrase still gets the group" checks composition 1 through `leaf-turned` only, not through its sentence

## What is already decided

1. Only assertions are added to the two tests. No test is added, removed or renamed, and no existing line of the file changes
2. The app does not change
