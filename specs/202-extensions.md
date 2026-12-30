---
id: 202
title: The extensions data of the chunk set — for each of the 37 patterns of CHUNK_SET, one extension, a short core of the pattern with exactly one chunk after it, and its Japanese (a proposal for the owner to check); 33 build on a sentence of the pattern said in one block, 4 have a new core; nothing in the app reads it yet, so nothing visible changes
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/202-extensions.md
irreversible: []
issues: []
human_check:
  - "The 37 extensions of \"The extensions\" (a proposal, like the swaps of spec 126, the examples of spec 130 and the splits of spec 200): that each core is a short sentence of its pattern, that the chunk after it is one natural chunk the owner would add, that the Japanese says the same, and in particular the questions of \"Decisions for a human\" (the 4 new cores; I haven't read the document yet this week.; Once we know the cause, I'll fix it right away.; Let's wrap up the demo and move on to questions now.; What do you mean by that number exactly?; Please speak more slowly for the new members.)"
---

## Purpose

The owner decided on #806 (2026-12-30) that practice that makes a sentence longer does not ask the learner to add on by themselves: it practises, between steps, the finished sentence of a short core with one chunk added after it; and that making content means each core needs its matching extension (docs/requirements.md, the principles of practice and "The opening and the longer sentence (2026-12-30)"). Spec 200 gave the sentences of the chunk set their cores and listed "the data of the extensions" under "Later". This spec writes that data: one extension for each pattern of `CHUNK_SET`. Nothing reads it yet; the next spec practises it between steps.

Refs #806.

## Before this spec

The patch was made on `proto/202`, a branch on `origin/main` at `ca06309` (spec 200 merged). Before applying it, check, from the root of the repository:

```sh
git fetch origin
git grep -c 'core?: string' -- src/phraseSets/chunkSet.ts
test -e src/phraseSets/chunkExtensions.ts; echo $?
git grep -l 'spec 202' -- src | wc -l
git apply --check work-items/202-extensions.patch
```

The `git grep -c` must print `src/phraseSets/chunkSet.ts:1` (the cores of spec 200 are merged), `test -e` `1`, `git grep … | wc -l` `0`, and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/202-extensions.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1 and the counts of AC-2, AC-3 and AC-5 are then written again from the new patch.

## Scope

- In scope: the new `src/phraseSets/chunkExtensions.ts` (the type `ChunkExtension` and `CHUNK_EXTENSIONS`) and the new `src/phraseSets/chunkExtensions.test.ts`
- Out of scope: every other file. No existing file of `src/` changes (no export was needed: the tests use `splitWords`, `patternWords`, `CHUNK_SET`, `CHUNK_SWAPS` and `CHUNK_EXAMPLES` as they are). Not changed: `CHUNK_SET` and the cores of spec 200, the swaps (spec 126), the examples (spec 130), every screen, the delayed display, the database (the extensions are content of the app, not stored: no migration), `package.json`, the lock file, `app.json`, `docs/`, `design/`, `store-listing/`, `.koba/` (other than the evidence of this spec). No new dependency

## The change

The change is exactly what `work-items/202-extensions.patch` makes: apply it with `git apply work-items/202-extensions.patch` and change nothing else.

1. **The shape.** `CHUNK_EXTENSIONS: Record<string, ChunkExtension>`, keyed by the id of a pattern of `CHUNK_SET`, one extension for each of the 37, with `ChunkExtension = { core: string; chunk: string; native: string; target: string; from?: number }`:
   - `core`: a short sentence of the pattern (subject and verb, with what the verb needs), without its end mark;
   - `chunk`: exactly one chunk added after it (when, where, how, why, with whom or for whom), one to four words, without an end mark;
   - `target`: the finished sentence, `${core} ${chunk}` and the end mark of the pattern; `native`: its Japanese;
   - `from` (optional): the index, in the pattern's `phrases`, of the sentence whose core this is.
