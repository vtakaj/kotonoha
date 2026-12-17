# Work item 043: Test follow-ups, part 1 (files that specs 041 and 042 do not touch)

## Request

The owner asked to clear the open issues. The verifier's follow-ups of specs 028 to 040 are open as `koba-follow-up` issues. Most are small points that make an existing test check more, or check the right thing.

## What we know

- Specs 041 and 042 are being implemented and change `src/App.test.tsx`, `src/App.tsx`, `src/Icon.tsx` and probably `src/Icon.test.tsx`. Follow-ups in those files wait for a part 2 after both are merged, so that two runs do not change the same file.
- Some follow-ups are already done or no longer apply:
  - #122: spec 031 made the launch screen the ground colour, so the test "the launch screen is the leaf on the ground colour" is true to its name again.
  - #119, second point (the time bar during the hints): the test "the time bar keeps its place" asserts `time-left` opacity 0 at 2000, 2240 and 2960 ms.
- #171: the pathspec `'src/**/*.test.ts*'` used in the "existing tests are not changed" criteria of specs 039 to 042 matches no test file directly under `src/` (`git ls-files -- 'src/**/*.test.ts*'` lists none of the 15; `':(glob)src/**/*.test.ts*'` lists them).

## Decisions

1. One spec takes the follow-ups whose files no running spec changes: `src/appConfig.test.ts`, `src/storage/*.test.ts`, `src/storage/testDatabase.ts`, `src/speech.test.ts`, `src/practiceSelection.test.ts`, `src/Practice.test.tsx`, two E2E flows, and two rules in `CLAUDE.md` (#171, #174).
2. #115 (run the Gradle build inside a unit test) is not done: it needs the Android SDK in CI, and the signing was checked by uploading to Google Play.
3. #143, second point (listen for `unhandledRejection` on `process`) is not done: Jest gives each test file its own `process` object, and whether a rejection in the module reaches a listener there is not certain, so the test could pass while checking nothing.
4. E2E points that need a flow run (#119 third point, #164 fifth point) move to #86, which holds the E2E points until the flows run again.
