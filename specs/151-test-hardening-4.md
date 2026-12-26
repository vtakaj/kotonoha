---
id: 151
title: Tests only — the test follow-ups of specs 144, 145, 146 and 150
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/151-test-hardening-4.md
irreversible: []
issues: [607, 614, 617, 619]
human_check: []
---

## Purpose

The verifier left test points on specs 144, 145, 150 and 146 (#607, #614, #617, #619): four checks that do not cover what they could, and one path of spec 150 that no test takes. This spec fixes the tests. Nothing the app does changes.

Refs #607, #614, #617, #619.

## Before this spec

Specs 144, 145, 146 and 150 are in main. The patch was made on top of them.

## Scope

- In scope: `src/App.test.tsx`, `src/storage/phraseSetRepository.test.ts`, `src/useEncouragement.test.tsx`
- Out of scope: every other file, including all app code and data, `e2e/`, `docs/`. No new dependency

## The change

The change is exactly what `work-items/151-test-hardening-4.patch` makes: apply it with `git apply work-items/151-test-hardening-4.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it.

No test is renamed or removed.

Added test (1), in `src/useEncouragement.test.tsx`:

| Test | What it checks | Issue |
|---|---|---|
| "practice: after a failed save of 言えなかった, a もう一度 that saves goes on and shows the line (spec 151)" | no line while the save has failed; after もう一度 saves, the next card is shown with the line in the middle | #617 |

Changed existing tests, with new checks (4):

| File | Test | What changes | Issue |
|---|---|---|---|
| `src/App.test.tsx` | "on 型をえらぶ, the count of the chosen chip is in the text colour, at least 4.5:1 on its fill; the others stay soft (spec 144)" | `palette.text` is at least 4.5:1 on the `SCENE_COLOURS` fill of every scene | #607 |
| `src/storage/phraseSetRepository.test.ts` | "remove and add put one of the seven back once, still off; its name cannot be taken (spec 145)" | the tags of `restaurant` are still `['日常']` after remove and add | #614 |
| `src/App.test.tsx` | "once today's amount is done, the same card says 「できた！」 at its top, keeps today's first words, meaning and example with 聞く, and drops 「10問・約3分」 (spec 146)" | `today-done` has `lineHeight: 34` | #619 (1) |
| `src/App.test.tsx` | "the four tiles step back behind the hero: discs of the ground colour, soft icons, and soft names in the regular weight; their sizes and places stay (spec 146)" | each tile has at least one stroke, checked before the colour of the strokes | #619 (2) |

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | The two commands of "The patch (AC-1)" below |
| AC-2 | The changed tests pass | `npx jest src/App.test.tsx src/storage/phraseSetRepository.test.ts src/useEncouragement.test.tsx` exits 0; record its `Tests:` line in `.koba/evidence/151/ac2.txt` |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/151-test-hardening-4.md`, `work-items/151-test-hardening-4.md`, `work-items/151-test-hardening-4.patch`, and files under `.koba/evidence/151/` |
| AC-4 | The changed tests catch a broken app | The steps of "Breaking the app (AC-4)" below |
| AC-5 | The added test runs and passes in the whole run | The commands of "The whole run (AC-5)" below: `npx jest` exits 0, and the `Tests:` line in `ac5.txt` counts `1 passed` and no `failed` |
| AC-6 | The checks pass, and one test is added and none removed | `.koba/verify.sh` passes, and its `Tests:` line counts one test more than the same run on `origin/main` (892 against 891 when this spec was written) |

## The patch (AC-1)

1. `git apply --check -R work-items/151-test-hardening-4.patch` succeeds on the branch.
2. `git diff origin/main...HEAD -- src | git patch-id --stable` prints the same id as `git patch-id --stable < work-items/151-test-hardening-4.patch` (`18d0be48ce4fd59385e3cbf1634a8ee8e6f69ee3` when this spec was written).

## The whole run (AC-5)

```sh
mkdir -p .koba/evidence/151
npx jest -t "spec 151" > .koba/evidence/151/ac5-full.txt 2>&1
grep -e '● ' -e 'Tests:' .koba/evidence/151/ac5-full.txt > .koba/evidence/151/ac5.txt
```

## Breaking the app (AC-4)

Run the steps in one shell, from the root of the repository.

1. Keep copies, then break the app in five places (all temporary):

```sh
mkdir -p .bak/s151
for f in scenes.ts storage/phraseSetRepository.ts App.tsx Practice.tsx App.test.tsx storage/phraseSetRepository.test.ts useEncouragement.test.tsx; do command cp -f "src/$f" ".bak/s151/$(basename "$f").orig"; done
# 1: the fill of the 旅行 chip is the text colour
sed -i '' 's/travel: palette\.sticker4,/travel: palette.text,/' src/scenes.ts
# 2: remove also deletes the tags of the set
sed -i '' "/async remove(id: string)/,/async add(id: string)/s/DELETE FROM phrases WHERE setId = ?', \[id\]);/DELETE FROM phrases WHERE setId = ?', [id]); await db.runAsync('DELETE FROM set_tags WHERE setId = ?', [id]);/" src/storage/phraseSetRepository.ts
# 3: another line height of できた
sed -i '' '/^  todayDone: /s/lineHeight: 34/lineHeight: 30/' src/App.tsx
# 4: the tile of 3秒で言える has no icon
sed -i '' "s/<Icon name={icon} size={20} color={palette\.textSoft} \/>/{testID === 'say-entry' ? null : <Icon name={icon} size={20} color={palette.textSoft} \/>}/" src/App.tsx
# 5: a もう一度 that saves takes the line away
sed -i '' "/const startSave = /,/const mark = /s/else advance(r);/else { advance(r); if (save === 'failed') cheer.goOn(false); }/" src/Practice.tsx
```

2. Run this command. It must report 5 failed.

```sh
npx jest src/App.test.tsx src/storage/phraseSetRepository.test.ts src/useEncouragement.test.tsx -t 'count of the chosen chip is in the text colour|remove and add put one of the seven back once|the same card says 「できた！」|the four tiles step back behind the hero|a もう一度 that saves goes on'
```

3. Set `B="$(git merge-base origin/main HEAD)"`, put the old tests back with `git show "$B":src/App.test.tsx > src/App.test.tsx`, `git show "$B":src/storage/phraseSetRepository.test.ts > src/storage/phraseSetRepository.test.ts` and `git show "$B":src/useEncouragement.test.tsx > src/useEncouragement.test.tsx`, and run the same command with the app still broken. It must report no failure and 4 passed (the added test is not in the old file).
4. Record both `Tests:` lines and the names of the failed tests (the lines that start with `  ● `; the added test has no `›` in its name) in `.koba/evidence/151/ac4.txt`.
5. Restore and remove the copies:

```sh
for f in scenes.ts storage/phraseSetRepository.ts App.tsx Practice.tsx App.test.tsx storage/phraseSetRepository.test.ts useEncouragement.test.tsx; do command cp -f ".bak/s151/$(basename "$f").orig" "src/$f"; done
command rm .bak/s151/*.orig && rmdir .bak/s151 .bak
```

`git diff "$B" -- src | git patch-id --stable` must print the id of AC-1 again (record that line in `ac4.txt` too), and `git status --short -- . ':!.koba'` must print nothing.

## Seen when this spec was written

The whole `npx jest` with one break at a time, with the old test files (891 tests) and the new ones (892 tests):

| Break | Old tests | New tests |
|---|---|---|
| 1: the 旅行 fill is the text colour | 2 other tests fail; the spec 144 count test passes | the same 2, and the spec 144 count test |
| 2: remove deletes the tags | the spec 094 and 096 remove and add tests fail; the spec 145 one passes | the same 2, and the spec 145 one |
| 3: line height 30 | all 891 pass | the spec 146 「できた！」 test fails |
| 4: no icon on one tile | 2 other tests fail; the spec 146 tiles test passes | the same 2, and the spec 146 tiles test |
| 5: もう一度 takes the line away | all 891 pass | the added spec 151 test fails |

With all five at once, the command of step 2 reported 5 failed with the new tests, and no failure and 4 passed with the old ones.

## Decisions for a human

None
