English | [日本語](011-redesign-practice-first.ja.md)

# Decision 011: Redesign practice as a ladder of today's pattern, then today's share (ladder)

Status: proposed. The first version of this file (proposal B, "opening the app starts practice") was merged with #514, but the owner had already turned proposal B down on 2026-12-23 because it did not start from the app's concept and way of practising. The proposals were made again from the owner brief (`design/redesign2/OWNER-BRIEF.md`) and reviewed (`design/redesign2/REVIEW.md`); the owner then refined the recommended one, ladder, on the mock (`design/redesign2/ladder/`). This version replaces proposal B. The merge of the pull request that changes this file approves it as the owner's decision.

## Decision

1. **One press of 「練習する」 climbs today's pattern, then goes on to today's share.** The ladder of 今日のひとこと目: say the pattern aloud → say it in two sentences → swap a part (three cards) → 続きを言う → 場面で言う; then the rest of today's share (R-33) as the usual card. The pattern leads; today's share follows in the same press
2. **The size of one press is 10 sentences said from Japanese** (the two of the pattern and 8 of today's share), as `PRACTICE_SIZE` today. Repeats are not counted. 「もう少し練習する」 on the end screen starts the next pattern's ladder, then today's share goes on (outside today's share once it is done)
3. **Today's share M stays within the 25 of R-33**: the two sentences of the pattern are counted inside it. The top line shows 「今日 N / M」 during practice; N moves once per sentence a day (changed on 2026-12-27: the top line shows which of the practice's sentences is in front, 「N / 10」; see Later changes)
4. **Swapping a part (R-27) comes into the redesign**, three cards a pattern (such as subject, tense and the 〜 part; in 20 patterns one of them is 疑問形, a question). The data (37 patterns × 3) is written in its own spec
5. **Opened from the notice (R-35), practice skips the pattern card** and starts with the first sentence: saying the notice aloud counts as the first output
6. **On the card, the answer is shown by one button, 「答えを見る」, at the bottom.** A tap on the card and the card's 「もう一度」 go (spec 123). The first words come first and the rest 0.5 s later (decision 009, item 5). The answer is left-aligned
7. **Kept as they are**: the main button's word 「練習する」 (no count on it), the full-sentence mark as the default (first-words mode stays a setting), the look of R-18 on main (light ground, coloured faces with a 2 pt black border, system font), the tab bar, the calendar, the phrase collections, the settings and the small entries on home. No feature is removed (changed on 2026-12-28: the main button reads 「練習を始める」, and the small entries left home for the screen of a scene; see Later changes)
8. **Boxes have one corner radius (16 pt) and pills are fully round; only what can be pressed has a solid line.** The home card holds an example sentence of today's pattern, the stairs and four tiles, with no greeting and no status (R-30, R-31) (changed on 2026-12-28: home opens with a quiet line of the day, and the tiles left home; see Later changes)

## Order (specs)