2. **The punctuation rule.** The end mark of a pattern is `?` when its phrases are questions (they all end in `?`: What do you mean by ~, Could you say ~ again, Do you have a recommendation for ~ and the five patterns of spec 157) and `.` for the others. `target === core + ' ' + chunk + mark`; neither `core` nor `chunk` ends in `.`, `?`, `!` or `,`. So no comma comes before the chunk (What do you mean by that number exactly?, not …number, exactly?).
3. **Building on a sentence already said** (`from`). Where the pattern has a sentence said in one block (one of the 60 with no `core` in spec 200) that takes a chunk well, the extension is that sentence with one chunk added: its `core` and the end mark are that sentence word for word (I'm about to join a meeting. → I'm about to join a meeting with the client.). The learner moves from a sentence they have already said to the same core and one chunk. 33 extensions do so. The other 4 have a new core, because both phrases of their pattern already have a core and a chunk (spec 200): I'll be out ~, Ideally, we'd ~, Looks like there's ~, It takes about ~.
4. **The extension is new to the learner.** Its `target` is none of its pattern's phrases, swaps (spec 126) or example (spec 130), and its `native` none of theirs. Three first drafts were dropped for this (I came across a useful tool online., Nothing has changed on the budget since last week. and Do you have a recommendation for lunch around here? are swaps).
5. **Nothing reads it yet.** No screen, hook or other module imports `chunkExtensions.ts`; the next spec practises the extension between steps (see "Later").

### Every visible change

None. The file is data and its test; nothing in the app reads it.

### Not here

- Not practised: where and when the longer sentence comes between steps is the next spec.
- Not a second extension per core: one per pattern now; more per core, or one for each of the 74 sentences, is for a later spec if the owner wants it.
- Not stored: the extensions are content of the app, not a column of `phrases`.
- Not the docs: the rule of #806 is already in docs/requirements.md.

### Later

Planned by #806, not in this spec, each in a spec of its own:

- practising the longer sentence between steps: the core, then the extension (the core and one chunk), in place of adding on by oneself;
- retiring self-extension in 続きを言う (the learner no longer adds on by themselves; the extension is given), and making the openings cores (step 1 says a short core aloud);
- whether the learner's own phrases and the other sets get cores and extensions (they have no split data).

## The extensions

The 37 patterns of `CHUNK_SET`, in its order. "Builds on" is the phrase of the pattern whose core is reused (`from`, counted from 1 here), or "new". A proposal for the owner to check.

