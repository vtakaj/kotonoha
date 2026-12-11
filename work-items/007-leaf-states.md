# Work item 007: A phrase is a leaf that turns as it is said

## Request

Each phrase is shown as a leaf. A new leaf is pale; it starts to turn when the phrase is said, and is turned when it is said again on another day. The list shows the leaf of each phrase in place of the counts, and the end of practice shows the leaves that turned today in place of a closing message.

## Requirements served

R-3 in [docs/requirements.md](../docs/requirements.md): the saved results are what the leaf is computed from.

The leaf itself is not in the requirements. The owner approved the idea on 2026-12-11 ("a phrase is a leaf; it turns as it becomes sayable"), together with the decisions below.

## Background

The list shows 「練習 N 回・言えた N 回」 under each phrase, and practice ends with 「おつかれさまでした」. Neither says which phrases the user can now say. The saved results (phrase, said or not, time) are enough to tell; nothing new has to be stored.

## What is already decided

1. Three states, named 「淡い」, 「色づき始め」 and 「色づいた」
2. The rule, from the saved results of one phrase, newest last: no result, or the newest is 「言えなかった」 → 「淡い」. The newest is 「言えた」 → 「色づき始め」. The unbroken run of 「言えた」 at the end covers two or more different days → 「色づいた」
3. A day is a calendar day in the device's time zone
4. Time passing alone never changes a state
5. The leaf has the same shape in every state, with an outline of `#1F6F4A`. The fill is `#FFFFFF` for 「淡い」, `#6FAF88` for 「色づき始め」 and `#1F6F4A` for 「色づいた」, so the states differ in lightness, not in hue
6. The list shows the leaf of each phrase, and no longer shows 「練習 N 回・言えた N 回」
7. The end of practice shows 「今日、色づいた葉」 and the phrases whose state rose during this practice, each with its leaf. When none rose it shows 「今日も口に出した。」. 「おつかれさまでした」 is removed; 「一覧に戻る」 stays
8. The tagline on the top screen becomes 「言えるまで、口に出す。」
9. On the practice screen, 「答えを見る」 is outlined in `#1F6F4A` like 「言えなかった」, the time-left bar is filled with `#1F6F4A`, and 「一覧に戻る」 is filled with `#1F6F4A` like 「言えた」
10. The data shapes and `src/storage/` do not change, and no dependency is added
