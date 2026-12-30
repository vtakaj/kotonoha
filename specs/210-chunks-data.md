---
id: 210
title: The chunks data of the chunk set — every one of the 74 sentences of CHUNK_SET gets `chunks`, the units for saying and recalling the English aloud (the first an opening one can say on its own; a proposal for the owner to check); joined with one space they are the sentence exactly, and where a sentence has a core (spec 200) the core ends where a chunk ends; the core, the extensions and every screen stay as they are, and nothing reads the chunks yet, so nothing visible changes
status: approved                      # draft / approved / done (only a human can set approved)
work_item: work-items/210-chunks-data.md
irreversible: []
issues: []
human_check:
  - "The 74 chunk lists of \"The chunks\" (a proposal, like the splits of spec 200 and the extensions of spec 202): that each first chunk is an opening the owner would say aloud on its own, that each cut is where the owner would pause when saying the English (a unit of English meaning, not of Japanese word order), and in particular the doubtful ones of \"Decisions for a human\": I'm figuring out / how to test it. and I'm figuring out / how to cut the cost.; I couldn't make it / to yesterday's meeting. and … / to the stand-up.; Nothing has changed / on that issue. and … / on the budget.; Do you have a recommendation / for lunch? and … / for a ski school?; I'll keep / an eye on it.; Could you say / that again?; I haven't / replied yet.; Recently, I've been running / a lot.; The bug turned out to be / a setting mistake.; Let's wrap up / this topic / and move on to / the next one.; Once we know the date, / I'll let you know."
  - "The relation with the core of spec 200 (\"Decisions for a human\"): the core of each of the 14 sentences that have one is its first chunk or chunks, so the two blocks of today's display can later be read from the chunks; and the extensions of spec 202 get no chunks in this spec (a later point)"
---

## Purpose

The owner asked on #836 (2026-12-30) that a chunk be the unit for saying and recalling the English aloud, not only a cut for showing the answer: every sentence of the patterns gets `chunks: string[]`, the first chunk an opening one can say aloud, cut by units of English meaning (not mechanically by grammar, not in Japanese word order), with a test that the chunks joined are the sentence. Today only 14 of the 74 sentences have a `core` (spec 200) and the other 60 come in one block, so How was your business trip? shows all at once although its opening How was your is worth practising. This spec is the data step only: the chunks and their tests. Showing the answer by chunks is a later spec, after another change to `src/Practice.tsx` is merged.

Refs #836.

## Before this spec

The patch was made on `proto/210`, a branch on `origin/main` at `9513b88`. Before applying it, check, from the root of the repository:

```sh
git fetch origin
git grep -c 'core?: string' -- src/phraseSets/chunkSet.ts
git grep -l 'spec 210' -- src | wc -l
git apply --check work-items/210-chunks-data.patch
```

The `git grep -c` must print `src/phraseSets/chunkSet.ts:1` (the cores of spec 200 are there), `git grep … | wc -l` `0`, and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/210-chunks-data.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-2, AC-3 and AC-5 and the list of changed tests are then written again from the new patch.

## Scope

- In scope: `src/phraseSets/chunkSet.ts` (the field `chunks` of the type of a phrase, its comment, and the chunks of the 74 sentences) and `src/phraseSets/chunkSet.test.ts` (the chunks in the literal of the set, and 3 new tests)
- Out of scope: every other file. Not changed: the `core` of spec 200 and its 14 values, `src/answerBlocks.ts`, `src/Practice.tsx`, `src/extensionCard.ts`, the extensions (`src/phraseSets/chunkExtensions.ts`, spec 202), the swaps (spec 126), the examples (spec 130), every screen, the delayed display, the database (the chunks are content of the app, not stored: `addChunkSet` inserts the Japanese and the English only; no migration), `package.json`, the lock file, `app.json`, `docs/`, `design/`, `store-listing/`, `.koba/` (other than the evidence of this spec). No new dependency

## The change

The change is exactly what `work-items/210-chunks-data.patch` makes: apply it with `git apply work-items/210-chunks-data.patch` and change nothing else.

