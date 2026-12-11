# Work item 010: A practice is ten phrases, the ones that need it most

## Request

A practice no longer goes through every phrase in list order. It takes at most ten, chosen from the saved results: phrases never practiced first, then phrases that could not be said, then the ones practiced longest ago.

## Requirements served

R-2 and R-3 in [docs/requirements.md](../docs/requirements.md). Using the results to choose what to practice is not in the requirements; the owner decided it on 2026-12-11.

## Background

Practice starts with all phrases, newest registered first. With 50 phrases a practice is 50 phrases long, and the phrases that could not be said yesterday come in no particular place.

## What is already decided

1. A practice starts with at most 10 phrases
2. The order, by the leaf state of spec 007 and the saved results: first phrases with no results; then phrases whose newest result is 「言えなかった」; then phrases that are 「色づき始め」; then phrases that are 「色づいた」
3. Within each of those groups, the phrase practiced longest ago comes first; among phrases with no results, the one registered longest ago comes first
4. When there are 10 phrases or fewer, all of them are practiced, in that order
5. 「残り N」 counts the phrases of this practice, so it starts at 10 at most
6. Coming back after a miss and the limit of 3 showings (spec 006) are unchanged
7. The list on the top screen keeps its order (newest first)
8. The data shapes and `src/storage/` do not change, and no dependency is added
