---
id: 101
title: 場面で言う - a scene and an English question only, answered aloud in the learner's own words, with two examples on request
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/101-scene-say.md
irreversible: []
issues: [349]
human_check: [the owner checks on a 375 x 812 iPhone that the small button 「場面で言う ▶」 at the right end of the heading 場面からえらぶ is easy to find and to press, and reads as something to tap; that home still fits on one screen down to the bar of the leaves panel (the heading line grows from 20 to about 24 points; not measured); that the question screen shows no Japanese apart from the fixed labels; that the scene mark (white disc, a 6-point ring in the scene's colour, the icon calendar or refresh, else a dot) and the English label read as the scene; that the question (heavy 30) reads well, including the longest one (「Were you at yesterday's meeting?」); the wording of all 22 questions and the two examples each gives; that 例を見る shows the two sentences on a light grey panel; and the end screen 「n / 10 言えた」 and ホームへ]
---

## Purpose

The owner wants to practise producing English without going through Japanese (#349, format 1). 場面で言う shows a scene, as a mark and an English label, and an English question someone might ask there, such as 「What are you working on?」 at a progress update. The learner answers aloud or in their head, then can look at two example sentences taken from 型で言う and says whether they could answer. There is no single right answer, no timer and no speech recognition.

## Scope

- In scope: a new screen `src/SceneSay.tsx` and its test `src/SceneSay.test.tsx`; a new data file `src/sceneQuestions.ts` (questions and scene looks) and its test `src/sceneQuestions.test.ts`; a new function `selectSceneSay` and constant `SCENE_SAY_SIZE` in `src/practiceSelection.ts`, with new tests in `src/practiceSelection.test.ts`; `src/scenes.ts` (`SCENE_COLOURS` moves here from `src/App.tsx`, values unchanged); `src/App.tsx` (a small button in the row 場面からえらぶ, opening and closing the screen); new tests in `src/App.test.tsx`
- Out of scope: `src/storage/**` (nothing is saved; no schema change); the leaves, today's count, the streak and the calendar; `src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/Practice.tsx`; `src/phraseSets/chunkSet.ts` (read, not changed); `src/Icon.tsx` (no new icon); `src/theme.ts`, `src/ui.tsx`; `e2e/`, `docs/`, `design/`, `assets/`

## The changes

1. **The data.** `src/sceneQuestions.ts` holds `SCENE_LOOKS` (for each scene of `SCENES`: an English `label` and, where an icon of `Icon.tsx` fits, `icon`) and `SCENE_QUESTIONS`: 22 items `{ sceneId, question, chunkIds }`, three to five per scene, each question in English ending in 「?」, each with the chunks of its own scene whose sentences answer it, best first.
2. **The questions.** `selectSceneSay(entries, random = Math.random)`, with `entries` the chunk-set phrases that are on, returns up to `SCENE_SAY_SIZE` (10) items `{ sceneId, question, examples }`: one per question that has at least one of its chunks on, in a random order (a Fisher-Yates shuffle on `random`). `examples` are two `phrases[].target` of `CHUNK_SET` as they are: the first sentence of each of the first two chunks on; with only one chunk on, its two sentences.
3. **The entry.** No card is added to home. At the right end of the heading line of `scene-row` (「場面からえらぶ」) sits one small button `say-entry` (role button, label 「場面で言う」) in the look of 復習する: `SMALL` (2-point `text` border, radius 18) with the face `card`, minHeight 24, paddings 1 / 8, the hit slop of 復習する (10 above and below), 「場面で言う」 heavy 13 and `icon-play` 12. The heading and the button share a row (`flexDirection: 'row'`, `justifyContent: 'space-between'`). It is shown when `selectSceneSay` gives at least one item, that is when the chunk set has a phrase on. Pressing it opens the screen with ten items chosen then and fixed while it is open. Nothing else on home changes.
4. **A question.** As 続きを言う: 「残り n」 at the top left and 「やめる」 at the top right. Then the scene: a white disc (`say-scene-mark`, 96, `card`, a 6-point ring in the scene's colour of `SCENE_COLOURS`, only shown) holding the icon (48, `text`) or, for a scene without one, a dot in the scene's colour (`say-scene-dot`, 24); under it the English label (`say-scene-label`, heavy 20). Then a white card (`say-card`, `card`, radius 36, no border) with the question (`say-question`, heavy 30, `text`), and an outline button 「例を見る」. There is no heading. No Japanese is shown other than the fixed labels: not the scene's Japanese name, not the chunks' `native` or `gloss`. 「言えなかった」 (secondary) and 「言えた」 (primary) are enabled from the start; there is no timer and no 聞く.
5. **例を見る.** Replaces the button with a light grey panel (`say-examples`, `flat`, no border) holding the item's two sentences (`say-example`, body 18, `text`).
6. **Marks.** 「言えた」 or 「言えなかった」 goes to the next question, with the examples hidden again. Only the count of 言えた is kept, in the screen, for the end screen. Nothing is saved.
7. **The end.** After the last question: the leaf (decorative), 「おつかれさま」, 「{言えた} / {questions} 言えた」 (`say-score`) and a primary 「ホームへ」 that closes the screen. 「やめる」 and the hardware back button close it at any time. While it is open the header and the tab bar are hidden.
8. **The look (spec 093).** What can be tapped (the entry, 例を見る, the marks, やめる, ホームへ) has a face and `TAPPABLE` through `Button` or `SMALL`; what is only shown (the scene mark, the question card, the examples panel, the remaining pill) is white or `flat`, with no border in the text colour.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | Every scene of `SCENES` has a look (the labels and icons as in Decisions) and three to five questions; questions and labels hold no Japanese, end in 「?」 (questions) and are all different | `src/sceneQuestions.test.ts`: "every scene has three to five English questions, an English label and a look" |
| AC-2 | Every chunk id of a question exists in `CHUNK_SET`, is in the question's scene in `SCENES`, and has two sentences | `src/sceneQuestions.test.ts`: "the chunks of a question exist, belong to the question's scene, and each has two sentences" |
| AC-3 | `selectSceneSay` over all chunks gives 10 different questions, each with its scene and two examples by the rule of change 2 | `src/practiceSelection.test.ts`: "the questions of 場面で言う › ten questions of those with a chunk on, each once, with two sentences of its chunks as they are" |
| AC-4 | Only questions with a chunk on (duplicates and unknown ids ignored); one chunk on gives its two sentences; none gives `[]` | same describe: "only questions with a chunk on; fewer than ten gives fewer; none gives none" |
| AC-5 | The order follows the random function; without one, `Math.random` is used | same describe: "the order is random: it follows the random numbers it is given" |
| AC-6 | The items given to the screen in its tests are ten questions with two sentences of the chunks of their scene | `src/SceneSay.test.tsx`: "the items are ten questions of the scenes, with two sentences of the chunks of their scene" |
| AC-7 | Before 例を見る: 「残り 10」, the scene's English label, the question, the mark; no examples; no gloss, native or Japanese scene name; every text holding Japanese is a fixed label; both marks enabled | `src/SceneSay.test.tsx`: "the scene and the English question only: no Japanese but the fixed labels, and no example yet" |
| AC-8 | After 例を見る: the two `say-example` texts equal the item's examples, each a sentence of a chunk the question names; 例を見る is gone; still no Japanese outside the fixed labels | `src/SceneSay.test.tsx`: "例を見る shows two sentences of the chunks of the scene, still with no Japanese" |
| AC-9 | A mark goes to the next question with the examples hidden; the screen takes only `items` and `onClose` | `git grep -nF "export default function SceneSay({ items, onClose }: { items: SceneSayItem[]; onClose: () => void })" -- src/SceneSay.tsx` prints 1 line; and `src/SceneSay.test.tsx`: "a mark goes to the next question, with its examples hidden again" passes |
| AC-10 | Ten questions; after 6 言えた and 4 言えなかった the end shows 「おつかれさま」 and 「6 / 10 言えた」; ホームへ calls `onClose` once | `src/SceneSay.test.tsx`: "ten questions, then the end with the count of 言えた, and ホームへ closes it" |
| AC-11 | Three items give a round of three | `src/SceneSay.test.tsx`: "fewer questions give a shorter round" |
| AC-12 | やめる closes it on a question, with the examples shown, and on the end screen | `src/SceneSay.test.tsx`: "やめる closes it on a question, with the examples shown, and on the end screen" |
| AC-13 | The mark of each scene: white disc 96 with a ring in `SCENE_COLOURS[scene]`; the icon (48) where the look names one, else the dot in the scene's colour | `src/SceneSay.test.tsx`: "the scene mark: an existing icon where one fits, else a dot, in a ring of the scene's colour" |
| AC-14 | `expectOneFlatLook` passes on the question, after 例を見る and on the end; card white without border; panel `flat` without border; button kinds as in change 4; every text themed | `src/SceneSay.test.tsx`: "the look: what is tapped has a face and the border, the scene, the question and the examples are only shown" |
| AC-15 | Home: one `say-entry` (role button, name 「場面で言う」) in `scene-row`, on the line of the heading, right after it; the dashboard's children are unchanged; pressing it opens 「残り 10」 without the dashboard, the tab bar or the header; examples of the question's chunks; no Japanese outside the fixed labels; やめる brings home back | `src/App.test.tsx`: "場面で言う › home has a small 場面で言う button at the end of the heading 場面からえらぶ, and no new card" |
| AC-16 | A whole round from home: ten different questions, 「4 / 10 言えた」, ホームへ goes home; the attempts stay 0, the leaves, today and the streak are unchanged; no last-said row | `src/App.test.tsx`: "場面で言う › a whole round: ten questions of the scenes, the count of 言えた at the end, back to home, and nothing saved" |
| AC-17 | The hardware back button closes the screen | `src/App.test.tsx`: "場面で言う › the back button closes it and brings home back" |
| AC-18 | No `say-entry` with only own phrases, nor with the chunk set off | `src/App.test.tsx`: "場面で言う › no 場面で言う without the chunk set" |
| AC-19 | The button has the look of change 3, a place to press of at least 44 with its slop, and `expectOneFlatLook` passes on home and on the screen | `src/App.test.tsx`: "場面で言う › the look of the button: the look of 復習する on the heading line, a place to press of 44, and one flat look" |
| AC-20 | The screen does not touch storage or the leaves, does not speak, and has no timer | `git grep -n -e storage -e Gateway -e onMark -e leafState -e Attempt -e 聞く -e speak -e setTimeout -e setInterval -- src/SceneSay.tsx src/sceneQuestions.ts` prints nothing; `git diff --name-only origin/main...HEAD -- src/storage` prints nothing |
| AC-21 | No existing test changes | `git diff --numstat origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` shows 0 deleted lines on every line |
| AC-22 | The home tests named below pass unchanged | `src/App.test.tsx`: "what can be tapped is raised, what is only shown is flat › nothing on home is removed", "what can be tapped is raised, what is only shown is flat › home takes the sizes of the mock, so it fits on one screen of a 375 x 812 iPhone", "home has the scenes", "the look of the scenes", "続きを言う › home has one card 続きを言う, right under 3秒で言える？, that opens ten English openings" pass |
| AC-23 | The number of unit tests is the base count plus 19 (2 + 3 + 9 + 5 new; none removed) | the `Tests:` line of `npx jest` on the branch, against the same line on `git merge-base origin/main HEAD` |
| AC-24 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/SceneSay.tsx`, `src/SceneSay.test.tsx`, `src/sceneQuestions.ts`, `src/sceneQuestions.test.ts`, `src/practiceSelection.ts`, `src/practiceSelection.test.ts`, `src/scenes.ts`, `src/App.tsx`, `src/App.test.tsx`, `specs/101-scene-say.md`, `work-items/101-scene-say.md` |
| AC-25 | The checks pass | `.koba/verify.sh` passes |

## Existing tests this spec changes

None. Every existing test passes unchanged; the new tests are added at the end of their files (`src/practiceSelection.test.ts`, `src/App.test.tsx`) or in new files.

The ones that look at home and are kept as they are:

- "what can be tapped is raised, what is only shown is flat › nothing on home is removed": the button sits inside `scene-row`, after 「場面からえらぶ」 and before `#dash-leaves`, so the order it checks holds.
- "what can be tapped is raised, what is only shown is flat › home takes the sizes of the mock, so it fits on one screen of a 375 x 812 iPhone": `scene-row` keeps `gap: 4` and the heading keeps 15 / 20; the button is in the heading's line, not a new child of the dashboard.
- "home has the scenes", "only scenes with phrases on", "the look of the scenes", "the 型の練習 chip comes first in the scenes, and starts pattern practice": they list the ids under `scene-row` that start with `scene-`; the button's id is `say-entry`, chosen so that it is not one of them.
- "one flat look on every screen › home, …": the button has a face and `TAPPABLE`.
- The four lines on the dashboard's children (spec 099) stay: no child is added to the dashboard.

`SCENE_COLOURS` moves from `src/App.tsx` to `src/scenes.ts` with the same values, so "only scenes with phrases on" and "the look of the scenes" see the same colours; the `jest.mock('./scenes')` of `src/App.test.tsx` spreads the real module, so the colours are kept under it. `e2e/` is not changed and not run by the gate; no flow uses the heading line of 場面からえらぶ (not verified by running them).

(A prototype was tried on origin/main 61e619d, before spec 100 merged: 658 tests pass (639 there), and the type check and lint pass. It was also run on the iOS simulator: the entry, a question of 「Giving an update」 and its two examples showed as described.)

## Decisions for a human

- **Not checked by a criterion:** that the ten items stay the same while the screen is open (they are chosen when the button is pressed, as in 続きを言う, where it is not checked either; a later spec can add a test for both), and whether the English of the questions is natural, which the owner reads in `human_check`.

- **The entry.** A third full card would push home past one 375 x 812 screen (続きを言う already added about 59 points). The entry is a small button at the right end of the heading 「場面からえらぶ」, in the look of 復習する (white face, the 2-point border, ▶), which grows the heading line by about 4 points and keeps the scene chips as they were. It also places the mode next to the scenes it draws from. Other places were weighed: a chip at the head of the scene chips (could scroll out of view and would mix a mode with the scenes), or a full card (too tall).
- **The questions (for the owner to review).** 22 questions, best chunks first; the examples are the first sentence of each of the first two chunks (or both sentences of one):
  - At a meeting: "Were you at yesterday's meeting?" (couldnt-make-it-to); "Can you show us how it works?" (walk-you-through); "Do you have any questions?" (let-me-confirm, what-do-you-mean-by, say-again); "Can we finish this by Friday?" (check-and-get-back); "Anything else on this topic?" (wrap-up-and-move-on)
  - Giving an update: "What are you working on?" (still-working-on, figuring-out-how-to, keep-doing); "Are you free now?" (about-to); "What's the plan for next week?" (planning-to, be-out); "Any updates on that issue?" (nothing-has-changed-on, still-looking-for, waiting-for); "When will it be ready?" (once-we-know, waiting-for)
  - Sharing your thoughts: "How's it going so far?" (hard-part-is, turned-out-to-be); "When should we finish it?" (ideally, depends-on); "Why isn't it working?" (looks-like-theres, turned-out-to-be); "Are we on schedule?" (wondering-if, hard-part-is)
  - Small talk: "What have you been up to?" (recently-ive-been, came-across); "Any plans for the weekend?" (looking-forward-to); "What do you want to do tonight?" (feel-like); "Anything interesting lately?" (came-across, recently-ive-been)
  - Traveling: "How far is the station?" (takes-about); "Have you been here before?" (first-time); "Can I help you with anything?" (recommendation-for); "Did you get all that?" (more-slowly)
  - Not used by any question: havent-yet (its first sentence 「I haven't replied yet.」 did not fit a simple question next to the others). Adding one is a line in `SCENE_QUESTIONS`.
- **The pictures.** No new image or icon. Only two existing icons fit: calendar (At a meeting) and refresh (Giving an update). The other three scenes show a plain dot in the scene's colour. Every mark is a white disc with a ring in the scene's colour, the same colour as its chip on home, so the mark is tied to the scene even without an icon. speaker was not used for Small talk, as it means 聞く elsewhere; door was not used for Traveling, as it means やめる. Drawings can replace the marks later without changing the screen's shape.
- **The scene labels.** At a meeting, Giving an update, Sharing your thoughts, Small talk, Traveling (English versions of 会議で, 進み具合を伝える, 考えを伝える, 雑談で, 旅行で).
- The questions are mixed across all scenes in a random order, up to ten a round; choosing one scene is not offered, to keep the entry one button.
- The marks are enabled from the start, without pressing 例を見る first, as in 続きを言う.
- There is no heading on the question (続きを言う has 「自分の言葉で続けよう」): the scene label stands in its place, keeping Japanese off the question.
- The question is heavy 30 (the opening of 続きを言う is 36), as questions are longer.
