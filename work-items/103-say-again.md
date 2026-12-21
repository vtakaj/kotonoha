# Work item 103: Say it once more after 言えなかった

## Request

#389 (R-32): after 言えなかった, show the answer and let the learner say it once more before going on. Owner's decision on the issue: it can be skipped (「言い直した」 is the main button, 「次へ」 the other), whether it was said is not recorded, 聞く reads only when pressed (decision 005), and #337 (in ひと言目 mode the whole answer goes after 1.5 s) is closed by the same flow.

## Decisions

1. Only the practice of `Practice.tsx` changes (練習する, 型の練習, ひと言目 mode); the screens that save nothing do not (assistant's choice).
2. 言い直した and 次へ do the same thing and save nothing (owner's decision).
3. After 言えた nothing changes (assistant's choice; the owner's decision was about the moment after a miss).
4. The change is kept as `work-items/103-say-again.patch`, the exact text that passed in the prototype (assistant's choice).
