# Work item 091: The phrase sets show the footer, with フレーズ集 as the tab shown

## Request

#382: the phrase sets (フレーズ集) have no footer (ホーム／カレンダー／フレーズ集). The owner decided that they show it, with フレーズ集 as the tab shown, so that ホーム, カレンダー and フレーズ集 are places of the same level and from the phrase sets the learner goes straight to ホーム or カレンダー. Inside practice and inside the contents of a set no footer is needed (focus). Since spec 085, フレーズ集 opens the phrase sets over the tab shown, with a back arrow, and is never the tab shown (`src/App.tsx`, `TabBar`).

## Decisions

1. The phrase sets show `TabBar` at their foot with フレーズ集 shown; the footer keeps its look.
2. The phrase sets lose their back arrow; ホーム and カレンダー in the footer go straight there; フレーズ集 there does nothing (assistant's proposal, open to the owner).
3. The Android back on the phrase sets goes to home, as on the calendar (assistant's proposal, open to the owner).
4. The contents of a set keep their back arrow and show no footer; practice, the 3-second challenge and the settings show none, as today.
5. The list does not start to scroll in this work item.
