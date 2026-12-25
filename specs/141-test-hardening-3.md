---
id: 141
title: Tests only — the test follow-ups of specs 139 and 140
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/141-test-hardening-3.md
irreversible: []
issues: [579, 582]
human_check: []
---

## Purpose

The verifier left test points on specs 139 and 140 (#579, #582): four places where the tests of spec 139 do not check what its table requires, and a helper `placeIn` copied into four test files. This spec fixes the tests and moves the helper into `src/lookHelpers.testutil.ts`. Nothing the app does changes.

Refs #579, #582.

## Before this spec

**Spec 140 must be done (merged into main) first.** The patch was made on top of it.

## Scope

- In scope: `src/App.test.tsx`, `src/Challenge.test.tsx`, `src/ContinueIt.test.tsx`, `src/Practice.test.tsx`, `src/SceneSay.test.tsx`, `src/lookHelpers.testutil.ts`
- Out of scope: every other file, including all app code and data, `e2e/`, `docs/`. No new dependency

## The change

The change is exactly what `work-items/141-test-hardening-3.patch` makes: apply it with `git apply work-items/141-test-hardening-3.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it.

No test is renamed or removed.

Added test (1), in `src/App.test.tsx`:

| Test | What it checks | Issue |
|---|---|---|
| "the titles 意味を足す, フレーズを直す and, on both steps, まとめて足す stop at MAX_FONT_SCALE (spec 141)" | the cap on the other titles of `BackTop` | #579 (2) |

Changed existing tests, with new checks (3):

| File | Test | What changes | Issue |
|---|---|---|---|
| `src/App.test.tsx` | "on フレーズ集, the title, the filters, the tags and つくる stop at MAX_FONT_SCALE, and so does the title of a screen opened over it; the names and sizes of the sets do not (spec 139)" | opens the sheet of a new set, checks the cap on every tag choice and on 新しいタグ, and closes it with やめる | #579 (1) |
| `src/App.test.tsx` | "on home, the app name, the title, date and first words of 今日のひとこと目, 練習する, the names of the tiles, the heading and the chips of the scenes, この7日間 and the tab names stop at MAX_FONT_SCALE (spec 139)" | exactly 5 scene chips are found before their caps are checked | #579 (3) |
| `src/Practice.test.tsx` | "on a step of 続きを言う or 場面で言う the label stops at MAX_FONT_SCALE, and the prompt and the examples do not; on the end, the marks of the phrases stop and the phrases do not (spec 139)" | the label checked before was 続きを言う only; now goes on to the next step, and checks the words and the cap of 場面で言う | #579 (4) |

Changed existing tests, with the same checks (5): their own copy of `placeIn` and of its `Node` type is gone, and they use `placeIn` and `TreeNode` of `src/lookHelpers.testutil.ts` (#582).

| File | Test |
|---|---|
| `src/Challenge.test.tsx` | "the heading, the card and 聞く scroll; 残り and やめる stay above them and the marks below; the end has no scroll (spec 140)" |
| `src/ContinueIt.test.tsx` | "the card and the examples scroll; 残り and やめる stay above them and the marks below; the end has no scroll (spec 140)" |
| `src/SceneSay.test.tsx` | "the card and the examples scroll; 残り and やめる stay above them and the marks below; the end has no scroll (spec 140)" |
| `src/Practice.test.tsx` | "on a card the chip, the sentence, the answer and 聞く scroll; the pill, やめる, 答えを見る and the marks stay (spec 140)" |
| `src/Practice.test.tsx` | "on the pattern card and on a step of 続きを言う or 場面で言う the middle scrolls too; 残り, やめる, the bar and the marks stay (spec 140)" |

The body of `placeIn` and its comment are moved as they are.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/141-test-hardening-3.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/141-test-hardening-3.patch` (`74ca470774c8eced05a4c24adcbfef943a4e16ca` when this spec was written) |
| AC-2 | The changed tests pass | `npx jest src/App.test.tsx src/Challenge.test.tsx src/ContinueIt.test.tsx src/Practice.test.tsx src/SceneSay.test.tsx` exits 0; record its `Tests:` line in `.koba/evidence/141/ac2.txt` |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/141-test-hardening-3.md`, `work-items/141-test-hardening-3.md`, `work-items/141-test-hardening-3.patch`, and files under `.koba/evidence/141/` |
| AC-4 | The changed tests catch a broken app | The steps of "Breaking the app (AC-4)" below |
| AC-5 | The checks pass, and one test is added and none removed | `.koba/verify.sh` passes, and its `Tests:` line counts one test more than the same run on `origin/main` (842 against 841 when this spec was written) |
| AC-6 | `placeIn` is written once | `grep -rnE "(const\|function) placeIn" src` prints one line, in `src/lookHelpers.testutil.ts` |

## Breaking the app (AC-4)

Run the steps in one shell, from the root of the repository.

1. Keep copies, then break the app in four places (all temporary):

```sh
mkdir -p .bak/s141
for f in App.tsx PhraseSets.tsx Practice.tsx App.test.tsx Practice.test.tsx; do command cp -f "src/$f" ".bak/s141/$f.orig"; done
# 1: no cap on the tag choices and on 新しいタグ
sed -i '' -e 's/ maxFontSizeMultiplier={MAX_FONT_SCALE} style={checked ? / style={checked ? /' -e 's/ maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles\.chipTextOff}>/ style={styles.chipTextOff}>/' src/PhraseSets.tsx
# 2: BackTop caps only the title フレーズを足す (written with escapes)
sed -i '' "s/maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles\.topTitle}/maxFontSizeMultiplier={title.startsWith('\\\\u30d5\\\\u30ec\\\\u30fc\\\\u30ba\\\\u3092\\\\u8db3') ? MAX_FONT_SCALE : undefined} style={styles.topTitle}/" src/App.tsx
# 3: one scene chip has neither its testID nor its caps
sed -i '' -e "s/testID={\`scene-\\\${s\.id}\`}/testID={s.id === 'travel' ? undefined : \`scene-\${s.id}\`}/" -e "/style={dash\.sceneName}/s/{MAX_FONT_SCALE}/{s.id === 'travel' ? undefined : MAX_FONT_SCALE}/" -e "/style={dash\.sceneCount}/s/{MAX_FONT_SCALE}/{s.id === 'travel' ? undefined : MAX_FONT_SCALE}/" src/App.tsx
# 4: no cap on the label of a 場面で言う step
sed -i '' "/styles\.swapLabelText}>{talk\.kind/s/maxFontSizeMultiplier={MAX_FONT_SCALE}/maxFontSizeMultiplier={talk.kind === 'continue' ? MAX_FONT_SCALE : undefined}/" src/Practice.tsx
```

2. Run `npx jest src/App.test.tsx src/Practice.test.tsx -t 'on フレーズ集, the title|意味を足す, フレーズを直す and|on home, the app name|on a step of 続きを言う or 場面で言う the label'`. It must report 4 failed.
3. Set `B="$(git merge-base origin/main HEAD)"`, put the old tests back with `git show "$B":src/App.test.tsx > src/App.test.tsx` and `git show "$B":src/Practice.test.tsx > src/Practice.test.tsx`, and run the same command with the app still broken. It must report no failure and 3 passed (the added test is not in the old file).
4. Record both `Tests:` lines and the names of the failed tests in `.koba/evidence/141/ac4.txt`.
5. Restore and remove the copies:

```sh
for f in App.tsx PhraseSets.tsx Practice.tsx App.test.tsx Practice.test.tsx; do command cp -f ".bak/s141/$f.orig" "src/$f"; done
command rm .bak/s141/*.orig && rmdir .bak/s141 .bak
```

`git diff "$B" -- src | git patch-id --stable` must print the id of AC-1 again (record that line in `ac4.txt` too), and `git status --short -- . ':!.koba'` must print nothing.

## Seen when this spec was written

The whole `npx jest` with one break at a time, with the old test files (841 tests) and the new ones (842 tests):

| Break | Old tests | New tests |
|---|---|---|
| 1: no cap on the tag choices and 新しいタグ | all 841 pass | the spec 139 フレーズ集 test fails |
| 2: `BackTop` caps only フレーズを足す | all 841 pass | the added spec 141 test fails |
| 3: the 旅行 scene chip has no testID and no cap | 5 tests that look for the chip fail; the spec 139 home test passes | the same 5, and the spec 139 home test |
| 4: no cap on the label of 場面で言う | all 841 pass | the spec 139 step test fails |

With all four at once, the command of step 2 reported 4 failed with the new tests, and no failure with the old ones.

For #582, the tests before and after were compared by name: the only difference is the added test.

## Decisions for a human

None
