# Evidence: spec 002 practice with a timed reveal of the answer

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (no risk listed in result.json)
- koba version: v0.3.0
- Date and time: 2026-12-08T13:32:18Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | With no phrases registered, 「練習する」 is not shown | `e2e/practice.spec.ts` "no practice button when there are no phrases" | met | Checks the empty-list message is visible and the 「練習する」 button count is 0. Passes in verify.log. The button is only rendered when `phrases.length > 0`. |
| AC-2 | Pressing 「練習する」 shows the first phrase's native sentence, with the answer not on screen | "practice starts with the answer hidden" | met | Registers ひとつめ then ふたつめ, expects ふたつめ (newest) visible, `second` count 0, 「答えを見る」 visible. Passes in verify.log. |
| AC-3 | Answer hidden at 4.9 s, shown at 5 s | "the answer appears after 5 seconds" | met (weak test, see findings) | The 4.9 s hidden check is strict; the "shown at 5 s" check is loose. `REVEAL_MS = 5000` in `src/Practice.tsx` backs it up. Passes in verify.log. |
| AC-4 | 「答えを見る」 before 5 s shows the answer at once | "the answer can be revealed early" | met | Advances 1 s, presses 「答えを見る」, expects both sentences and 「次へ」. Passes in verify.log. |
| AC-5 | 「次へ」 shows the next phrase hidden, with a fresh 5 s | "the next phrase starts hidden with a fresh timer" | met (same weakness as AC-3) | After 「次へ」, ひとつめ shown with `first` hidden; still hidden at 4.9 s; `first` and 「終わる」 visible after a further 0.1 s. The effect depends on `[index, revealed, done]`. Passes in verify.log. |
| AC-6 | 「終わる」 shows 「おつかれさまでした」; 「一覧に戻る」 shows the list and form again | "practice ends and returns to the list" | met | Expects 「おつかれさまでした」, then 1 list item, both input fields and 登録. Passes in verify.log. |
| AC-7 | Leaving before 5 s leaves no timer running | `src/Practice.test.tsx` "the timer is cleared when the view is closed" | met | Fake timers; `getTimerCount()` is 1 before unmount and 0 after. verify.log shows 4 files / 4 tests passed (one test per file, so this test ran). |
| AC-8 | No file under `src/storage/` is changed | `changed_files` in result.json and `git diff main --name-only` | met | Both list only `e2e/practice.spec.ts`, `src/App.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`. `head` in result.json matches HEAD (a81a181). |
| AC-9 | Screenshots `002-hidden.png` and `002-revealed.png` are kept | `evidence()` calls in the spec file and the two images | met | `002-hidden.png` shows ふたつめ and 「答えを見る」 with no answer; `002-revealed.png` shows ふたつめ, second and 「次へ」. |

## Files touched

- Added: `src/Practice.tsx`, `src/Practice.test.tsx`, `e2e/practice.spec.ts`
- Changed: `src/App.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: no (`.koba/verify.sh`, `.koba/config.json`, `playwright.config.ts`, `package.json` and existing tests unchanged against main)

## Screenshots

![Practice view, answer hidden](002-hidden.png)

![Practice view, answer revealed](002-revealed.png)

## Verifier's findings

- AC-3 and AC-5, the "shown at 5 s" half: the tests call `page.clock.install()` but never `pauseAt()`. Per the Playwright API docs (`node_modules/playwright-core/types/types.d.ts`), time keeps running after `install()` until `pauseAt` is called, and `toBeVisible()` retries for the default 5 s expect timeout. So a reveal at around 6–9 s would probably still pass; only the "still hidden at 4.9 s" half is strict. Fix: call `pauseAt` after install, or assert with a very short timeout right after `runFor(100)`. This is reasoned from the API docs; a mutation run (delay set to 8 s) was blocked by the permission system, so it is not observed.
- AC-7: the `console.error` spy check proves little, since React 19 no longer warns on state updates after unmount. The `getTimerCount` 1 → 0 assertion is what covers the criterion.
- The AC-3/AC-5 pass depends partly on reading the code (the 5000 ms constant), not only on the tests.

## Things for a human to check

- The open "Decisions for a human" in the spec: the fixed 5 s, newest-first order, and the screen words (recommended answers were used).
- Whether to tighten the AC-3/AC-5 timing checks now or in a follow-up.
- Optional mutation check: in a scratch copy set `REVEAL_MS = 8000`, run `npm run e2e -- e2e/practice.spec.ts`, and see whether "the answer appears after 5 seconds" still passes.
- Appearance of the practice view (styling is minimal).
