---
id: 126
title: The data of 替えて言う (R-27) — three swaps a pattern (subject, tense, the 〜 part) for the 32 patterns of the chunk set, with no screen yet
status: done                    # draft / approved / done (only a human can set approved)
work_item: work-items/126-swap-data.md
irreversible: []
issues: []
human_check: [the owner reads the 96 swaps in `src/phraseSets/chunkSwaps.ts` and checks that each English target is natural work English that changes one thing of its base sentence, and that the Japanese native says the same (the list of swaps that change the fixed part of the pattern is in the test `BREAKS_FIXED_PART`)]
---

## Purpose

Decision 011 (ladder), the data half of the third step of its order: item 4 brings 替えて言う (R-27) into the ladder with three cards a pattern (subject, tense, the 〜 part) and says the data (32 patterns × 3) is written in its own spec. This spec writes that data and its checks. The screen that shows it comes in a later spec.

## Scope

- In scope: `src/phraseSets/chunkSwaps.ts` (new), `src/phraseSets/chunkSwaps.test.ts` (new)
- Out of scope: every other file. `CHUNK_SET` (`src/phraseSets/chunkSet.ts`), the stored phrases and every screen stay as they are; nothing reads the new data yet

## The change

The change is exactly what `work-items/126-swap-data.patch` makes: apply it with `git apply work-items/126-swap-data.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/phraseSets/chunkSwaps.ts`** (new): `CHUNK_SWAPS`, keyed by the chunk id of `CHUNK_SET`, gives each of the 32 patterns three swaps `{ kind, base, native, target }` in the order `subject`, `tense`, `part` (`SWAP_KINDS`). `base` is the index of the phrase of the pattern the swap is built on; the swap says that sentence again with one thing changed: the subject (`I'm still working on the slides.` → `She's still working on the slides.`), the tense (→ `I was still working on the slides.`) or the 〜 part (→ `I'm still working on the report.`).
2. **The fixed part.** Every `part` swap follows its pattern (`patternWords` is not undefined). Most patterns hold the subject or the tense in their fixed part (`I'm`, `It`, `Let's`, `'ll`, `couldn't`), so their subject and tense swaps change it; 30 subject swaps and 30 tense swaps do, and the test lists them by name (`BREAKS_FIXED_PART`). The four others change only the 〜 part: `wondering-if` subject and tense, `turned-out-to-be` subject, `ideally` tense.
3. **Tests**: see the list below.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/126-swap-data.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/126-swap-data.patch` |
| AC-2 | Every pattern of the chunk set has three swaps, subject, tense and the 〜 part, each with a Japanese native and an English target built on a phrase of its pattern, none repeating an example or another swap | `npx jest src/phraseSets/chunkSwaps.test.ts -t "spec 126"` exits 0 with 5 tests passed; record its `Tests:` line in `.koba/evidence/126/ac2.txt` |
| AC-3 | Every 〜 part swap follows its pattern, and the subject and tense swaps that do not are exactly the listed ones | the two tests "every swap of the 〜 part follows its pattern (spec 126)" and "a subject or tense swap follows its pattern unless it is listed as changing the fixed part (spec 126)" pass in the run of AC-2 |
| AC-4 | The new tests fail without the data | Save a copy with `command cp -f src/phraseSets/chunkSwaps.ts "$TMPDIR/chunkSwaps.ts"`, replace the body of `CHUNK_SWAPS` with `{}` (keep the types and `SWAP_KINDS`), then run `npx jest -t "spec 126"`; record the output in `.koba/evidence/126/ac4.txt`; it must show 5 tests failed. Then put the copy back with `command cp -f` from `$TMPDIR`; `git diff "$(git merge-base origin/main HEAD)" -- src \| git patch-id --stable` must print the id of AC-1 again |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/126-swap-data.md`, `work-items/126-swap-data.md`, `work-items/126-swap-data.patch`, and files under `.koba/evidence/126/` |
| AC-6 | The checks pass, and no test is removed | `.koba/verify.sh` passes, and its `Tests:` line counts 5 tests more than the same run on `origin/main` (759 on main 0cf1fe2 when this draft was written: 5 added, none removed) |

New tests (5), in `src/phraseSets/chunkSwaps.test.ts`, group "swaps of the chunk set (spec 126)":

- "every pattern of the chunk set has three swaps: subject, tense, the 〜 part, in that order (spec 126)"
- "every swap has a Japanese native and an English target, built on a phrase of its pattern (spec 126)"
- "no swap repeats an example of the patterns or another swap (spec 126)"
- "every swap of the 〜 part follows its pattern (spec 126)"
- "a subject or tense swap follows its pattern unless it is listed as changing the fixed part (spec 126)"

No existing test changes.

(A prototype was made on main 0cf1fe2: lint, the type check and `npx jest` pass, 764 tests against 759; with `CHUNK_SWAPS` emptied, the 5 "(spec 126)" tests fail.)

## Decisions for a human

- **Most subject and tense swaps leave the pattern.** The pattern fixes `I'm`, `It`, `'ll` and so on, so a subject or tense swap there is a sentence outside the pattern (60 of 64). The alternative, choosing only swaps that keep the fixed part, would leave most patterns with no subject or tense swap. When the screen highlights the words of the pattern (spec 034), it has to show these swaps without the highlight, or highlight only the words that stay; the screen's spec decides.
- **A separate table, not a field of `CHUNK_SET`.** `CHUNK_SET` is what the app stores as phrases; the swaps are not phrases to store, so they are kept beside it by chunk id. The existing test of the chunk set's shape stays as it is.
- **Some tense swaps are a modal or aspect change** where the pattern has no other tense: `say-again` (`Could you` → `Can you`), `turned-out-to-be` (→ `may turn out to be`), `came-across` (→ `I've come across`), `nothing-has-changed-on` (→ `Nothing will change`), `more-slowly` (→ `I'll speak more slowly`), `let-me-confirm` (→ `I confirmed the schedule`).
- **Three cards may be too long** (decision 011, things to watch). The data keeps all three; the screen's spec can show two.
