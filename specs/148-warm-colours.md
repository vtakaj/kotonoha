---
id: 148
title: The colours of #608 — a warm off-white ground, 練習する and every primary button in deep green with a white label, pale green for what is chosen and the soft levels, and a restrained gold only as a small mark under 「できた！」; every text reads at 4.5:1 or more on its fill
status: approved              # draft / approved / done (only a human can set approved)
work_item: work-items/148-warm-colours.md
irreversible: []
issues: [608]
human_check: [on the iOS simulator (an iPhone of 6.1", 390 x 844, for example iPhone 14) with the chunk set on, the owner (1) at the standard text size opens home and sees a warm off-white ground, the white card of 今日のひとこと目 with the pattern words in a deep teal, and 練習する in deep green with a white label and icon inside its black 2-point border; この7日間 on a warm grey-beige panel; (2) starts practice and sees 答えを見る and 言えた in the same deep green with white labels, and the progress bar in deep green; (3) practises until today's amount is done, goes home and sees a short gold bar under 「できた！」; (4) opens 型をえらぶ and sees すべて chosen in pale green with dark text, a chosen scene in its own soft colour; opens the settings and sees the chosen choices of 答えが出るまでの時間 and 判定するところ in pale green; opens the phrase collections and sees a chosen tag in pale green; (5) opens the calendar and tells apart the days of 0, 1〜4, 5〜9 and 10回〜 and today's deep green frame; (6) says whether what Decisions for a human leaves to the owner is acceptable (the hex values, the black border kept on the deep green, pale green for chosen chips, the teal of the pattern words, where the gold is used, the icon and launch screen left for later)]
---

## Purpose

#608: the owner chose the colours after the review with three votes — a warm off-white, deep green, pale green and a restrained gold — and left the exact values to us. This spec sets those values in the one palette of `src/theme.ts` (decision 003: screens do not write colours themselves) and moves only what must follow: the label on the accent turns white, and the chips that were filled with the accent take the pale green, because dark text cannot be read on deep green.

This is the third of the specs of #608 (146 hero, 147 この7日間 and 今週○日, 148 the colours, 149 the haptics and the celebration).

Refs #608.

## Before this spec

Nothing. The patch is made on main 18af467 (specs up to 152 merged). Spec 147 (この7日間 in `src/App.tsx`) is made in parallel and also changes `src/App.tsx` and `src/App.test.tsx`, in other places; if the second of the two does not apply, it is made again on the first.

## Scope

- In scope: `src/theme.ts`, `src/ui.tsx`, `src/App.tsx`, `src/PhraseSets.tsx`, `src/Settings.tsx`, `src/theme.test.ts`, `src/App.test.tsx`, `src/ui.test.tsx`, `src/Practice.test.tsx`, `src/Leaf.test.tsx`, `src/appConfig.test.ts`, `src/lookHelpers.testutil.ts`
- Out of scope: every other file. The app icon, the launch screen and the colours in `app.json` (the splash `#F3F5F9`, the Android icon background `#FFD84D`): a later spec redoes them with the images. The layout, sizes and words of every screen; the dark mode and seasonal palettes (decision 003, not decided); haptics and the celebration (spec 149); `docs/`, `design/`, `e2e/`. No new dependency

## The change

The change is exactly what `work-items/148-warm-colours.patch` makes: apply it with `git apply work-items/148-warm-colours.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/theme.ts`, the palette `allSeason`** (20 roles become 22):

| Role | Before | After | Use |
|---|---|---|---|
| ground | #F3F5F9 | #FAF7F0 | warm off-white ground |
| card, raised | #FFFFFF | #FFFFFF | white cards and raised faces |
| flat | #E6E9F0 | #EFEAE0 | warm grey-beige for what is only shown |
| text, line, raisedEdge, accentEdge | #1D1B2E | #23211C | warm near-black ink and the 2-point border |
| textSoft | #4A4860 | #5C574E | warm grey text |
| accent | #FF7A59 | #1F5A44 | deep green: primary buttons, progress bars, today's frame on the calendar |
| onAccent (new) | none | #FFFFFF | the label and icon on the accent |
| leafPale | #E4E2F7 | #D4EAD6 | pale green: chosen chips, the pale leaf, calendar 1〜4 |
| leafTurning | #7BD88F | #A8D5AE | calendar 5〜9, the turning leaf |
| leafTurned | #1FA85A | #5FAE7A | calendar 10回〜, the turned leaf, switches on |
| leafOff | #D6D6E0 | #D9D3C7 | warm grey for what is off |
| sticker1 | #FFD84D | #F7DC86 | soft yellow (the answer card) |
| sticker2 | #9BE3C3 | #BFE3C9 | soft green |
| sticker3 | #FFB8C6 | #F6C7B8 | soft coral |
| sticker4 | #A9D4FF | #BFDBEA | soft blue |
| sticker5 | #C9B8FF | #D9CEEC | soft lavender |
| pattern | #4B22B0 | #245F73 | deep teal for the pattern words |
| gold (new) | none | #B8892B | restrained gold, a mark only, never text |

2. **`src/ui.tsx`**: the label (and so the icon) of the `primary` kind is `palette.onAccent`. The face stays `palette.accent` and the border stays `TAPPABLE` (2 pt, `palette.text`).
3. **Chosen chips take the pale green** (dark text on deep green is 2.0:1): `src/App.tsx`, すべて chosen on 型をえらぶ (a chosen scene keeps its own colour); `src/PhraseSets.tsx`, `chipOn` (tags); `src/Settings.tsx`, `chosen` (答えが出るまでの時間 and 判定するところ). Their text stays `palette.text`, heavy.
4. **`src/App.tsx`, the gold mark**: once today's amount is done, 「できた！」 and a bar `today-done-mark` (40 x 4, `PILL`, `palette.gold`, not accessible) under it sit in a view with a gap of 6, as the first thing of `today-card`.
5. **Tests**: see the lists below. The ratios are computed by the second new test of `src/theme.test.ts` (WCAG relative luminance), which fails if any listed pair is under 4.5:1.

Contrast of every text and fill relied on (WCAG 2.x, rounded to 2 places):

| Text | ground | card | flat | leafPale | leafTurning | leafTurned | sticker1 | sticker2 | sticker3 | sticker4 | sticker5 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| text | 15.03 | 16.08 | 13.41 | 12.67 | 9.80 | 5.99 | 11.90 | 11.52 | 10.55 | 11.13 | 10.71 |
| textSoft | 6.70 | 7.17 | 5.98 | 5.65 | not used | not used | 5.31 | 5.14 | 4.71 | 4.96 | 4.78 |
| pattern | 6.63 | 7.10 | 5.92 | 5.59 | not used | not used | 5.25 | 5.08 | 4.66 | 4.91 | 4.73 |

Other pairs: onAccent on accent 8.06; card on line (the chosen day of the calendar) 16.08. Marks, not text: gold on card 3.16; accent (today's frame) on leafTurned 3.00. Calendar levels next to each other: leafPale on card 1.27, leafTurning on leafPale 1.29, leafTurned on leafTurning 1.64 (each cell also has its border).

New tests (5):

- in the new group "the colours of #608: a warm off-white ground, deep green to start, pale green for soft fills, a restrained gold (spec 148)" of `src/theme.test.ts`:
  - "the ground is a warm off-white, the accent a deep green, the pale fill a pale green and the gold a muted gold (spec 148)"
  - "every text colour reads at 4.5:1 or more on every fill it sits on, the white label on the deep green included (spec 148)"
  - "the gold is never a colour of text: under 4.5:1 on the card, it is a mark of 3:1 or more, and no style in src draws text in it (spec 148)"
  - "the calendar levels 0, 1–4, 5–9 and 10+ still go from light to dark, each a step apart, and the five stickers stay five colours (spec 148)" (a guard: it passes without the change too)
- in the new group "the colours of #608 on home: 練習する in deep green with a white label, and a small gold mark once today's amount is done (spec 148)" of `src/App.test.tsx`:
  - "練習する is the deep green with a white label and keeps its 2-point border; once today's amount is done, a small gold mark sits under 「できた！」, drawn and not read (spec 148)"

Renamed existing tests: none.

Changed existing tests (21; names kept):

- `src/theme.test.ts`: "the all-season palette" (the new values, 22 roles)
- `src/appConfig.test.ts` (the launch screen and icon keep their colours; the check that they equal `palette.ground` and `palette.sticker1` is removed, the literal values stay):
  - "app.json › the launch screen is the leaf on the ground colour"
  - "app.json › the icons point at the images in assets"
- `src/Leaf.test.tsx`: "the masked leaf" (leafOff `#D9D3C7`)
- `src/ui.test.tsx` (the primary label and icon are `onAccent`):
  - "a button with an icon"
  - "a lead before the label › a lead is a text of its own between the icon and the label, in the look of the label"
- `src/Practice.test.tsx` (primary labels 答えを見る, 言えた, もう一度, ホームに戻る are `onAccent`):
  - "every text has a palette colour and the typeface"
  - "every text on the end screen with no leaf"
  - "every text of pattern practice has a palette colour and the typeface"
- `src/App.test.tsx`:
  - primary labels are `onAccent`: "every text has a palette colour and the typeface"; "the look of フレーズを直す"; "home is simpler › there are no lines above 練習する; the button says how many questions, in the look of its label"
  - chosen chips are `leafPale`: "the look of the choices"; "the phrase sets screen › the tag row"; "the phrase sets screen › narrowing by a tag"; "the phrase sets screen › making a set"; "the phrase sets screen › editing a set" (the last four through the helpers `expectChip` and `expectChoice` of the group); "first-words mode in the settings › it is chosen in the settings, kept, and given to practice"; "型をえらぶ with the scenes, and 質問に答える (spec 143) › 型をえらぶ opens its screen: the title, すべて chosen, the five patterns practice takes next in its order, and 練習する starts them; back goes home (spec 143)"; "型をえらぶ and この7日間 at large text, read well and cut at the screen edge (spec 144) › on 型をえらぶ, the count of the chosen chip is in the text colour, at least 4.5:1 on its fill; the others stay soft (spec 144)" (the contrast is checked on `leafPale`, the fill of すべて now)
  - "what can be tapped is raised, what is only shown is flat › a new palette colour for what is only shown, a little darker than the ground" (flat `#EFEAE0`, 22 roles)

The shared helper `src/lookHelpers.testutil.ts` checks the label of the `primary` kind against `onAccent` in place of `text`; the tests that call `expectButton(…, 'primary')` are not edited.

Removed existing tests: none.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/148-warm-colours.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/148-warm-colours.patch` (`553c4879b0e4ad59c6d6701d18ad3af307fe4919` when this spec was written) |
| AC-2 | The new tests pass | `npx jest -t "spec 148" > .koba/evidence/148/ac2-full.txt 2>&1` exits 0, then `grep -e '● .*›' -e 'Tests:' .koba/evidence/148/ac2-full.txt > .koba/evidence/148/ac2.txt`; its `Tests:` line shows 5 passed and no `●` line |
| AC-3 | The new tests fail without the change, and the evidence names them | Save copies with `mkdir -p .bak/s148` and `for f in theme.ts ui.tsx App.tsx PhraseSets.tsx Settings.tsx; do command cp -f "src/$f" ".bak/s148/$f.orig"; done`; set `B="$(git merge-base origin/main HEAD)"` and run `for f in theme.ts ui.tsx App.tsx PhraseSets.tsx Settings.tsx; do git show "$B:src/$f" > "src/$f"; done`, then `npx jest -t "spec 148" > .koba/evidence/148/ac3-full.txt 2>&1` and `grep -e '● .*›' -e 'Tests:' .koba/evidence/148/ac3-full.txt > .koba/evidence/148/ac3.txt`. It must show 4 tests failed and 1 passed, and name each of the 4 new tests of the list above other than the guard ("the calendar levels 0, 1–4, 5–9 and 10+ …") on a line of its own. Then put the copies back with `for f in theme.ts ui.tsx App.tsx PhraseSets.tsx Settings.tsx; do command cp -f ".bak/s148/$f.orig" "src/$f"; done`; `git diff "$B" -- src` piped to `git patch-id --stable` must print the id of AC-1 again; append that line to `ac3.txt`. Then remove the copies with `command rm .bak/s148/*.orig && rmdir .bak/s148 .bak`; `git status --short -- . ':!.koba'` must print nothing (after the evidence is committed); `.bak/` is never committed |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/148-warm-colours.md`, `work-items/148-warm-colours.md`, `work-items/148-warm-colours.patch`, and files under `.koba/evidence/148/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes, and its `Tests:` line counts 5 tests more than the same run on `origin/main` (898 against 893 on main 18af467 when this spec was written: 5 added, 21 changed as listed above, none renamed or removed) |

(A prototype was made on main 18af467: lint, the type check and `npx jest` pass, 898 tests against 893; with the five source files put back to main, 4 of the 5 "(spec 148)" tests fail and the guard passes. Home, practice and the calendar were looked at on the iOS simulator (iPhone 14) at the standard size, before and after. The state after today's amount is done (the gold mark), 型をえらぶ, the settings and the phrase collections were not looked at on the simulator: that is the human check.)

## Decisions for a human

- **The values** are the assistant's choice within the owner's four colours (#608): ground `#FAF7F0`, deep green `#1F5A44`, pale green `#D4EAD6`, gold `#B8892B`, and the rest retuned to sit with them (table above). The ink moves from an indigo `#1D1B2E` to a warm near-black `#23211C`, which #608 did not name; it keeps the ratios and avoids a cool ink on a warm ground (assistant's choice).
- **The primary button keeps its black 2-point border** on the deep green (decision 003 and spec 093: what can be tapped has that border). Against the deep green it reads as a dark edge rather than a line; dropping it would break the one rule of what can be tapped (assistant's choice).
- **A dedicated `onAccent` role** (white) holds the label on the accent, not `palette.card`, so a later card colour does not change the button label.
- **Chosen chips are pale green with dark heavy text** (すべて on 型をえらぶ, tags, the choices of 答えが出るまでの時間 and 判定するところ), not deep green with white text: #608 gave pale green to soft fills, and the chosen state also shows in the heavy weight and in VoiceOver. Pale green on white is 1.27:1, a weaker cue than the orange was; deep green with a white label is the other choice (one line each).
- **The pattern words are a deep teal `#245F73`**, not the purple and not the accent green, so the words to say stay apart from the button that starts practice (assistant's choice).
- **The gold** is used once, as a short bar under 「できた！」 (decorative, not read by VoiceOver); it is never text (3.16:1 on white). The milestones and their celebration are spec 149, which may use it too.
- **Today's frame on the calendar and the progress bars** follow the accent (deep green); on a day of 10回〜 the frame is 3.00:1 on its fill.
- **The icon, the launch screen and `app.json`** keep the colours of look A (`#F3F5F9`, `#FFD84D`) for now; decision 003 says they take the same colours as the app, so a later spec redoes the images and `app.json` together. Until then the launch screen is a cool light grey before a warm ground.
- **Docs** (for the owner's docs pull request, not this spec): `docs/decisions/003-look.md` and `003-look.ja.md` (the Decision list: the icon and launch screen left behind for now; the smaller decisions "One colour (orange) for every primary button" and "A purple (`pattern`) for the pattern words"; a line under how it came about for #608 and spec 148); `docs/requirements.md` and `requirements.ja.md`, R-18 ("one vermilion" becomes the deep green, with pale green and a restrained gold).
- **What jest can and cannot show.** jest lays nothing out: the tests check the palette, the ratios, the styles and where the gold is used. Whether the colours sit well together and the chosen chips stand out enough is seen only on a device: the human check.
