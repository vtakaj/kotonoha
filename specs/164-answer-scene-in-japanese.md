---
id: 164
title: 質問に答える names its scene in Japanese with the name and the colour of the scene on 型をえらぶ, and says what to do with 「英語で答えよう」, on its screen and on its step of a ladder
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/164-answer-scene-in-japanese.md
irreversible: []
issues: [603]
human_check: [on the iOS simulator or an iPhone with a development or Release build and the chunk set on, the owner (1) opens 質問に答える from home and sees, for each question, the white disc with its ring in the colour of the scene, under it the Japanese name of the scene (会議で, 進み具合を伝える, 考えを伝える, 雑談で or 旅行で) and no English name (Traveling, Giving an update and so on), then 「英語で答えよう」, then the English question; (2) opens 型をえらぶ, chooses the same scene and sees its chip in the same colour as the ring of (1) and with the same name; (3) presses 練習する on home and, on the step 質問に答える of the ladder, sees the pink pill 質問に答える, under it a small dot in the colour of the scene with its Japanese name, then 「英語で答えよう」 and the question; on the step 続きを言う sees no scene and 「自分の言葉で続けよう」 as before; (4) on the step of the scene 進み具合を伝える sees that its dot is the same pink as the pill 質問に答える, and says whether that is acceptable (Decisions for a human); (5) with VoiceOver on, hears the name of the scene and 「英語で答えよう」 read as text before the question; (6) at the largest accessibility text size, sees the name of the scene and 「英語で答えよう」 grow with the text and the question still reachable by scrolling, with やめる and the marks in place; (7) says whether the wording, the place of the line, the dot of the ladder and what Decisions for a human leaves to the owner are acceptable]
---

## Purpose

