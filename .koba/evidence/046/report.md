# Evidence: spec 046 Listen on iPhone does not pick a novelty voice

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-18T03:11:04.896Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | A novelty voice listed before an ordinary `en-US` voice is not chosen | Test "a novelty voice is not chosen": mocks Bubbles (en-US, Default) then Samantha (en-US, Default); checks the full call `['Thank you.', { language: 'en-US', voice: samantha }]` | met | Without the filter `list[0]` would be Bubbles, so the test would fail. Re-run of `src/speech.test.ts`: 18 passed; verify.log 346/346 |
| AC-2 | An Eloquence voice listed before an ordinary `en-US` voice is not chosen | Test "an Eloquence voice is not chosen": mocks `com.apple.eloquence.en-US.Eddy` before Samantha, expects Samantha | met | Exact value checked; passed on re-run |
| AC-3 | A left-out voice is not chosen even when `Enhanced` | Test "a left-out voice is not chosen even when Enhanced": Whisper (en-US, Enhanced) and Samantha (en-US, Default), expects Samantha | met | Without the filter Enhanced Whisper would win; passed |
| AC-3b | The fallback to another English voice also leaves voices out | Test "the fallback to another English voice leaves voices out": Bubbles (en-US), Reed (Eloquence, en-GB), Daniel (en-GB), expects Daniel | met | If the filter covered only the en-US step, Reed would be picked; passed |
| AC-4 | Only left-out English voices: no `voice` key, list asked again | Test "only left-out English voices are like no English voice": the four voices of the spec, speaks twice, checks call 1 equals `{ language: 'en-US' }`, both calls have only `language`, `getAvailableVoicesAsync` called 2 times | met | Matches the criterion, including that nothing is kept; passed |
| AC-5 | Existing tests unchanged | `git diff origin/main...HEAD -- src/speech.test.ts \| grep '^-'` prints only `--- a/src/speech.test.ts`; origin/main has 13 tests, HEAD 18 | met | Full suite passes in verify.log; no `.skip` or `.only` |
| AC-6 | `expo-speech` used only in `src/speech.ts` | Test "only the speech module uses the library" unchanged and passing | met | Verifier's re-run; verify.log |
| AC-7 | Decision 005 updated in both languages | Diff of `docs/decisions` read: item 4 gains the spec 046 sentence, item 5 covers the silent switch, both "Not confirmed" lines (build 3, silent switch) removed, Status names spec 046 and the owner's decision of 2026-12-18. Eight grep counts: 1, 1, 1, 0 (English) and 1, 1, 1, 0 (Japanese) | met | Verifier's own grep runs |
| AC-8 | Nothing else changes | `git diff --name-only origin/main...HEAD -- src docs app.json package.json package-lock.json e2e` prints exactly the 4 expected files | met | Verifier's run; matches `changed_files` in result.json |
| AC-9 | The checks pass | verify.log: lint, type check, unit tests (25 suites, 346 tests) pass; E2E skipped per project rule; result.json `ok: true`, `exit_code: 0`, `head` = HEAD (099238f), `uncommitted: []` | met | verify.log, result.json; verifier re-ran `npm run lint` and `npm run typecheck` |

## Files touched

- Changed: `docs/decisions/005-read-aloud.ja.md`, `docs/decisions/005-read-aloud.md`, `src/speech.test.ts`, `src/speech.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: no (five tests added to `src/speech.test.ts`; no existing test changed; `.koba/verify.sh`, `.koba/config.json` and lint settings untouched)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none that affects a verdict. Every new test checks an exact expected value, and each would fail without the filter in `src/speech.ts`
- Points that could not be checked from the evidence: none
- Conditional instructions in the spec: none. "After the merge" (a separate pull request to raise the build number) is post-merge work
- Conflicts with the project's testing rules: none. All criteria are checked by unit tests or greps; no E2E flow, screenshot, or timing assertion

## Things for a human to check

- Per `human_check`: after the build-number pull request, the owner listens to 「聞く」 on their iPhone in the TestFlight build, confirms the English voice sounds natural, and says so on that pull request. Before the merge, nothing needs a human

## Follow-ups

- None
