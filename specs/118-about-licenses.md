---
id: 118
title: このアプリについて: the privacy policy, the contact and the licenses, from the settings
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/118-about-licenses.md
irreversible: []
issues: [475, 478, 487]
human_check: [on the simulator, the settings with 「このアプリについて」 at the bottom and scrolled to the end, the screen このアプリについて, and one license opened (the operator attaches screenshots in a comment on the pull request), the points under Decisions for a human]
---

## Purpose

Preparation for the stores, decided by the owner on 2026-12-22. The licenses of the libraries the app is built with can be read in the app (#475), and the list follows the dependencies without being written by hand. Google Play needs a link to the privacy policy inside the app, and the contact is shown there too (#478; the pages are those of spec 117). The settings screen gains one row for them; it now scrolls below its title, so a small screen still reaches the last row. `package.json` also says which Node it needs (`>=22.12`, for `plist` 5 through `require`; #487).

## Scope

- In scope: `src/About.tsx` (new), `src/Settings.tsx`, `src/licenses.json` (new, generated), `src/licenses.test.ts` (new), `src/App.test.tsx`, `scripts/licenses.mjs` (new), `package.json` (the script `licenses` and `engines`), `package-lock.json` (`engines` of the root only)
- Out of scope: every other file; `src/App.tsx`; `docs/`; `e2e/`

## The change

The change is exactly what `work-items/118-about-licenses.patch` makes: apply it with `git apply work-items/118-about-licenses.patch` and change nothing else. Do not run `npm ci` or `npm install` (#483). If the patch does not apply, or `src/licenses.json` no longer agrees with `package-lock.json` (AC-2 leaves a difference, or the tests of `src/licenses.test.ts` fail: another change of dependencies came first, or `node_modules` was not installed from the lockfile), stop and write a record instead of changing it. In words:

1. **The list** (`scripts/licenses.mjs`, `npm run licenses`): every package of `package-lock.json` that is neither dev nor optional, once per name and version, with the license of the lockfile and the text of its `LICENSE`/`LICENCE`/`COPYING` file; the same text is kept once. Written to `src/licenses.json` (467 packages and 186 texts when the patch was made).
2. **The settings** (`src/Settings.tsx`): below the title, the screen is a `ScrollView` (`settings-scroll`); a row 「このアプリについて」 (`about-button`, 48 high, round, with the 2-point border of what is tapped) comes just above the version.
3. **このアプリについて** (`src/About.tsx`): a title with 戻る (`about-back`), which returns to the settings; two rows that open the privacy policy and the support page of spec 117 (`about-privacy`, `about-support`, role `link`, `Linking.openURL`); the heading 「ライセンス」, one line of explanation, and a list (`license-list`) of `名前 版` with the license under it; a package pressed shows its text below (`license-text`), pressed again hides it.
4. **Node**: `"engines": { "node": ">=22.12" }` in `package.json` and in the root of `package-lock.json`.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/118-about-licenses.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src scripts package.json package-lock.json \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/118-about-licenses.patch` |
| AC-2 | The list is written again the same | With the `node_modules` that `.koba/setup.sh` installed from `package-lock.json` by `npm ci` (not reinstalled by the run), `npm run licenses` exits 0, and afterwards `git status --porcelain src/licenses.json` prints nothing. The counts it prints equal the lengths of `packages` and `texts` in `src/licenses.json`. Record the output in `.koba/evidence/118/ac2.txt` |
| AC-3 | A list behind the dependencies fails the tests | In the working tree, remove the first entry of `packages` in `src/licenses.json` (for example with `node -e` that reads, drops `packages[0]` and writes the file back) and run `npx jest src/licenses.test.ts`; record the output in `.koba/evidence/118/ac3.txt`; it must show "the license list has every package of package-lock.json that is neither dev nor optional, once each" failing. Then `git checkout src/licenses.json` |
| AC-4 | The new screen is reached and left as described | `npx jest src/App.test.tsx -t "このアプリについて"` passes its 3 tests; record the output in `.koba/evidence/118/ac4.txt` |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/118-about-licenses.md`, `work-items/118-about-licenses.md`, `work-items/118-about-licenses.patch`, and files under `.koba/evidence/118/` |
| AC-6 | The checks pass, with six more tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the total on `git merge-base origin/main HEAD` plus 6 |
| AC-7 | Node is required at 22.12 or later | `node -p "require('./package.json').engines.node"` and `node -p "require('./package-lock.json').packages[''].engines.node"` each print `>=22.12` |

New tests (6):
  - `src/licenses.test.ts` › "the license list has every package of package-lock.json that is neither dev nor optional, once each"
  - `src/licenses.test.ts` › "each package has the license of package-lock.json, and its text, if any, is in the texts"
  - `src/licenses.test.ts` › "the packages are in the order of their names"
  - `src/App.test.tsx` › "このアプリについて (#475, #478) › the settings have a row for it, just above the version"
  - `src/App.test.tsx` › "このアプリについて (#475, #478) › it opens the privacy policy and the support page, and back returns to the settings"
  - `src/App.test.tsx` › "このアプリについて (#475, #478) › the licenses list the packages; one pressed shows its text, pressed again hides it"

Existing tests that change (0). The existing tests of the settings pass unchanged with the `ScrollView`.

(A prototype was made on main after spec 116: lint, the type check and `npx jest` (754 tests) pass. On the simulator, the settings show the row and scroll with the title fixed, このアプリについて shows the two rows and the list, and a license opens.)

## Decisions for a human

- **One row in the settings, a screen behind it**, rather than three rows: the settings did not scroll and had little room left.
- **The settings scroll below the title.** Before, a small screen or large text could push the last rows off the screen.
- **What is listed** is every package of the lockfile that is neither dev nor optional. It includes build tools that do not end up in the app (Babel, Metro and so on): more than needed, but nothing is left out. Optional packages are left out because they are the build tools' binaries for one platform and are not installed everywhere.
- **57 packages have no license file** (mostly `@react-native/*`, published without one); they show the license of `package.json` and say that there is no file.
- **`src/licenses.json` is about 360 KB** and goes into the app's bundle.
- **No new dependency**: a script of about 40 lines instead of a package such as `license-checker` (posted on #475).
- **Android's back button** on このアプリについて closes the settings as before, not only this screen. No test pins this; it can be changed later if it feels wrong.
- **The URLs** are the Japanese pages on GitHub; the email address of #478 is not decided yet.
