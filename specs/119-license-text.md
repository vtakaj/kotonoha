---
id: 119
title: The license texts are joined into paragraphs, and a package without a file is tested
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/119-license-text.md
irreversible: []
issues: [495]
human_check: [on the simulator, one license opened in このアプリについて, its paragraphs running to the edge of the screen (the operator attaches a screenshot in a comment on the pull request)]
---

## Purpose

Follow-up of spec 118 (#495). A license file breaks its lines at about 80 columns; on the phone those breaks fall in the middle of the screen's own wrapping, so every line ends early (seen on the simulator, PR #494). The text shown is now joined into paragraphs. The verifier also found that no test shows the line for a package without a license file (57 packages); a test now does.

## Scope

- In scope: `src/licenseText.ts` (new), `src/licenseText.test.ts` (new), `src/About.tsx`, `src/App.test.tsx`
- Out of scope: every other file; `src/licenses.json` and `scripts/licenses.mjs` (the list keeps the files as they are; only the display joins the lines)

## The change

The change is exactly what `work-items/119-license-text.patch` makes: apply it with `git apply work-items/119-license-text.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`reflow(text)`** (`src/licenseText.ts`): a line is joined to the one before it, with one space, when both have text, it does not start with a list mark (`-`, `*`, `•`, `1.`, `1)`, `(a)`), and it is indented as much as the line before it, or more when that line was indented too (the rest of a list item). Blank lines, centred titles and list items stay on lines of their own. `\r\n` is read as `\n`.
2. **`licenseText(index, texts)`**: the text a pressed package shows: 「このパッケージには、ライセンスのファイルがありません。」 for `null`, otherwise the text joined by `reflow`. `src/About.tsx` shows it in place of the expression it had.
3. **Tests**: `src/licenseText.test.ts` (4 new); in `src/App.test.tsx` the existing test of the licenses expects the joined text.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/119-license-text.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/119-license-text.patch` |
| AC-2 | Joining changes only spaces and line breaks | `npx jest src/licenseText.test.ts` passes its 4 tests; record the output in `.koba/evidence/119/ac2.txt`. The third test runs over every text of `src/licenses.json` and compares them word by word |
| AC-3 | The test of the joining fails without it | In the working tree, make `reflow` return its argument unchanged (`return text;` as its first line) and run `npx jest src/licenseText.test.ts`; record the output in `.koba/evidence/119/ac3.txt`; it must show "the lines of a paragraph are joined, and the blank lines between paragraphs stay" failing. Then `git checkout src/licenseText.ts` |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/119-license-text.md`, `work-items/119-license-text.md`, `work-items/119-license-text.patch`, and files under `.koba/evidence/119/` |
| AC-5 | The checks pass, with four more tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the total on `git merge-base origin/main HEAD` plus 4 |

New tests (4):
  - `src/licenseText.test.ts` › "the lines of a paragraph are joined, and the blank lines between paragraphs stay"
  - `src/licenseText.test.ts` › "centred titles and list items stay on their own lines; the rest of an item joins it"
  - `src/licenseText.test.ts` › "in every license text of the list, only spaces and line breaks change, and no line is added"
  - `src/licenseText.test.ts` › "a package without a license file says so; one with a file shows it joined"

Existing tests that change (1):
  - `src/App.test.tsx` › "このアプリについて (#475, #478) › the licenses list the packages; one pressed shows its text, pressed again hides it": the text expected is `reflow` of the file.

(A prototype was made on main after spec 118: lint, the type check and `npx jest` (758 tests) pass. On the simulator, the MIT license of the first package shows three paragraphs that run to the edge of the screen.)

## Decisions for a human

- **The display joins the lines; `src/licenses.json` keeps the files as they are**, so the list still matches the files and spec 118's check of it is unchanged.
- **The case of a package without a file is tested through `licenseText`, not by pressing its row**: the row is the 110th of the list, and the list draws rows only as it is scrolled on a real screen; scrolling in the tests did not draw it.
- Texts laid out in some other way (tables, ASCII art) may join badly; the third test shows that no word is lost or changed.
