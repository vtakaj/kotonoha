# Evidence: spec 039 A smaller, centred header and leaf B

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-16T14:37:37Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `leaf-body`, petiole and vein of leaf B inside `rotate(28 24 26)`; no `M24 9V3` | `src/Leaf.test.tsx` "leaf B" loops over all three states. For each one it checks the body's `d`, fill (state colour), stroke `palette.text`, width 2.4, and that the body's direct parent `G` has `rotate(28 24 26)`. It also checks the petiole `d` and stroke, the vein `d`, stroke, width 1.6 and opacity 0.45 inside that group, and that no `M24 9V3` remains. | met | Re-run passed ("passed leaf B"). The `verify.log` run passed 286 of 286. `src/Leaf.tsx` matches `design/kit.js` lines 22–25. |
| AC-2 | The face sits on leaf B with the given transform | "the face sits on leaf B" builds the matrix of the wrapper `G` and checks (24,28)→(24,29) and (34,28)→(32.2,29). It also checks the face paths and circles against the `FACE` table, which existed before this spec. | met | Re-run passed. The `Face` component is unchanged in the diff. |
| AC-3 | Size, view box, testIDs, labels and decorative form unchanged | `git diff origin/main...HEAD -- src/Leaf.test.tsx` only adds lines. The existing tests ("one shape, three colours", "the label names the state", "three faces", "size", "a decorative leaf") are unchanged. | met | They pass in the re-run and in `verify.log`. |
| AC-4 | Header centred, gap 8, leaf 30, name `fontSize` 24 | "the header is small and centred" checks `justifyContent` `center`, `gap` 8, a `leaf-mark` width of 30, `fontSize` 24, and `expectText('kotonoha','text','heavy')` for the colour and typeface. | met | Re-run passed. The `src/App.tsx` diff is limited to `styles.brand`, `appName` and the leaf size. |
| AC-5 | The four images are the prepared ones; background and `app.json` unchanged | `cmp` shows all four assets are byte-identical to `specs/assets/039/`. The test now compares with `specs/assets/039`, includes the monochrome image and no longer includes the background image. `git diff --name-only origin/main...HEAD -- assets/android-icon-background.png app.json` prints nothing. | met | Re-run of the test ("passed the icon images are the prepared ones") and `cmp` run by the verifier. |
| AC-6 | Earlier tests still pass; only the allowed test files change | The full suite passes (23 suites, 286 tests in `verify.log`). The only changed test files are `src/App.test.tsx`, `src/Leaf.test.tsx` and `src/appConfig.test.ts`. The only existing test that changed is "the icon images are the prepared ones". | met | Checked with `git diff --name-only origin/main...HEAD -- 'src/*.test.ts*'`, because the spec's own pathspec matches nothing (see Weak tests). The PR body does not exist yet, so "the PR lists each changed test with the reason" cannot be checked here. |
| AC-7 | Nothing else changes | The spec's `git diff --stat` over `leafState.ts`, `theme.ts`, `Practice.tsx`, `ui.tsx`, `Icon.tsx`, `storage`, `app.json`, `package*.json` and `docs` prints nothing. Check A of spec 013 prints nothing. | met | Both commands run by the verifier. |

## Files touched

- Changed: `assets/android-icon-foreground.png`, `assets/android-icon-monochrome.png`, `assets/icon.png`, `assets/splash-icon.png`, `src/App.tsx`, `src/App.test.tsx`, `src/Leaf.tsx`, `src/Leaf.test.tsx`, `src/appConfig.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: yes. `src/appConfig.test.ts` "the icon images are the prepared ones" now compares with `specs/assets/039/`, includes `android-icon-monochrome.png` and no longer compares `android-icon-background.png`, as AC-5 requires (still an exact `Buffer.equals` comparison). New tests: "leaf B" and "the face sits on leaf B" in `src/Leaf.test.tsx`, "the header is small and centred" in `src/App.test.tsx`. Verification settings are unchanged

## Screenshots

None. E2E is off the gate, and the spec asks for no screenshot.

## Verifier's findings

- Weak tests:
  - AC-6: the spec's command `git diff --name-only origin/main...HEAD -- 'src/**/*.test.ts*'` prints nothing even though three test files changed. Without `:(glob)`, the pathspec needs a subdirectory under `src/`, so this check can never fail for files directly in `src/`. The implementation itself is fine, as the corrected command shows.
  - AC-1 "leaf B": only the `transform` branch runs. The `rotation`/`origin` fallback branch has never run, which is harmless.
- Points that could not be checked from the evidence: whether the PR body lists each changed test with its reason (AC-6); the PR does not exist yet.
- Conditional instructions in the spec:
  - "Where the mock and a criterion differ, the pull request says where": no difference found. `src/Leaf.tsx` matches `design/kit.js`, and the header values (center, gap 8, 30/24) match `design/home.html` lines 9, 10 and 33.
  - "Copy the four PNG files as they are": all four are byte-identical (`cmp`).

## Things for a human to check

- The `human_check` items in the spec, on the simulator:
  - the home screen with leaves in all three states
  - the end screen of a practice
  - the app icon
  - the launch screen (remove and reinstall the app so the old icon does not stay)
  - the Decisions for a human
- When the PR is written, confirm the body lists each changed test with its reason (AC-6): `src/appConfig.test.ts` "the icon images are the prepared ones", plus the three new tests.

## Follow-ups

- Spec 039 AC-6 (and any later spec that copies it): the pathspec `'src/**/*.test.ts*'` does not match test files directly under `src/`, so the check always prints nothing. Use `'src/*.test.ts*'` or `':(glob)src/**/*.test.ts*'`.
