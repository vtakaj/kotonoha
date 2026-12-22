# Evidence: spec 119 the license texts are joined into paragraphs

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-22T11:26:21Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/119-license-text.patch`, and the patch-id of the branch's `src` diff against the patch file's | met | The reverse check succeeded. Both patch-ids are `49797c04ec01dcdca25aaee0eff45f8ee9038ba6`. `origin/main` is 9d72bd0, also the merge base; it was compared against the local `origin/main`, because the sandbox proxy refused SSH for a fetch |
| AC-2 | Joining changes only spaces and line breaks | `.koba/evidence/119/ac2.txt`, the test file, and a re-run of the tests | met | ac2.txt shows "Tests: 4 passed, 4 total". `src/licenseText.test.ts` has exactly the 4 tests named in the spec. The third test loops over every entry of `licenses.texts` and compares `words(reflow(text))` with `words(text)` using `toEqual`. The re-run also passed |
| AC-3 | The test of the joining fails without it | `.koba/evidence/119/ac3.txt` and `git status` | met | With `reflow` returning its argument unchanged, ac3.txt shows "the lines of a paragraph are joined, and the blank lines between paragraphs stay" failing, with a diff against the expected text. The "centred titles" test also fails (2 failed, 2 passed). `git status` is clean apart from the evidence folder, so `src/licenseText.ts` was restored |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | It prints only `src/About.tsx`, `src/App.test.tsx`, `src/licenseText.test.ts` and `src/licenseText.ts`, all in Scope |
| AC-5 | The checks pass, with four more tests | `.koba/evidence/119/verify.log` and the diff of the test files | met | verify.log shows lint, the type check and the unit tests ran, ending "Tests: 758 passed, 758 total". The base total is not in the evidence; from the diff (a new file with 4 tests, one changed `expect` line in `src/App.test.tsx`) it is 754, and 754 + 4 = 758 |

## Files touched

- `src/About.tsx` (changed)
- `src/App.test.tsx` (changed)
- `src/licenseText.ts` (added)
- `src/licenseText.test.ts` (added)
- Changes not in the spec: no. `src/licenses.json` and `scripts/licenses.mjs` are unchanged
- Changes to tests or verification settings: tests yes, as the spec says (4 new tests; the existing licenses test in `src/App.test.tsx` expects the joined text). No change to `.koba/`, `package.json`, `package-lock.json`, the lint settings, `tsconfig.json` or the Jest config

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot in the evidence).

## Verifier's findings

- Weak tests: the licenses test in `src/App.test.tsx` and test 4 in `src/licenseText.test.ts` compute their expected value with `reflow(...)`, the function under test. They show only that the screen and `licenseText` are wired to `reflow`; its correctness is covered by tests 1 and 2, which compare against fixed strings. Minor
- Weak tests: test 3 checks that no line is added (`<=`), but not that any lines are joined in the real license texts. Joining is shown only on the made-up texts of tests 1 and 2; ac3.txt confirms test 3 still passes when `reflow` returns its input unchanged
- Conditional instruction "If the patch does not apply, stop and write a record": the patch applied. AC-1 shows the same patch-id, and `.koba/log/` does not exist, so no record was needed
- Conditional instruction "Do not run `npm ci` or `npm install`": cannot be verified from the evidence. Neither `package.json` nor `package-lock.json` changed on the branch
- Conflicts with the project's testing rules: none found (no E2E or screenshot asked for, the screen's text is checked in unit tests, no test depends on time, the one changed existing test is named in the spec, test 4's guard throws rather than skips)

## Things for a human to check

- `human_check`: on the simulator, open one license in このアプリについて and check that its paragraphs run to the edge of the screen. The operator attaches the screenshot in a comment on the pull request. Nothing in the evidence folder covers this
- Texts laid out in other ways (tables, ASCII art) may join badly. The spec accepts this under "Decisions for a human"; test 3 shows no word is lost

## Follow-ups

- `src/licenseText.test.ts`, test 3: it passes even when `reflow` returns its input unchanged (seen in `.koba/evidence/119/ac3.txt`). Add a check that at least one real text in `src/licenses.json` comes out with fewer lines, so that joining is shown on real data.
