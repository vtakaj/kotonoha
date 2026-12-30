---
id: 200
title: The delayed display in two blocks for the chunk set — each sentence of the chunk set that has a chunk after its core gets that core (14 of the 74, a proposal for the owner to check); practice shows such a sentence's core at the end of the wait and the chunk 500 ms after it, and the other 60 whole in one block; the learner's own phrases, the other sets and first-words mode keep the word at a time
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/200-two-blocks.md
irreversible: []
issues: []
human_check:
  - "The 74 splits of \"The splits\" (a proposal, like the swaps of spec 126 and the examples of spec 130): that the 14 cores and their chunks are where the owner would cut, and that the 60 sentences kept in one block have no chunk to cut off (in particular the questions of \"Decisions for a human\": Once we know ~, I'm wondering if he knows about this., This is our first time here., Why don't we talk again next week?, Recently, I've been running a lot.)"
  - "The timing on a device, with 練習する or 練習を始める and the delay of the settings (7 s by default): on I'll be out all day on Friday. (型 I'll be out ~) the core I'll be out comes alone at the end of the wait, all day on Friday. half a second later, and the marks a quarter of a second after that; on a sentence of the chunk set with no core (I'm about to make a call.) the whole sentence comes at once at the end of the wait; one's own phrase still comes a word at a time, with the half-second pause after its first words. Is half a second between the blocks right?"
  - "The look of the two blocks: the core in the soft grey of a fresh word, then black when the chunk comes in grey after it; the pattern words of the core turn to the colour of the pattern as before. Nothing else on the screen moves"
---

## Purpose

The owner decided on #806 (2026-12-30) that the delayed display (#43, 時間差表示) splits into two blocks by default: the core (subject and verb, with its object) and the chunk added after it (docs/requirements.md, the principles of practice and "The opening and the longer sentence (2026-12-30)"). With this spec the learner who waits for the answer to a sentence of the chunk set (型で言う) sees the core first and the chunk after it, in two blocks, in place of a word at a time. Sentences without split data (one's own phrases, the other sets) keep today's display. This is the first spec of a series; see "Later".

Refs #806.

## Before this spec

