---
id: 135
title: No lone last character — the names of the home tiles stay on one line, and the Japanese sentence of a card does not leave one character alone on its last line
status: approved              # draft / approved / done (only a human can set approved)
work_item: work-items/135-no-lone-last-char.md
irreversible: []
issues: [550, 551]
human_check: [on the iOS simulator (an iPhone of 6.1", the size of the issues), with the text size at the standard setting and again at a larger setting (Settings > Accessibility > Display & Text Size > Larger Text, two or three steps up, the app reopened), the owner (1) opens home and sees the four tiles 型をえらぶ, 場面で言う, 続きを言う and 3秒で言える？ each on one line, 3秒で言える？ whole with no 「…」 (smaller than the others is fine), and the tiles as high as before; (2) with the chunk set on, presses 練習する and goes through the sentences and the cards of 替えて言う of today's pattern (「私たちで引き続き様子を見ます」, the sentence of the issue, is a card of 替えて言う of 引き続き〜する, on a day whose pattern is that one), and also opens 型をえらぶ and a pattern with long sentences; no line holds one character alone, and every long Japanese sentence shows whole on one, two or three lines, never cut with 「…」; (3) if (2) still shows a lone last character, writes it in a comment on the pull request with a screenshot (the line break is the platform's, see Decisions for a human); the operator attaches screenshots of home and of that card at both text sizes in a comment on the pull request]
---

## Purpose

The UI/UX review of 2026-12-24 found two places where a line ends with one or two characters alone, both of low weight:

- #550: on home, of the four tiles only 「3秒で言える？」 does not fit, and breaks as 「３秒で言え／る？」 at the standard text size of an iPhone.
- #551: on the card of practice, the Japanese sentence (centred, 24 pt) 「私たちで引き続き様子を見ます」 breaks as 「…見ま／す」, so the second line is 「す」 alone.

This spec fixes both on the screen side. The words of the tile and the sentences of the sets do not change.

Refs #550, #551.

## Before this spec

**Specs 133 and 134 must be done (merged into main) first.** The patch is made on main 2fcad21 (spec 133 merged) with the patch of spec 134 applied, as main will be once spec 134 is merged; the new test of `src/App.test.tsx` is added after the tests of spec 134, so on a main without spec 134 the patch does not apply.

## Scope

- In scope: `src/App.tsx`, `src/Practice.tsx`, `src/App.test.tsx`, `src/Practice.test.tsx`
- Out of scope: every other file. The words of the tiles (a shorter name such as 「3秒で言う」 is the owner's decision), the sentences of the sets (`src/phraseSets/`; no 、 is added), the style of the tiles and of the card (sizes, heights, colours), the other screens that show a Japanese sentence (`src/Challenge.tsx` 3秒で言える？, `src/ContinueIt.tsx`, `src/SceneSay.tsx`), the hint もとの文 of a missed swap, `e2e/`, `docs/` (also `docs/requirements*.md`). No new dependency

## The change

The change is exactly what `work-items/135-no-lone-last-char.patch` makes: apply it with `git apply work-items/135-no-lone-last-char.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **#550, `src/App.tsx`**: the name of a tile (`Tile`, all four) has `numberOfLines={1}`, `adjustsFontSizeToFit` and `minimumFontScale={TILE_NAME_MIN_SCALE}` (0.6, a new constant). The name stays on one line, and when it does not fit the tile it gets smaller (13 pt down to about 8 pt) instead of breaking. The style `tileName` (13 pt, line height 16, centred) and the tile are unchanged.
2. **#551, `src/Practice.tsx`**: the Japanese sentence of the card (`native-sentence`) has `lineBreakStrategyIOS="push-out"` and `textBreakStrategy="balanced"`. It keeps no line limit and its size (24 pt): a long sentence still takes two or three lines, but iOS pushes a character down from the line before so that the last line does not hold one alone, and Android chooses breaks that make the lines about the same length. Nothing is cut, as there is no `numberOfLines`. This is the one card of 練習する, 型の練習 and ひと言目 mode, so the sentences of a pattern, the cards of 替えて言う and today's phrases all change.
3. **Tests**: see the lists below.

New tests (3):

- `src/App.test.tsx`, group "no lone last character (spec 135)": "on home, the name of each tile stays on one line and gets smaller to fit, with the same words and look (spec 135)" (#550)
- `src/Practice.test.tsx`, group "no lone last character on the card (spec 135)":
  - "a long sentence breaks without a lone last character, is never cut, and keeps its look before and after the answer (spec 135)" (#551)
  - "every card of a pattern breaks the same way: its sentences and its cards of 替えて言う (spec 135)" (#551)

Changed existing tests: none. Removed or renamed tests: none. The tests that read the look of the tile names ("the look of the card: the shape of 3秒で言える？ in its own colour, ending in a ▶ mark, and one flat look", and the others that check 13 / 16) and of the sentence (`expectNativeLook` in `src/Practice.test.tsx`) are unchanged and still pass: the style is the same.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/135-no-lone-last-char.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/135-no-lone-last-char.patch` (`163ec9d81683b85a21b83f0153bd49d7cf95a07f` when this spec was written) |
| AC-2 | The names of the home tiles stay on one line and get smaller to fit, with the same words | `npx jest src/App.test.tsx -t "spec 135"` exits 0 with 1 test passed; record its `Tests:` line in `.koba/evidence/135/ac2.txt` |
| AC-3 | The sentence of every card breaks without a lone last character and has no line limit | `npx jest src/Practice.test.tsx -t "spec 135"` exits 0 with 2 tests passed; record its `Tests:` line in `.koba/evidence/135/ac3.txt` |
| AC-4 | The new tests fail without the change | `mkdir -p .bak/s135`, `command cp -f src/App.tsx .bak/s135/App.tsx.orig` and `command cp -f src/Practice.tsx .bak/s135/Practice.tsx.orig`, set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/App.tsx > src/App.tsx` and `git show "$B":src/Practice.tsx > src/Practice.tsx`, then `npx jest -t "spec 135"`; record the output in `.koba/evidence/135/ac4.txt`; it must show 3 tests failed (all of them). Then put the copies back with `command cp -f .bak/s135/App.tsx.orig src/App.tsx` and `command cp -f .bak/s135/Practice.tsx.orig src/Practice.tsx`; `git diff "$B" -- src \| git patch-id --stable` must print the id of AC-1 again; record that line in `ac4.txt` too. `.bak/` is not committed |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/135-no-lone-last-char.md`, `work-items/135-no-lone-last-char.md`, `work-items/135-no-lone-last-char.patch`, and files under `.koba/evidence/135/` |
| AC-6 | The checks pass, and no test is removed | `.koba/verify.sh` passes, and its `Tests:` line counts 3 tests more than the same run on `origin/main` (822 against 819 on main 2fcad21 with spec 134 when this spec was written: 3 added, none changed, removed or renamed) |

(A prototype was made on main 2fcad21 with the patch of spec 134 applied: lint, the type check and `npx jest` pass, 822 tests against 819; with `src/App.tsx` and `src/Practice.tsx` put back, all 3 "(spec 135)" tests fail. The screen was not looked at on a simulator.)

## Decisions for a human

- **What jest can and cannot show.** jest renders no text and measures no width, so it cannot see where a line breaks. The tests check that the props are there (one line and a smaller font for the tiles; the line-break strategies, no line limit and no smaller font for the sentence) and that the words and the look are unchanged. Whether 「る？」 and 「す」 stop being alone is seen only on a device: the human check (1) and (2).
- **The tiles: one line and smaller, not a new name** (#550). The issue leaves a shorter name to the owner and asks whether the words may stay; they stay. All four tiles get the same props so that they look alike; the three short names fit at the standard size and do not shrink. Breaking as 「3秒で／言える？」 (the issue's third idea) was not taken: it makes that tile two lines while the others are one, the unevenness the issue points out.
- **How small the tile name may get.** About 0.85 is needed at the standard text size on an iPhone of 6.1" (a tile of about 72 pt for the text, by the layout; not measured). 0.6 also covers larger text sizes up to about 1.4 times. Past that the name is cut with 「…」 on iOS, as one line is the limit; the human check looks at a larger size. `minimumFontScale` is documented by React Native for iOS; how far Android shrinks is unconfirmed.
- **The sentence: a line-break strategy, not a smaller font** (#551). The issue's first idea, `adjustsFontSizeToFit` with `minimumFontScale`, shrinks a text only to fit a number of lines (`numberOfLines`) or a fixed height; the card has neither, as a long sentence must take two or three lines. Setting a line limit to make it shrink would cut a sentence with 「…」 where the shrink is not enough, which this spec must not do. So the sentence keeps its size and no limit, and the break is chosen by the platform: on iOS `lineBreakStrategyIOS="push-out"` (Apple's `NSParagraphStyle.LineBreakStrategy.pushOut`: lines are pushed out to avoid an orphan word on the last line; React Native's default is `none`), on Android `textBreakStrategy="balanced"` (Android's `BREAK_STRATEGY_BALANCED`: lines as close to the same length as possible; React Native's default is `highQuality`). That push-out treats a lone Japanese character as an orphan, as it does a word, is unconfirmed (the human check (2)); the Android side is not checked on a device either. If it does not work on iOS, the next step would be a smaller font for that sentence only, which needs its own spec.
- **No 、 in the data.** The issue's other idea, adding a comma to the sentence, was not taken: it fixes one sentence at one width and text size, and changes the sets.
- **Only the card of practice.** 3秒で言える？ (`src/Challenge.tsx`), 続きを言う and 場面で言う show their sentences the same way and could have the same lone character; they were not named in the issue and stay as they are. If the owner wants them, the same two props go on their sentence.
