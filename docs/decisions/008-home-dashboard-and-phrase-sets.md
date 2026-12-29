English | [日本語](008-home-dashboard-and-phrase-sets.ja.md)

# Decision 008: The home screen is a dashboard of growth; phrases are handled inside phrase sets

Status: the owner decided these on 2026-12-18 in comments on #200 and pull request #203 and in conversation. The assistant wrote this record from that exchange the same day; the merge of the pull request that adds this file approves it as a record. The mock is `design/dashboard.html`.

**Superseded in part from 2026-12-22** (#385, decision 011, #730): the home of items 1, 2, 8 and 10 (the dashboard with the counts of the three leaf states, today's count and the days in a row, 「練習する」 and the book button, the heading 「今日、言えた」, 「型の練習」 in the patterns panel) and the leaf states of item 3 no longer describe the app. Current source: R-30, R-31 and R-37 of [the requirements](../requirements.md) and [decision 011](011-redesign-practice-first.md). Items 4 to 7 and 9 (the phrase sets, 書き出す dropped) still describe the app. The rest is kept as the record.

## Decision

1. **The home screen is a dashboard.** It holds no list of phrases. From the top, and with no title on any panel:
   - the leaves of all phrases as three counts, 「言えた／もうちょい／まだ」, with this week's gain under 「言えた」
   - today's practice count (presses of 「言えた」 and 「言えなかった」) and how many of them were 「言えた」; the days in a row, and the longest run
   - a calendar of four weeks, darker on days with more practice, today framed
   - 「N / M の型が言えた」 with its progress
2. **At the bottom of home: 「練習する」 and a book button.** The book button opens the phrase sets. There is no ＋ on home
3. **The three leaf states are called 「言えた／もうちょい／まだ」,** in place of 「色づいた／色づき始め／淡い」
4. **The phrase sets screen lists only the sets that are in.** 「足せるフレーズ集」 goes. Pressing a card opens the set's contents (the list that was on home), where phrases are checked and added. 「書き出す」 is not on the contents screen
5. **Learners make their own phrase sets.** 「＋ フレーズ集をつくる」 opens a sheet from the bottom for the name and the tags. The pencil at the top right of the contents screen opens the same sheet to edit; deleting is in that sheet too
6. **The app's own phrase sets cannot be edited.** Their name, tags and contents stay; no phrase can be added to them and they cannot be deleted
7. **ON/OFF is per phrase set.** Every set has a switch. The leaf of a set that is off wears a face mask. There is no ON/OFF per phrase (too fine)
8. **The heading after practice is 「今日、言えた」** (spec 050), since a leaf rises only on an answer 「言えた」 that day

9. **「書き出す」 is dropped** (spec 051; the owner on #200). `exportText.ts` stays, unused
10. **「型の練習」 sits in the patterns panel of home** (spec 051), under the count of patterns said

## Reasons

- Seeing on opening the app how far one has grown and how long one has kept going makes one keep practising (#200)
- With phrases added inside a set, the use becomes "make a phrase set, then add phrases to it"
- Titles on the panels are not needed; the numbers and their order say what they are
- Editing the app's sets would clash with updates of the app. Turning a set off instead of deleting it rests what is not wanted and keeps its counts

## The assistant's proposals (to be decided in the specs)

- Phrases a learner added that belong to no set are shown as one set, 「自分のフレーズ」
- A set that is off is left out of practice and of the counts on home; its counts are not deleted
- An app set removed before is not brought back (spec 047: on a device that began at version 1 the default phrases have no `setId`, so bringing the set back would show them twice)
- The row 「フレーズ集」 in settings goes, since the book button opens the same screen

## Not decided here

- A daily goal (point 4 of #200)
