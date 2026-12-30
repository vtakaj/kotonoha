---
id: 204
title: The extension between the steps of a ladder — after the sentences of a pattern of the chunk set and before the next step (替えて言う, or 続きを言う and 場面で言う), 練習する and 表現を広げる practise the extension of spec 202, the short core with one chunk after it, shown like a sentence in two blocks (the core, then the chunk 500 ms later) and, like a card of 替えて言う, marked but not recorded; 型をえらぶ, one's own patterns and first-words mode are as before
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/204-extensions-between-steps.md
irreversible: []
issues: []
human_check:
  - "On a device, 練習を始める on home: after the two sentences of today's pattern (and before its first card of 替えて言う) comes one more card, the extension of the pattern (on Wednesday 1 July 2026 in the tests, 昼食のあとで手順を順に説明します → I'll walk you through the steps after lunch.), with the 型 chip and no label. Does it read as the next step (the sentence just said, one chunk longer) without a label, or should it have one (see \"Decisions for a human\")?"
  - "The timing of the extension, with the delay of the settings (7 s by default): the core (I'll walk you through the steps) comes alone at the end of the wait, after lunch. half a second later, the marks a quarter of a second after that; in first-words mode (設定) only its first words come, a word at a time, as before"
  - "Marked and not recorded: 言えた and 言えなかった go on at once; the extension is not in 練習したフレーズ of the end screen, 「N / 10」 at the top keeps the number of the sentence before it, and a missed extension comes back at the end of the practice. The same in 表現を広げる (a step of a scene) and after a tapped notification; 型をえらぶ (基本のひとこと) shows no extension"
  - "The 37 extensions of spec 202 as they are practised here (each one after the sentences of its own pattern)"
---

## Purpose

The owner decided on #806 (2026-12-30) that practice that makes a sentence longer does not ask the learner to add on by themselves: it practises, between steps, the finished sentence of a short core with one chunk added after it (docs/requirements.md, the principles of practice and "The opening and the longer sentence (2026-12-30)"). Spec 200 gave the sentences of the chunk set their cores and the delayed display in two blocks; spec 202 wrote one extension for each pattern of `CHUNK_SET` and listed under "Later" practising it between steps. This spec does that: the ladder of a pattern practises its extension after its sentences, before the next step.

Refs #806.

## Before this spec

The patch was made on `proto/204`, a branch on `origin/main` at `2affd2c` (spec 202 merged). Before applying it, check, from the root of the repository:

```sh
git fetch origin
test -e src/phraseSets/chunkExtensions.ts; echo $?
test -e src/extensionCard.ts; echo $?
git grep -l 'spec 204' -- src | wc -l
git apply --check work-items/204-extensions-between-steps.patch
```

The first `test -e` must print `0` (the extensions of spec 202 are merged), the second `1`, `git grep … | wc -l` `0`, and `git apply --check` must succeed. Spec 203 changes `src/phraseSets/chunkExtensions.ts` and its test; this patch does not touch them, but it reads `CHUNK_EXTENSIONS` with the shape of spec 202 (`Record<chunk id, { core, chunk, native, target, from? }>`). If spec 203 is merged first and changes that shape, or if `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/204-extensions-between-steps.patch`) or the change of shape, and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-2, AC-3 and AC-5, the counts of AC-4 and the list of changed tests are then written again from the new patch.

## Scope

- In scope: the new `src/extensionCard.ts`; the extensions in `answerBlocks` (`src/answerBlocks.ts`); the queue, the save and the count of `src/Practice.tsx`; the tests listed below (the new `src/extensionCard.test.ts`, and `src/answerBlocks.test.ts`, `src/Practice.test.tsx`, `src/App.test.tsx`, `src/useEncouragement.test.tsx`)
- Out of scope: every other file. Not changed: `src/phraseSets/chunkExtensions.ts` and its test (spec 203 changes them; their header comment still says nothing reads the file, see "Decisions for a human"), `CHUNK_SET` and its cores, the swaps (spec 126) and their cards (spec 128), the steps of 続きを言う and 場面で言う (spec 129), `App.tsx` (the ladders already pass `swapCards` and `talkSteps`), 型をえらぶ, the screens of 続きを言う, 質問に答える and 3秒で言える？, the word at a time of every other sentence (specs 014 and 123; decision 009, item 5), first-words mode (spec 080), the delay and its settings, the database (nothing is stored: no migration, no new column, no new row), the step progress of spec 177, `app.json`, `docs/`, `design/`, `store-listing/`, `.koba/` (other than the evidence of this spec). No new dependency and no new UI string

