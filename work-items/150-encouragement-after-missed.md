# Work item 150: a line of encouragement after 言えなかった

## Request

#610: right after 言えなかった is pressed, show one short encouragement at random from the twelve lines of the issue, so that the learner feels that missing is fine. Keep the self-report: no right-or-wrong judgement, no red cross, buzzer, score, accuracy or interrupting effect; 言えなかった goes on at once (decided on 2026-12-24, spec 133) and the missed card comes back at the end. The first-time guide 「6割でいい」 is only to be considered and is not in this work.

## Decisions

1. The patch is made on main 6ebfe9b (specs up to 144 merged).
2. The line is shown on the screen that comes next, at the top of its middle, and stays until the next mark; it adds no press and no wait.
3. The line is not the one shown last on that screen.
4. The four screens with 言えなかった have it: practice, 3秒チャレンジ, 続きを言う, 場面で言う. After the last mark it is on the end screen.
5. VoiceOver: announced on iOS (queued), a polite live region on Android.
6. 14 tests are added in `src/useEncouragement.test.tsx`; no existing test changes.
7. The spec is written as approved, as the task for this prototype asked.
8. The change is kept as `work-items/150-encouragement-after-missed.patch`.

Refs #610.
