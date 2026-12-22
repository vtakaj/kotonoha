# Evidence: spec 120 a draft of the store listing text

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review: false` in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-22T12:12:51.651Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Re-ran `git apply --check -R work-items/120-store-listing.patch` and both `git patch-id --stable` commands | met | The reverse check passes. Both patch ids are `9558cc8a5e579abeae4de645e824aab6b32274ed`. |
| AC-2 | Every field fits its limit | Saved the spec's script to the session scratchpad as `limits.mjs`, ran it on both pages, compared with `ac2.txt` | met | It exits 0 and prints 6 lines per file, all `ok`. The counts match the evidence and the spec's figures (for example ja 94/100 bytes, en 29/30). |
| AC-3 | The features the text names are in the app | Read `ac3.txt`, re-ran a few of the greps, read both descriptions | met | Every grep the spec lists prints at least one line: `DELAY_CHOICES`, all 14 labels, `answerDelayFor`, `isDue`, `expo-share-intent`, `practisedToday`. The checks are loose (see findings). |
| AC-4 | The pages link to each other and to the existing pages | Re-ran both `grep -c` commands, listed the 6 linked docs, extracted the links | met | Each count is 1 and all 6 files exist. Both pages link to their privacy-policy and store-privacy pages with relative links. The support page is linked by an absolute GitHub URL inside the description. |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` and `git status` | met | The diff is only `docs/store-listing.ja.md` and `docs/store-listing.md`. The spec, work item and patch are already on main (#499). The only untracked folder is `.koba/evidence/120/`. |
| AC-6 | The checks pass | Read `verify.log` and `result.json` | met | Lint, type check and unit tests ran (45 suites, 758 tests passed); E2E was skipped, which is allowed because it is off the gate. `result.json` has `ok: true`, `exit_code: 0`, and its head `9190912` is the current HEAD. No code or tests changed. |
| AC-7 | The data paragraph says what the privacy policy says | Read `ac7.txt` and both full pages for any other statement about data | met | All 4 greps print lines, and `端末の中だけに保存` is found in both files. Outside 「データについて」 / "Your data", the listing says nothing more about data. |

## Files touched

- Added: `docs/store-listing.ja.md`, `docs/store-listing.md`
- Changes not in the spec: no (the commit is exactly the patch)
- Changes to tests or verification settings: no

## Screenshots

None (documents only; the spec asks for none).

## Verifier's findings

- **AC-3 only checks that a word exists somewhere in `src`.**
  - `聞く` matches the button in `Challenge.tsx`, but also a comment in `Practice.tsx`.
  - `型を練習する` only matches as part of the accessibility labels `すべての型を練習する` and `${s.name}の型を練習する`.
  - A match proves the word is in the code, not that the feature works as the text says.
  - Some claims are not checked at all: 「もう一度だけ言い直せます」 / "say it once more", and the home screen showing the number of phrases. A `言い直した` button exists in `src/Practice.tsx`, but nothing checks the "only once" part.
- **AC-7 checks the Japanese only.** Nothing checks that the English "Your data" paragraph matches `docs/privacy-policy.md`; it is left to the human check. "Says nothing else about data" has no automated check either; the verifier confirmed it by reading both pages.
- Conditional instruction "If the patch does not apply, stop and write a record": the patch applied (the reverse check succeeds and the patch ids are identical), so no record was needed. There is no `.koba/log/` folder, which fits that branch.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- From the spec's `human_check`:
  - that the data paragraph (「データについて」, "Your data") says no more than the privacy policy;
  - the wording of every field in `docs/store-listing.ja.md` and `docs/store-listing.md` (published to the stores);
  - that the English says what the Japanese says;
  - the points under Decisions for a human.
- `docs/store-listing.ja.md` line 58 says 「学習時間」. The app's screen label is 「勉強時間」 (`src/App.tsx:1307`, `:1478`). Decide whether the listing should use the screen's word.
- The descriptions use 「■ できること」 and 「■ データについて」 as headings. The pages themselves quote Google Play's advice against symbols used for emphasis, so decide whether these are acceptable in the Play description.

## Follow-ups

None