The patch was made on `proto/200`, a branch on `origin/main` at `43e9464` (with the docs of #806 merged). Before applying it, check, from the root of the repository:

```sh
git fetch origin
git grep -c 'The delayed display (#43) splits into two blocks' -- docs/requirements.md
test -e src/answerBlocks.ts; echo $?
git grep -l 'spec 200' -- src | wc -l
git apply --check work-items/200-two-blocks.patch
```

The `git grep -c` must print `docs/requirements.md:1` (the rule of #806 is merged), `test -e` `1`, `git grep … | wc -l` `0`, and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/200-two-blocks.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-2, AC-3 and AC-5 and the lists of changed tests are then written again from the new patch.

## Scope

- In scope: the optional `core` of a sentence of `CHUNK_SET` and its 14 values (`src/phraseSets/chunkSet.ts`, with its header comment, which still said 20 patterns); the new `src/answerBlocks.ts`; the schedule of the answer in `src/Practice.tsx` for the sentences of the chunk set; the tests listed below
- Out of scope: every other file. Not changed: the display of every sentence that is not one of the chunk set (a word at a time, specs 014 and 123; decision 009, item 5 stands for them), the delay and its settings (`answerDelayFor`, `DELAY_CHOICES`), first-words mode (spec 080) and `firstWordCount` (spec 052), 答えを見る (spec 123), the marks, 聞く, the pattern card, the cards of 替えて言う and the steps of 続きを言う and 場面で言う, 3秒チャレンジ and every other screen (none of them shows the answer a word at a time: only `Practice.tsx` does), the look of a word (shown, fresh, hidden, the colour of the pattern), the database (the core is not stored: no migration, no new column), `app.json`, `docs/`, `design/`, `store-listing/`, `.koba/` (other than the evidence of this spec). No new dependency

## The change

The change is exactly what `work-items/200-two-blocks.patch` makes: apply it with `git apply work-items/200-two-blocks.patch` and change nothing else.

1. **The split is data.** A sentence of `CHUNK_SET` may have `core`, the words it starts with, when one chunk follows them: `{ native: '金曜日は一日いません', target: "I'll be out all day on Friday.", core: "I'll be out" }`. The core is the first words of `target` (at least one, fewer than all), never cut inside the fixed words of the pattern or between a verb and its object. A sentence without `core` is one block. 14 of the 74 sentences have one (table below); the other 60 do not. The core is written as words, not as a number of words, so the owner reads it as it is on the PR. It is a proposal for the owner to check, like the swaps of spec 126 and the examples of spec 130. The header comment of `chunkSet.ts` now says 37 patterns (specs 034, 045 and 157).
2. **The blocks of a sentence.** `answerBlocks(target)` in `src/answerBlocks.ts` gives, for a sentence of `CHUNK_SET`, the number of words out after each block: `[3, 7]` for I'll be out all day on Friday., `[n]` for one of n words with no core. It finds the sentence word for word in `CHUNK_SET`, so a sentence of a pattern has its blocks wherever it is practised (a ladder, 練習する, the phrases screen). For any other sentence it gives `undefined`: the learner's own phrases, the phrase sets, the cards of 替えて言う, and a sentence of the chunk set the learner has edited. The core is not stored in the database.
3. **The schedule** (`Practice.tsx`, default mode), with the wait `d` (the delay of the settings, shortened by spec 083's `answerDelayFor`). `scheduleOf` gives the steps and their times:
   - a sentence of the chunk set with a core: the core at `d` (where the first word comes in a word at a time), fresh; the chunk at `d + 500`, fresh, with the core shown; the whole answer, and with it the marks and 聞く, at `d + 500 + 240`;
   - a sentence of the chunk set with no core: the whole sentence at `d`, fresh; the whole answer at `d + 240`;
   - any other sentence: as today, a word every 240 ms from `d`, the first words alone for 500 ms (spec 123), then the rest, and the whole answer 240 ms after the last word.

   The new constant `CHUNK_PAUSE_MS` (500 ms) is as long as the pause of spec 123, `FIRST_WORDS_PAUSE_MS`, which stays for the word at a time. 240 ms (`STEP_MS`) is the time the last part stays fresh before the answer is whole, as before. Both pauses stay provisional.
4. **First-words mode (spec 080) is unchanged.** It still shows its first words a word at a time, 240 ms apart, and the marks 240 ms after the last; the chunk never shows before the mark, and the whole answer shows for 1500 ms after it. Its first words may be shorter or longer than the core (I'll be out are both; I'm planning to are the first words of I'm planning to release it next week.); the blocks are not used in that mode, because it shows only the opening and a block would show more.
5. **答えを見る** (spec 123) still shows the whole answer at once, from either block.
6. The look of a word does not change: a fresh word in the soft grey (`palette.textSoft`), a shown word in the text colour or, in the pattern, the colour of the pattern, a hidden word in the colour of the card. The words stay in one text, so a block that comes does not move the line.

### Every visible change

Only on the sentences of the chunk set (型で言う: the ladder of today's pattern, 基本のひとこと of a scene, and the sentences of the chunk set in 練習する):

- After the wait, the answer no longer comes a word at a time. A sentence with a core (14 of 74): the core at once, then the chunk half a second later. A sentence with no core (60 of 74): the whole sentence at once.
- On these sentences the first words no longer stand alone for half a second before the rest (spec 123): the pause is between the core and the chunk, and a sentence with no core has none.
- The marks and 聞く come sooner on them: at 7.74 s for I'll be out all day on Friday. (was 9.18 s), at 7.24 s for I'm about to make a call. (was 8.94 s), with the delay of 7 s.
- VoiceOver reads the visible words, as before: the core, then the whole sentence.

Not changed: one's own phrases, the phrase sets, the cards of 替えて言う and an edited sentence of the chunk set (still a word at a time, with the pause after the first words), first-words mode, the time before the answer, 答えを見る, the marks, 聞く, every other screen.

### Not here

- Not the sentences of the learner's own or of another phrase set: they have no split data and keep the word at a time; whether they get blocks is for a later spec (see "Decisions for a human").
- Not stored: the core is content of the app, not a column of `phrases`.
- Not the docs: R-16 ("Done a word at a time") and decision 009, item 5 ("the first words appear alone, and the rest a moment later") stay true of every sentence but those of the chunk set; another change notes the exception in the docs.

### Later

Planned by #806, not in this spec, each in a spec of its own:

- the data of the extensions: for each core, the chunks that can follow it;
- whether the learner's own phrases and the other sets get blocks (they have no split data);
- practising the longer sentence (a core and one chunk) between steps;
- retiring self-extension (adding on by oneself), and making the openings cores (step 1 says a short core aloud).

## The splits

The 74 sentences of `CHUNK_SET`, in its order. Block 2 is what comes 500 ms after block 1; "one block" means the whole sentence comes at once. A proposal for the owner to check.

| # | Pattern | Block 1: the core | Block 2: the chunk after it |
|---|---|---|---|
| 1 | `I'm about to ~` | I'm about to make a call. | — (one block) |
| 2 | `I'm about to ~` | I'm about to join a meeting. | — (one block) |
| 3 | `I'm still working on ~` | I'm still working on the slides. | — (one block) |
| 4 | `I'm still working on ~` | I'm still working on that bug. | — (one block) |
| 5 | `I'm figuring out how to ~` | I'm figuring out how to test it. | — (one block) |
| 6 | `I'm figuring out how to ~` | I'm figuring out how to cut the cost. | — (one block) |
| 7 | `I'm planning to ~` | I'm planning to release it | next week. |
| 8 | `I'm planning to ~` | I'm planning to take Friday off. | — (one block) |
| 9 | `It depends on ~` | It depends on the budget. | — (one block) |
| 10 | `It depends on ~` | It depends on the weather. | — (one block) |
| 11 | `The hard part is ~` | The hard part is finding the time. | — (one block) |
| 12 | `The hard part is ~` | The hard part is the first step. | — (one block) |
| 13 | `I couldn't make it to ~` | I couldn't make it to yesterday's meeting. | — (one block) |
| 14 | `I couldn't make it to ~` | I couldn't make it to the stand-up. | — (one block) |
| 15 | `I'll walk you through ~` | I'll walk you through the steps. | — (one block) |
| 16 | `I'll walk you through ~` | I'll walk you through the changes. | — (one block) |
| 17 | `I came across ~` | I came across a useful tool. | — (one block) |
| 18 | `I came across ~` | I came across an old note. | — (one block) |
| 19 | `We're still looking for ~` | We're still looking for the cause. | — (one block) |
| 20 | `We're still looking for ~` | We're still looking for a venue. | — (one block) |
| 21 | `I'll be out ~` | I'll be out | all day on Friday. |
| 22 | `I'll be out ~` | I'll be out | on vacation next week. |
| 23 | `I'll keep ~` | I'll keep testing it | today. |
| 24 | `I'll keep ~` | I'll keep an eye on it. | — (one block) |
| 25 | `Ideally, we'd ~` | Ideally, we'd finish it | this month. |
| 26 | `Ideally, we'd ~` | Ideally, we'd have one more person | on the team. |
| 27 | `Nothing has changed on ~` | Nothing has changed on that issue. | — (one block) |
| 28 | `Nothing has changed on ~` | Nothing has changed on the budget. | — (one block) |
| 29 | `I haven't ~ yet` | I haven't replied yet. | — (one block) |
| 30 | `I haven't ~ yet` | I haven't read the document yet. | — (one block) |
| 31 | `Once we know ~, I'll ~` | Once we know the date, I'll let you know. | — (one block) |
| 32 | `Once we know ~, I'll ~` | Once we know the cause, I'll fix it. | — (one block) |
| 33 | `I'm wondering if ~` | I'm wondering if we can make the deadline. | — (one block) |
| 34 | `I'm wondering if ~` | I'm wondering if he knows about this. | — (one block) |
| 35 | `Looks like there's ~` | Looks like there's a problem | with the connection. |
| 36 | `Looks like there's ~` | Looks like there's a conflict | in the schedule. |
| 37 | `~ turned out to be ~` | The bug turned out to be a setting mistake. | — (one block) |
| 38 | `~ turned out to be ~` | The meeting turned out to be really useful. | — (one block) |
| 39 | `Let's wrap up ~ and move on to ~` | Let's wrap up this topic and move on to the next one. | — (one block) |
| 40 | `Let's wrap up ~ and move on to ~` | Let's wrap up the demo and move on to questions. | — (one block) |
| 41 | `I'm waiting for ~` | I'm waiting for the client's reply. | — (one block) |
| 42 | `I'm waiting for ~` | I'm waiting for the review. | — (one block) |
| 43 | `Let me confirm ~` | Let me confirm one thing. | — (one block) |
| 44 | `Let me confirm ~` | Let me confirm the schedule. | — (one block) |
| 45 | `What do you mean by ~` | What do you mean by "shift left"? | — (one block) |
| 46 | `What do you mean by ~` | What do you mean by that number? | — (one block) |
| 47 | `I'll check ~ and get back to you` | I'll check the schedule and get back to you. | — (one block) |
| 48 | `I'll check ~ and get back to you` | I'll check with the team and get back to you. | — (one block) |
| 49 | `Could you say ~ again` | Could you say that again? | — (one block) |
| 50 | `Could you say ~ again` | Could you say the last part again? | — (one block) |
| 51 | `Recently, I've been ~` | Recently, I've been making an English app. | — (one block) |
| 52 | `Recently, I've been ~` | Recently, I've been running | a lot. |
| 53 | `I'm looking forward to ~` | I'm looking forward to the ski trip. | — (one block) |
| 54 | `I'm looking forward to ~` | I'm looking forward to the weekend. | — (one block) |
| 55 | `I feel like ~` | I feel like having a beer. | — (one block) |
| 56 | `I feel like ~` | I feel like going to bed | early today. |
| 57 | `It takes about ~` | It takes about 10 minutes | to get to the station. |
| 58 | `It takes about ~` | It takes about 20 minutes | by train. |
| 59 | `This is our first time ~` | This is our first time skiing. | — (one block) |
| 60 | `This is our first time ~` | This is our first time | here. |
| 61 | `Do you have a recommendation for ~` | Do you have a recommendation for lunch? | — (one block) |
| 62 | `Do you have a recommendation for ~` | Do you have a recommendation for a ski school? | — (one block) |
| 63 | `Please ~ more slowly` | Please speak more slowly. | — (one block) |
| 64 | `Please ~ more slowly` | Please say it more slowly. | — (one block) |
| 65 | `What do you think about ~` | What do you think about the new plan? | — (one block) |
| 66 | `What do you think about ~` | What do you think about this design? | — (one block) |
| 67 | `Why don't we ~` | Why don't we take a short break? | — (one block) |
| 68 | `Why don't we ~` | Why don't we talk again | next week? |
| 69 | `When can you ~` | When can you send me the slides? | — (one block) |
| 70 | `When can you ~` | When can you take a look? | — (one block) |
| 71 | `Where is ~` | Where is the ticket office? | — (one block) |
| 72 | `Where is ~` | Where is the nearest restroom? | — (one block) |
| 73 | `How was ~` | How was your vacation? | — (one block) |
| 74 | `How was ~` | How was your business trip? | — (one block) |

How the 14 were chosen (the rule of item 1): the core is the shortest start that stands as a sentence (subject and verb, with the object or complement the verb needs) and holds every fixed word of the pattern; the chunk is what is left after it, when it adds where, when, how long or with what (next week, all day on Friday, today, this month, on the team, with the connection, in the schedule, a lot, early today, to get to the station, by train, here). A sentence is one block when nothing is left after such a core: the object of the pattern (the slides, that bug), a fixed word at the end (yet, again, more slowly, and get back to you), two clauses (Once we know ~, I'll ~), or a clause as the object (I'm wondering if ~).

### New tests (9)

- `src/answerBlocks.test.ts`, group "the blocks of the delayed display (spec 200)":
  - "a sentence of the chunk set with a core is two blocks, the core and then the whole; one with no core is one block (spec 200)"
  - "any other sentence has no blocks and keeps the word at a time: the learner's own, another set, a swap, a sentence of the chunk set changed by a word (spec 200)"
- `src/phraseSets/chunkSet.test.ts`, group "the core and the chunk after it (spec 200)":
  - "every sentence of the chunk set has a valid split: a core is its first words, at least one and fewer than all, and holds every fixed word of its pattern (spec 200)"
  - "14 of the 74 sentences are split into a core and a chunk; the other 60 are one block (spec 200)"
- `src/Practice.test.tsx`:
  - "a sentence of the chunk set comes in two blocks: the core at the end of the wait, the chunk after it 500 ms later (spec 200)" (looks, colours, the label read out, no marks or 聞く before the whole answer)
  - "a sentence of the chunk set with no core comes whole in one block (spec 200)"
  - "in pattern practice the pattern words come with the core and take the colour of the pattern when the chunk comes (spec 200)"
  - "a sentence that is not word for word one of the chunk set keeps the word at a time and the pause after its first words (spec 123; spec 200)" (I'll be out all day on Monday.)
  - in "first-words mode": "a sentence of the chunk set with a core still flows in a word at a time up to its first words; no blocks in first-words mode (spec 080; spec 200)"

### Renamed and changed existing tests (0)

None. The tests of the word at a time (spec 014, spec 123: "the answer flows in one word at a time", "the rest of the answer comes 500 ms after the first words (spec 123)", "the pattern words flow in like the others" and the others on Nice to meet you, Good morning, I'm about to leave the office.) are as on `origin/main`: those sentences are not of the chunk set.

### Changed existing tests, not renamed (5)

What they check is the same; they use sentences of the chunk set, which now come in a block.

- `src/Practice.test.tsx` (2): "a phrase of a pattern shows its answer like any phrase" and "pattern practice shortens the time too, after the pattern card" (Once we know the date, I'll let you know., a sentence of the chunk set with no core: all nine words fresh at the end of the wait, whole 240 ms later).
- `src/App.test.tsx` (1): "a new install: …" › "the first sentence of 練習する keeps its answer back under the two lines until 閉じる, and the next sentence waits 7 seconds as before (spec 162)" (the first block of a sentence of the chunk set is out at the end of the wait, in place of one word; two lines).
- `src/phraseSets/chunkSet.test.ts` (2): "the chunk set is the 37 patterns of specs 034, 045 and 157" (the 14 cores are in its literal, and a sentence may have the key `core`); "the first ten chunks come from spec 015" (compares the native and target only).

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/200-two-blocks.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/200-two-blocks.patch` (`91b97c39c1b57e7efd456d897211064f655b32e1` when this spec was written, from `git diff HEAD~1 HEAD -- src` on `proto/200`) |
| AC-2 | The tests of the changed files pass | The commands of "The tests (AC-2)": `ac2.txt` counts `570 passed` and no `failed`, and `ac2-spec200.txt` counts `9 passed` (the 9 new tests) |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only the files of Scope, `specs/200-two-blocks.md`, `work-items/200-two-blocks.md`, `work-items/200-two-blocks.patch` and files under `.koba/evidence/200/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^-\s*(test\|it\|describe)\('` prints `0` (no test renamed or removed) and the same with `^\+` prints `11` (the 9 new tests and their 2 new groups). For each file, `git diff origin/main...HEAD -- <file> \| grep -E '^-' \| grep -vc '^---'` prints `15` for `src/Practice.tsx`, `16` for `src/phraseSets/chunkSet.ts`, `3` for `src/Practice.test.tsx`, `2` for `src/App.test.tsx`, `4` for `src/phraseSets/chunkSet.test.ts`, and `0` for the two new files |
| AC-4 | The tests catch a sentence not split, a chunk that comes one step after the core, first-words mode taking the blocks, a core that is not the first words of its sentence, a core that cuts its pattern, and a sentence that is not of the chunk set shown in a block | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 9 more | `.koba/verify.sh` passes, and its `Tests:` line counts 9 tests more than the `Tests:` line of `.koba/evidence/200/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1075 against 1066 when this spec was written: 9 added, none removed or renamed, 5 changed as listed above) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/200
E=.koba/evidence/200
T="src/answerBlocks.test.ts src/phraseSets/chunkSet.test.ts src/Practice.test.tsx src/App.test.tsx"
npx jest ${=T} > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
npx jest src/answerBlocks.test.ts src/phraseSets/chunkSet.test.ts src/Practice.test.tsx -t "spec 200" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2-spec200.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line and is for the run only; each run is the whole suite (about 45 s on a Mac). With more than 20 test files, jest repeats the failures at the end under `Summary of all failing tests`; `run` leaves that repeat out (spec 199), so each failed test is listed once, after its `FAIL <file>` line. A line `● Console` is a message a test printed, not a failure; `run` leaves it out.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s200/phraseSets .koba/evidence/200
: > .koba/evidence/200/ac4.txt
F="Practice.tsx answerBlocks.ts phraseSets/chunkSet.ts"
for f in ${=F}; do command cp -f "src/$f" ".bak/s200/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s200/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/200/ac4.txt; npx jest 2>&1 | awk '/^Summary of all failing tests/{s=1} /^Tests:/{s=0} !s' | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/200/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s200/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/200/ac4.txt; }
```

2. **No sentence is split** (every sentence one block):

```sh
P=answerBlocks.ts
sed -i '' 's/^  return c > 0 \&\& c < n ? \[c, n\] : \[n\];$/  return [n];/' src/$P
st $P; run 2; put_back
```

3. **The chunk comes one step (240 ms) after the core**, not 500 ms:

```sh
P=Practice.tsx
sed -i '' 's/^  if (blocks) return { stops: blocks, at: blocks.map((_, k) => CHUNK_PAUSE_MS \* k) };$/  if (blocks) return { stops: blocks, at: blocks.map((_, k) => STEP_MS * k) };/' src/$P
st $P; run 3; put_back
```

4. **First-words mode takes the blocks:**

```sh
P=Practice.tsx
sed -i '' 's/^  const blocks = firstOnly || wordCount === 0 ? undefined : answerBlocks(target);$/  const blocks = wordCount === 0 ? undefined : answerBlocks(target);/' src/$P
st $P; run 4; put_back
```

5. **A core that is not the first words of its sentence** (I will be out for I'll be out):

```sh
P=phraseSets/chunkSet.ts
sed -i '' "s/^        { native: '金曜日は一日いません', target: \"I'll be out all day on Friday.\", core: \"I'll be out\" },$/        { native: '金曜日は一日いません', target: \"I'll be out all day on Friday.\", core: \"I will be out\" },/" src/$P
st $P; run 5; put_back
```

6. **A core that cuts its pattern** (Looks like, without there's):

```sh
P=phraseSets/chunkSet.ts
sed -i '' "s/^        { native: '接続に問題があるようです', target: \"Looks like there's a problem with the connection.\", core: \"Looks like there's a problem\" },$/        { native: '接続に問題があるようです', target: \"Looks like there's a problem with the connection.\", core: \"Looks like\" },/" src/$P
st $P; run 6; put_back
```

7. **A sentence that is not of the chunk set comes in one block** (its word at a time is lost):

```sh
P=answerBlocks.ts
sed -i '' 's/^  if (!CORES.has(target)) return undefined;$/  if (!CORES.has(target)) return [splitWords(target).length];/' src/$P
st $P; run 7; put_back
```

`st` must print 1 and 1 in every step. Each run has 1075 tests. The runs must report:

- step 2, 3 failed and 1072 passed: `FAIL src/answerBlocks.test.ts` "a sentence of the chunk set with a core is two blocks, … (spec 200)"; `FAIL src/Practice.test.tsx` "a sentence of the chunk set comes in two blocks: … (spec 200)" and "in pattern practice the pattern words come with the core … (spec 200)";
- step 3, 2 failed and 1073 passed: `FAIL src/Practice.test.tsx` "a sentence of the chunk set comes in two blocks: … (spec 200)" and "in pattern practice the pattern words come with the core … (spec 200)";
- step 4, 1 failed and 1074 passed: `FAIL src/Practice.test.tsx` "first-words mode" › "a sentence of the chunk set with a core still flows in a word at a time up to its first words; … (spec 080; spec 200)";
- step 5, 5 failed and 1070 passed: `FAIL src/answerBlocks.test.ts` "a sentence of the chunk set with a core is two blocks, … (spec 200)"; `FAIL src/phraseSets/chunkSet.test.ts` "the chunk set is the 37 patterns of specs 034, 045 and 157", "every sentence of the chunk set has a valid split: … (spec 200)" and "14 of the 74 sentences are split into a core and a chunk; … (spec 200)"; `FAIL src/Practice.test.tsx` "a sentence of the chunk set comes in two blocks: … (spec 200)";
- step 6, 3 failed and 1072 passed: `FAIL src/phraseSets/chunkSet.test.ts` "the chunk set is the 37 patterns of specs 034, 045 and 157", "every sentence of the chunk set has a valid split: … (spec 200)" and "14 of the 74 sentences are split into a core and a chunk; … (spec 200)";
- step 7, 40 failed and 1035 passed: `FAIL src/answerBlocks.test.ts` "any other sentence has no blocks and keeps the word at a time: … (spec 200)"; `FAIL src/firstRunWait.test.tsx` its 3 tests of the group "the answer waits while the two lines of the first practice show (spec 162)"; `FAIL src/Practice.test.tsx` 33 tests of the word at a time, among them "the answer flows in one word at a time", "the rest of the answer comes 500 ms after the first words (spec 123)" and "a sentence that is not word for word one of the chunk set keeps the word at a time … (spec 123; spec 200)"; `FAIL src/App.test.tsx` "the chosen delay is used and kept", "a practice started before the stored delay is read uses 7000" and "a failed save of the delay" (which fails only because the test before it stops early).

8. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/200/ac4.txt
command rm .bak/s200/phraseSets/*.orig .bak/s200/*.orig && rmdir .bak/s200/phraseSets .bak/s200 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/200` (on `43e9464`, main with the docs of #806): `npx tsc --noEmit`, `npm run -s lint` and `npx jest` passed, with 1066 tests in 74 test files before the change and 1075 in 75 with it. With only the code changed and no test changed, 3 tests failed (2 in `Practice.test.tsx` and 1 in `App.test.tsx`, on sentences of the chunk set); they are the changed tests above, with the 2 of `chunkSet.test.ts` once the data had its cores. The four changed test files and the new one alone passed with 570 tests. The breaks of steps 2 to 7 gave the counts and tests written under step 7, each test once; the copies were kept outside the repository for that run, and the patch id after them was the id of AC-1. `git apply --check` of the patch succeeded on a clean worktree of `origin/main` at `43e9464`. The app was not run on a device or simulator.

## Decisions for a human

- **The 14 splits and the 60 single blocks** (assistant's proposal, "The splits"): check them on the PR. The doubtful ones:
  - *Once we know the date, I'll let you know.* and *Once we know the cause, I'll fix it.* are one block: the core (I'll let you know) comes second, after the clause Once we know ~, so it is not a core with a chunk after it. Should they be two blocks, cut at the comma?
  - *I'm wondering if he knows about this.* is one block (knows about is taken as the verb and its object). Cut after he knows?
  - *This is our first time here.* is two blocks (here is a place), but *This is our first time skiing.* is one (skiing is what is done for the first time).
  - *Why don't we talk again next week?* is cut after again (talk again kept together), and *Recently, I've been running a lot.* gives a chunk of two words, a lot.
  - *Nothing has changed on that issue.* and *Nothing has changed on the budget.* are one block: on is a fixed word of the pattern, so the cut after changed would split the pattern.
- **The learner's own phrases and the other sets keep the word at a time** (the owner's decision on this spec): only the sentences of the chunk set have split data, so only they take the blocks; one's own phrases, the phrase sets, the cards of 替えて言う and an edited sentence of the chunk set come as today, a word at a time with the pause of spec 123 after the first words (decision 009, item 5 is not overridden). Whether they should get blocks is for a later spec. A sentence of the chunk set with no core comes whole in one block.
- **The timing** (assistant's choice): the core at the end of the wait (where the first word comes in a word at a time), the chunk 500 ms after it (`CHUNK_PAUSE_MS`, as long as the pause of spec 123, `FIRST_WORDS_PAUSE_MS`, which stays for the word at a time), the whole answer 240 ms after the chunk (`STEP_MS`, as before). On the sentences of the chunk set the answer is whole sooner than before (7.74 s against 9.18 s on I'll be out all day on Friday. with the 7 s delay). Both numbers stay provisional; is 500 ms long enough to try the chunk after seeing the core?
- **First-words mode stays as it is** (spec 080, off by default): a word at a time up to the first words, no blocks. Its first words are found as before (spec 052) and may differ from the core. Should the mode show the core instead of the first words, in a later spec?
- **The core is found by the sentence** (assistant's choice): a sentence of the chunk set the learner edits goes back to the word at a time; one's own phrase that is word for word a sentence of the chunk set takes its blocks. No column is added to the database.
- **The core is written as words** (`core: "I'll be out"`), not as a number of words, so it reads on the PR; the tests check that it is the start of its sentence.
- **The docs**: R-16 and decision 009, item 5 still describe the word at a time and the first words first, which stays true of every sentence but those of the chunk set; another change notes the exception.
- **#806 stays open** (Refs #806): it is a docs issue the owner closes; it is not in `issues`.