| # | Pattern | Builds on | Core | Chunk after it | Target | Japanese |
|---|---|---|---|---|---|---|
| 1 | `I'm about to ~` | phrase 2 | I'm about to join a meeting | with the client | I'm about to join a meeting with the client. | ちょうどクライアントとの会議に入るところです |
| 2 | `I'm still working on ~` | phrase 2 | I'm still working on that bug | with the team | I'm still working on that bug with the team. | まだチームでその不具合を直しています |
| 3 | `I'm figuring out how to ~` | phrase 1 | I'm figuring out how to test it | on the new server | I'm figuring out how to test it on the new server. | 新しいサーバーでのテストのやり方を考えています |
| 4 | `I'm planning to ~` | phrase 2 | I'm planning to take Friday off | this week | I'm planning to take Friday off this week. | 今週の金曜は休むつもりです |
| 5 | `It depends on ~` | phrase 2 | It depends on the weather | on the day | It depends on the weather on the day. | 当日の天気次第です |
| 6 | `The hard part is ~` | phrase 1 | The hard part is finding the time | on weekdays | The hard part is finding the time on weekdays. | 難しいのは平日に時間を見つけることです |
| 7 | `I couldn't make it to ~` | phrase 2 | I couldn't make it to the stand-up | this morning | I couldn't make it to the stand-up this morning. | 今朝の朝会に出られませんでした |
| 8 | `I'll walk you through ~` | phrase 1 | I'll walk you through the steps | after lunch | I'll walk you through the steps after lunch. | 昼食のあとで手順を順に説明します |
| 9 | `I came across ~` | phrase 2 | I came across an old note | in a drawer | I came across an old note in a drawer. | たまたま引き出しで古いメモを見つけました |
| 10 | `We're still looking for ~` | phrase 2 | We're still looking for a venue | for the party | We're still looking for a venue for the party. | 引き続きパーティーの会場を探しています |
| 11 | `I'll be out ~` | new | I'll be out | tomorrow morning | I'll be out tomorrow morning. | 明日の午前はいません |
| 12 | `I'll keep ~` | phrase 2 | I'll keep an eye on it | for a while | I'll keep an eye on it for a while. | しばらく様子を見ます |
| 13 | `Ideally, we'd ~` | new | Ideally, we'd meet | in person | Ideally, we'd meet in person. | 理想を言えば、直接会いたいです |
| 14 | `Nothing has changed on ~` | phrase 1 | Nothing has changed on that issue | since Monday | Nothing has changed on that issue since Monday. | 例の件は月曜から変わりありません |
| 15 | `I haven't ~ yet` | phrase 2 | I haven't read the document yet | this week | I haven't read the document yet this week. | 今週はまだその資料を読んでいません |
| 16 | `Once we know ~, I'll ~` | phrase 2 | Once we know the cause, I'll fix it | right away | Once we know the cause, I'll fix it right away. | 原因がわかったらすぐに直します |
| 17 | `I'm wondering if ~` | phrase 1 | I'm wondering if we can make the deadline | this time | I'm wondering if we can make the deadline this time. | 今回は締め切りに間に合うかなと思っています |
| 18 | `Looks like there's ~` | new | Looks like there's a typo | on this slide | Looks like there's a typo on this slide. | このスライドに誤字があるようです |
| 19 | `~ turned out to be ~` | phrase 2 | The meeting turned out to be really useful | for everyone | The meeting turned out to be really useful for everyone. | その会議は結局、みんなにとってとても役に立ちました |
| 20 | `Let's wrap up ~ and move on to ~` | phrase 2 | Let's wrap up the demo and move on to questions | now | Let's wrap up the demo and move on to questions now. | では、デモを終えて質問に移りましょう |
| 21 | `I'm waiting for ~` | phrase 2 | I'm waiting for the review | at the moment | I'm waiting for the review at the moment. | 今はレビューを待っています |
| 22 | `Let me confirm ~` | phrase 2 | Let me confirm the schedule | with my manager | Let me confirm the schedule with my manager. | 日程を上司に確認させてください |
| 23 | `What do you mean by ~` | phrase 2 | What do you mean by that number | exactly | What do you mean by that number exactly? | その数字って、正確にはどういう意味ですか |
| 24 | `I'll check ~ and get back to you` | phrase 1 | I'll check the schedule and get back to you | by tomorrow | I'll check the schedule and get back to you by tomorrow. | 日程を確認して、明日までに折り返します |
| 25 | `Could you say ~ again` | phrase 1 | Could you say that again | a little louder | Could you say that again a little louder? | もう少し大きな声でもう一度言ってもらえますか |
| 26 | `Recently, I've been ~` | phrase 1 | Recently, I've been making an English app | on weekends | Recently, I've been making an English app on weekends. | 最近、週末に英語のアプリを作っています |
| 27 | `I'm looking forward to ~` | phrase 1 | I'm looking forward to the ski trip | next month | I'm looking forward to the ski trip next month. | 来月のスキー旅行を楽しみにしています |
| 28 | `I feel like ~` | phrase 1 | I feel like having a beer | after work | I feel like having a beer after work. | 仕事のあとでビールが飲みたい気分です |
| 29 | `It takes about ~` | new | It takes about an hour | by car | It takes about an hour by car. | 車で約1時間かかります |
| 30 | `This is our first time ~` | phrase 1 | This is our first time skiing | here | This is our first time skiing here. | ここでスキーをするのは初めてです |
| 31 | `Do you have a recommendation for ~` | phrase 1 | Do you have a recommendation for lunch | near the station | Do you have a recommendation for lunch near the station? | 駅の近くでランチのおすすめはありますか |
| 32 | `Please ~ more slowly` | phrase 1 | Please speak more slowly | for the new members | Please speak more slowly for the new members. | 新しいメンバーのために、もっとゆっくり話してください |
| 33 | `What do you think about ~` | phrase 1 | What do you think about the new plan | so far | What do you think about the new plan so far? | 今のところ、新しい案をどう思いますか |
| 34 | `Why don't we ~` | phrase 1 | Why don't we take a short break | before the next topic | Why don't we take a short break before the next topic? | 次の議題の前に少し休憩しませんか |
| 35 | `When can you ~` | phrase 2 | When can you take a look | this week | When can you take a look this week? | 今週いつ見てもらえますか |
| 36 | `Where is ~` | phrase 2 | Where is the nearest restroom | from here | Where is the nearest restroom from here? | ここから一番近いトイレはどこですか |
| 37 | `How was ~` | phrase 2 | How was your business trip | last week | How was your business trip last week? | 先週の出張はどうでしたか |

