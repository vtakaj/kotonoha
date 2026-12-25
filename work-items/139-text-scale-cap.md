# Work item 139: the text of what has a fixed size stops growing at the accessibility text sizes

## Request

Fix #508: at the largest accessibility text size (`accessibility-extra-extra-extra-large`), home breaks: the label of the primary button runs off both sides, the tab names wrap into two lines, the app name wraps and 今日のひとこと目 becomes a narrow column. Cap the text scale of what has a fixed size with `maxFontSizeMultiplier`, at about the largest standard size, and leave the body free. Look at practice, the calendar and the phrase sets at the same size and take the same kind of break into the same change. Record how the cap changes the way home is cut at large text sizes (spec 136, Decisions for a human).

## Decisions

1. Before this spec, no `Text` in `src` set `maxFontSizeMultiplier` (found in `src/`).
2. The patch is made on main f202cce (specs 133 to 138 merged).
3. The cap is one constant, `MAX_FONT_SCALE = 1.4`, in `src/textStyles.ts`, next to the shared text styles. React Native scales text on iOS by 1.353 at extra-extra-extra-large and by 1.786 at accessibility-medium (`RCTAccessibilityManager.mm`); 1.4 leaves every standard size as it is and stops the capped texts before the first accessibility size (assistant's choice; the issue said "for example at the scale of the largest standard size").
4. What is capped: text in a control or a shape of a fixed size or one line — the label of every `Button` (`src/ui.tsx`, so on every screen), the tab names, the app name, the title of the calendar, the titles of the screens opened over another (`BackTop`) and of フレーズ集 in their row of 44, the title and date of the card of 今日のひとこと目, the names of the tiles, the scene chips, the month, the weekdays and the numbers of the days of the calendar, the pills, the chip of the pattern, the labels of 替えて言う / 続きを言う / 場面で言う and the end marks of practice, the filters, the tag chips and the tag choices of フレーズ集. The list is in the spec.
5. Also capped after a look on the simulator at the largest size (assistant's choice): the first words of the card (they cut "Ideally," in the middle), この7日間 and 今日 / 続けて of the calendar (a figure and its label in half a panel broke into lines of two characters), the heading 場面からえらぶ (ぶ alone on a line) and the key of the calendar (five lines beside swatches of 12).
6. Not capped: what is read — the meaning and the example of the card, the phrase said last, the study and the phrases of the day of the calendar, the sentences, the answer, the pattern card, the prompts and examples of practice, the names and sizes of the sets, the other headings, the messages (in line with the issue: "leave body text free"). Practice at the largest size (the sentence pushes やめる off the screen) and the long names of the sets are left as points to decide.
7. Settings, このアプリについて, the contents of a set and the 3-second challenge / 続きを言う / 場面で言う screens get the cap only through `Button`; their own titles and pills are left to a later spec (assistant's choice: the issue named home, practice, the calendar and the phrase sets).
8. No existing test is changed, renamed or removed; 9 tests are added (4 in `src/App.test.tsx`, 3 in `src/Practice.test.tsx`, 2 in `src/ui.test.tsx`).
9. The tests write the cap out as 1.4 (`CAP`), so that a missing cap is not read as `undefined` equal to an `undefined` constant (assistant's choice).
10. The spec is written as approved, as the owner asked.
11. The change is kept as `work-items/139-text-scale-cap.patch` (assistant's choice, as specs 130 to 138).

Refs #508.
