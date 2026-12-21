# Evidence: spec 102 the system typeface in two weights, without M PLUS Rounded 1c

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (risk in result.json: `app.json`, `package.json`, `package-lock.json` changed; the app needs a new build)
- koba version: v0.11.0
- Date and time: 2026-12-21T23:24:28Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/102-system-font.patch`; the patch reverse-applied to HEAD in a temporary index | met | The check succeeds. After the reverse-apply the tree is `036c463…`, the same as `origin/main^{tree}`: the branch is exactly the patch |
| AC-2 | No font file, package or name is left | The `git grep` command of the spec | met | It prints nothing (rc=1). The only hit outside the exclusions is `src/appConfig.test.ts:31`, which checks the name is absent, as the spec expects |
| AC-3 | No text sets a typeface | `git grep -n "fontFamily:" -- src` | met | It prints nothing (rc=1) |
| AC-4 | The system typeface in two weights | `src/theme.test.ts` › "the system typeface in two weights, with no font file", read and run with `-t` | met | It checks `toEqual({ body: { fontWeight: '400' }, heavy: { fontWeight: '700' } })`; 1 passed. `verify.log`: 658/658 passed, none skipped |
| AC-5 | The test of every text catches a text that sets its own typeface | `ac5-mutation-jest.txt`; `git status` | met | The output shows "every text has a palette colour and the typeface" failing at `src/lookHelpers.testutil.ts:136`, `expect(s.fontFamily).toBeUndefined()`, `Received: "System"`. The working tree is clean (reverted) |
| AC-6 | The app config bundles no font | `src/appConfig.test.ts` › "app.json" › "no font is bundled: no font package and no expo-font plugin", read and run with `-t` | met | 1 passed. It checks no `@expo-google-fonts/*` dependency, no `expo-font` plugin, and no `m-plus-rounded` / `zen-maru-gothic` in `app.json` |
| AC-7 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | 23 files, all in Scope. The spec and work item are already on main |
| AC-8 | The checks pass, with the same number of tests | `verify.log`, `result.json`, a re-run of `.koba/verify.sh`, `npx jest` on a copy of the merge-base | met | Lint, type check and unit tests pass; Tests 658/658 on HEAD and 658/658 on the merge-base `b6e2eb9` |

## Files touched

- Changed: `app.json`, `design/kit.css`, `package-lock.json`, `package.json`, `src/App.test.tsx`, `src/App.tsx`, `src/Challenge.test.tsx`, `src/Challenge.tsx`, `src/ContinueIt.test.tsx`, `src/ContinueIt.tsx`, `src/PhraseSets.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`, `src/SceneSay.test.tsx`, `src/SceneSay.tsx`, `src/SetContents.tsx`, `src/Settings.tsx`, `src/appConfig.test.ts`, `src/lookHelpers.testutil.ts`, `src/textStyles.ts`, `src/theme.test.ts`, `src/theme.ts`, `src/ui.tsx`
- Added (evidence): `.koba/evidence/102/ac5-mutation-jest.txt`
- Changes not in the spec: no (the diff is exactly the patch, confirmed by the tree hash)
- Changes to tests or verification settings: tests yes, only those the spec names (a check of `fontFamily` now reads `fontWeight` and requires `fontFamily` undefined; "two typefaces" and the font package test replaced one for one; count stays 658, no `.skip` / `.only`). Verification settings: no

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test: `src/appConfig.test.ts` › "no font is bundled…" only rejects dependencies starting with `@expo-google-fonts/`; a font package from another scope would pass. Minor, since AC-2's grep and the plugin check cover this change.
- AC-5's evidence shows the failure caught by `expectText` (line 136, called from `App.test.tsx:1136`), not by the new `fontFamily` check inside `expectEveryTextThemed` (line ~123). The criterion still holds, since it accepts any `toBeUndefined()` line in that file.
- `ac5-mutation-jest.txt` does not record the commit it was run against; accepted because the working tree is clean and HEAD equals the patch.
- Conditional instructions in the spec: none, apart from "revert" in AC-5, which was done (clean working tree).

## Things for a human to check

- From `human_check`: build the app again (`app.json` and `package.json` changed), then look at home, practice and フレーズ集 on a real iPhone and a real Android phone, in the system typeface. Android has never been checked; the prototype was only seen on the iOS simulator.
- `result.json` asks for human review because `app.json`, `package.json` and `package-lock.json` changed.

## Follow-ups

- AC-5 evidence (`.koba/evidence/102/ac5-mutation-jest.txt`) shows the mutation caught by `expectText`, not by `expectEveryTextThemed`. A mutation on a text that `expectEveryTextThemed` walks over, and that no `expectText` call covers, would show that its new `fontFamily` check works on its own (`src/lookHelpers.testutil.ts`).
- `src/appConfig.test.ts` › "no font is bundled…" only rejects `@expo-google-fonts/*` dependencies. It could also reject other font packages, or `.ttf`/`.otf` paths in `app.json`.