1. Spec 123 (approved with #516): the first words first, 「答えを見る」, no 「もう一度」, the answer left-aligned
2. The press starts from the pattern: today's pattern card → its two sentences → the rest of today's share; 「今日 N / M」; the end screen with 「もう少し練習する」 (R-33); one main entry on home; the notice starts at the first sentence
3. The later steps of the ladder: swapping a part (with its data), 続きを言う and 場面で言う as steps, and how a missed step comes back
4. The shape of home (example sentence, stairs, tiles) and the corner radius and lines

#508, #509 and #511 are fixed in the specs that rebuild those screens; #510 is looked at again after step 2.

## The other proposals

| Proposal | Why not |
|---|---|
| B, opening the app starts practice (first version of this file) | Turned down by the owner: it was not built on the concept and the way of practising |
| tempo | Its entries and order are taken into ladder (the notice skips the pattern card, the marks at the bottom); on its own it leaves the pattern behind today's share |
| fade | Giving the head of the first words before speaking goes against #201 and decision 009; its useful parts (a missed sentence comes back with one more hint, the scene question as the last step) are already in ladder |

## Watch for

- Whether 0.5 s after the first words is right on a device (one constant)
- Whether three swap cards are too long; two if so
- The data of swapping a part is the largest piece of work

## Later changes

- 2026-12-25 (#594): the last step of the ladder, 「場面で言う」, is renamed 「質問に答える」 (answer a question); what it does is the same. 「場面からえらぶ」 on home became a filter inside the 型をえらぶ screen (spec 143).
- 2026-12-26 (#608): この7日間 on home also shows a small bar for each of the 7 days and 「今週○日」 beside its title (spec 147); the colours become a warm off-white ground, deep green, pale green and a restrained gold (spec 148). Practice gets haptics, with no sound effect, and only the milestones make the end screen larger (spec 149).
- 2026-12-26 (#631): the first use is taught by doing, with no tour: a new install gets a few short notes over what they are about, each once (spec 153).
- 2026-12-27 (#657): in 20 patterns the second card of 替えて言う is now a 疑問形 (question) card. 型で言う gets five patterns that ask (What / Why / When / Where / How), 37 patterns in all (spec 157).
- 2026-12-27 (#669): the top line of the practice no longer shows 「今日 N / M」; it shows which of the practice's sentences is in front (「N / 10」), on the same ground as 「10問・約3分」 on home. Today's share M stays behind as the record of the day, for the end screen and the milestones (spec 161).
- 2026-12-27 (#667): as the one exception to 「Nothing waits for a note」 of spec 153, the timer is held while the two lines over the first question of practice or the line of the 3秒チャレンジ tile show, and starts when the note is closed (spec 162).
- 2026-12-27 (#604): pressing a pattern in 「型をえらぶ」 starts practice from it (the other patterns shown follow). The note gives both the number of patterns and of questions. A practice started from 型をえらぶ goes back to it when stopped, and the last scene chosen is kept. 型をえらぶ and 質問に答える get new icons, and the stage pills of 続きを言う (green) and 質問に答える (pink) get their own colours (spec 163).
- 2026-12-27 (#603): the scenes of 「質問に答える」 are named in Japanese, with the same names as the scenes of 型をえらぶ (their colours were already the same). The line 「英語で答えよう」 shows before the question card. The questions and examples stay in English (spec 164).
- 2026-12-27 (#698): the card of home no longer shows 「できた！」 and its gold bar when today's amount is done; a still 🎉 stands at its top right instead. The end screen celebrates with a 🎉 that pops in, adding fireworks when today's amount is finished and more for a milestone, over in under two seconds and still with Reduce Motion (spec 167). This adds the motion that spec 149 had left out.
- 2026-12-27 (#709): the 🎉 emoji of spec 167 is replaced by a praise mark the app draws itself: the leaf of the app icon on a deep green disc with gold sparkles, in the colours of the palette only. The fireworks become small leaves and gold sparkles. The stages, lengths, Reduce Motion and VoiceOver of spec 167 stay (spec 169). The mark does not show the state of a phrase, so it is not the leaf states that R-30 took away.
- 2026-12-27 (#717): on the end screen the praise mark of spec 169 gives way to a leaf character the app draws in code: the leaf of the logo standing up, with eyes that blink, gold cheeks, the logo's smile and two leaf hands. It pops in, hops with squash and stretch and waves, larger and livelier for today's amount and a milestone, while the leaves and sparkles fly out. No new dependency (Rive and Lottie were not used); under two seconds, still with Reduce Motion, not read by VoiceOver. Home keeps the still mark of spec 169 (spec 171).
- 2026-12-28 (#730): home is rebuilt for adults around scenes × steps (R-37). Home opens with a quiet line of the day that follows yesterday (おかえりなさい after a break, encouragement after a day of misses, small praise during a run); it is no greeting of the hour, but it takes back "no greeting" of item 8 (spec 173). The card becomes 今日の練習, and its main button reads 「練習を始める」 with a chevron and no microphone, in place of 「練習する」 of item 7; 「もう少し練習する」 stays once today's amount is done (spec 179). Each scene (仕事 and 日常生活 for now) has four steps, 基本のひとこと, 表現を広げる, 会話で使う and 実践, all open from the start, with their progress recorded and never locking a step (specs 175, 177). The chosen scene is kept, and today's pattern is taken from it; the practice counts for its first step not yet practised (specs 176, 178). The four tiles leave home (items 7 and 8): a scene card on home chooses the scene and opens its screen, where each step starts its practice over the scene's patterns; 型をえらぶ, 質問に答える, 続きを言う and 3秒で言える？ are there, one level down, so no feature is removed (specs 180, 181, 186). Home need not fit on one screen and may scroll (the owner on #730, 2026-12-28), in place of the one screen that spec 136 aimed for.
- 2026-12-28 (#769): the look of item 7 (light ground, coloured faces with a 2 pt black border, system font) is replaced by the [Hitokotome Design System v1.0](../design/design-system.md), a requirement of the owner that overrides the earlier rules of the look ([decision 012](012-design-system.md)). The rest of item 7 and item 8 stay as changed above, except the 16 pt corner radius and "only what can be pressed has a solid line" of item 8, which the implementation specs of the design system set again.
