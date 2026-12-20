# Work item 090: The end of practice counts the phrases said aloud and lists every phrase practised

## Request

#377: after practice the screen shows only 「今日も口に出した。」 and ホームに戻る; the owner expects the phrases practised in the session, with 言えた or 言えなかった. The end screen lists only the phrases whose leaf grew (`src/Practice.tsx`, `turned`), and since spec 083 a leaf grows only on a new day, so a session often lists nothing. #376: change 「今日も口に出した。」 to a cheering line that tells what was done, for example tied to a count or to the phrases said.

## Decisions

1. The heading is 「{N}フレーズ、口に出した！」, N the phrases with a saved mark in this practice, with 「言えた {a}・言えなかった {b}」 under it by each phrase's last mark (assistant's proposal for #376, open to the owner).
2. The section 「今日、言えた」 stays for the leaves that grew, now a section heading under the count; a new section 「練習したフレーズ」 lists the other practised phrases, in the order first shown, each with a small leaf of its state now and a flat label 言えた or 言えなかった. No phrase is listed twice.
3. Every practice uses the end screen of `src/Practice.tsx` (練習する, the scenes, 復習する, 今日のひとこと目, 型の練習), so the change is in that file only. No button is added.
4. The labels take existing palette colours (`sticker2`, `flat`); no new role.
5. With nothing saved, the screen says 「口に出した！」 and 「記録できませんでした」, with no list.
