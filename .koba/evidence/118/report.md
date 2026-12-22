# Evidence: spec 118 このアプリについて: the privacy policy, the contact and the licenses

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`package.json`, `package-lock.json`: dependency manifests; the change adds `engines` and the script `licenses`, no dependency)
- koba version: v0.11.0
- Date and time: 2026-12-22T11:03:14Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Ran `git apply --check -R work-items/118-about-licenses.patch` and compared both patch-ids | met | The reverse check succeeds. Both commands print the patch-id `6d0ccac764340cc62aa2fe8190f9aade56b86a44`. `origin/main` is the local ref at `7283fea` (Merge PR #492), because `git fetch` failed with an access error. |
| AC-2 | The list is written again the same | `.koba/evidence/118/ac2.txt`, plus the verifier's own regeneration in a scratch folder | met | The evidence shows exit 0, an empty `git status --porcelain src/licenses.json`, and counts of 467 and 186 that match the array lengths. A copy of `scripts/licenses.mjs` run against the same lockfile and `node_modules` printed 467 packages, 186 texts and 57 without a file, and its output is byte-identical to `src/licenses.json` (checked with `cmp`). |
| AC-3 | A list behind the dependencies fails the tests | `.koba/evidence/118/ac3.txt` and the test source | met | The evidence shows the named test failing on `toEqual`, with `@babel/code-frame@7.29.17` missing. The test compares the full sorted key list with the lockfile. `src/licenses.json` is clean in `git status`, so the file was restored. The verifier did not repeat this check, because it means changing the working tree. |
| AC-4 | The new screen is reached and left as described | `.koba/evidence/118/ac4.txt` and the test source in `src/App.test.tsx` | met | "3 passed, 279 skipped". The tests check the testIDs, the role, the style (48 high, radius 24, border 2), the order (after `notice-note`, before `app-version`), `ScrollView` containment, the `openURL` calls with the exact URLs, back, and expand and collapse. |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Only the Scope files and `.koba/evidence/118/*`. The spec and the work item are already on main. |
| AC-6 | The checks pass, with six more tests | Re-ran `.koba/verify.sh` at HEAD; ran `npx jest` on a `git archive` of the merge-base `7283fea` | met | At HEAD: lint, type check and unit tests pass, 754 tests. Merge-base: 748 tests. 748 + 6 = 754. `verify.log` also shows 754 passed. |
| AC-7 | Node is required at 22.12 or later | Ran both `node -p` commands | met | Both print `>=22.12`. |

## Files touched

- Changed: `package.json`, `package-lock.json`, `src/App.test.tsx`, `src/Settings.tsx`
- Added: `scripts/licenses.mjs`, `src/About.tsx`, `src/licenses.json`, `src/licenses.test.ts`
- Changes not in the spec: no. `src/App.test.tsx` changes only by the extended import line plus the new `describe` block; `package-lock.json` only by `engines` in the root entry.
- Changes to tests or verification settings: no. `.koba/verify.sh`, `.koba/config.json`, the lint settings, the jest config and the tsconfig are unchanged; no existing test was removed or loosened.

## Screenshots

None. The spec asks for no screenshot (E2E is off the gate); the operator attaches simulator screenshots to the pull request (`human_check`).

## Verifier's findings

- Weak test: "the licenses list the packages; one pressed shows its text, pressed again hides it" expands only `licenses.packages[0]`. The branch for a package without a license file (57 packages, text 「このパッケージには、ライセンスのファイルがありません。」) is not tested.
- Weak test: `src/licenses.test.ts` › "each package has the license…" checks the texts only with `typeof === 'string'`, not against the files in `node_modules`. AC-2 covers this when run, but nothing in the gate does.
- Conditional instruction "if the patch does not apply, or `src/licenses.json` no longer agrees with `package-lock.json`, stop and write a record": the "proceed" branch applies. The patch reverse-applies and the patch-ids match (AC-1), the list regenerates identically (AC-2), and the `src/licenses.test.ts` tests pass. `.koba/log/` is empty, consistent with that.
- "Do not run `npm ci` or `npm install`": `node_modules` is dated before the first evidence commit of the run. Nothing shows a reinstall, but it cannot be fully proved.
- Evidence inconsistency: the committed `.koba/evidence/118/run.md` (commit `7bcf7f9`) describes the earlier stopped run (type error at `src/App.test.tsx(2254,12)`, AC-1, AC-5 and AC-6 unchecked). It no longer matches the code or `result.json` (ok: true, head `a527993`).
- Conflicts with the project's testing rules: none.

## Things for a human to check

- On the simulator, with screenshots attached to the pull request (spec `human_check`):
  - the settings with 「このアプリについて」 at the bottom, scrolled to the end
  - the screen このアプリについて
  - one license opened
- The points under "Decisions for a human" in the spec:
  - one settings row with a screen behind it
  - the settings scroll below the title
  - build tools are included in the list
  - 57 packages have no license file
  - the bundle grows by about 360 KB
  - no new dependency
  - Android's back button closes the settings from このアプリについて
  - the URLs point to the GitHub pages; the email address is not decided yet
- `package.json` and `package-lock.json` changed (`engines` and the script `licenses`); `result.json` marks them for review.

## Follow-ups

- `src/App.test.tsx`, "the licenses list the packages; one pressed shows its text, pressed again hides it": add a case that expands a package with `text: null` and checks the text 「このパッケージには、ライセンスのファイルがありません。」.
- `.koba/evidence/118/run.md`: the committed file describes the earlier stopped run (type error, AC-1, AC-5 and AC-6 unchecked) and contradicts the final `result.json`. It should be replaced with the summary of the passing run.
- Spec 118, AC-2: the wording says `.koba/setup.sh` installed `node_modules` "by `npm ci`", but `.koba/setup.sh` may instead clone them from the main folder with `cp -cR`. The criterion should name both ways.
