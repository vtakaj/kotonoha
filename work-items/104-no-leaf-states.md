# Work item 104: No states, no leaf colours, no 復習する

## Request

#385 (R-30): the states 「言えた／もうちょい／まだ」 and the colours of the leaf are not shown; the leaf stays only as a mark; 「言えた／言えなかった」 in practice stays; 「復習する」 goes. Owner's decision on the issue, after the assistant's recommendation: remove every leaf colour, keep the judgement of the moment, leave 復習する to 練習する, write the requirements first (done in #433), then split the specs.

## Decisions

1. This spec removes what is shown (R-30). The study time and the counts of the last 7 days (R-31) come in the next spec, since they need a new record (assistant's choice).
2. The record that orders practice (spec 083) and every saved attempt stay (owner's decision).
3. The colours of the calendar days, the leaf of each set and the leaf mark of the practice screens stay, since none is a state of a phrase (assistant's choice).
4. The change is kept as `work-items/104-no-leaf-states.patch`, made on top of spec 103 (assistant's choice).