On 質問に答える the scene of a question was shown by its English label (`SCENE_LOOKS`: Traveling, Giving an update …), while 型をえらぶ shows the same scenes by their Japanese names (旅行で, 進み具合を伝える …), so the app showed one kind of thing in two languages; and 質問に答える had no line saying what to do, where 続きを言う says 「自分の言葉で続けよう」 (#603). The owner decided on 2026-12-27 to take both recommendations: the scene of 質問に答える takes the name and the colour of the scene on 型をえらぶ, and a line 「英語で答えよう」 is shown, as 続きを言う shows its line.

Refs #603.

## Before this spec

The patch was made on the state of spec 163 (#604) applied to 3fcca22 (`origin/main`). Spec 163 changes the same part of `src/Practice.tsx` (the colour of the pill of a step) and the ends of `src/App.test.tsx` and `src/Practice.test.tsx`, and is merged first. Before applying this patch, check, from the root of the repository:

```sh
git fetch origin
grep -c 'PRACTICE_COLOURS.continue : PRACTICE_COLOURS.say' src/Practice.tsx
grep -c 'export const PRACTICE_COLOURS' src/theme.ts
git apply --check work-items/164-answer-scene-in-japanese.patch
```

Both `grep -c` must print `1` (spec 163 is merged) and `git apply --check` must succeed. If a `grep -c` prints `0`, spec 163 is not merged yet: stop and wait for it. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/164-answer-scene-in-japanese.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-5 and `baseline.txt` are then written again from the new patch. If spec 163 was changed before its merge and the patch still applies, go on as written; only the counts of AC-5 are taken from the new baseline.

## Scope

- In scope: `src/sceneQuestions.ts`, `src/SceneSay.tsx`, `src/Practice.tsx`, and the tests `src/sceneQuestions.test.ts`, `src/SceneSay.test.tsx`, `src/Practice.test.tsx`, `src/App.test.tsx`
- Out of scope: every other file, including `src/scenes.ts` (the names and the colours of the scenes do not change), `src/theme.ts` (`PRACTICE_COLOURS` of spec 163 is not changed), the questions and the examples of 質問に答える (`SCENE_QUESTIONS`, `selectSceneSay`), the icons of the scenes (`SCENE_LOOKS.icon`), `src/ContinueIt.tsx`, the reference drawings under `design/`, `e2e/` (no flow reads the label of a scene) and `docs/`. No new dependency

## The change

The change is exactly what `work-items/164-answer-scene-in-japanese.patch` makes: apply it with `git apply work-items/164-answer-scene-in-japanese.patch` and change nothing else. The patch adds no dependency, so nothing is installed. If the patch does not apply, stop as written under "Before this spec".

- **The name of a scene** (`src/sceneQuestions.ts`). The `label` of each scene of `SCENE_LOOKS` is the `name` of the scene with the same id in `SCENES` (read from it, not written twice): meeting 会議で, progress 進み具合を伝える, thoughts 考えを伝える, chat 雑談で, travel 旅行で. Every scene of `SCENE_QUESTIONS` is one of the five, so every question has a Japanese name; no scene is left without one. The icons (`calendar`, `refresh`, none) do not change. The English labels are gone.
- **The colour of a scene.** The ring of the disc on 質問に答える (`say-scene-mark`) was already `SCENE_COLOURS` of the scene, the colour the chip of the same scene takes on 型をえらぶ when chosen, so it does not change.
- **The line** (`SAY_HEADING = '英語で答えよう'`, exported by `src/sceneQuestions.ts`).
  - On the screen of 質問に答える (`src/SceneSay.tsx`) it is a `Text` `say-heading` under the name of the scene and above the card of the question, in the style of 「自分の言葉で続けよう」 on 続きを言う (heavy 24, `text`, centred). The order in the middle is: the encouragement line, the disc, the name, 「英語で答えよう」, the card, 例を見る.
  - On a step of 質問に答える in a ladder (`src/Practice.tsx`) the heading `talk-heading` is 「英語で答えよう」 (it was the English label). Between the pill `talk-label` and the heading there is a row `talk-scene`: a dot `talk-scene-dot` (12 × 12, round, in `SCENE_COLOURS` of the scene) and the Japanese name `talk-scene-name` (heavy 18, `text`). The order in the middle is: the encouragement line, the pill, the scene, the heading, the card. A step of 続きを言う has no scene row and keeps 「自分の言葉で続けよう」.
- **Large text and reading aloud.** The name of the scene and 「英語で答えよう」 are read, so, as 「自分の言葉で続けよう」 and the name of a scene before, they have no `maxFontSizeMultiplier` (spec 139: what is read is not capped) and grow inside the middle that scrolls (spec 140). Neither has an accessibility label of its own: VoiceOver reads the name and the line as the text they show; the dot is only drawn and is not read. Nothing that is pressed changes.

New tests (4):

- `src/sceneQuestions.test.ts`: "the label of each scene is its Japanese name on 型をえらぶ, every question has one, and the heading of a question is 英語で答えよう (spec 164)".
- `src/SceneSay.test.tsx`, group "the scene named as on 型をえらぶ, and what to do (spec 164)", at the end of the file: "each scene is named by its Japanese name on 型をえらぶ under a mark in the colour of its chip, with no English name; 英語で答えよう stands between the name and the question, uncapped and in the style of 自分の言葉で続けよう (spec 164)". For each of the five scenes.
- `src/Practice.test.tsx`, group "the scene and the heading of a step of 質問に答える (spec 164)", at the end of the file: "a step of 質問に答える shows under its pill the Japanese name of its scene on 型をえらぶ with a dot in the colour of its chip, then 英語で答えよう over the question, neither capped; a step of 続きを言う has no scene and keeps 自分の言葉で続けよう (spec 164)". Two patterns of two scenes (進み具合を伝える, `sticker3`; 考えを伝える, `sticker5`).
- `src/App.test.tsx`, group "質問に答える names a scene as 型をえらぶ does, and says what to do (spec 164)", placed after the group of spec 163 (before the group of spec 144 on large text): "each question of 質問に答える is under the name of its scene as a chip of 型をえらぶ shows it, in a ring of the colour that chip takes when chosen, with 英語で答えよう above the question and no English name of a scene (spec 164)". It reads the name and the colour of each chip on 型をえらぶ, goes home, and checks the ten questions of 質問に答える against them: the name is a chip's name, the ring is that chip's colour, and the name, 「英語で答えよう」 and the question come in that order.

Changed existing tests (5, one renamed, none removed), and two shared lists:

| File | Test | What changes |
|---|---|---|
| `src/sceneQuestions.test.ts` | "every scene has three to five English questions, an English label and a look" → renamed "every scene has three to five English questions, a label and a look" | The checks that the label has no Japanese and the five English labels are removed; the icons are checked as before. The new names are checked by the new test |
| `src/SceneSay.test.tsx` | "the scene and the English question only: no Japanese but the fixed labels, and no example yet" | The Japanese name of the scene is now shown (`getByText`, it was `queryByText … toBeNull`) |
| `src/SceneSay.test.tsx` | "例を見る shows two sentences of the chunks of the scene, still with no Japanese" | No line of its own changes; it passes through the list `FIXED` below |
| `src/Practice.test.tsx` | "talkSteps: … (spec 129) › the swaps of a pattern are followed by its opening of 続きを言う, then its question of 場面で言う, then the phrases (spec 129)" | `talk-heading` is `英語で答えよう` (it was `Giving an update`) |
| `src/Practice.test.tsx` | "talkSteps: … (spec 129) › the step of a question is labelled 質問に答える, the name of its tile on home; its question and examples are as before (spec 143)" | The same |

The list of the fixed Japanese labels (`FIXED`) of `src/SceneSay.test.tsx` and of the group "場面で言う" of `src/App.test.tsx` gets `SAY_HEADING` and the five names of the scenes, so the checks "no Japanese but the fixed labels" still hold for the questions, the examples, the meanings and the Japanese sentences of the chunks. The tests that use these lists are, besides the two of `src/SceneSay.test.tsx` above, "場面で言う › home has a small 場面で言う button at the end of the heading 場面からえらぶ, and no new card" of `src/App.test.tsx`; no line of its own changes. ("場面で言う › a whole round: …" reads the label through `SCENE_LOOKS` and passes without a change.)

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/164-answer-scene-in-japanese.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/164-answer-scene-in-japanese.patch` (`5b3f02eb6ed4c4d7f2013191cca7725abf2ad9ef` when this spec was written) |
| AC-2 | The four new tests pass | The commands of "The tests (AC-2)" below: the run exits 0, the `Tests:` line in `ac2.txt` counts no `failed`, and each of the four tests listed there is `passed` in `ac2-names.txt` (4 passed when this spec was written; a test added later whose name has spec 164 only adds to the count) |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the seven files of `src/` in Scope, `specs/164-answer-scene-in-japanese.md`, `work-items/164-answer-scene-in-japanese.md`, `work-items/164-answer-scene-in-japanese.patch`, and files under `.koba/evidence/164/` |
| AC-4 | The new tests catch the old English names of the scenes, a screen of 質問に答える without 「英語で答えよう」, a step whose heading is the name of the scene again, a dot that is not in the colour of the scene, a step without its scene, and a line capped at `MAX_FONT_SCALE` | The steps of "Breaking the app (AC-4)" below |
| AC-5 | The checks pass, and the tests are 4 more | `.koba/verify.sh` passes, and its `Tests:` line counts 4 tests more than the `Tests:` line in `.koba/evidence/164/baseline.txt` (the same run on the branch before the change; 960 against 956 when this spec was written: 4 added, 5 changed, none removed) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/164
E=.koba/evidence/164
npx jest src/sceneQuestions.test.ts src/SceneSay.test.tsx src/Practice.test.tsx src/App.test.tsx -t "spec 164" --json --outputFile=$E/ac2.json > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
node -e 'for (const f of require("./.koba/evidence/164/ac2.json").testResults) for (const a of f.assertionResults) if (a.status !== "pending") console.log(a.status + " | " + a.fullName)' > $E/ac2-names.txt
command rm $E/ac2.json
```

`ac2.json` holds the absolute paths of the test files, so it is removed once the names are read; it is never committed.

The four tests (each must be `passed` in `ac2-names.txt`):

1. `src/sceneQuestions.test.ts` "the label of each scene is its Japanese name on 型をえらぶ, every question has one, and the heading of a question is 英語で答えよう (spec 164)"
2. `src/SceneSay.test.tsx` "the scene named as on 型をえらぶ, and what to do (spec 164) each scene is named by its Japanese name on 型をえらぶ under a mark in the colour of its chip, …"
3. `src/Practice.test.tsx` "the scene and the heading of a step of 質問に答える (spec 164) a step of 質問に答える shows under its pill the Japanese name of its scene …"
4. `src/App.test.tsx` "質問に答える names a scene as 型をえらぶ does, and says what to do (spec 164) each question of 質問に答える is under the name of its scene as a chip of 型をえらぶ shows it, …"

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. `F` is an array, so the four files are four arguments in zsh and in bash. Every run goes through `run`, which keeps the lines that count in `.koba/evidence/164/ac4.txt`.

1. Keep copies of the files the steps change (all temporary), and set the names of the runs:

```sh
mkdir -p .bak/s164 .koba/evidence/164
for f in sceneQuestions.ts SceneSay.tsx Practice.tsx; do command cp -f "src/$f" ".bak/s164/$f.orig"; done
B="$(git merge-base origin/main HEAD)"
put_back() { for f in sceneQuestions.ts SceneSay.tsx Practice.tsx; do command cp -f ".bak/s164/$f.orig" "src/$f"; done; }
run() { echo "== $*" >> .koba/evidence/164/ac4.txt; npx jest "$@" 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/164/ac4.txt; }
T='spec 164'
F=(src/sceneQuestions.test.ts src/SceneSay.test.tsx src/Practice.test.tsx src/App.test.tsx)
```

2. **The old English labels come back:**

```sh
sed -i '' "s/label: nameOf('meeting')/label: 'At a meeting'/; s/label: nameOf('progress')/label: 'Giving an update'/; s/label: nameOf('thoughts')/label: 'Sharing your thoughts'/; s/label: nameOf('chat')/label: 'Small talk'/; s/label: nameOf('travel')/label: 'Traveling'/" src/sceneQuestions.ts
git diff --stat -- src/sceneQuestions.ts | tee -a .koba/evidence/164/ac4.txt
run "${F[@]}" -t "$T"
put_back
```

`git diff --stat` must show 5 insertions and 5 deletions. The run must report 4 failed (tests 1 to 4 of AC-2).

3. **The screen of 質問に答える has no line:**

```sh
sed -i '' "s/^          {SAY_HEADING}$/          {''}/" src/SceneSay.tsx
git diff --stat -- src/SceneSay.tsx | tee -a .koba/evidence/164/ac4.txt
run "${F[@]}" -t "$T"
put_back
```

1 insertion and 1 deletion; 2 failed (tests 2 and 4) and 2 passed.

4. **The heading of a step is the name of the scene again:**

```sh
sed -i '' "s/{talk.kind === 'continue' ? '自分の言葉で続けよう' : SAY_HEADING}/{talk.kind === 'continue' ? '自分の言葉で続けよう' : SCENE_LOOKS[talk.item.sceneId].label}/" src/Practice.tsx
git diff --stat -- src/Practice.tsx | tee -a .koba/evidence/164/ac4.txt
run "${F[@]}" -t "$T"
put_back
```

1 insertion and 1 deletion; 1 failed (test 3) and 3 passed.

5. **The dot of a step takes the colour of the pill, not of the scene** (the same pink for 進み具合を伝える, so only the second scene of the test shows it):

```sh
sed -i '' 's/backgroundColor: SCENE_COLOURS\[talk.item.sceneId\]/backgroundColor: PRACTICE_COLOURS.say/' src/Practice.tsx
git diff --stat -- src/Practice.tsx | tee -a .koba/evidence/164/ac4.txt
run "${F[@]}" -t "$T"
put_back
```

1 insertion and 1 deletion; 1 failed (test 3) and 3 passed.

6. **A step of 質問に答える has no scene:**

```sh
sed -i '' "s/{talk.kind === 'scene' ? (/{false ? (/" src/Practice.tsx
git diff --stat -- src/Practice.tsx | tee -a .koba/evidence/164/ac4.txt
run "${F[@]}" -t "$T"
put_back
```

1 insertion and 1 deletion; 1 failed (test 3) and 3 passed.

7. **The line stops at `MAX_FONT_SCALE`:**

```sh
sed -i '' 's/<Text testID="say-heading" style/<Text testID="say-heading" maxFontSizeMultiplier={MAX_FONT_SCALE} style/' src/SceneSay.tsx
sed -i '' "s#^import { type } from './textStyles';#import { MAX_FONT_SCALE, type } from './textStyles';#" src/SceneSay.tsx
git diff --stat -- src/SceneSay.tsx | tee -a .koba/evidence/164/ac4.txt
run "${F[@]}" -t "$T"
put_back
```

2 insertions and 2 deletions; 1 failed (test 2) and 3 passed.

8. Remove the copies and check that nothing is left changed:

```sh
git diff "$B" -- src | git patch-id --stable | tee -a .koba/evidence/164/ac4.txt
command rm .bak/s164/*.orig && rmdir .bak/s164 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing (after the change is committed). `.bak/` is never committed.

## Seen when this spec was written

On 3fcca22 with spec 163 applied and committed locally (ac5943f) and this patch applied (not committed): lint, the type check and `npx jest` pass, 960 tests (956 before, `baseline.txt`). The run of AC-2 reported 4 passed. Steps 2 to 7 were run on the uncommitted change, with the size of each break taken against the copies (`git diff --no-index --numstat`) instead of `git diff --stat`: step 2 +5 −5 and 4 failed (tests 1 to 4); step 3 +1 −1 and 2 failed (tests 2 and 4); step 4 +1 −1 and 1 failed (test 3); step 5 +1 −1 and 1 failed (test 3); step 6 +1 −1 and 1 failed (test 3); step 7 +2 −2 and 1 failed (test 2); each named as above. Step 8, with `git diff HEAD -- src`, printed the id of AC-1. The patch applies on ac5943f and does not apply on 3fcca22 without spec 163 (`src/Practice.tsx`, `src/App.test.tsx`, `src/Practice.test.tsx`).

## Decisions for a human

- **Which scene is which.** The five scenes of `SCENE_LOOKS` and the five of 型をえらぶ (`SCENES`) have the same ids, so each English label has its Japanese name: At a meeting → 会議で, Giving an update → 進み具合を伝える, Sharing your thoughts → 考えを伝える, Small talk → 雑談で, Traveling → 旅行で. Every question of 質問に答える belongs to one of them, and no scene is left without a match. The label is now read from `SCENES`, so the two screens cannot drift apart again.
- **The colour.** The ring on the screen of 質問に答える was already the colour of the chip of the same scene on 型をえらぶ (`SCENE_COLOURS`), so it is not changed. The step of a ladder had no colour of the scene; it gets a small dot in that colour before the name, as a light way to show the same colour without a second pill (assistant's choice). Showing the scene as a pill in its colour, as the chosen chip of 型をえらぶ, was the other way; with the pill 質問に答える just above it, the step would have two pills.
- **The colour of the pill of spec 163 meets a scene.** The pill 質問に答える is `sticker3` (pink, spec 163), which is also the colour of 進み具合を伝える; the pill 続きを言う is `sticker2` (green), which is also the colour of 会議で. The five sticker colours are all used by the scenes, so any sticker given to the pills meets one scene. On the step of 進み具合を伝える the dot is the same pink as the pill above it. This spec leaves it (the pill and the dot are told apart by their shape and their words); if the owner wants the colours of the practices and of the scenes kept apart, a later spec can give the pills a colour that is no scene's (a change of `PRACTICE_COLOURS` only).
- **What spec 101 set out.** Spec 101 (#349) showed no Japanese on the question screen except the fixed labels, and named "not the scene's Japanese name" on purpose, to practise English without going through Japanese. The owner's decision changes that for the name of the scene and adds a Japanese line; the question and the examples stay English, and no Japanese sentence, meaning or gloss of a chunk is shown, as before (the tests "no Japanese but the fixed labels" now count the line and the names as fixed labels).
- **The wording and the place of the line.** 「英語で答えよう」, the owner's example. It stands directly above the card of the question, as 「自分の言葉で続けよう」 does on 続きを言う: on the screen, under the disc and the name of the scene; on a step, under the pill and the scene. It is heavy 24 as that line (assistant's choice of the place).
- **Reading aloud.** No accessibility label was added; VoiceOver reads the name of the scene and the line as text, in the order shown, and skips the dot. Labels such as 「場面：旅行で」 were the other way; nothing else on these screens has one.
- **One existing test is renamed.** "every scene has three to five English questions, an English label and a look" became "…, a label and a look", because its name would no longer be true; what it checks of the English labels moved to test 1 of AC-2 with the Japanese names.
- **The reference drawings (not changed here).** `design/redesign2/fade/index.html` and `design/redesign2/ladder/index.html` still show the English label 「Giving an update」 on the question. `design/` is out of scope; a human may update the drawings.
- **Docs (not changed here).** `docs/decisions/011-redesign-practice-first.md` and `.ja.md` (the line of 2026-12-25, #594) may get a line that the scenes of 質問に答える now carry the Japanese names of 型をえらぶ and the line 「英語で答えよう」. `docs/store-listing.ja.md` (「質問に答える、続きを言う：英語の問いかけや書き出しだけを見て、英語のまま答えます」) is still true of what is answered, but a human may check whether "だけを見て" still reads right now that a Japanese scene name and line are shown. `specs/101-scene-say.md` describes the English label as it was; specs are a record and are not changed.
