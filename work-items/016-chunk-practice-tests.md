# Work item 016: Chunk practice — tests for two decisions and two weak tests

## Request

Spec 015 is merged. Two of its decisions have no test, and two of its tests check less than their criterion says. Add the tests. No screen changes.

## Requirements served

- Purpose 1 in `docs/requirements.md` (thorough practice of output), through spec 015: its decisions stay true when the code is changed later

## Background

Found after the approval of spec 015:

- `koba-spec-check` (koba v0.10.0), run on spec 015 as it was approved, reported two decisions under "Decisions for a human" that no criterion covers: two phrases with the same pattern each get the group; a phrase whose leaf is 色づいた still gets the group
- The verifier of the run reported two weak tests (issue #70): AC-8 is checked in compositions 1 and 2 only; in AC-9 the 「答えを見る」 check meant for composition 2 runs in composition 3

The same check reported that the last clause of AC-20 in spec 015 cannot be passed or failed by a machine ("or the pull request names each removed line and why"). The exception was not used: the run removed no line of an earlier test. Spec 015 is done and is not changed.

## What is already decided

1. The behaviour is that of spec 015, rules 3 to 6. This work adds tests and changes no rule
2. If a new test shows that the app does not follow spec 015, the app is fixed to follow it

## Not in this work

- The third point of issue #70 (the screenshot `015-say` may show composition 1 on a slow machine)
