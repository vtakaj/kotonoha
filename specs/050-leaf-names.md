---
id: 050
title: The leaf states are called 言えた／もうちょい／まだ, and the end of practice says 「今日、言えた」
status: done               # draft / approved / done (only a human can set approved)
work_item: work-items/050-leaf-names.md
irreversible: []
issues: [200]
human_check: [the points under Decisions for a human]
---

## Purpose

Decision 008 names the three leaf states 「言えた／もうちょい／まだ」, the words the home dashboard (spec 051) will count by. This spec renames them where they are already used: the accessibility label of every leaf and the heading after practice.

## Scope

- In: `src/leafState.ts`, `src/Practice.tsx`, the tests named below, the two e2e flows that wait for the heading, and decision 008 (both languages).
- Out: the home dashboard (spec 051); how a leaf is drawn; the state rules of `leafState`; the buttons 「言えた」 and the rest of practice.

## The changes

1. **Leaf names.** In `src/leafState.ts`, `LEAF_LABEL` becomes `{ pale: 'まだ', turning: 'もうちょい', turned: '言えた' }`. `LeafState`, `LEAF_ORDER` and `leafState` do not change. Every leaf that is not masked or decorative takes its label from `LEAF_LABEL`, as today; a masked leaf stays 「OFF」 (spec 047).
2. **The end of practice.** In `src/Practice.tsx`, the heading over the phrases whose leaf rose, 「今日、色づいた葉」, becomes 「今日、言えた」, with the same style. Nothing else on that screen changes (「今日も口に出した。」 when no leaf rose, the leaves, the texts, the button).
3. **e2e.** In `e2e/attempts.yaml` and `e2e/look.yaml`, `visible: '今日、色づいた葉'` becomes `visible: '今日、言えた'`; in the comment at the top of `e2e/look.yaml`, 「a pale leaf and a 色づき始め leaf」 becomes 「a まだ leaf and a もうちょい leaf」 and 「no 色づいた leaf」 becomes 「no 言えた leaf」. Nothing else in them changes.
4. **Decision 008.** In both languages, the item about the wording 「今日、色づいた葉」 leaves "Not decided here", and the decisions get one item: the heading after practice is 「今日、言えた」 (spec 050), since a leaf rises only on an answer 「言えた」 that day.

## Existing tests this spec changes

- `src/Leaf.test.tsx`: the expected labels `['淡い', '色づき始め', '色づいた']` become `['まだ', 'もうちょい', '言えた']`; `queryByLabelText('色づいた')` becomes `queryByLabelText('言えた')`
- `src/App.test.tsx`: `toBe('淡い')` becomes `toBe('まだ')`; `toBe('色づき始め')` becomes `toBe('もうちょい')`; `queryByLabelText('色づいた')` becomes `queryByLabelText('言えた')`; the comment 「drawn as 色づいた」 may say 「drawn as 言えた」; every `'今日、色づいた葉'` becomes `'今日、言えた'`
- `src/Practice.test.tsx`: every `'今日、色づいた葉'` becomes `'今日、言えた'`
- Nothing else in these files changes

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The leaves of the three states carry the labels 「まだ」, 「もうちょい」, 「言えた」 | `src/Leaf.test.tsx`: the existing test of the three labels, changed as above |
| AC-2 | On the list, a phrase with no attempt has a leaf labelled 「まだ」, and after one 「言えた」 today 「もうちょい」 | `src/App.test.tsx`: the existing tests, changed as above |
| AC-3 | A masked leaf is still labelled 「OFF」 and the decorative leaf beside the app name has no label | `src/Leaf.test.tsx` and `src/App.test.tsx`: the existing tests, changed as above, pass |
| AC-4 | After practice, the phrases whose leaf rose are headed 「今日、言えた」 in the heavy face and the text colour, and 「今日、色づいた葉」 is shown nowhere | `src/Practice.test.tsx`: the existing tests, changed as above, including `expectText('今日、言えた', 'text', 'heavy')`; `git grep -n "色づいた葉" -- src`, `git grep -n "色づき始め" -- src` and `git grep -n "'淡い'" -- src` each print nothing |
| AC-5 | The e2e flows and decision 008 change as "The changes" says | `git grep -c "今日、言えた" -- e2e/attempts.yaml e2e/look.yaml` prints `e2e/attempts.yaml:1` and `e2e/look.yaml:1`; `git grep -n "色づ" -- e2e` prints nothing; `git grep -c "今日、言えた" -- docs/decisions/008-home-dashboard-and-phrase-sets.md docs/decisions/008-home-dashboard-and-phrase-sets.ja.md` prints a count of at least 1 for each; `git grep -n "色づいた葉" -- docs/decisions/008-home-dashboard-and-phrase-sets.md docs/decisions/008-home-dashboard-and-phrase-sets.ja.md` prints nothing; `git diff --numstat origin/main...HEAD -- e2e` shows at most 3 changed lines in `e2e/look.yaml` and 1 in `e2e/attempts.yaml` |
| AC-6 | Every text still uses the palette and the typeface | Check A of spec 013 prints nothing |
| AC-7 | The tests change only as "Existing tests this spec changes" says, and pass | `npm run test` passes; `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- src` prints nothing; `git diff --name-only origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` prints only `src/Leaf.test.tsx`, `src/App.test.tsx` and `src/Practice.test.tsx`; the verifier reads the diff of those files and finds only the replacements that section lists |
| AC-8 | Nothing outside the scope changes | `git diff --name-only origin/main...HEAD` prints only `src/leafState.ts`, `src/Practice.tsx`, the three test files, `e2e/attempts.yaml`, `e2e/look.yaml`, `docs/decisions/008-home-dashboard-and-phrase-sets.md`, `docs/decisions/008-home-dashboard-and-phrase-sets.ja.md` and files under `.koba/` |

## Notes

- **Old evidence and specs** under `.koba/evidence/`, `specs/` and `docs/decisions/003-look*.md` keep the old names; they record what was true then.
- **The e2e flows** tap the button 「言えた」 while the leaf on the card is 「まだ」, so the new leaf label does not make that tap ambiguous. E2E is outside the gate.

## Decisions for a human

- **The heading after practice is 「今日、言えた」** (the assistant's proposal, following the owner's question on #200). A phrase whose leaf rose to もうちょい is listed under it too, which is true: it was said today
- **In practice, a leaf at 言えた and the button 「言えた」 share one word.** VoiceOver reads the leaf as 「言えた」 and the button as 「言えた、ボタン」
