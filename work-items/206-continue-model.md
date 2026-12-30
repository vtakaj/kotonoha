# Work item 206: the model of 続きを言う

## Request

#806: the owner decided (2026-12-30) that the opening is not a preamble or a filler but the core of subject and verb, with step 1 about saying a short core aloud, and that practice that makes a sentence longer does not ask the learner to add on by themselves but practises the finished sentence of a short core with one chunk added after it (docs/requirements.md, the principles of practice and "The opening and the longer sentence (2026-12-30)"). Specs 200, 202 and 204 built the cores, the extensions and the extension between the steps. What is left is 続きを言う (spec 099), which asks the learner to go on in their own words from an English opening. R-28 and R-37 keep it as a step of 会話で使う, and the requirements are not changed here. Bring it in line with the two rules as far as that can be done without changing requirements, retiring a step or changing stored data, and write the rest down for the owner.

## Decisions

1. The spec is written as approved. `issues` is []: #806 is a docs issue the owner closes (Refs #806).
2. 続きを言う stays, with its opening, its heading 「自分の言葉で続けよう」 and its marks. Its model becomes the extension of the pattern (spec 202), the finished sentence of a short core with one chunk after it: `ContinueItem` gets an optional `model`, built by the new `continueItemOf` in `practiceSelection.ts` for both the screen (`selectContinue`) and the step of a ladder (`continueStepOf`, spec 129). It reads the extension through `extensionCardOf` of spec 204.
3. The model shows on 例を見る only, as the first line of the panel, in the heavy weight of the sentences' type, before the two sentences of the pattern (kept from spec 099). The learner first speaks, then checks against the finished sentence. A step of 質問に答える has no model.
4. The openings (`firstOf`) are not changed. 31 of the 37 start with the subject and the verb of the core; the other 6 start before it because their pattern does (Ideally, we'd..., Recently, I've been..., Once we know..., Please..., Looks like there's..., ~ turned out to be...). Replacing them is a content choice (the patterns) or turns 続きを言う into adding one chunk, which #806 retires; both are left to the owner under "Decisions for a human".
5. No new or changed UI string. Nothing is stored: no migration.
6. Tests: 4 added; none renamed or removed; 2 existing tests changed because they compare a whole item of 続きを言う with `toEqual` and now expect its `model` (1 in `practiceSelection.test.ts`, 1 in `talkSteps.test.ts`). The tests go from 1087 to 1091.
7. The files spec 205 changes (`src/extensionCard.test.ts`, `src/answerBlocks.test.ts`, the comment of `src/phraseSets/chunkExtensions.ts`) are not touched.
8. The patch covers `src` and is made on `origin/main` at `2cdda7e`. If it no longer applies, it is made again and not merged by hand.

Refs #806.