## The change

The change is exactly what `work-items/204-extensions-between-steps.patch` makes: apply it with `git apply work-items/204-extensions-between-steps.patch` and change nothing else.

1. **The steps.** A ladder of a pattern is its card, its sentences (基本のひとこと), its cards of 替えて言う (表現を広げる, spec 128) and its steps of 続きを言う and 場面で言う (会話で使う, spec 129): the steps of spec 177's `STEPS`, in that order. #806 says step 1 is about saying a short core aloud, and that the longer sentence is practised between steps.
2. **Where the extension comes.** After the sentences of its pattern and before the next step: before the first swap, or before 続きを言う when there are no swaps (`Practice.tsx`, `extensionEntries`). It comes when a step follows the sentences in the practice (`swapCards` above 0 or `talkSteps`): 練習する from home, from a tapped notification and もう少し練習する (`swapCards` and `talkSteps`), and 表現を広げる (`swapCards`). It does not come in a practice of the sentences alone (型をえらぶ, which is 基本のひとこと), for a pattern not in the chunk set (no extension), or for a pattern with no sentence in the practice. 33 of the 37 extensions build on a sentence of their pattern (spec 202, `from`), so the learner says the same core again just after it, one chunk longer.
3. **The card.** `extensionCardOf(chunkId)` (new `src/extensionCard.ts`) gives the extension of a pattern as a phrase that is shown like one and never stored: its id is `extension:<chunk id>`, its native and target those of `CHUNK_EXTENSIONS`. A chunk id not in the data (one's own pattern, or `toString`) has none.
4. **How it is shown.** Like a sentence of the pattern: the Japanese, the bar of the wait, 答えを見る, the 型 chip, no label (no new string), 聞く after the answer. `answerBlocks` (spec 200) now also finds each extension by its target, so its answer comes in two blocks: the core at the end of the wait, fresh; the chunk `CHUNK_PAUSE_MS` (500 ms) later, fresh, with the core shown; the whole answer, the marks and 聞く 240 ms after it. The words of the pattern take its colour, as on its sentences. In first-words mode (spec 080) it flows in a word at a time up to its first words, and the chunk never shows before the mark, as for every sentence. The delay is the delay of the settings (an extension has no saved results, so spec 083 does not shorten it).
5. **How it is marked and recorded.** As a card of 替えて言う (spec 128): 言えた (with its light tap, spec 149) and 言えなかった go on at once; nothing is saved (`onMark` is not called), so the extension is not in the end list, not in today's amount, the leaf, the calendar or the milestones; a missed one comes back at the end of the practice, at most three showings in all, with no hint. In 「N / T」 (spec 161) it keeps the number of the sentence before it, and T is still the number of sentences (`PRACTICE_SIZE` for 練習する, as home says).
6. **Nothing else changes.** A pattern without an extension, a practice without a next step, the swaps, the steps of 続きを言う and 場面で言う, and the phrases after the patterns are as before, in the same order after the extension.

### Every visible change

Only in 練習する (from home, a notification, or もう少し練習する) and 表現を広げる, on a pattern of the chunk set:

- After the sentences of the pattern, one more card before 替えて言う (or before 続きを言う): the extension, e.g. ちょうどクライアントとの会議に入るところです → I'm about to join a meeting | with the client. after I'm about to join a meeting.
- Its answer comes as the core, then the chunk half a second later.
- A practice of 練習する is one card longer for each pattern climbed (about 10 s with the delay of 7 s); 「N / 10」 and 練習したフレーズ are as before.

Not changed: 型をえらぶ, one's own patterns, the phrase sets, the screens of 続きを言う, 質問に答える and 3秒で言える？, first-words mode, the word at a time of every sentence not of the chunk set, the end screen, home.

### Not here

- Not recorded: recording the extension would need a phrase in the database (a new row of the set, or a column) or attempts with no phrase; that is a decision on stored data, for a later spec if the owner wants it.
- Not a label or a heading for the card (no new string); see "Decisions for a human".
- Not the retiring of self-extension in 続きを言う, nor the openings as cores (step 1 says a short core aloud): later specs of #806.
- Not the learner's own phrases and the other sets (they have no extensions).
- Not the docs: the rule of #806 is in docs/requirements.md; the header comment of `chunkExtensions.ts` is for spec 203 or after it.

### Later

Planned by #806, not in this spec, each in a spec of its own:

- retiring self-extension in 続きを言う (the extension is given), and making the openings cores;
- whether the extension is recorded (stored data), and more than one extension per core;
- whether the learner's own phrases and the other sets get cores and extensions.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/204-extensions-between-steps.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/204-extensions-between-steps.patch` (`abec6215160e655c7efc31164ffceed2207d2c5e` when this spec was written, from `git diff HEAD~1 HEAD -- src` on `proto/204`) |
| AC-2 | The tests of the changed files pass | The commands of "The tests (AC-2)": `ac2.txt` counts `585 passed` and no `failed`, and `ac2-spec204.txt` counts `7 passed` (the 7 new tests) |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only the files of Scope, `specs/204-extensions-between-steps.md`, `work-items/204-extensions-between-steps.md`, `work-items/204-extensions-between-steps.patch` and files under `.koba/evidence/204/`. `git diff origin/main...HEAD -- src/phraseSets` prints nothing. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^-\s*(test\|it\|describe)\('` prints `0` (no test renamed or removed) and the same with `^\+` prints `10` (the 7 new tests and their 3 new groups). For each file, `git diff origin/main...HEAD -- <file> \| grep -E '^-' \| grep -vc '^---'` prints `6` for `src/Practice.tsx`, `5` for `src/answerBlocks.ts`, `27` for `src/Practice.test.tsx`, `6` for `src/App.test.tsx`, and `0` for `src/answerBlocks.test.ts`, `src/useEncouragement.test.tsx` and the two new files |
| AC-4 | The tests catch a ladder with no extension, an extension in a practice of the sentences alone, an extension that is recorded, an extension that moves 「N / T」, and an extension shown a word at a time | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 7 more | `.koba/verify.sh` passes, and its `Tests:` line counts 7 tests more than the `Tests:` line of `.koba/evidence/204/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1087 against 1080 when this spec was written: 7 added, none removed or renamed, 38 changed as listed below) |

### New tests (7)

- `src/extensionCard.test.ts`, group "the extension card of a pattern (spec 204)":
  - "every pattern of the chunk set has its extension as a phrase shown like one and never stored; any other pattern has none (spec 204)"
- `src/answerBlocks.test.ts`, group "the blocks of an extension (spec 204)":
  - "the extension of every pattern is two blocks, its core and then the whole; a sentence that is not word for word an extension gets the word at a time (spec 204)"
- `src/Practice.test.tsx`, group "the extension between the steps of a ladder (spec 204)":
  - "the extension of a pattern comes after its sentences and before the next step, like a sentence, with the chip of the pattern and no label; it keeps the number of the sentence before it (spec 204)"
  - "the extension comes in two blocks: its core at the end of the wait, the chunk after it 500 ms later; the pattern words take the colour of the pattern (spec 200; spec 204)"
  - "the extension is not recorded and not in the end list; a missed one comes back at the end, at most three showings in all (spec 204)"
  - "no extension in a practice of the sentences alone (型をえらぶ), nor for a pattern not in the chunk set (spec 204)"
  - "in first-words mode the extension flows in a word at a time up to its first words, with no blocks (spec 080; spec 204)"

### Renamed existing tests (0)

None.

### Changed existing tests, not renamed (38)

Every ladder of a pattern of the chunk set now has one more card, the extension, between the sentences and the swaps (or the steps of 続きを言う and 場面で言う). The tests that walk such a ladder pass it: one more 言えた (a `passTo` or `markOk` one higher, with a comment), and where the test names the cards in order, a check that the card after the sentences is the extension. What they check is otherwise the same. Compared with `origin/main`:

- `src/Practice.test.tsx` (20): spec 133 "a card of 替えて言う and a step of 続きを言う or 場面で言う: 言えなかった goes on at once, …"; spec 161 "countSentences: the top shows N / T in place of 残り; …" (the extension keeps N too); spec 128 "the sentences of a pattern are followed by its three swaps, …", "a card of 替えて言う is not recorded, …" and "swapCards 2 shows the subject and the tense only, …"; spec 129 "the swaps of a pattern are followed by its opening of 続きを言う, …", "a step of 続きを言う or 場面で言う is not recorded, …", "the step of a question is labelled 質問に答える, …" (spec 143), "a pattern with no data skips a step, …" and "without talkSteps the swaps are followed by the phrases, as before"; spec 131 "a missed card of 替えて言う comes back at the end with the sentence it is built on, …" and "a missed sentence of the pattern or of the phrases comes back as it was, …"; spec 135 "every card of a pattern breaks the same way: …" (the extension is one of the cards); spec 139 "on practice, the pill at the top, やめる, …" and "on a step of 続きを言う or 場面で言う the label stops at MAX_FONT_SCALE, …"; spec 140 "on a card the chip, the sentence, the answer and 聞く scroll; …" and "on the pattern card and on a step of 続きを言う or 場面で言う the middle scrolls too; …"; spec 149 "言えた gives one light tap on a sentence, a card of 替えて言う and a step of …" (the extension gives the tap too: the counts after it are one higher); spec 163 "the pill of a step takes the colour of its practice: …"; spec 164 "a step of 質問に答える shows under its pill the Japanese name of its scene …".
- `src/useEncouragement.test.tsx` (1): spec 150 "practice: on the steps of 続きを言う and 場面で言う, 言えなかった shows a line and 言えた none".
- `src/App.test.tsx` (17). 12 changed in their body: spec 161 "練習する shows 「1 / 10」 on the pattern card and, …" (the extension keeps the number, as a swap does); spec 128 "練習する shows the SWAP_CARDS swaps of today's pattern after its two sentences; …" and "a tapped notification shows the swaps of its chunk after its two sentences, …"; spec 129 "練習する shows the opening of 続きを言う and the question of 場面で言う …" and "a tapped notification shows the opening and the question of its chunk after its swaps"; spec 131 "練習する: a missed swap of today's pattern comes back after today's share …"; spec 132 "もう少し練習する shows the swaps of the next pattern after its two sentences"; spec 133 "練習する: 言えなかった on every step of the ladder goes on to the next step at once; …" (the extension, missed, is not saved); spec 157 "練習する shows the 疑問形 card of today's pattern second among its swaps, …"; spec 159 "a new install that finishes today's amount in its first 練習する …" (the count, also on the extension); spec 181 "替えて言う of 表現を広げる practises a pattern of the scene, its sentences and then its swaps; …"; spec 186 "替えて言う of 表現を広げる takes the first 2 patterns of the scene …". 5 changed only through the helper `passSwaps`, which now also passes the extension (`onExtension`, by its Japanese): "the card practises today's pattern", "one flat look on every screen" › "practice and the 3-second challenge: …", spec 124 "練習する shows the card of today's pattern, its sentences, then today's share: …", spec 125 "もう少し練習する climbs the next pattern, then today's share goes on" and spec 167 "a 練習する that finishes today's amount ends with the mark and its fireworks, …" (spec 159 above uses the helper too).

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/204
E=.koba/evidence/204
T="src/extensionCard.test.ts src/answerBlocks.test.ts src/Practice.test.tsx src/App.test.tsx src/useEncouragement.test.tsx"
npx jest ${=T} > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
npx jest src/extensionCard.test.ts src/answerBlocks.test.ts src/Practice.test.tsx -t "spec 204" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2-spec204.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line (step 6 removes one) and is for the run only; each run is the whole suite (about 60 s on a Mac). `run` is the helper of spec 199: it leaves out jest's `Summary of all failing tests` repeat and the `● Console` lines, so each failed test is listed once, after its `FAIL <file>` line.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s204 .koba/evidence/204
: > .koba/evidence/204/ac4.txt
F="Practice.tsx answerBlocks.ts"
for f in ${=F}; do command cp -f "src/$f" ".bak/s204/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s204/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/204/ac4.txt; npx jest 2>&1 | awk '/^Summary of all failing tests/{s=1} /^Tests:/{s=0} !s' | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/204/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s204/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/204/ac4.txt; }
```

2. **No extension in a ladder:**

```sh
P=Practice.tsx
sed -i '' 's/^      \.\.\.extensionEntries(pattern, swapCards > 0 || talkSteps),$/      ...extensionEntries(pattern, false),/' src/$P
st $P; run 2; put_back
```

3. **An extension in a practice of the sentences alone** (型をえらぶ):

```sh
P=Practice.tsx
sed -i '' 's/^  const phrase = nextStep \&\& pattern\.phrases\.length > 0 ? extensionCardOf(pattern\.chunkId) : undefined;$/  const phrase = pattern.phrases.length > 0 ? extensionCardOf(pattern.chunkId) : undefined;/' src/$P
st $P; run 3; put_back
```

4. **The extension recorded** (saved as an attempt of `extension:<chunk id>`):

```sh
P=Practice.tsx
sed -i '' 's/^    if (swap || extension) {$/    if (swap) {/' src/$P
st $P; run 4; put_back
```

5. **The extension moves 「N / T」** (counted among the sentences not yet shown):

```sh
P=Practice.tsx
sed -i '' 's/ \&\& e\.talk === undefined \&\& !e\.extension)\.map/ \&\& e.talk === undefined).map/' src/$P
st $P; run 5; put_back
```

6. **The extension a word at a time** (not in `answerBlocks`):

```sh
P=answerBlocks.ts
sed -i '' '/^  \.\.\.Object\.values(CHUNK_EXTENSIONS)\.map((x) => \[x\.target, x\.core\] as const),$/d' src/$P
st $P; run 6; put_back
```

`st` must print 1 and 1 in steps 2 to 5, and 0 and 1 in step 6. Each run has 1087 tests. The runs must report:

- step 2, 33 failed and 1054 passed: `FAIL src/Practice.test.tsx` the 4 tests of the group "the extension between the steps of a ladder (spec 204)" that look for the extension (all but "no extension in a practice of the sentences alone …") and 18 of its 20 changed tests (all but those of spec 139 "on practice, the pill at the top, …" and spec 140 "on a card the chip, …", which still find a card of 替えて言う two cards on); `FAIL src/useEncouragement.test.tsx` its changed test; `FAIL src/App.test.tsx` 10 of its 17 changed tests (those of specs 128 (2), 129 (2), 131, 132, 133, 157, 181 and 186; the 5 of `passSwaps`, spec 161 and spec 159 find the extension by its Japanese and go on without it);
- step 3, 24 failed and 1063 passed: `FAIL src/Practice.test.tsx` "no extension in a practice of the sentences alone (型をえらぶ), nor for a pattern not in the chunk set (spec 204)" and 10 tests of pattern practice without swaps, among them "the pattern card comes first", "each phrase of a pattern is saved" and "without swapCards the sentences of a pattern are all, as before (spec 128)"; `FAIL src/App.test.tsx` 13 tests of 型をえらぶ, among them "pattern practice starts from the home screen", "the practice of today's pattern alone shows no swaps (spec 128)" and the practice of 型をえらぶ of spec 160;
- step 4, 15 failed and 1072 passed: `FAIL src/Practice.test.tsx` "the extension is not recorded and not in the end list; … (spec 204)" and 5 tests that check what `onMark` was called with (specs 128, 129, 131 and 133); `FAIL src/App.test.tsx` 9 tests that count the saved attempts or the sentences (specs 128, 129, 131, 133, 157, 159, 161 and 181);
- step 5, 5 failed and 1082 passed: `FAIL src/Practice.test.tsx` "the extension of a pattern comes after its sentences and before the next step, … it keeps the number of the sentence before it (spec 204)" and "countSentences: the top shows N / T in place of 残り; … (spec 161)"; `FAIL src/App.test.tsx` "練習する shows 「1 / 10」 on the pattern card and, … (spec 161)", "a new install that finishes today's amount in its first 練習する … (spec 159)" and "with fewer phrases on than ten, the title counts the sentences 練習を始める runs, … (spec 179)";
- step 6, 2 failed and 1085 passed: `FAIL src/answerBlocks.test.ts` "the extension of every pattern is two blocks, … (spec 204)"; `FAIL src/Practice.test.tsx` "the extension comes in two blocks: … (spec 200; spec 204)".

7. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/204/ac4.txt
command rm .bak/s204/*.orig && rmdir .bak/s204 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/204` (on `2affd2c`): `npx tsc --noEmit`, `npm run -s lint` and `npx jest` passed, with 1080 tests in 76 test files before the change and 1087 in 77 with it. With only the code changed and no test changed, 38 tests failed (20 in `Practice.test.tsx`, 1 in `useEncouragement.test.tsx`, 17 in `App.test.tsx`); they are the changed tests above. The five changed test files and the new one alone passed with 585 tests, the 7 new tests among them. The breaks of steps 2 to 6 gave the counts and tests written under step 6, each test once; the copies were kept outside the repository for that run, and the patch id after them was the id of AC-1. `git apply --check` of the patch succeeded on a clean worktree of `origin/main` at `2affd2c`, and again at `9d21242` (the spec of spec 203 merged, its patch not yet applied). With the patch of spec 203 (`work-items/203-follow-ups-202.patch`, which changes the extension of I'll be out ~) applied on top for one run and taken off again, `npx jest` passed with 1087 tests: the tests of this spec read the extensions from `CHUNK_EXTENSIONS` and name none of the changed one. The app was not run on a device or simulator.

## Decisions for a human

- **Where the extension comes** (assistant's choice): after the sentences of its pattern (基本のひとこと, where the short core is said) and before the next step (替えて言う, or 続きを言う with no swaps). 33 of the 37 extensions build on one of those sentences, so the learner says it again one chunk longer at once. The other place is after the swaps, just before 続きを言う, the self-extension that #806 plans to retire (the extension would then stand where 続きを言う is, and could take its place later). Keep it after the sentences?
- **Which practices** (assistant's choice): only those where a step follows the sentences: 練習する (from home, a notification, もう少し練習する) and 表現を広げる. 型をえらぶ, the practice of 基本のひとこと, is step 1 alone, so it has none. Should 型をえらぶ practise the extension too?
- **Not recorded** (assistant's choice, as a card of 替えて言う): no attempt is saved, so it is not in today's amount, the leaf, the calendar, the milestones or the end list, and the step progress of spec 177 counts the saved marks of the ladder as before (a mark on the extension, like one on a swap, is not among them). Recording it needs a phrase in the database or attempts with no phrase, a change of stored data for its own spec. Is not recording it right?
- **No label** (assistant's choice, no new string): the card looks like a sentence of the pattern (the 型 chip, no pill). A pill like that of 替えて言う, e.g. 「1チャンク足す」 or 「文をのばす」 (assistant's suggestion, not in the documents), would tell the learner that this is the longer sentence. Add one?
- **A missed extension comes back with no hint** (assistant's choice): at the end, at most three showings, like a card of 替えて言う but without spec 131's もとの文. The hint could be the sentence it builds on (its core), with the existing string もとの文. Add it?
- **When the sentence it builds on is not in the practice** (assistant's choice): the extension comes whenever at least one sentence of its pattern is in the practice, also when the learner has turned off or edited the one it builds on (`from`). Require that sentence instead?
- **Found by its sentence** (assistant's choice, as spec 200): `answerBlocks` finds an extension by its target, so one's own phrase that is word for word an extension also comes in its two blocks; an edited one goes back to the word at a time. Decision 009, item 5 and spec 080 are unchanged (the extension, like the sentences of the chunk set since spec 200, is the exception to the first words first; first-words mode keeps the word at a time).
- **The comment of `chunkExtensions.ts`** still says "Nothing reads this file yet". This spec does not change that file, because spec 203 changes it; spec 203, or the spec after both, should update the comment.
- **Spec 203**: this patch reads the shape of spec 202. If spec 203 changes the shape of `CHUNK_EXTENSIONS` (for example more than one extension per core) and is merged first, the patch is made again on it.
- **#806 stays open** (Refs #806): it is a docs issue the owner closes; it is not in `issues`.