How the awkward patterns were handled:

- **Patterns that end in fixed words** (`I haven't ~ yet`, `Could you say ~ again`, `Please ~ more slowly`, `I'll check ~ and get back to you`, `Let's wrap up ~ and move on to ~`): the core keeps the whole pattern, its last fixed words included, and the chunk comes after them (…read the document yet + this week; …say that again + a little louder; …speak more slowly + for the new members; …and get back to you + by tomorrow; …move on to questions + now). The test checks the target against the pattern with a `~` added at its end, so the chunk may follow a closed pattern, and every fixed word is in the core.
- **`Ideally, we'd ~`**: both phrases already have a core and a chunk (spec 200), and Ideally, we'd start next week. is the example, so the core is new and as short as the pattern allows: Ideally, we'd meet + in person.
- **`Recently, I've been ~`**: the opening adverb is part of the pattern and stays in the core; the chunk is a time after it (…making an English app + on weekends).
- **`~ turned out to be ~`** (starts with `~`): the subject is part of the core (The meeting turned out to be really useful), and the chunk says for whom (for everyone).
- **`Once we know ~, I'll ~`** (two slots): the core is the whole two-clause sentence, because the main clause (I'll fix it) comes second; the chunk is added at the very end, to the main clause (right away). The first clause is not extended: a chunk inside it (Once we know the cause by Friday) would not come after the core.
- **`I'm wondering if ~`**: the chunk is the last words of the clause (…make the deadline + this time).
- **Questions**: the chunk goes before the `?` (When can you take a look + this week?).

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/202-extensions.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/202-extensions.patch` (`01b53f6674c08e11ca6267b7e3fdc10c23dfd9b2` when this spec was written, from `git diff HEAD~1 HEAD -- src` on `proto/202`) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `5 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and no existing test changes | `git diff --name-only origin/main...HEAD` prints only `src/phraseSets/chunkExtensions.ts`, `src/phraseSets/chunkExtensions.test.ts`, `specs/202-extensions.md`, `work-items/202-extensions.md`, `work-items/202-extensions.patch` and files under `.koba/evidence/202/`. `git diff --diff-filter=M --name-only origin/main...HEAD -- src` prints nothing (no existing file of `src/` changes), and `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^\+\s*(test\|it\|describe)\('` prints `6` (the 5 new tests and their group) |
| AC-4 | The tests catch a target that is not its core and chunk, a wrong end mark, a chunk that is too long, a core that leaves a fixed word of its pattern to the chunk, a wrong `from`, an extension that is a swap, an empty Japanese, and a missing pattern | The steps of "Breaking the data (AC-4)" |
| AC-5 | The checks pass, and the tests are 5 more | `.koba/verify.sh` passes, and its `Tests:` line counts 5 tests more than the `Tests:` line of `.koba/evidence/202/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1080 against 1075 when this spec was written: 5 added, none removed, renamed or changed) |

### New tests (5)

`src/phraseSets/chunkExtensions.test.ts`, group "the extensions of the chunk set (spec 202)":

- "every pattern of the chunk set has exactly one extension, and there is no other (spec 202)"
- "the target is the core, one chunk of one to four words after it, and the end mark of the pattern (spec 202)" (also: core and chunk trimmed and without an end mark, the Japanese not empty)
- "the target is its pattern with a chunk after it, and every fixed word of the pattern is in the core (spec 202)" (`patternWords` of spec 034, as spec 200 uses it)
- "33 extensions build on a sentence in one block of their pattern (the same core, one chunk more); the 4 others have a new core (spec 202)" (with `from`, the core and the end mark are that phrase word for word, and the phrase has no `core`; without it, the core is none of the phrases)
- "the extension is none of the phrases, swaps or examples of its pattern, in English or in Japanese (spec 202)"

### Renamed and changed existing tests (0)

None.

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/202
E=.koba/evidence/202
npx jest src/phraseSets/chunkExtensions.test.ts > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the data (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line of `src/phraseSets/chunkExtensions.ts` (step 9 removes one) and is for the run only; each run is the whole suite (about 45 s on a Mac). `run` is the helper of spec 199: it leaves out jest's `Summary of all failing tests` repeat and the `● Console` lines, so each failed test is listed once, after its `FAIL <file>` line.

1. Keep a copy of the file the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s202/phraseSets .koba/evidence/202
: > .koba/evidence/202/ac4.txt
F="phraseSets/chunkExtensions.ts"
for f in ${=F}; do command cp -f "src/$f" ".bak/s202/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s202/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/202/ac4.txt; npx jest 2>&1 | awk '/^Summary of all failing tests/{s=1} /^Tests:/{s=0} !s' | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/202/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s202/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/202/ac4.txt; }
P=phraseSets/chunkExtensions.ts
```

2. **The target is not its core and chunk** (afternoon in the target, morning in the chunk):

```sh
sed -i '' "s/target: \"I'll be out tomorrow morning.\" },\$/target: \"I'll be out tomorrow afternoon.\" },/" src/$P
st $P; run 2; put_back
```

3. **A wrong end mark** (a question pattern ending in `.`):

```sh
sed -i '' "s/target: 'How was your business trip last week?' },\$/target: 'How was your business trip last week.' },/" src/$P
st $P; run 3; put_back
```

4. **A chunk of five words:**

```sh
sed -i '' -e "s/chunk: 'before the next topic',/chunk: 'before we start the demo',/" -e "s/break before the next topic?\" },\$/break before we start the demo?\" },/" src/$P
st $P; run 4; put_back
```

5. **A core that leaves a fixed word of its pattern to the chunk** (yet moved into the chunk, the target unchanged):

```sh
sed -i '' "s/core: \"I haven't read the document yet\", chunk: 'this week',/core: \"I haven't read the document\", chunk: 'yet this week',/" src/$P
st $P; run 5; put_back
```

6. **A wrong `from`** (the core is not that phrase):

```sh
sed -i '' "s/^  'about-to': { from: 1,/  'about-to': { from: 0,/" src/$P
st $P; run 6; put_back
```

7. **An extension that is a swap** (I came across a useful tool online. is the place swap of spec 126):

```sh
sed -i '' "s/^  'came-across': .*\$/  'came-across': { from: 0, core: 'I came across a useful tool', chunk: 'online', native: 'たまたまネットで便利なツールを見つけました', target: 'I came across a useful tool online.' },/" src/$P
st $P; run 7; put_back
```

8. **An empty Japanese:**

```sh
sed -i '' "s/native: 'ここから一番近いトイレはどこですか',/native: '',/" src/$P
st $P; run 8; put_back
```

9. **A missing pattern** (the line of How was ~ removed):

```sh
sed -i '' "/^  'how-was': /d" src/$P
st $P; run 9; put_back
```

`st` must print 1 and 1 in steps 2 to 8, and 0 and 1 in step 9. Each run has 1080 tests. Every failure is under `FAIL src/phraseSets/chunkExtensions.test.ts`, and the runs must report:

- steps 2, 3, 4 and 8, 1 failed and 1079 passed: "the target is the core, one chunk of one to four words after it, and the end mark of the pattern (spec 202)";
- step 5, 2 failed and 1078 passed: "the target is its pattern with a chunk after it, and every fixed word of the pattern is in the core (spec 202)" and "33 extensions build on a sentence in one block of their pattern … (spec 202)" (the core is no longer phrase 2 without its end mark);
- step 6, 1 failed and 1079 passed: "33 extensions build on a sentence in one block of their pattern … (spec 202)";
- step 7, 1 failed and 1079 passed: "the extension is none of the phrases, swaps or examples of its pattern, in English or in Japanese (spec 202)";
- step 9, 5 failed and 1075 passed: the 5 tests of the group (the first finds a pattern with no extension; the four others stop on it).

10. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/202/ac4.txt
command rm .bak/s202/phraseSets/*.orig && rmdir .bak/s202/phraseSets .bak/s202 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/202` (on `ca06309`): `npx tsc --noEmit`, `npm run -s lint` and `npx jest` passed, with 1075 tests in 75 test files before the change and 1080 in 76 with it. The new test file alone passed with 5 tests. The breaks of steps 2 to 9 gave the counts and tests written under step 9, each test once; the copies were kept outside the repository for that run, and the patch id after them was the id of AC-1. `git apply --check` of the patch succeeded on a clean worktree of `origin/main` at `ca06309`. The app was not run (nothing visible changes).

## Decisions for a human

- **The 37 extensions** (assistant's proposal, "The extensions"): check them on the PR. The doubtful ones:
  - *The 4 new cores* (I'll be out tomorrow morning., Ideally, we'd meet in person., Looks like there's a typo on this slide., It takes about an hour by car.): both phrases of these patterns already have a core and a chunk (spec 200), so no sentence in one block was left to build on. Keep new cores, or reuse a core of spec 200 with another chunk (I'll be out + tomorrow morning already does)?
  - *I haven't read the document yet this week.*: the pattern ends in yet, so the chunk comes after it. Natural, but a sentence that ends in yet is more common.
  - *Once we know the cause, I'll fix it right away.*: the core is the whole two-clause sentence; the chunk goes to the main clause at the end.
  - *Let's wrap up the demo and move on to questions now.*: the chunk is one word (now); the Japanese adds では.
  - *What do you mean by that number exactly?*: written without a comma, by the punctuation rule; in writing a comma is more usual.
  - *Please speak more slowly for the new members.* and *We're still looking for a venue for the party.*: for … can be read as a chunk (for whom, for what) or as part of the object.
- **The shape** (assistant's choice): one extension per pattern, keyed by its id, with the core, the chunk, the target and the Japanese written out, so each reads on the PR; `from` names the phrase whose core is reused, so the test checks that relation exactly. More extensions per core (#806: each core needs its matching extension) would be a later spec.
- **The punctuation rule** (assistant's choice): the end mark of the pattern's phrases (`?` or `.`), no comma before the chunk.
- **The length of a chunk** (assistant's choice): one to four words (the longest here, before the next topic and for the new members, are four).
- **The Japanese** follows the style of the phrases (です/ます, the gloss words kept: たまたま, 引き続き, 結局, 理想を言えば).
- **#806 stays open** (Refs #806): it is a docs issue the owner closes; it is not in `issues`.
