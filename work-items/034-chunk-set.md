# Work item 034: The first chunk set

## Request

Chunk sets ship with the app, so that patterns can be practised without registering them (R-23, from the owner's statement of 2026-12-16). This work adds the first set and the data shape; the practice itself is work item 035 (R-22).

## Requirements served

- R-23 in `docs/requirements.md`, proposed for version 1.0
- Prepares R-22 (pattern practice: the pattern, then two phrases that use it)
- Purpose 1 (thorough practice of output): the user practises patterns at once, without typing them in

## Background

The ten patterns of R-17 are code in `src/chunks.ts`; a phrase is practised as a pattern when its English starts with one of them (spec 015). The owner struck R-17 out and replaced it by R-22 (pull request #127). The phrases of the default set carry `setId` (spec 032, schema version 2). The owner keeps an English chunk notebook from meetings; its patterns are general, its sentences name companies and projects.

## What is already decided

By the owner (pull request #127 and the conversation of 2026-12-16):

1. Chunk sets ship with the app; registering patterns oneself is left for later
2. A pattern is practised by showing it, then practising two phrases that use it
3. The first set has 20 patterns: the ten of today and ten of those the owner's chunk notebook uses most
4. The sets are data inside the app, like phrase sets; adding a set copies its phrases into the user's phrases and records which pattern each came from
5. The phrases of a set are written for this app as general sentences
6. The E2E check is off the gate: this work is checked by unit tests

Proposed here:

7. The table `phrases` gets a column `chunkId` (schema version 3). The pattern itself (its words and gloss) stays in code; a phrase only points to it
8. Every database brought to version 3 gets the chunk set, the owner's phone included; a new database also gets the default set, listed on top
9. The pattern words of a sentence are found by a pure function from the pattern, so that patterns with `~` in the middle work. It is used here to check the data and later to colour the answer
10. Chunks 1 to 10 keep the first two of their three examples

## Not in this work

- The pattern practice screen, the pattern card, the home button, and dropping spec 015's group (work item 035)
- A list of sets, adding or removing a set by hand, paid sets
- Patterns of the user's own
