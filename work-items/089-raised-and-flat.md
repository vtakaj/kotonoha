# Work item 089: What can be tapped is raised, what is only shown is flat; 3秒で言える？ ends with ▶

## Request

#340: on home it is not clear what can be pressed; the dashboard panels look as if they could be pressed, and the marks (play, ＞, cards) do not agree. The proposal `design/home-nav.html` (#344) gives one rule (section 「押せるものと表示だけのもののルール」): what can be tapped is raised (a 3-point edge and a 6-point bottom edge, as the buttons of `src/ui.tsx`), small tappables (chips, 復習する, ？) have a 2-point edge and a 4-point bottom edge, what is only shown is flat on a grey a little darker than the ground, and the tab bar and the gear are the exceptions. The owner decided on #344 to follow it, and (#10) that 3秒で言える？ ends with ▶. Since spec 088, the leaves panel is below the screen on a 375 x 812 iPhone. Follow-ups: #371 (spec 088: a comment out of place, a test that depends on time) and #369 (spec 087: two styles the sheet test does not check), both left to this spec by the owner.

## Decisions

1. This applies after the implementation of spec 088 is merged (it changes the home of specs 085 to 088 and the calendar of 085 and 086).
2. The grey of the flat surfaces is a new palette role, `flat: '#E6E9F0'` (the mock's value); no existing colour is close and free of another meaning (`leafPale` is まだ, `leafOff` a set turned off).
3. Raised: 今日のひとこと目 (with a ▶ of 60, the mock's `.go`) and 3秒で言える？ (ending with a mark of 36 holding ▶). Small raised: the scene chips (型の練習 included) and 復習する; the ？ has the look already. Flat: the last-said row and the leaves panel on home, and every panel of the calendar; the day cells and month arrows of 086, the tab bar and the gear stay as they are.
4. 復習する ends with ▶ like the mock, as it starts practice (assistant's reading of the mock's rule 2, open to the owner).
5. Home takes the mock's sizes where they are smaller, and the gap of the screen of the mock (8); the leaf of the head of 今日のひとこと目 goes to 28 (the mock has 32) to leave a few points on a 375 x 812 iPhone, measured on an HTML replica with the app's font. Nothing on home is removed.
6. The chips (38) and 復習する (24) keep a place to press of 44 with a hit slop rather than their height.
7. The follow-ups are done in the tests named by the issues; no behaviour changes for them.
