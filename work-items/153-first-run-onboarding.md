# Work item 153: first-run onboarding by doing

## Request

#631: the owner asks for an onboarding that shows a first-time user what this app is for. After a review with three votes: no tooltip tour that darkens the screen; the user practises the first question; one bubble only, over 言えた and 言えなかった right after the answer, saying that a stumble or a small voice still counts as 言えた, never shown again once pressed; three things told: mistakes are fine, say the English for the Japanese, 10 questions a day in about 3 minutes; the four tiles each say one line at their first tap; everything can be skipped, and practice never waits for reading. The comment of #631 sets the details: no screen of explanations, the first question is the first of ordinary practice, the hero's words are used as they are, and a user who already has tries gets none of it.

## Decisions

1. The patch is made on `koba/149-haptics-and-milestones` fa22a61 (spec 149, #637, not merged yet), so that it applies to main unchanged once #637 is merged.
2. Two lines over the first sentence (「日本語を見て、英語を声に出そう」, 「間違えても大丈夫」); they go at the first mark or at 閉じる.
3. One bubble over 言えなかった and 言えた once the answer shows (「噛んでも小さな声でも、言えたら「言えた」でOK」); 言えた, 言えなかった or 閉じる answers it.
4. A tile's one line is shown over the screen it opened, at the first tap only.
5. 「10問・約3分」 and 「10問で終わります」 of the hero (spec 146) stay as they are; no line repeats them.
6. What is seen is kept in the settings table through the gateway: `onboarding` (1 or 0, decided once: no try saved means a new install) and one row `hintSeen.<name>` per note, so saves never overwrite each other.
7. Every note has 閉じる; nothing waits for a note.
8. 8 tests are added (one a guard that passes without the change); none is changed, renamed or removed. The settings stand-in of `src/App.test.tsx` keeps the notes off unless a test turns them on.
9. The docs (requirements, decision 011) are for the owner's docs pull request.
10. The spec is written as approved, as the owner asked.
11. The change is kept as `work-items/153-first-run-onboarding.patch` (as specs 130 to 149).

Refs #631.
