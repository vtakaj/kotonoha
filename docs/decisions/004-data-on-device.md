English | [日本語](004-data-on-device.ja.md)

# Decision 004: The data on the device moves to a new version by adding columns, tables or rows only; bundled sets go in as ordinary phrases

Status: the decisions were approved by the owner through the merges of the pull requests of specs 018, 032 and 034. The assistant wrote this record from those specs on 2026-12-16; the merge of the pull request that adds this file approves it as a record.

## Decision

1. **Moving to a new version.** The data is in SQLite on the device (decisions 001 and 002). The schema version is counted in `PRAGMA user_version`, and `migrate` takes a database up step by step. A step only adds columns, tables or rows; it never removes or changes an existing row, column or index
2. **Bundled sets.** A set of phrases shipped with the app goes into `phrases` as ordinary rows. A column tells which set a row came from
3. **The gateway.** The `Phrase` type returned to the screens does not show the set columns. A feature that needs a set reads it with its own function (for example `chunkPhrases`)
4. **Removing and correcting.** Removing a phrase removes its practice results with it, and there is no undo. Correcting a phrase keeps its results and its leaf (spec 018)

## Versions so far

| Version | Spec | Added | Existing devices |
|---|---|---|---|
| 1 | 004 | the tables `phrases` and `attempts` | — |
| 2 | 032 | the column `setId`; a newly created database gets the 30 phrases of the default set | do not get the set |
| 3 | 034 | the column `chunkId`; the 40 phrases of the chunk set (20 patterns × 2) | get the set (the owner's phone too) |
| 4 | 040 | the table `settings` | nothing else changes |
| 5 | 044 | the table `set_tags`, with the first tags of the two sets | get the tags |
| 6 | 045 | the 24 phrases of 12 more patterns of the chunk set | get them if the chunk set is in |
| 7 | 047 | the table `set_off` (the sets that are off) | every set is on; a set taken out before stays out |
| 8 | 049 | the table `phrase_sets` (the phrase sets of one's own) | no set of one's own until one is made |
| 9 | 094 | the 71 phrases of eight more sets, each with its tags and off | get them too, off |
| 10 | 096 | the 10 phrases of one more set (体調が悪いとき), with its tag and off | get them too, off |
| 11 | 107 | the column `durationMs` of `attempts` (study time) | older attempts have no time |
| 12 | 145 | the 70 phrases of seven more sets, each with its tags and off | get them too, off |
| 13 | 157 | the 10 phrases of five more patterns of the chunk set | get them if the chunk set is in |
| 14 | 177 | the table `step_progress` (the steps of a scene practised: per scene and step, how many practices and the last one) | no row until a step is practised |

The current version is `SCHEMA_VERSION` in `src/storage/database.ts`; when the code is ahead of this table, the code is the source.

The default set and the chunk set treat existing devices differently: pattern practice (spec 035) has no other source of patterns than the chunk set.

## Accepted

- If the app stops after the version step and before a set is fully added, that set is not added later (specs 032, 034, 045, 094, 096, 145 and 157)
- Removing cannot be undone. Keeping the results of a removed phrase was turned down: it leaves data that is shown nowhere (spec 018)
- Clearing the results on a correction was turned down: it would make the user start over for fixing a typing mistake (spec 018)

## Not decided here

- A list of sets, adding or removing a set by hand, purchases
- The shape of data kept on a server (decision 002)
- A way to go back to an older version; there is none
