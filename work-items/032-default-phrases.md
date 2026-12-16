# Work item 032: A default phrase collection

## Request

A default phrase collection is ready in the app (R-19, from the owner's statement of 2026-12-16).

## Requirements served

- R-19 in `docs/requirements.md`, proposed for version 1.0
- Purpose 1 (thorough practice of output): a user who installs the app from the store can practise at once, instead of starting from an empty list
- Prepares R-20 (extra phrase sets): the phrases of a set are marked with the set they came from

## Background

The app has one flat list of phrases in SQLite (`src/storage/database.ts`, schema version 1). A new install starts empty. Phrases come from registering one pair (spec 001) or pasting (spec 012). The ten patterns of R-17 ship with the app in `src/chunks.ts`; a phrase whose English starts with one of them is practised as a pattern (spec 015).

## What is already decided

By the owner:

1. The default collection is in version 1.0; extra sets come after 1.0 and paid sets later (pull request #123, merged by the owner)
2. The sets are data inside the app; no server (version 1.0, issue #54)
3. The phrases are written for this app, not copied from books or sites (pull request #123)
4. The E2E check is off the gate: this work is checked by unit tests

Proposed here:

5. The default set is 30 pairs of Japanese and natural English for everyday talk and online meetings, written by the assistant. The owner reads them in the pull request of the work
6. Five of the 30 start with one of the ten patterns of R-17, so that a new user meets the pattern practice too
7. The set is added only to a database that is created new, that is, on the first start after an install. A database that already exists (the owner's phone) gets nothing. A user who removes every phrase does not get the set back
8. The table `phrases` gets a column `setId`, empty for phrases the user added and `default` for the phrases of the default set. This is a change of the data shape (schema version 2)
9. The phrases of the set behave like any other phrase: they can be corrected, removed, practised and written out. Their leaves start pale

## Not in this work

- A screen that lists sets, adding or removing a set by hand (R-20)
- Paid sets and purchases (R-21)
- Showing which set a phrase came from
- Patterns of the user's own, and patterns inside a set