1. **The shape** (the one proposed on #836). A phrase of `CHUNK_SET` is `{ native: string; target: string; core?: string; chunks: string[] }`; `chunks` is required, so a sentence added to the set later without chunks fails the type check. Example: `{ native: '出張はどうでしたか', target: 'How was your business trip?', chunks: ['How was your', 'business trip?'] }`.
2. **The join rule.** `chunks.join(' ') === target`, exactly: each chunk is whole words with no space at either end, punctuation stays with the word it follows (a comma at the end of its chunk, as in `Once we know the date,`, or inside it, as in `Ideally, we'd`), and the end mark (`.` or `?`) is on the last chunk and on no other.
3. **How the 74 were cut** (a proposal for the owner to check, like the splits of spec 200):
   - the first chunk is an opening that can be said on its own, at least two words; it is usually the opening of the pattern (I'm about to, It depends on, Why don't we, How was your);
   - a preposition that belongs to its verb stays with the words before it (working on, depends on, looking for, waiting for, looking forward to, walk you through, came across, think about, move on to); one that starts a phrase of place, direction, topic or purpose begins the next chunk (to the stand-up, on that issue, for lunch, with the connection, in the schedule). So 8 sentences cut inside the fixed words of their pattern (see "Decisions for a human");
   - a time, a place or a manner added at the end is a chunk of its own (next week, on Friday, today, this month, on the team, early today, by train, here, a lot);
   - a clause before a comma is a chunk (Once we know the date,);
   - a short sentence is still cut when its opening is worth practising (#836: How was your / business trip?); no sentence is left in one chunk;
   - two to four chunks, none longer than six words: 60 sentences in two, 12 in three, 2 in four.
4. **The relation with the core** (spec 200). Where a sentence has a `core` (14 of the 74), the core is its first chunk or its first chunks joined, and at least one chunk follows: the end of the core is a chunk boundary. The two blocks of today's display (the core, then the rest) are therefore a coarser reading of the chunks, and the display spec can read them from the chunks. The converse does not hold: the 60 sentences with no core have chunks too. `core` is not removed or changed.
5. **The extensions** (spec 202) get no chunks here: see "Later" and "Decisions for a human".
6. **Nothing reads the chunks yet.** No screen, hook or other module uses `chunks`; `answerBlocks` still reads `core`.

### Every visible change

None. The chunks are data and their tests; nothing in the app reads them.

### Not here

- Not the display: showing the answer chunk by chunk, the interval between chunks, their colours or spacing, and what a sentence without chunks shows (one's own phrases, the other sets, an edited sentence) stay open on #836 for the display spec.
- Not the extensions: their chunks are a later point.
- Not stored: the chunks are content of the app, not a column of `phrases`.
- Not the docs: another change writes the docs of #836.

### Later

Planned by #836, not in this spec, each in a spec of its own:

- the display by chunks (after the change to `src/Practice.tsx` now under review is merged), with the open points of #836: the interval per chunk, the colours or spacing, and the sentences without chunks; and whether `core` is then retired or read from the chunks;
- the chunks of the 37 extensions of spec 202. A simple rule for 33 of them (those with `from`): the chunks of the phrase they build on, its end mark dropped, then the extension's chunk with the end mark (How was your / business trip / last week?). It is not simple for all: `wrap-up-and-move-on` would get five chunks (… / and move on to / questions / now.), and the 4 new cores (I'll be out of the office, Ideally, we'd meet, Looks like there's a typo, It takes about an hour) need chunks written by hand.

## The chunks

The 74 sentences of `CHUNK_SET`, in its order. A slash is a cut between two chunks; n is the number of chunks; the last column is the core of spec 200, where the sentence has one, and the chunks it is made of. A proposal for the owner to check.

| # | Pattern | Chunks | n | Core (spec 200) |
|---|---|---|---|---|
| 1 | `I'm about to ~` | I'm about to / make a call. | 2 | — |
| 2 | `I'm about to ~` | I'm about to / join a meeting. | 2 | — |
| 3 | `I'm still working on ~` | I'm still working on / the slides. | 2 | — |
| 4 | `I'm still working on ~` | I'm still working on / that bug. | 2 | — |
| 5 | `I'm figuring out how to ~` | I'm figuring out / how to test it. | 2 | — |
| 6 | `I'm figuring out how to ~` | I'm figuring out / how to cut the cost. | 2 | — |
| 7 | `I'm planning to ~` | I'm planning to / release it / next week. | 3 | I'm planning to release it (chunks 1–2) |
| 8 | `I'm planning to ~` | I'm planning to / take Friday off. | 2 | — |
| 9 | `It depends on ~` | It depends on / the budget. | 2 | — |
| 10 | `It depends on ~` | It depends on / the weather. | 2 | — |
| 11 | `The hard part is ~` | The hard part is / finding the time. | 2 | — |
| 12 | `The hard part is ~` | The hard part is / the first step. | 2 | — |
| 13 | `I couldn't make it to ~` | I couldn't make it / to yesterday's meeting. | 2 | — |
| 14 | `I couldn't make it to ~` | I couldn't make it / to the stand-up. | 2 | — |
| 15 | `I'll walk you through ~` | I'll walk you through / the steps. | 2 | — |
| 16 | `I'll walk you through ~` | I'll walk you through / the changes. | 2 | — |
| 17 | `I came across ~` | I came across / a useful tool. | 2 | — |
| 18 | `I came across ~` | I came across / an old note. | 2 | — |
| 19 | `We're still looking for ~` | We're still looking for / the cause. | 2 | — |
| 20 | `We're still looking for ~` | We're still looking for / a venue. | 2 | — |
| 21 | `I'll be out ~` | I'll be out / all day / on Friday. | 3 | I'll be out (chunk 1) |
| 22 | `I'll be out ~` | I'll be out / on vacation / next week. | 3 | I'll be out (chunk 1) |
| 23 | `I'll keep ~` | I'll keep / testing it / today. | 3 | I'll keep testing it (chunks 1–2) |
| 24 | `I'll keep ~` | I'll keep / an eye on it. | 2 | — |
| 25 | `Ideally, we'd ~` | Ideally, we'd / finish it / this month. | 3 | Ideally, we'd finish it (chunks 1–2) |
| 26 | `Ideally, we'd ~` | Ideally, we'd / have one more person / on the team. | 3 | Ideally, we'd have one more person (chunks 1–2) |
| 27 | `Nothing has changed on ~` | Nothing has changed / on that issue. | 2 | — |
| 28 | `Nothing has changed on ~` | Nothing has changed / on the budget. | 2 | — |
| 29 | `I haven't ~ yet` | I haven't / replied yet. | 2 | — |
| 30 | `I haven't ~ yet` | I haven't / read the document yet. | 2 | — |
| 31 | `Once we know ~, I'll ~` | Once we know the date, / I'll let you know. | 2 | — |
| 32 | `Once we know ~, I'll ~` | Once we know the cause, / I'll fix it. | 2 | — |
| 33 | `I'm wondering if ~` | I'm wondering if / we can make the deadline. | 2 | — |
| 34 | `I'm wondering if ~` | I'm wondering if / he knows about this. | 2 | — |
| 35 | `Looks like there's ~` | Looks like there's / a problem / with the connection. | 3 | Looks like there's a problem (chunks 1–2) |
| 36 | `Looks like there's ~` | Looks like there's / a conflict / in the schedule. | 3 | Looks like there's a conflict (chunks 1–2) |
| 37 | `~ turned out to be ~` | The bug turned out to be / a setting mistake. | 2 | — |
| 38 | `~ turned out to be ~` | The meeting turned out to be / really useful. | 2 | — |
| 39 | `Let's wrap up ~ and move on to ~` | Let's wrap up / this topic / and move on to / the next one. | 4 | — |
| 40 | `Let's wrap up ~ and move on to ~` | Let's wrap up / the demo / and move on to / questions. | 4 | — |
| 41 | `I'm waiting for ~` | I'm waiting for / the client's reply. | 2 | — |
| 42 | `I'm waiting for ~` | I'm waiting for / the review. | 2 | — |
| 43 | `Let me confirm ~` | Let me confirm / one thing. | 2 | — |
| 44 | `Let me confirm ~` | Let me confirm / the schedule. | 2 | — |
| 45 | `What do you mean by ~` | What do you mean by / "shift left"? | 2 | — |
| 46 | `What do you mean by ~` | What do you mean by / that number? | 2 | — |
| 47 | `I'll check ~ and get back to you` | I'll check the schedule / and get back to you. | 2 | — |
| 48 | `I'll check ~ and get back to you` | I'll check with the team / and get back to you. | 2 | — |
| 49 | `Could you say ~ again` | Could you say / that again? | 2 | — |
| 50 | `Could you say ~ again` | Could you say / the last part again? | 2 | — |
| 51 | `Recently, I've been ~` | Recently, I've been / making an English app. | 2 | — |
| 52 | `Recently, I've been ~` | Recently, I've been running / a lot. | 2 | Recently, I've been running (chunk 1) |
| 53 | `I'm looking forward to ~` | I'm looking forward to / the ski trip. | 2 | — |
| 54 | `I'm looking forward to ~` | I'm looking forward to / the weekend. | 2 | — |
| 55 | `I feel like ~` | I feel like / having a beer. | 2 | — |
| 56 | `I feel like ~` | I feel like / going to bed / early today. | 3 | I feel like going to bed (chunks 1–2) |
| 57 | `It takes about ~` | It takes about / 10 minutes / to get to the station. | 3 | It takes about 10 minutes (chunks 1–2) |
| 58 | `It takes about ~` | It takes about / 20 minutes / by train. | 3 | It takes about 20 minutes (chunks 1–2) |
| 59 | `This is our first time ~` | This is our first time / skiing. | 2 | — |
| 60 | `This is our first time ~` | This is our first time / here. | 2 | This is our first time (chunk 1) |
| 61 | `Do you have a recommendation for ~` | Do you have a recommendation / for lunch? | 2 | — |
| 62 | `Do you have a recommendation for ~` | Do you have a recommendation / for a ski school? | 2 | — |
| 63 | `Please ~ more slowly` | Please speak / more slowly. | 2 | — |
| 64 | `Please ~ more slowly` | Please say it / more slowly. | 2 | — |
| 65 | `What do you think about ~` | What do you think about / the new plan? | 2 | — |
| 66 | `What do you think about ~` | What do you think about / this design? | 2 | — |
| 67 | `Why don't we ~` | Why don't we / take a short break? | 2 | — |
| 68 | `Why don't we ~` | Why don't we / talk again / next week? | 3 | Why don't we talk again (chunks 1–2) |
| 69 | `When can you ~` | When can you / send me the slides? | 2 | — |
| 70 | `When can you ~` | When can you / take a look? | 2 | — |
| 71 | `Where is ~` | Where is / the ticket office? | 2 | — |
| 72 | `Where is ~` | Where is / the nearest restroom? | 2 | — |
| 73 | `How was ~` | How was your / vacation? | 2 | — |
| 74 | `How was ~` | How was your / business trip? | 2 | — |

The 8 sentences whose first chunk is not the whole opening of their pattern (the cut is inside its fixed words): 5 and 6 (`I'm figuring out how to ~`: I'm figuring out / how to …), 13 and 14 (`I couldn't make it to ~`: … make it / to …), 27 and 28 (`Nothing has changed on ~`: … changed / on …), 61 and 62 (`Do you have a recommendation for ~`: … a recommendation / for …).

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/210-chunks-data.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/210-chunks-data.patch` (`53f7b55cfb923465b1786c939fb1f4e30fddb36a` when this spec was written, from `git diff HEAD~1 HEAD -- src` on `proto/210`) |
| AC-2 | The tests of the changed file pass | The commands of "The tests (AC-2)": `ac2.txt` counts `10 passed` and no `failed`, and `ac2-spec210.txt` counts `3 passed` (the 3 new tests) |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only `src/phraseSets/chunkSet.ts`, `src/phraseSets/chunkSet.test.ts`, `specs/210-chunks-data.md`, `work-items/210-chunks-data.md`, `work-items/210-chunks-data.patch` and files under `.koba/evidence/210/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^-\s*(test\|it\|describe)\('` prints `0` (no test renamed or removed) and the same with `^\+` prints `4` (the 3 new tests and their group). For each file, `git diff origin/main...HEAD -- <file> \| grep -E '^-' \| grep -vc '^---'` prints `75` for `src/phraseSets/chunkSet.ts` (the type and the 74 phrase lines) and `2` for `src/phraseSets/chunkSet.test.ts` |
| AC-4 | The tests catch chunks that do not join to the sentence, a sentence in one chunk, a core that ends inside a chunk, an opening of one word, and a sentence with no chunks | The steps of "Breaking the data (AC-4)" |
| AC-5 | The checks pass, and the tests are 3 more | `.koba/verify.sh` passes, and its `Tests:` line counts 3 tests more than the `Tests:` line of `.koba/evidence/210/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1094 against 1091 when this spec was written: 3 added, none removed or renamed, 1 changed as listed below) |

### New tests (3)

`src/phraseSets/chunkSet.test.ts`, group "the chunks of each sentence (spec 210)":

- "every one of the 74 sentences has chunks that, joined with one space, are its target exactly; each chunk is trimmed words, and only the last ends in the end mark (spec 210)"
- "the 74 sentences are in two to four chunks (60 in two, 12 in three, 2 in four), none in one; the first chunk is an opening of two words or more, and no chunk is longer than six words (spec 210)" (also: the chunks are the table `CHUNKS` of the test, word for word)
- "where a sentence has a core (spec 200), the core is its first chunks joined: a chunk ends where the core ends, and at least one chunk follows it (spec 210)" (the 14 cores)

### Renamed and changed existing tests (0)

None.

### Changed existing tests, not renamed (1)

- `src/phraseSets/chunkSet.test.ts`: "the chunk set is the 37 patterns of specs 034, 045 and 157" (the literal of the set has the chunks of each sentence, and the keys of a phrase include `chunks`). What it checks is the same: the set is its literal, key for key. It cannot stay as it is with `chunks` on the phrase, the shape #836 asks for; see "Decisions for a human".

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/210
E=.koba/evidence/210
npx jest src/phraseSets/chunkSet.test.ts > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
npx jest src/phraseSets/chunkSet.test.ts -t "spec 210" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2-spec210.txt
command rm $E/ac2-full.txt
```

## Breaking the data (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line of `src/phraseSets/chunkSet.ts` and is for the run only; each run is the whole suite (about 45 s on a Mac). `run` is the helper of spec 199: it leaves out jest's `Summary of all failing tests` repeat and the `● Console` lines, so each failed test is listed once, after its `FAIL <file>` line.

1. Keep a copy of the file the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s210/phraseSets .koba/evidence/210
: > .koba/evidence/210/ac4.txt
F="phraseSets/chunkSet.ts"
for f in ${=F}; do command cp -f "src/$f" ".bak/s210/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s210/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/210/ac4.txt; npx jest 2>&1 | awk '/^Summary of all failing tests/{s=1} /^Tests:/{s=0} !s' | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/210/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s210/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/210/ac4.txt; }
P=phraseSets/chunkSet.ts
```

2. **Chunks that do not join to the sentence** (make the call in the chunks, make a call in the target):

```sh
sed -i '' "s/chunks: \[\"I'm about to\", 'make a call.'\] },\$/chunks: [\"I'm about to\", 'make the call.'] },/" src/$P
st $P; run 2; put_back
```

3. **A sentence in one chunk:**

```sh
sed -i '' "s/chunks: \['How was your', 'business trip?'\] },\$/chunks: ['How was your business trip?'] },/" src/$P
st $P; run 3; put_back
```

4. **A core that ends inside a chunk** (Recently, I've been running a lot. cut like the other sentence of its pattern; its core is Recently, I've been running):

```sh
sed -i '' "s/chunks: \[\"Recently, I've been running\", 'a lot.'\] },\$/chunks: [\"Recently, I've been\", 'running a lot.'] },/" src/$P
st $P; run 4; put_back
```

5. **An opening of one word:**

```sh
sed -i '' "s/chunks: \[\"Recently, I've been\", 'making an English app.'\] },\$/chunks: ['Recently,', \"I've been making an English app.\"] },/" src/$P
st $P; run 5; put_back
```

6. **A sentence with no chunks** (the type check catches it too; jest does not check types):

```sh
sed -i '' "s/target: 'Where is the ticket office?', chunks: \['Where is', 'the ticket office?'\] },\$/target: 'Where is the ticket office?' },/" src/$P
st $P; run 6; put_back
```

`st` must print 1 and 1 in every step. Each run has 1094 tests. Every failure is under `FAIL src/phraseSets/chunkSet.test.ts`, and the runs must report:

- steps 2 and 6, 3 failed and 1091 passed: "the chunk set is the 37 patterns of specs 034, 045 and 157", "every one of the 74 sentences has chunks that, joined with one space, are its target exactly; … (spec 210)" and "the 74 sentences are in two to four chunks … (spec 210)";
- steps 3 and 5, 2 failed and 1092 passed: "the chunk set is the 37 patterns of specs 034, 045 and 157" and "the 74 sentences are in two to four chunks … (spec 210)";
- step 4, 3 failed and 1091 passed: "the chunk set is the 37 patterns of specs 034, 045 and 157", "the 74 sentences are in two to four chunks … (spec 210)" and "where a sentence has a core (spec 200), the core is its first chunks joined: … (spec 210)".

7. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/210/ac4.txt
command rm .bak/s210/phraseSets/*.orig && rmdir .bak/s210/phraseSets .bak/s210 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/210` (on `9513b88`): `npx tsc --noEmit`, `npm run -s lint` and `npx jest` passed, with 1091 tests in 77 test files before the change and 1094 in 77 with it. With only the code changed and no test changed, 1 test failed (the changed test above). `src/phraseSets/chunkSet.test.ts` alone passed with 10 tests, the 3 new tests among them (`-t "spec 210"`: 3 passed). The breaks of steps 2 to 6 gave the counts and tests written under step 6, each test once; the copies and the output were kept outside the repository for that run, and the patch id after them was the id of AC-1. `git apply --check` of the patch succeeded on a clean worktree of `origin/main` at `9513b88`. The app was not run (nothing visible changes).

## Decisions for a human

- **The 74 chunk lists** (assistant's proposal, "The chunks"): check them on the PR. The doubtful ones:
  - *I'm figuring out / how to test it.* and *I'm figuring out / how to cut the cost.*: cut before how to (how to test it is the unit said), inside the pattern `I'm figuring out how to ~`. The other way, *I'm figuring out how to / test it.*, keeps the pattern whole but leaves a last chunk of two words.
  - *I couldn't make it / to yesterday's meeting.*, *Nothing has changed / on that issue.*, *Do you have a recommendation / for lunch?* (and their second sentences): to, on and for start a phrase of direction, topic or purpose, so they begin the next chunk, inside the fixed words of the pattern. Recommended as they are; the other way is the pattern's whole opening as the first chunk (I couldn't make it to / yesterday's meeting.).
  - *I'll keep / an eye on it.*: cut at the pattern `I'll keep ~`, which splits the idiom keep an eye on. One chunk is the other choice.
  - *Could you say / that again?* and *I haven't / replied yet.*: short sentences cut to practise the opening (as #836 does with How was your / business trip?). One chunk each is the other choice; no sentence is left in one chunk now.
  - *Recently, I've been running / a lot.*: its opening differs from *Recently, I've been / making an English app.* because its core (Recently, I've been running) must end where a chunk ends; the other way is three chunks, Recently, I've been / running / a lot.
  - *The bug turned out to be / a setting mistake.* and *The meeting turned out to be / really useful.*: the subject and the pattern in one first chunk of up to six words. The other way is three chunks (The bug / turned out to be / a setting mistake.).
  - *Let's wrap up / this topic / and move on to / the next one.* and *… / the demo / and move on to / questions.*: the two sentences in four chunks, so that no chunk is longer than six words and move on to stays with its verb.
  - *Once we know the date, / I'll let you know.* and *Once we know the cause, / I'll fix it.*: the clause before the comma is one chunk of five words; Once we know / the date, / I'll let you know. would practise the opening alone.
- **The shape** (assistant's choice, the one of #836): a required `chunks` on each phrase of `CHUNK_SET`, written as words so it reads on the PR, not a separate table and not a list of word counts. It changes 1 existing test, which checks the literal of the set key for key (a separate table would have changed none, but would not be the shape #836 asks for).
- **The relation with the core** (assistant's choice, tested): where a sentence has a `core`, the core is its first chunks joined and at least one chunk follows, so a chunk boundary falls at the end of the core. `core` stays as it is and `answerBlocks` still reads it. Recommended for the display spec: read the blocks from the chunks and retire `core`, or keep `core` as the place of the first pause; that is for the owner then.
- **The extensions** (assistant's choice): no chunks in this spec. The rule for 33 of them is simple (the phrase's chunks, then the extension's chunk), but one would get five chunks and the 4 new cores need chunks written by hand, so all 37 are a later point ("Later").
- **No sentence in one chunk** (assistant's choice): every sentence is cut, because each has an opening worth practising; the three that could stay one chunk are listed above (Could you say that again?, I haven't replied yet., I'll keep an eye on it.).
- **The bounds tested** (assistant's choice): two to four chunks, a first chunk of two words or more, no chunk longer than six words. A later sentence that needs another bound changes the test.
- **The name `chunks`** follows #836. It shares its word with `CHUNK_SET.chunks`, the patterns; a rename of either is not in this spec.
- **The open points of #836** (the interval per chunk, the colours or spacing, the sentences without chunks) stay open for the display spec.
- **#836 stays open** (Refs #836): this is its data step; the display comes later. It is not in `issues`.
