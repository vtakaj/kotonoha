---
id: 206
title: The model of 続きを言う — 例を見る on the screen of 続きを言う and on its step in a ladder shows first the extension of the pattern (spec 202), the finished sentence of a short core with one chunk after it, then the two sentences of the pattern as before; the opening, the heading, the marks and 質問に答える are as before, and the openings that start with a preamble are left to the owner
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/206-continue-model.md
irreversible: []
issues: []
human_check:
  - "On a device, 練習する on the screen of a scene → 会話で使う → 続きを言う: the opening (e.g. I'm about to...) and 「自分の言葉で続けよう」 as before; after 例を見る the panel shows first, in heavy type, the extension of the pattern (I'm about to join a meeting with the client.), then the two sentences of the pattern in the usual type. Does the first line read as the model to aim for, with no label (see \"Decisions for a human\")?"
  - "The same in a ladder: 練習を始める on home, after the sentences, the extension (spec 204) and the swaps, the step 続きを言う shows the same model first after 例を見る; the step 質問に答える after it shows its examples only, as before"
  - "With the largest text size, the panel of three sentences still scrolls with the card, and やめる and the marks stay on the screen (spec 140)"
  - "The openings of \"Decisions for a human\" (Ideally, we'd..., Recently, I've been..., Once we know..., Please..., Looks like there's..., ~ turned out to be...): are they preambles or fillers that #806 wants replaced, and by what?"
---

## Purpose

The owner decided on #806 (2026-12-30) two rules of practice (docs/requirements.md, the principles of practice and "The opening and the longer sentence (2026-12-30)"): the opening is not a preamble or a filler but the core of subject and verb (an SV chunk), and step 1 is about saying a short core aloud; and practice that makes a sentence longer does not ask the learner to add on by themselves, but practises the finished sentence of a short core with one chunk added after it. Specs 200, 202 and 204 built the cores, the extensions and the extension between the steps. What is left is 続きを言う (spec 099), which shows an English opening and asks the learner to go on in their own words, with the pattern's two sentences as examples. R-28 and R-37 keep 続きを言う as a step of 会話で使う, so it is not retired here. This spec gives it the finished core with one chunk as its model: after speaking, the learner sees the extension of the pattern first.

Refs #806.

## Before this spec

The patch was made on `proto/206`, a branch on `origin/main` at `2cdda7e` (specs 200 to 204 merged). Before applying it, check, from the root of the repository:

```sh
git fetch origin
test -e src/extensionCard.ts; echo $?
git grep -l 'spec 206' -- src | wc -l
git apply --check work-items/206-continue-model.patch
```

