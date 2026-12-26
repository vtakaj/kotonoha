# Evidence: spec 156 the app icon and the launch screen in deep green with the off-white leaf

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`app.json` changed: rule `app.json` in result.json; the splash and adaptive icon background colours change)
- koba version: v0.11.0-19-gb14cf64
- Date and time: 2026-12-26T15:19:04Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Reverse apply check and patch-id comparison | met | Re-run by the verifier: `git apply --check -R` succeeds; the patch file and `git diff --binary origin/main...HEAD -- app.json assets src` give the same id `7f30245a353c754755fba31657b6f3e3b2dbdfd8`, the id in the spec. `ac1.txt` agrees |
| AC-2 | The four tests of the list pass | The four tests, selected with `-t`, against the spec's list | met | `ac2.txt`: `Tests: 8 skipped, 4 passed, 12 total` (the 8 skipped are the other tests of the file, left out by `-t`); re-run gave the same. The tests compare exact values: `#1F5A44`, equality with `palette.accent`, and the bytes of all five images against `specs/assets/156/`, the background included |
| AC-3 | The four tests fail with main's colours and images, pass when the change is put back | Failing run with main's files, then the restored run | met | `ac3.txt`: the four names on `●` lines, `4 failed`, then the AC-1 id, then `4 passed` with no `●` line. `ac3-full.txt` shows the expected reasons (colour diffs, image diff, `Expected "#1F5A44" / Received "#FFD84D"`). Working tree clean apart from the evidence; no `.bak/` |
| AC-4 | The images have the sizes of the table | Size and alpha of each image | met | `ac4.txt` matches the table on every value; re-run of `sips` gave the same |
| AC-5 | Only the files in Scope change | Changed files and the stat of the protected paths | met | `ac5.txt`: exactly the 7 files in Scope; the stat of `src/theme.ts src/Leaf.tsx docs store-listing design e2e package.json package-lock.json` prints nothing (re-run by the verifier) |
| AC-6 | The checks pass, with as many tests as before | `verify.log` and the test count at the merge-base | met | `verify.log`: lint, type check and unit tests pass, `Tests: 923 passed, 923 total`; `ac6.txt`: 923 at the merge-base `c0687cb`. Equal. The spec's figure of 921 is out of date |

## Files touched

- Changed: `app.json`, `assets/icon.png`, `assets/splash-icon.png`, `assets/android-icon-foreground.png`, `assets/android-icon-background.png`, `assets/android-icon-monochrome.png`, `src/appConfig.test.ts`
- Changes not in the spec: no (the five images are byte-identical to `specs/assets/156/`; `app.json` changes only the two colours)
- Changes to tests or verification settings: yes, to tests only, as the spec lists: one test renamed ("the launch screen is the leaf on the deep green of the icon") and three changed in `src/appConfig.test.ts`; the `palette.accent` check is back and `android-icon-background.png` is added to the byte comparison. No change to `.koba/`, lint or jest settings, or `package.json`

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none that matter. The byte comparison proves the images are the prepared ones, not how they look; the spec hands that to the human check
- Points that could not be checked from the evidence: how the icon and the launch screen look on a device (human check). The verifier looked at `assets/icon.png`: an off-white leaf with a deep green face and faint vein on deep green, with a gold bar with round ends under it, as the spec describes
- Conditional instructions in the spec: "if the patch does not apply, stop and write a record" — the patch applied (AC-1's reverse check and matching patch-id), so no record was written; `.koba/log/` does not exist
- AC-6: the spec says 921 tests on both sides, but both runs counted 923. The criterion is relative to the merge-base (923 = 923), so this does not block; the 921 figure is stale, most likely because work merged after the spec added tests

## Things for a human to check

- On the iOS simulator, after the app is removed and installed again:
  1. The app icon on the home screen and at a small size (Settings or Spotlight): an off-white leaf with its face on deep green and a short gold bar under it, the leaf and the bar told apart at the small size
  2. The launch screen: the same leaf and bar on the same deep green as the icon, and whether the change from that deep green to the warm off-white of home is acceptable
  3. If an Android emulator is at hand: the adaptive icon in a round and a squircle mask with nothing cut off, and the themed (monochrome) icon
  4. Whether the choices in the spec's "Decisions for a human" are acceptable: the face kept, no dark outline, the gold bar and its size, gold on deep green at 2.55:1, the launch screen on deep green
- `app.json` changed (the splash `backgroundColor` and `android.adaptiveIcon.backgroundColor` go to `#1F5A44`), which is why human approval is required
- The spec's AC-6 says 921 tests; both the merge-base and the branch count 923 (equal, so the criterion is met; the figure in the spec is stale)

## Follow-ups

- None
