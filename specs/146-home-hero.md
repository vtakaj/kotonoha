---
id: 146
title: One hero on home — the card of 今日のひとこと目 with 練習する shows 「10問・約3分」 and when it ends before practice, says 「できた！」 once today's amount is done and keeps today's pattern with 聞く, with a quiet 「もう少し練習する」; the four tiles step back
status: approved              # draft / approved / done (only a human can set approved)
work_item: work-items/146-home-hero.md
irreversible: []
issues: [608]
human_check: [on the iOS simulator (an iPhone of 6.1", 390 x 844, for example iPhone 14) with the chunk set on, the owner (1) at the standard text size opens home and sees one card holding 今日のひとこと目 and the date, the first words, the meaning, the example with 聞く, the line 「10問・約3分」 with 「10問で終わります」 beside it, and 練習する under it; the four tiles under the card with pale grey discs and soft names, and この7日間, all above the tab bar; (2) practises until today's amount is done (the end screen says 今日の分は終わり), goes home and sees 「できた！」 at the top of the same card, today's first words, meaning and example still there, no 「10問・約3分」, and a white outlined 「もう少し練習する」 in place of the orange 練習する; presses 聞く and hears the example; presses 「もう少し練習する」 and sees the card of the next pattern; (3) at accessibility-extra-extra-extra-large, scrolls home and sees 「10問・約3分」 and 「10問で終わります」 whole (the second may move to its own line) and no larger than the title 今日のひとこと目; then sets the text size back to large; (4) says whether what Decisions for a human leaves to the owner is acceptable (the words of the end condition, when the card counts as done, how the tiles step back)]
---

## Purpose

#608 (the owner's decisions after a review with three votes): home has two leads, the card of 今日のひとこと目 and 練習する, and the four tiles compete with them. The card and 練習する become one hero: before practice it says how long a press is (「10問・約3分」) and when it ends; after it, the same place says 「できた！」, keeps today's pattern so it can be heard again, and the way to more practice is quiet. The four tiles step back so they do not compete.

This is the first of the specs of #608 (146 hero, 147 この7日間 and 今週○日, 148 the colours, 149 the haptics and the celebration). The colours stay those of the palette now; 148 changes them.

Refs #608.

## Before this spec

Nothing. The patch is made on main 6ebfe9b (specs up to 144 merged). Spec 145 (new phrase sets in `src/phraseSets`) also changes `src/App.test.tsx`; the two patches apply together, in either order.

## Scope

- In scope: `src/App.tsx`, `src/App.test.tsx`
- Out of scope: every other file. この7日間 and 今週○日 (spec 147); the palette and `src/theme.ts` (spec 148); haptics and the celebration of the end screen (spec 149); 「今日おすすめ」 on a tile and 小声・口パクモード (検討 in #608, not decided); what 練習する and 「もう少し練習する」 do (`startPractice`, the ladder, `PRACTICE_SIZE`, today's amount of R-33); the end screen of practice (`src/Practice.tsx`); home with no card (no chunk set on: 練習する stays at the bottom, primary); the English example breaking inside a word at large sizes (#602 item 3, waiting for #587); `e2e/`, `docs/`, `design/`. No new dependency

## The change

The change is exactly what `work-items/146-home-hero.patch` makes: apply it with `git apply work-items/146-home-hero.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/App.tsx`, the size of a press** (before today's amount is done): a constant `SESSION_MINUTES = 3`. On the card `today-card`, between the example and 練習する, a row that wraps, `today-plan` (one accessible element, read 「10問・約3分。10問で終わります」), holds 「<PRACTICE_SIZE>問・約<SESSION_MINUTES>分」 (heavy, 16, `palette.text`) and 「<PRACTICE_SIZE>問で終わります」 (soft, 14), both capped at `MAX_FONT_SCALE`. `PRACTICE_SIZE` is 10.
2. **`src/App.tsx`, done** (today's amount is done, `amountDone`, the same condition that already turns 練習する into 「もう少し練習する」): `Dashboard` gets `done`. The card shows `today-done` 「できた！」 (heavy, 28, line height 34, `palette.text`, role header, capped) as its first line, over the title and the date; the first words, the meaning and the example with 聞く (`today-example-listen`) stay as they are; `today-plan` is not shown.
3. **`src/App.tsx`, the quiet way to more practice**: on the card, once done, `practise-button` is the `outline` kind (white face, soft regular label) with 「もう少し練習する」 and ▶, in place of the orange primary. It does what it did. With no card (the button at the bottom of home) it stays primary.
4. **`src/App.tsx`, the tiles step back**: `Tile` loses its colour; every disc `<id>-dot` is `palette.ground`, its icon `palette.textSoft`, and the name soft (`type.soft`, regular weight) at 13 pt. Sizes, places, labels and what they open stay.
5. **Tests**: see the lists below.

New tests (6), in the new group "the hero of home: today's pattern with 練習する, 「10問・約3分」 before, 「できた！」 after; the tiles step back (spec 146)" of `src/App.test.tsx`:

- "before today's amount is done, the hero shows 「10問・約3分」 and 「10問で終わります」 right over 練習する, read as one element; no 「できた！」 (spec 146)"
- "once today's amount is done, the same card says 「できた！」 at its top, keeps today's first words, meaning and example with 聞く, and drops 「10問・約3分」 (spec 146)"
- "once done, the way to more practice on the card is the quiet outline 「もう少し練習する」, and it climbs today's pattern as 練習する does (spec 146)"
- "with no card (the chunk set off), 練習する at the bottom stays primary, also when the amount is done, and nothing says 「10問・約3分」 or 「できた！」 (spec 146)" (a guard: it passes without the change too)
- "the four tiles step back behind the hero: discs of the ground colour, soft icons, and soft names in the regular weight; their sizes and places stay (spec 146)"
- "「10問・約3分」, 「10問で終わります」 and 「できた！」 stop at MAX_FONT_SCALE, as the title of the card does (spec 146)"

Renamed existing tests: none.

Changed existing tests (6; names kept), all in `src/App.test.tsx`, for the tiles that step back (soft regular names, discs of `palette.ground`, soft icons):

- "the look of the entry"
- "the footer and the calendar › the 型の練習 tile comes first in the tiles, and opens 型をえらぶ, where pattern practice starts"
- "what can be tapped is raised, what is only shown is flat › on home, the entries are cards that can be tapped: 今日のひとこと目 with a big ▶ of 60, and 3秒で言える？ ending in a ▶ mark"
- "続きを言う › the look of the card: the shape of 3秒で言える？ in its own colour, ending in a ▶ mark, and one flat look"
- "場面で言う › the look of the button: the look of 復習する on the heading line, a place to press of 44, and one flat look"
- "no lone last character (spec 135) › on home, the name of each tile stays on one line and gets smaller to fit, with the same words and look (spec 135)"

Removed existing tests: none.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/146-home-hero.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/146-home-hero.patch` (`7fc23e7a250f2a0ced0e2836d11efa2078d8377a` when this spec was written) |
| AC-2 | The new tests pass | `npx jest -t "spec 146" > .koba/evidence/146/ac2-full.txt 2>&1` exits 0, then `grep -e '● .*›' -e 'Tests:' .koba/evidence/146/ac2-full.txt > .koba/evidence/146/ac2.txt`; its `Tests:` line shows 6 passed and no `●` line |
| AC-3 | The new tests fail without the change, and the evidence names them | Save a copy with `mkdir -p .bak/s146` and `command cp -f src/App.tsx .bak/s146/App.tsx.orig`; set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/App.tsx > src/App.tsx`, then `npx jest -t "spec 146" > .koba/evidence/146/ac3-full.txt 2>&1` and `grep -e '● .*›' -e 'Tests:' .koba/evidence/146/ac3-full.txt > .koba/evidence/146/ac3.txt`. It must show 5 tests failed and 1 passed, and name each of the 5 new tests of the list above other than the guard ("with no card (the chunk set off), …") on a line of its own. Then put the copy back with `command cp -f .bak/s146/App.tsx.orig src/App.tsx`; `git diff "$B" -- src` piped to `git patch-id --stable` must print the id of AC-1 again; append that line to `ac3.txt`. Then remove the copy with `command rm .bak/s146/*.orig && rmdir .bak/s146 .bak`; `git status --short -- . ':!.koba'` must print nothing (after the evidence is committed); `.bak/` is never committed |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/146-home-hero.md`, `work-items/146-home-hero.md`, `work-items/146-home-hero.patch`, and files under `.koba/evidence/146/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes, and its `Tests:` line counts 6 tests more than the same run on `origin/main` (863 against 857 on main 6ebfe9b when this spec was written: 6 added, 6 changed as listed above, none renamed or removed) |

(A prototype was made on main 6ebfe9b: lint, the type check and `npx jest` pass, 863 tests against 857; with `src/App.tsx` put back to main, 5 of the 6 "(spec 146)" tests fail and the guard passes. Home before practice was looked at on the iOS simulator (iPhone 14) at the standard size, where the card, the tiles and この7日間 fit above the tab bar, and at accessibility-extra-extra-extra-large, where the card scrolls and 「10問で終わります」 stays beside 「10問・約3分」. The state after today's amount is done was not looked at on the simulator: that is the human check.)

## Decisions for a human

- **The end condition reads 「10問で終わります」** (#608 says to show the end condition, not its words). It is the plainest true sentence: one press is `PRACTICE_SIZE` sentences said from Japanese (decision 011, item 2). The repeat of 10問 beside 「10問・約3分」 is accepted; another wording (for example 「10問で終わり」) is one string (assistant's choice).
- **「約3分」 is a constant** (`SESSION_MINUTES = 3`), as #608 decided; it is not measured.
- **When the card counts as done**: today's amount of R-33 is done (`amountDone`), the condition that already turns the button into 「もう少し練習する」. After one press of 10 that leaves some of today's amount (up to 25), the card still shows 練習する and 「10問・約3分」. The other reading, "one press finished today", would show 「できた！」 sooner but would disagree with the end screen, which says 今日の分は終わり only when the amount is done (assistant's choice; the owner may choose the other).
- **「できた！」 alone**: no other words are added under it (none were given). It is a header for VoiceOver. No celebration or haptics here: those are spec 149.
- **The quiet way to more practice** is the existing `outline` button kind (white, soft regular label, 44 high), not a text link: it keeps a place to press of 44 and one look of buttons. On home there is then no orange button.
- **How the tiles step back**: the sticker colours leave the discs (ground grey), and the icon and name become soft and regular; the size (76 high) and the order stay, so home still fits on one screen. 148 recolours the palette; whether the tiles get a pale green then is 148's question. A heading such as 「ほかの練習」 over the tiles was not added (no words given).
- **「今日おすすめ」 on a tile and 小声・口パクモード** are 検討 in #608 and left out.
- **Docs**: `docs/decisions/011-redesign-practice-first*.md` (item 7, the main button stays 「練習する」 with no count; item 8, the tiles) and `docs/decisions/008-home-dashboard-and-phrase-sets*.md` describe home; a line under "Later changes" of decision 011 for #608 is for the owner's docs pull request, not this spec.
- **What jest can and cannot show.** jest lays nothing out: the tests check the texts, their order, styles, caps and labels. Whether the hero reads as one, whether the tiles step back enough, and the look after the amount is done are seen only on a device: the human check.
