---
id: 091
title: The phrase sets show the footer, with フレーズ集 as the tab shown
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/091-sets-footer.md
irreversible: []
issues: [382]
human_check: [the owner checks on a 375 x 812 iPhone that the footer sits at the foot of the phrase sets above the home indicator as on home and the calendar, that フレーズ集 has the yellow pill there, that the title フレーズ集 stays centred with no back arrow, that moving between ホーム, カレンダー and フレーズ集 feels like moving between places of the same level, and that with every set in (and a set of one's own) nothing the learner needs is hidden under the footer (the list does not scroll, as today)]
---

## Purpose

The phrase sets have no footer: フレーズ集 opens them over the tab shown, with a back arrow (spec 085). The owner decided on #382 that ホーム, カレンダー and フレーズ集 are places of the same level: the phrase sets show the footer with フレーズ集 as the tab shown, and from there ホーム and カレンダー are one press away. Inside practice and inside the contents of a set there is still no footer, so the learner stays on the task.

## Scope

- In scope: `src/App.tsx`, `src/PhraseSets.tsx`; `src/App.test.tsx`
- Out of scope: `src/SetContents.tsx` (keeps its back arrow, no footer), `src/Practice.tsx`, `src/Challenge.tsx`, `src/Settings.tsx`, `src/Icon.tsx`, `src/theme.ts` and every other file under `src/`; the storage; `docs/`; `design/`; `e2e/` (no flow opens the phrase sets). Not in this spec: making the list of the phrase sets scroll; the look of the footer (unchanged)

## The changes

1. **`TabBar` (`src/App.tsx`).** `shown` can be `'sets'`; the フレーズ集 tab is the tab shown when `shown` is `'sets'` (pill `sticker1` with the 2-point `line` border, icon and label in `text`, label heavy; `accessibilityState.selected` true), as ホーム and カレンダー already are. Nothing else of its look changes (`tabs` styles untouched).
2. **The phrase sets screen (`setsOpen` with no contents open).** The root gets the `screen` gap of home and the calendar. `PhraseSets` is wrapped in a view `sets-list` (`flex: 1`, `gap: 16`, the gap the screen had), and `TabBar` with `shown="sets"` comes after it, so the footer is at the foot. The make-a-set sheet stays over everything, as today.
3. **The tabs on the phrase sets.** ホーム closes the phrase sets and shows home; カレンダー closes them and shows the calendar (`setsOpen` false, `tab` set). フレーズ集 does nothing: the screen, its tag filter and its message stay as they are.
4. **No back arrow (`src/PhraseSets.tsx`).** The `back-button` and the `onBack` prop go; an empty 44-point side takes its place, so the title stays centred and the row keeps its height.
5. **The Android back on the phrase sets** goes to home (`setsOpen` false, `tab` home), as on the calendar (spec 085), whichever tab they were opened from. On the contents of a set it still comes back to the phrase sets.
6. **What does not change.** フレーズ集 on home and the calendar opens the phrase sets as today (message cleared). The contents of a set (`set-contents`) show no footer and keep their back arrow, which comes back to the phrase sets. Practice, the 3-second challenge and the settings show no footer.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | On the phrase sets: the header フレーズ集, no `back-button` and no button 戻る; `tabbar` (role tabbar, `card` background, 2-point `line` top border, `marginHorizontal: -24`) with フレーズ集 the tab shown and ホーム, カレンダー not (pill, icon stroke, label font and colour as spec 085); `sets-list` has `flex: 1` and `gap: 16` and does not hold `tabbar`; `set-default` and `set-create` come before `tabbar` in the tree | `src/App.test.tsx`, describe "the footer and the calendar › the footer on the phrase sets": "the phrase sets show the footer at their foot, with フレーズ集 shown, and no back arrow" |
| AC-2 | From the phrase sets, ホーム shows home with ホーム shown, and カレンダー shows the calendar with カレンダー shown; the sets are gone each time | same describe: "from the phrase sets, ホーム and カレンダー go straight there" |
| AC-3 | Going カレンダー → フレーズ集 → ホーム → フレーズ集 → カレンダー → ホーム from the phrase sets, each place (`calendar`, `set-default`, `dashboard`) shows with `tabbar` and its own tab shown | same describe: "moving between the three tabs always shows the footer and the tab of the place" |
| AC-4 | With a tag filter chosen on the phrase sets, pressing フレーズ集 keeps the phrase sets, the chosen filter and フレーズ集 shown; neither home nor the calendar shows | same describe: "pressing フレーズ集 on the phrase sets leaves them as they are" |
| AC-5 | The contents of a set opened from the phrase sets show no `tabbar` and a `back-button`, which comes back to the phrase sets with フレーズ集 shown | same describe: "the contents of a set have no footer, and their back arrow comes back to the phrase sets with the footer" |
| AC-6 | The Android back on the phrase sets is handled and shows home with ホーム shown, also when they were opened from the calendar; on home it is then left to the system | same describe: "the Android back on the phrase sets goes to home, whichever tab they were opened from" |
| AC-7 | The back arrow is gone from the phrase sets, and the look of the footer is not changed | `git grep -n "back-button\|onBack" -- src/PhraseSets.tsx` prints nothing; `git diff -U0 origin/main...HEAD -- src/App.tsx` has no changed line between `const tabs = StyleSheet.create({` and its closing `});`; "the footer has ホーム, カレンダー and フレーズ集, with ホーム shown" passes unchanged |
| AC-8 | The existing tests listed below change only as described there; every other existing test passes unchanged | The verifier reads `git diff -U0 origin/main...HEAD -- src/App.test.tsx` and checks that every changed hunk lies in the helper `goHome`, in a test named in the list below, or in the new describe "the footer on the phrase sets" at the end of the describe "the footer and the calendar" |
| AC-9 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/091-sets-footer.md`, `work-items/091-sets-footer.md`, and files under `.koba/evidence/091/` |
| AC-10 | The checks pass | `.koba/verify.sh` passes |

Existing tests that change (all in `src/App.test.tsx`, because the phrase sets lose their back arrow and gain the footer; nothing else they check changes):

- The helper `goHome` presses `back-button` when there is one and the ホーム tab otherwise (the phrase sets have no back arrow).
- A press of `back-button` on the phrase sets becomes a press of `tab-home`, with the same checks after it: "the book opens the phrase sets", "turning a set off and on" (twice), "nothing to practise with every set off", "自分のフレーズ off" (twice), "自分のフレーズ off, the app's phrases on", "turning a set of one's own off", "no screen shows kotonoha" (the second press; the first is on the settings and stays), "home has no 復習する when the only もうちょい phrase is in a set that is off".
- "back from the phrase sets": instead of checking the role and label of the back arrow and pressing it, checks that there is no `back-button` and presses ホーム; the Android back part is unchanged.
- "the footer is not shown in practice, in the 3-second challenge, or on the screens opened over home" is renamed "the footer is not shown in practice, in the 3-second challenge, on the settings, or on the contents of a set", and expects `tabbar` on the phrase sets instead of none; the contents still have none.
- "フレーズ集 opens the phrase sets from the calendar too, and its back arrow comes back to the calendar" is renamed "フレーズ集 opens the phrase sets from the calendar too, and the カレンダー tab comes back to the calendar": it presses カレンダー instead of the back arrow and expects フレーズ集 shown on the sets; the Android back on the sets now ends on home with ホーム shown (it ended on the calendar), so the test opens the calendar again before the contents part; the last part presses ホーム on the sets instead of the back arrow.
- "pressing a day chooses it and shows its list; a day with nothing said says so" (describe "the month view of the calendar"): it waits for `set-default` and presses カレンダー instead of the back arrow to come back to the calendar; the month it checks after is the same, as the calendar is mounted anew either way.

(A prototype was tried on origin/main before writing this spec: all 578 tests pass (572 there, 6 new), and typecheck and lint pass. With `src/App.tsx` and `src/PhraseSets.tsx` of origin/main, the 6 new tests and the 12 changed tests fail.)

## Decisions for a human

- **No back arrow on the phrase sets.** As places of the same level as home and the calendar, they have none, as the calendar has none (spec 085); the footer is the way out. The title stays centred by an empty 44-point side where the arrow was.
- **The Android back on the phrase sets goes to home**, as on the calendar, not to the tab they were opened from (which spec 085 did, when they were opened over a tab). Going back to the tab opened from would need the app to remember it, which a tab of the same level does not.
- **Pressing フレーズ集 on the phrase sets does nothing**: the tag filter and the message stay. It does not scroll to the top, as the list does not scroll.
- **ホーム and カレンダー from the phrase sets** go straight there; the calendar is mounted anew, so it shows this month and today, as after any visit to the phrase sets today.
- **The contents of a set** keep their back arrow and show no footer (#382: focus); the back arrow goes to the phrase sets, which show the footer again. A set opened and closed does not change which tab is shown.
- **The list of the phrase sets does not scroll**, as today. With many sets the cards past the screen are now under the footer instead of past the bottom edge (not measured on a device: see human_check). Making the list scroll is left for another issue.
- The state keeps `setsOpen` beside `tab` (`'home' | 'calendar'`) instead of making `'sets'` a third value of `tab`: the smaller change, as many places read `setsOpen` (the contents, the sheets, the Android back).
