---
id: 078
title: A tap on the answer card shows the whole answer at once, so practice in one's head keeps a quick one-hand tempo
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/078-tap-to-answer.md
irreversible: []
issues: [303]
human_check: [the owner practises ten phrases on a build after the merge holding the phone in one hand, saying them in the head, and checks that a tap on the card then 言えた or 言えなかった keeps a good tempo]
---

## Purpose

When the user cannot speak aloud (on a train, for example) and has said the phrase in the head, they should not have to wait for the answer. A tap anywhere on the answer card shows the whole answer at once; the marks are then usable, and the mark stays one tap (#303). With the marks at the bottom, ten phrases go by with one hand: tap the card, tap a mark. Voice recognition is not used.

## Scope

- In scope: `src/Practice.tsx`; `src/Practice.test.tsx` (one new describe at the end)
- Out of scope: the marks, their place and their saving; the pattern card; the 3-second challenge; the delay and its setting; `e2e/`

## The changes

1. **The card.** The answer card (`testID` `answer-card`, same style) becomes a `Pressable`. A press while the answer is not whole sets the step to the whole answer at once: every word shown, 「聞く」 shown, the marks enabled, the time bar hidden as it is after the wait. The timers of the wait and of the word steps are cleared as they are today when the answer is whole, so nothing changes after it.
2. **On the whole answer**, a press does nothing. 「もう一度」 inside the card works as today (it starts the showing over, from waiting).
3. **Accessibility.** The card is `accessible={false}`, so a screen reader still reaches 「もう一度」 inside it and reads the sentences as today; the answer comes by itself after the wait, as today.
4. The next phrase, and a phrase that comes back, start from waiting as today.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | At 500 ms (waiting, marks not usable), a press on `answer-card` shows every word as shown, 「聞く」 is there, both marks are usable, `time-left` has opacity 0; after 10000 ms more nothing changes; 言えた then calls `onMark('a', 'ok')` | `src/Practice.test.tsx`, describe "a tap on the card": "while waiting, it shows the whole answer and the marks can be used" |
| AC-2 | For "Nice to meet you" at 7000 ms (`fresh, hidden, hidden, hidden`), a press shows all four words as shown and the marks are usable | same describe: "while the answer flows in, it shows the rest" |
| AC-3 | Pressing the card twice leaves the whole answer as it is; 「もう一度」 then brings back waiting (all hidden, marks not usable), and the first word comes at 7000 ms, not before | same describe: "on the whole answer it changes nothing, and もう一度 still starts over" |
| AC-3b | `answer-card` has `accessible` false, and 「もう一度」 inside it is found with `getByRole('button', { name: 'もう一度' })` within the card | same describe: "the card is not one element for a screen reader, so もう一度 inside stays reachable" |
| AC-4 | After a press and 言えた, the next phrase (ありがとう) starts with every word hidden and the marks not usable | same describe: "the next phrase starts waiting again" |
| AC-5 | No existing test changes | `git diff -U0 origin/main...HEAD -- src/Practice.test.tsx` deletes nothing and adds lines only after the last line of the file on `origin/main` |
| AC-6 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/Practice.tsx`, `src/Practice.test.tsx`, `specs/078-tap-to-answer.md`, `work-items/078-tap-to-answer.md`, and files under `.koba/evidence/078/` |
| AC-7 | The checks pass | `.koba/verify.sh` passes |

(A prototype on main was tried before writing this spec: no existing test fails; with the five new tests all pass, and typecheck and lint pass; the new tests fail without the change.)

## Decisions for a human

- None open. The judgement is already one tap (言えた or 言えなかった, at the bottom); what slows the tempo in one's head is the wait, so this spec removes the wait on a tap rather than adding a separate mode. With #304 (spec 077) the wait also gets shorter by itself.