`test -e` must print `0` (spec 204 is merged), `git grep … | wc -l` `0`, and `git apply --check` must succeed. Spec 205 changes `src/extensionCard.test.ts`, `src/answerBlocks.test.ts` and the header comment of `src/phraseSets/chunkExtensions.ts`; this patch touches none of them and reads `extensionCardOf` of spec 204 as it is. If `extensionCardOf` changes its shape, or if `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/206-continue-model.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1 and the counts of AC-2 to AC-5 are then written again from the new patch.

## Scope

- In scope: `src/practiceSelection.ts` (the model in `ContinueItem`, the new `continueItemOf`), `src/talkSteps.ts` (uses it), `src/ContinueIt.tsx` and `src/Practice.tsx` (show it); the tests `src/talkSteps.test.ts`, `src/practiceSelection.test.ts`, `src/ContinueIt.test.tsx`, `src/Practice.test.tsx`, `src/App.test.tsx`
- Out of scope: every other file. Not changed: `src/phraseSets/` (the chunk set, its cores, the extensions and the comment of `chunkExtensions.ts`), `src/extensionCard.ts` and its test, `src/answerBlocks.ts` and its test, `firstOf` and the openings it gives (home, 3秒で言える？, 続きを言う), the heading 「自分の言葉で続けよう」, 例を見る, the marks, the end screen of 続きを言う, 質問に答える (its screen and its step), the extension between the steps (spec 204), the word at a time and the first words first (decision 009, item 5; spec 123), first-words mode (spec 080), the database (nothing is stored: no migration, no new column, no new row), `app.json`, `docs/`, `design/`, `store-listing/`. No new dependency and no new or changed UI string

## The change

The change is exactly what `work-items/206-continue-model.patch` makes: apply it with `git apply work-items/206-continue-model.patch` and change nothing else.

1. **The model.** `ContinueItem` (spec 099) gets an optional `model`: the target of the extension of the pattern (spec 202, read through `extensionCardOf` of spec 204). The new `continueItemOf(chunk)` in `practiceSelection.ts` builds the item of a chunk: the opening `firstOf(pattern)` and the two sentences as before, and the model. `selectContinue` (the screen of 続きを言う) and `continueStepOf` (its step in a ladder, spec 129) both use it, so the two give the same item. Every pattern of 続きを言う (the 36 of the 37 that do not start with `~`) has a model; each starts with the words of its opening and is none of the two sentences.
2. **Where it shows.** On 例を見る only, as the first line of the panel of examples, before the two sentences: on the screen of 続きを言う (`continue-model`) and on its step in a ladder (`talk-model`). Before 例を見る nothing changes: the learner first says the sentence from the opening, then checks it against the finished sentence. A step of 質問に答える has no model.
3. **How it looks.** The type of the sentences, in the heavy weight (`fonts.phraseHeavy`, 18, the colour of the text), so the model stands out from the two sentences without a label. One block of text: the core and the chunk are not shown apart.
4. **Nothing else changes.** The opening, the heading, the marks (not recorded, as before), the count of the end screen, the order of the questions, 質問に答える, and every other practice.

### Every visible change

Only after 例を見る on 続きを言う (its screen and its step in a ladder): one more line, in heavy type, above the two sentences, e.g. for I'm about to...:

- I'm about to join a meeting with the client. (the model, heavy)
- I'm about to make a call.
- I'm about to join a meeting.

No string is added or changed.

### Not here

- Not the openings: `firstOf` is unchanged. 31 of the 37 openings already start with the subject and the verb of the core (I'm about to..., It depends on..., I'll walk you through...); the others start with a word or a clause before the core, because the pattern does (see "Decisions for a human"). Replacing them is a change of the patterns (content) or of what 続きを言う asks, not of the code alone.
- Not retiring 続きを言う or its request to go on in one's own words: R-28 and R-37 list it, and the requirements are the owner's. The heading 「自分の言葉で続けよう」 stays (see "Decisions for a human").
- Not the core and the chunk shown apart in the model (two blocks as in practice, spec 200): the examples are text that is only shown.
- Not 質問に答える: its examples are sentences of the chunks that answer the question; a question has no core to extend.
- Not recorded: 続きを言う saves nothing, as before.

### Later

- Whether the openings that start with a preamble are replaced, and how (see "Decisions for a human").
- Whether 続きを言う asks for the finished sentence instead of the learner's own words (a change of R-28 and R-37 for the owner).

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/206-continue-model.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/206-continue-model.patch` (`9ce4bff7a24e895d6b7782042feb35c1e3673a3f` when this spec was written, from `git diff HEAD~1 HEAD -- src` on `proto/206`) |
| AC-2 | The tests of the changed files pass | The commands of "The tests (AC-2)": `ac2.txt` counts `605 passed` and no `failed`, and `ac2-spec206.txt` counts `4 passed` (the 4 new tests) |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only the files of Scope, `specs/206-continue-model.md`, `work-items/206-continue-model.md`, `work-items/206-continue-model.patch` and files under `.koba/evidence/206/`. `git diff origin/main...HEAD -- src/phraseSets` prints nothing. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^-\s*(test\|it\|describe)\('` prints `0` (no test renamed or removed) and the same with `^\+` prints `7` (the 4 new tests and their 3 new groups; the new test of `App.test.tsx` is in the existing group of 続きを言う). For each file, `git diff origin/main...HEAD -- <file> \| grep -E '^-' \| grep -vc '^---'` prints `3` for `src/practiceSelection.ts`, `4` for `src/talkSteps.ts`, `1` for `src/ContinueIt.tsx`, `1` for `src/practiceSelection.test.ts`, `1` for `src/talkSteps.test.ts`, and `0` for `src/Practice.tsx`, `src/ContinueIt.test.tsx`, `src/Practice.test.tsx` and `src/App.test.tsx` |
| AC-4 | The tests catch a 続きを言う with no model, a model not shown on its screen, a model not shown on its step in a ladder, and a model that is one of the pattern's sentences | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 4 more | `.koba/verify.sh` passes, and its `Tests:` line counts 4 tests more than the `Tests:` line of `.koba/evidence/206/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1091 against 1087 when this spec was written: 4 added, none removed or renamed, 2 changed as listed below) |

### New tests (4)

- `src/talkSteps.test.ts`, group "the model of 続きを言う (spec 206)":
  - "every question of 続きを言う has the extension of its pattern as its model: it starts with the opening and is none of the examples (spec 206)"
- `src/ContinueIt.test.tsx`, group "the model of 続きを言う (spec 206)":
  - "例を見る shows the model first, in heavy type, then the two sentences; an item with no model shows the two sentences only (spec 206)"
- `src/Practice.test.tsx`, group "the model of a step of 続きを言う (spec 206)":
  - "例を見る on a step of 続きを言う shows the extension of the pattern first, in heavy type, then its two sentences; a step of 質問に答える has no model (spec 206)"
- `src/App.test.tsx`, in the group "続きを言う":
  - "例を見る on the screen of 続きを言う shows the extension of the pattern of the opening first (spec 206)"

### Renamed existing tests (0)

None.

### Changed existing tests, not renamed (2)

The two tests that compare a whole item of 続きを言う with `toEqual` now expect its `model` too (one line each, with a comment); what they check is otherwise the same. Compared with `origin/main`:

- `src/practiceSelection.test.ts` (1): "the questions of 続きを言う" › "ten chunks of those on, each once, with the first words of the chunk and its two sentences as they are" (the item of I'm about to ~).
- `src/talkSteps.test.ts` (1): "continueStepOf gives the opening of 続きを言う and sceneStepOf the first question of the chunk, each with its own sentences; none where the data has none (spec 129)" (the item of Once we know ~, I'll ~).

The other tests of 続きを言う build their items without a model or check the examples by their own test id, so they pass unchanged. With only the code changed and no test changed, these 2 tests failed and the other 1085 passed.

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/206
E=.koba/evidence/206
T="src/talkSteps.test.ts src/practiceSelection.test.ts src/ContinueIt.test.tsx src/Practice.test.tsx src/App.test.tsx"
npx jest ${=T} > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
npx jest src/talkSteps.test.ts src/ContinueIt.test.tsx src/Practice.test.tsx src/App.test.tsx -t "spec 206" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2-spec206.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line and is for the run only; each run is the whole suite (about 50 s on a Mac). `run` is the helper of spec 199: it leaves out jest's `Summary of all failing tests` repeat and the `● Console` lines, so each failed test is listed once, after its `FAIL <file>` line.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s206 .koba/evidence/206
: > .koba/evidence/206/ac4.txt
F="practiceSelection.ts ContinueIt.tsx Practice.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s206/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s206/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/206/ac4.txt; npx jest 2>&1 | awk '/^Summary of all failing tests/{s=1} /^Tests:/{s=0} !s' | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/206/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s206/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/206/ac4.txt; }
```

2. **No model** (the items of 続きを言う as before):

```sh
P=practiceSelection.ts
sed -i '' 's/, model: extensionCardOf(chunk\.id)?\.target };$/ };/' src/$P
st $P; run 2; put_back
```

3. **The model not shown on the screen of 続きを言う:**

```sh
P=ContinueIt.tsx
sed -i '' 's/^            {model ? ($/            {false ? (/' src/$P
st $P; run 3; put_back
```

4. **The model not shown on the step of 続きを言う in a ladder:**

```sh
P=Practice.tsx
sed -i '' "s/^              {talk\.kind === 'continue' \&\& talk\.item\.model ? ($/              {false \&\& talk.item.model ? (/" src/$P
st $P; run 4; put_back
```

5. **The model is a sentence of the pattern** (not the extension):

```sh
P=practiceSelection.ts
sed -i '' 's/model: extensionCardOf(chunk\.id)?\.target };$/model: chunk.phrases[1].target };/' src/$P
st $P; run 5; put_back
```

`st` must print 1 and 1 in each step. Each run has 1091 tests. The runs must report:

- step 2, 6 failed and 1085 passed: `FAIL src/ContinueIt.test.tsx` "例を見る shows the model first, … (spec 206)"; `FAIL src/talkSteps.test.ts` "continueStepOf gives the opening of 続きを言う … (spec 129)" and "every question of 続きを言う has the extension of its pattern as its model: … (spec 206)"; `FAIL src/practiceSelection.test.ts` "ten chunks of those on, …"; `FAIL src/Practice.test.tsx` "例を見る on a step of 続きを言う shows the extension of the pattern first, … (spec 206)"; `FAIL src/App.test.tsx` "例を見る on the screen of 続きを言う shows the extension of the pattern of the opening first (spec 206)";
- step 3, 2 failed and 1089 passed: `FAIL src/ContinueIt.test.tsx` "例を見る shows the model first, … (spec 206)"; `FAIL src/App.test.tsx` "例を見る on the screen of 続きを言う shows the extension … (spec 206)";
- step 4, 1 failed and 1090 passed: `FAIL src/Practice.test.tsx` "例を見る on a step of 続きを言う shows the extension of the pattern first, … (spec 206)";
- step 5, 6 failed and 1085 passed: the same 6 tests as step 2.

6. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/206/ac4.txt
command rm .bak/s206/*.orig && rmdir .bak/s206 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/206` (on `2cdda7e`): `npx tsc --noEmit`, `npm run -s lint` and `npx jest` passed, with 1087 tests in 77 test files before the change and 1091 in 77 with it. With only the code changed and no test changed, 2 tests failed (the 2 changed tests above). The five changed test files alone passed with 605 tests, the 4 new tests among them (`-t "spec 206"`: 4 passed). The breaks of steps 2 to 5 gave the counts and tests written under step 5, each test once; the copies and the output were kept outside the repository for that run, and the patch id after them was the id of AC-1. `git apply --check` of the patch succeeded on a clean worktree of `origin/main` at `2cdda7e`. The patch touches none of the files spec 205 changes. The app was not run on a device or simulator.

## Decisions for a human

- **The model is the extension, shown after 例を見る** (assistant's choice): 続きを言う keeps asking for the learner's own words (R-28, R-37, spec 099), and its model becomes the finished sentence of a short core with one chunk (#806). The other way is to retire the request to go on in one's own words, so that 続きを言う asks for the finished sentence itself (an English opening, then the extension, marked like a sentence); that changes what R-28 and R-37 call 続きを言う, so it is the owner's call. Keep it as a model?
- **The model before the two sentences, not in their place** (assistant's choice): the two sentences of spec 099 stay after the model, so the panel has three lines. Showing the model alone would be shorter and say more clearly that the finished core with one chunk is the aim; the two sentences were just said in step 1 of a ladder, but not on the screen of 続きを言う opened from a scene. Keep the three?
- **No label for the model** (assistant's choice, no new string): it is set apart only by the heavy type and its place. A short label such as 「お手本」 (assistant's suggestion, not in the documents) would say what it is. Add one?
- **The heading 「自分の言葉で続けよう」 stays** (no changed string): it still asks the learner to go on by themselves, which #806's second rule says longer-sentence practice should not do. The opening is mostly the start of the core (I'm about to...), so what the learner adds is the rest of the core, not a chunk after it; the model then shows a short core with one chunk. If the owner wants the heading to say "the finished sentence", e.g. 「続けて言ってみよう」 (assistant's suggestion), that is one changed string for a later spec.
- **The openings that start before the core** (not built): `firstOf` gives the words of the pattern before its first `~`. 31 of the 37 start with the subject and the verb (I'm about to..., It depends on..., Let me confirm..., Could you say...). The other 6 do not, because their pattern does not: Ideally, we'd... (an adverb first), Recently, I've been... (an adverb first), Once we know... (a clause before the core I'll ~), Please... (no subject and no verb); Looks like there's... drops its subject (a hedge, borderline); and ~ turned out to be... starts with a slot (not in 続きを言う, but shown on home and in 3秒で言える？). They are shown on the card of 今日の練習 on home, in 出だしはこれ of 3秒で言える？ and in 続きを言う. Replacing them with the core of the extension (Ideally, we'd meet...) would leave only a chunk to add, the self-extension #806 retires; replacing them with the subject and verb alone (we'd..., I'll...) would hide the pattern. Both are content choices for the owner (a change of the patterns themselves is a change of the chunk set, with its sentences and swaps). Recommendation: keep them as they are; the core of each sentence is already practised in step 1 (spec 200) and its extension between the steps (spec 204).
- **3秒で言える？** shows 出だしはこれ with `firstOf`, not the core of the sentence of spec 200 (I'm planning to... and not I'm planning to release it, on I'm planning to release it next week.). Its 3 seconds are for the start of the sentence, so it is left as it is. Show the core there?
- **Decision 009, item 5 and spec 080** are unchanged: the model is text in a panel that is only shown, not an answer that flows in.
- **#806 stays open** (Refs #806): it is a docs issue the owner closes; it is not in `issues`.
