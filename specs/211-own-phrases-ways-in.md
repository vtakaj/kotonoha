---
id: 211
title: No way in to make or change one's own phrases — the registration and paste screens, the pencil and 直す of a phrase, フレーズを足す, フレーズ集をつくる, and the sheet and delete dialog of a set of one's own leave the app; the phrases and sets of one's own a device has stay listed read-only with their switch and are practised as before, a new install shows no card of its own, nothing stored is deleted or changed, and the share sheet with its 意味を足す stays until its own spec
status: done                          # draft / approved / done (only a human can set approved)
work_item: work-items/211-own-phrases-ways-in.md
irreversible: []
issues: []
human_check:
  - "A fresh install (delete the app, install the build): home, フレーズ集 and the contents of 会議のひとこと, 型で言う and the other sets of the app show no 登録, まとめて足す, フレーズを足す, 直す, pencil, フレーズ集をつくる or 「アプリに入っているフレーズ集は、直したりフレーズを足したりできません。」; フレーズ集 ends with the sets of the app (no 自分のフレーズ card); 練習を始める, the scenes, the calendar and the switches work as before"
  - "A device that has phrases of its own and a set of its own (install this build over the current one, without deleting the app): on フレーズ集, the sets of one's own and 自分のフレーズ are still after the sets of the app with their sizes, tags and switches; each opens read-only, with its phrases newest first, タップで答え and the count of 言えた; turning one off leaves its phrases out of 練習を始める and turning it on brings them back; nothing that was there is missing (a device used since version 1 still has its first default phrases in 自分のフレーズ). Is read-only with on/off the right way to keep them until the owner decides on the existing data (see \"Decisions for a human\")?"
  - "The contents of a set (of the app, of one's own, and 自分のフレーズ): the cards keep their look and place, the side of a card shows only the count of 言えた, the top has only the back arrow, and nothing is at the bottom of the list"
  - "The share sheet, as before until its own spec: share an English sentence from Safari or Notes to the app; 意味を足す opens on it, 保存 and 「このフレーズを消す」 work; the same sentence again says 「もうあります」. Back without a meaning: in 自分のフレーズ its card has 「意味を足す」, which opens 意味を足す again; is that button right for a shared phrase left without its meaning (see \"Decisions for a human\")?"
  - "The Android back on フレーズ集, a set's contents, 意味を足す and its question 「このフレーズを消しますか？」 does what the back arrow does, as before"
---

## Purpose

The owner filed #837 (2026-12-30) and decided (docs/requirements.md, "Chunks as the unit of saying, and own phrases retired (2026-12-30)"): the feature that lets the learner make and edit phrases of their own is removed, and the phrase sets of the app stay, with choosing them, turning them on and off and practising them, and so do the records, the calendar and the spaced repetition. R-1, R-5 and R-34 are withdrawn and R-20 is changed (the sets of one's own of spec 049 go); what is built stays in the app until a spec removes it. #837 leaves open what happens to the phrases of one's own already on a device.

This spec is the first step: it removes the ways in inside the app (registering, pasting, correcting and removing a phrase, and making, changing and deleting a set of one's own) and their strings. It keeps what a device already has, read-only, and changes nothing stored. The share sheet, the stored data and the functions behind them are left to the later specs under "Later".

Refs #837.

## Before this spec

The patch was made on `proto/211`, a branch on `origin/main` at `fd13cd8` (the docs of #836 and #837 merged, #839). Before applying it, check, from the root of the repository:

```sh
git fetch origin
git grep -n "spec 211" -- src | wc -l
git grep -c "set-add-phrase" -- src/SetContents.tsx
git apply --check work-items/211-own-phrases-ways-in.patch
```

`git grep … | wc -l` must print `0`, `git grep -c` must print `src/SetContents.tsx:1` (the button 「フレーズを足す」 is still there), and `git apply --check` must succeed. PR #834 changes `src/Practice.tsx` and `src/Practice.test.tsx`; this patch touches neither. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/211-own-phrases-ways-in.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1 and the counts of AC-2 to AC-5 are then written again from the new patch.

## Scope

- In scope: `src/App.tsx`, `src/PhraseSets.tsx`, `src/SetContents.tsx`, their tests in `src/App.test.tsx`, the source checks of `src/design-system/components/Button.test.tsx` and `src/design-system/tokens/typography.test.ts`, and the flows of `e2e/` that use the removed screens (`register.yaml`, `paste.yaml`, `edit.yaml` removed; `practice.yaml`, `attempts.yaml`, `hint.yaml`, `listen.yaml`, `look.yaml` marked)
- Out of scope: every other file. Not changed: the share sheet (`src/shareIntake.ts`, `expo-share-intent`, `app.json`, `package.json`, `package-lock.json`), 意味を足す and its 「このフレーズを消す」, the database, its schema (14) and every repository function (`src/storage/`), `src/pastePairs.ts` (read by `src/exportText.ts`), `src/exportText.ts`, `src/Practice.tsx`, `src/Practice.test.tsx`, the onboarding (`src/onboarding.ts`, which names none of the removed screens), the sets of the app, the switches, practice, the records, the calendar, the spaced repetition, `docs/`, `design/`, `store-listing/`, the privacy texts and `.koba/`. No new dependency and no new UI string

## The change

The change is exactly what `work-items/211-own-phrases-ways-in.patch` makes: apply it with `git apply work-items/211-own-phrases-ways-in.patch` and change nothing else.

1. **Registering and pasting go.** The registration screen (フレーズを足す, 母国語 and 学習中の言語, 登録, 両方の欄を入力してください, 足しました, まとめて足す) and the paste screen with its list of pairs (まとめて足す, 日本語と英語を貼り付ける, 読み取る, 組を読み取れませんでした, N組を読み取りました, 組にできなかったもの, 重複していたもの, 外す, N組を登録, 登録できませんでした, 登録する組がありません, 貼り直す) leave `src/App.tsx`, with their state, `register`, `openRegister`, `openPaste`, `readPasted`, `savePairs` and their branches of the Android back. The contents lose 「フレーズを足す」 and 「最初の1枚から。」.
2. **Correcting and removing a phrase go.** The pencil (直す) of a card and the screen フレーズを直す it opened leave the contents and `src/App.tsx`.
3. **Making, changing and deleting a set of one's own go.** 「フレーズ集をつくる」 leaves フレーズ集; the pencil of a set (フレーズ集を直す) leaves its contents; `SetSheet` (新しいフレーズ集, フレーズ集を直す, 名前, タグ, 新しいタグ, つくる, 保存, 同じ名前のフレーズ集があります, このフレーズ集を消す) and `DeleteDialog` (「…」を消しますか？) leave `src/PhraseSets.tsx` and `src/App.tsx`, with `openSheet`, `saveSheet`, `deleteOwnSet` and their branch of the Android back.
4. **The line about the sets of the app goes.** 「アプリに入っているフレーズ集は、直したりフレーズを足したりできません。」 is gone from the contents of every set: no set is changed from the app any more.
5. **What a device has stays, read-only.** 自分のフレーズ and the sets of one's own are listed after the sets of the app, as before, with their size, tags, colour and switch; they open, show their phrases newest first with タップで答え and the count of 言えた, and are turned off and on as before. Practice reads every phrase that is on, as before, so they are practised. 自分のフレーズ is listed only while it holds a phrase (nothing adds to it from the app any more), so a new install shows no card of its own; a set of one's own is listed even when it is empty.
6. **The share sheet stays.** A share still adds its English to 自分のフレーズ and opens 意味を足す (specs 110, 115, 121), which keeps 保存, 「このフレーズを消す」 and its question; its title is now always 意味を足す, as it only ever opens on a phrase with no Japanese. A card whose Japanese is still empty, in 自分のフレーズ or a set of one's own, has 「意味を足す」 (an outline button, in the place the pencil had) that opens it again; no other card has a button.
7. **Nothing stored changes.** No row is deleted, moved or written by the change; the schema stays at 14; no repository function is removed.

### Every visible change

- フレーズ集: no 「フレーズ集をつくる」 at the end of the list; no 自分のフレーズ card while it has no phrase (a new install, or a device that never had one).
- The contents of 自分のフレーズ and of a set of one's own: no pencil on a card or at the top, no 「フレーズを足す」, no 「最初の1枚から。」 when empty; 「意味を足す」 on a card with no Japanese (in place of its pencil).
- The contents of a set of the app: no 「アプリに入っているフレーズ集は、直したりフレーズを足したりできません。」 at the end.
- The screens フレーズを足す, まとめて足す, フレーズを直す, the sheet of a set and its delete dialog can no longer be reached.

No string is added; 「意味を足す」 is the title the share flow already had.

### Not here

- Not the share sheet: `expo-share-intent`, its plugin in `app.json`, the dependency in `package.json`, `src/shareIntake.ts`, 「もうあります」 and 意味を足す go in their own spec, because it changes the native build and the privacy texts.
- Not the stored data: the phrases with no set, the sets of one's own (table `phrase_sets`), their tags, their `set_off` rows and the results of their phrases stay as they are, pending the owner's decision on #837.
- Not the repository and the modules behind the removed screens: `phrases.addMany`, `phraseSets.create`, `update`, `delete`, `NameTakenError`, `src/pastePairs.ts` and `src/exportText.ts` stay for a cleanup spec.

### Later

- The share sheet and 意味を足す (with `app.json`, `package.json`, `src/shareIntake.ts`, the privacy texts and `store-listing/`).
- The existing data, once the owner decides on #837: whether the phrases and sets of one's own are kept, moved or removed (and the first default phrases of version 1, which have no set, spec 032 AC-5).
- The cleanup of what only the removed screens used: `src/pastePairs.ts`, `src/exportText.ts` (and its read in `src/storage/database.test.ts`), `phrases.addMany`, `phraseSets.create`, `update`, `delete`, `NameTakenError` and their tests.
- The five e2e flows tagged `blocked-211`, written again on a set of the app; `.koba/e2e-ios.sh` runs every flow of `e2e/` and does not leave them out.
- The rows R-1, R-5, R-20 and R-34 of docs/requirements.md, which say the feature "stays in the app until a spec removes it" (a docs change for the owner).

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/211-own-phrases-ways-in.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src e2e` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/211-own-phrases-ways-in.patch` (`46e3cdafc602b00171bb26ccad6117d20cc18ea7` when this spec was written, from `git diff HEAD~1 HEAD -- src e2e` on `proto/211`) |
| AC-2 | The tests of the changed files pass | The commands of "The tests (AC-2)": `ac2.txt` counts `354 passed` and no `failed`, and `ac2-spec211.txt` counts `5 passed` (the 5 new tests) |
| AC-3 | Only the files in Scope change, nothing stored or native changes, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only the files of Scope, `specs/211-own-phrases-ways-in.md`, `work-items/211-own-phrases-ways-in.md`, `work-items/211-own-phrases-ways-in.patch` and files under `.koba/evidence/211/`. `git diff origin/main...HEAD -- src/storage src/phraseSets src/Practice.tsx src/Practice.test.tsx src/shareIntake.ts src/pastePairs.ts src/exportText.ts app.json package.json package-lock.json docs` prints nothing. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^-\s*(test\|it\|describe)\('` prints `57` (47 tests and 2 groups removed, 8 renamed; the 3 tests of the group 「nothing was read」 are one `test.each`) and the same with `^\+` prints `14` (the 8 renamed, the 5 new tests and their new group). For each file, `git diff origin/main...HEAD -- <file> \| grep -E '^-' \| grep -vc '^---'` prints `322` for `src/App.tsx`, `157` for `src/PhraseSets.tsx`, `24` for `src/SetContents.tsx`, `1582` for `src/App.test.tsx`, `1` for `src/design-system/components/Button.test.tsx`, `1` for `src/design-system/tokens/typography.test.ts`, `1` for `e2e/listen.yaml` and `0` for the other four marked flows |
| AC-4 | The tests catch つくる put back, an empty 自分のフレーズ listed, the sets of one's own left out, a pencil (直す) on the cards, 「意味を足す」 on every phrase of one's own, and the sets of one's own deleted when the app reads | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 45 fewer | `.koba/verify.sh` passes, and its `Tests:` line counts 45 tests fewer than the `Tests:` line of `.koba/evidence/211/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1046 against 1091 when this spec was written: 50 removed, 5 added, 8 renamed, 30 changed as listed below) |

### New tests (5)

- `src/App.test.tsx`, group "the phrases of one's own, read-only (spec 211)", on a device with two phrases of 自分のフレーズ, a set of its own with two phrases, a tag, one 言えた and its switch off:
  - "there is no way in to make or change a phrase or a set: no 登録, まとめて足す, 直す, フレーズ集をつくる or pencil on home, the sets or any contents (spec 211)"
  - "a device with phrases of its own and a set of its own lists both after the sets of the app, with their sizes and switches, and opens them read-only (spec 211)"
  - "the phrases of one's own and of a set of one's own are practised as before, and the set off leaves its phrases out (spec 211)"
  - "nothing stored is deleted or changed by using the app: the phrases, sets, tags, switches and results of one's own stay, and the schema stays at 14 (spec 211)"
  - "a phrase shared with no Japanese keeps 「意味を足す」 on its card, which opens 意味を足す; a phrase with its Japanese and a phrase of the app have none (spec 211)"

### How the existing tests make their phrases

35 calls in `src/App.test.tsx` made a phrase with the helper `addPhrase`, which typed it on the registration screen. The helper now writes the phrase into the database of the App shown (into 自分のフレーズ, or a set of one's own when one is given) through the repository, and mounts the App again on that database; it ends on the contents of that set, as before. The mock of `openDatabase` keeps the latest database for it, and `sharedDatabase` gives it its database. The tests that call it are not changed and test what they tested before (practice, the calendar, home, the counts of 言えた, the look of the cards).

### Removed existing tests (50)

All in `src/App.test.tsx`; each tested a removed screen or button.

- Registering (8): "the empty top screen", "the registration screen", "a phrase is registered and the screen stays open", "the registration screen hides the list", "several phrases in a row", "nothing is registered when a field is empty", "the registration screen starts clean", "a registered phrase is listed with both sentences and the fields are emptied".
- Pasting (20): "the registration screen offers pasting", "the paste screen", "the pairs are shown before saving", "no count line without a count", "the register button is outside the scrolling list", "a pair can be removed", "the pairs are registered in pasted order", "asks for one save of the batch", "a failed save of the batch can be tried again", "a failed save of the batch saves nothing", the 3 of the group "nothing was read", "back to the text, and closing", "the registration screen has the new look", "the paste screen has the new look", "a pair is a card", "closing まとめて足す shows フレーズを足す as it was left", "pairs are white cards, with no border", "adding several from 自分のフレーズ".
- Correcting and removing a phrase with the pencil (5): "直す opens the phrase", "a corrected phrase keeps its place and its count", "both fields are needed to save", "closing saves nothing", "removing the last phrase".
- Back from the removed screens (6): "back on フレーズを足す shows the list", "back on まとめて足す, the text step, shows フレーズを足す, and back again the list", "back on まとめて足す, the preview step, shows フレーズを足す, and back again the list", "back to the contents", "フレーズを足す: the arrow shows the contents", "まとめて足す: the arrow on both steps shows フレーズを足す, and saves nothing".
- Sets of one's own and 自分のフレーズ (11): "adding, editing and deleting from 自分のフレーズ", "making a set", "adding into a set of one's own", "editing a set", "a failed edit of a set", "deleting a set", "a failed delete of a set", "back from the sheet", "the sheet looks themed", and the 2 of the group "the keyboard and the set sheet" ("on Android the sheet is lifted above the keyboard", "on iOS the sheet is lifted as before").

### Renamed existing tests (8)

All in `src/App.test.tsx`, each changed with its new name:

- "a card is corrected with the pencil" → "a card shows the Japanese over the English, and no pencil": the checks of the card are kept; it now finds no 直す or pencil, and the correction is gone.
- "the pencil at the top, the count at the bottom" → "the count at the bottom of the side of a card, and no pencil".
- "the look of フレーズを直す" → "the look of 意味を足す": the same checks on 意味を足す, opened by a share.
- "back on フレーズを直す shows the list with the phrase as before" → "back on 意味を足す goes home, saving nothing".
- "フレーズを直す: the arrow closes the question first, then the screen, saving nothing" → "意味を足す: the arrow closes the question first, then the screen, saving nothing".
- "the phrase sets, a set, its sheet and the delete dialog, registering, pasting and editing" → "the phrase sets, 自分のフレーズ, a set of one's own and 意味を足す".
- "on フレーズ集, the title, the filters, the tags and つくる stop at MAX_FONT_SCALE, and so does the title of a screen opened over it; the names and sizes of the sets do not (spec 139)" → "on フレーズ集, the title, the filters and the tags stop at MAX_FONT_SCALE; the names and sizes of the sets do not (spec 139)".
- "the titles 意味を足す, フレーズを直す and, on both steps, まとめて足す stop at MAX_FONT_SCALE (spec 141)" → "the title 意味を足す stops at MAX_FONT_SCALE (spec 141)".

### Changed existing tests, not renamed (30)

- `src/App.test.tsx` (28):
  - The steps through the removed screens are taken out and the rest kept: "buttons of the top, registration and paste screens", "every text has a palette colour and the typeface", "the status bar is dark" and "the gear opens the settings" (these two now check 意味を足す in place of the removed screens), "the fields" (the fields of 意味を足す), "no screen shows kotonoha".
  - No pencil any more: "the times said, as a number", "a tap shows the answer of that card only, and a second tap hides it", "the contents of 自分のフレーズ" (no 直す, no フレーズを足す), "the contents of a set of the app" (the line about the sets of the app is gone).
  - Correcting and removing now reach 意味を足す through a share: "removing asks first", "a removed phrase leaves the list", "a failed save of a correction", "a failed removal", "two presses save once", "two presses remove once", "back on the question about removal closes the question".
  - 自分のフレーズ is listed only while it holds a phrase, and つくる is gone: "the sets in the app" and "the phrase sets show the seven sets after 体調が悪いとき and before 自分のフレーズ, off, with their sizes and tags (spec 145)" (each seeds one phrase of one's own), "no set", "an empty 自分のフレーズ" (it is not listed), "a set of one's own on the sets screen", "the phrase sets show the eight sets after the two, off, with their sizes and tags", and, through their helper `expectListedOff`, "a new install shows 体調が悪いとき after the eight, off, with its size and tag" and "an existing device upgraded from version 9 shows 体調が悪いとき after the eight, off, with its size and tag".
  - The share: "on 意味を足す the meaning is added and the English is corrected, and the phrase can then be practised" (afterwards the card has no button), "the Japanese may stay empty; the English may not; a phrase with no Japanese is not practised" (opened again by 「意味を足す」 on its card, not the pencil), "a share while a phrase is being typed waits, so what is typed is kept" (the meaning typed on 意味を足す, in place of the registration screen).
- `src/design-system/components/Button.test.tsx` (1): "every screen takes its buttons from the Button of the design system; ui.tsx has none any more (spec 192)": `PhraseSets.tsx` leaves the list (it has no button any more).
- `src/design-system/tokens/typography.test.ts` (1): "the body and the chosen text styles read their sizes from the tokens (spec 190)": the role `sheetTitle` of `PhraseSets.tsx` leaves the list (the sheet is gone).

With only the code changed and no test changed, 120 tests failed and 971 passed (the tests of the removed screens, and those whose `addPhrase` typed on the registration screen).

## The e2e flows

The flows could not be run here (no simulator in this run); they are off the gate (`.koba/verify.sh`).

- Removed (they test removed screens): `e2e/register.yaml`, `e2e/paste.yaml`, `e2e/edit.yaml`.
- Marked: `e2e/practice.yaml`, `e2e/attempts.yaml`, `e2e/hint.yaml`, `e2e/listen.yaml`, `e2e/look.yaml` made their phrase on the registration screen. Each gets a note at the top and the Maestro tag `blocked-211`, so `maestro test --exclude-tags blocked-211 e2e/` leaves them out; `npm run e2e:ios` runs them and they fail until they are written again (see "Later"). `e2e/listen.yaml` also says that `e2e/register.yaml` was removed.
- Unchanged and still valid: `e2e/smoke.yaml`, `e2e/default-set.yaml` (it checks that 「最初の1枚から。」 is not shown, which still holds).

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/211
E=.koba/evidence/211
npx jest src/App.test.tsx src/design-system/components/Button.test.tsx src/design-system/tokens/typography.test.ts > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
npx jest src/App.test.tsx -t "spec 211" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2-spec211.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Each break changes one line and is for the run only; each run is the whole suite (about a minute on a Mac). `run` is the helper of spec 199: it leaves out jest's `Summary of all failing tests` repeat and the `● Console` lines, so each failed test is listed once, after its `FAIL <file>` line.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s211 .koba/evidence/211
: > .koba/evidence/211/ac4.txt
for f in App.tsx PhraseSets.tsx SetContents.tsx; do command cp -f "src/$f" ".bak/s211/$f.orig"; done
put_back() { for f in App.tsx PhraseSets.tsx SetContents.tsx; do command cp -f ".bak/s211/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/211/ac4.txt; npx jest 2>&1 | awk '/^Summary of all failing tests/{s=1} /^Tests:/{s=0} !s' | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/211/ac4.txt; }
st() { git diff --numstat -- src | tee -a .koba/evidence/211/ac4.txt; }
```

2. **つくる put back** (a text 「フレーズ集をつくる」 with its test id at the end of フレーズ集):

```sh
sed -i '' 's|^      {message ? <Text style={type.soft}>{message}</Text> : null}$|      <Text testID="set-create">フレーズ集をつくる</Text>{message ? <Text style={type.soft}>{message}</Text> : null}|' src/PhraseSets.tsx
st; run 2; put_back
```

3. **An empty 自分のフレーズ listed:**

```sh
sed -i '' 's|^  const shown = active === null && mine.count > 0 ? \[...narrowed, mineInfo\] : narrowed;$|  const shown = active === null ? [...narrowed, mineInfo] : narrowed;|' src/PhraseSets.tsx
st; run 3; put_back
```

4. **The sets of one's own left out of フレーズ集:**

```sh
sed -i '' 's|^  const everySet = \[...sets, ...own\];$|  const everySet = [...sets];|' src/PhraseSets.tsx
st; run 4; put_back
```

5. **A pencil (直す) on every card** (a button named 直す in the place of the empty side):

```sh
sed -i '' 's|^                <View style={styles.pencil} />$|                <Pressable accessibilityRole="button" accessibilityLabel="直す" style={styles.pencil} />|' src/SetContents.tsx
st; run 5; put_back
```

6. **「意味を足す」 on every phrase of one's own:**

```sh
sed -i '' "s|^              {onAddMeaning && p.native === '' ? (\$|              {onAddMeaning ? (|" src/SetContents.tsx
st; run 6; put_back
```

7. **The sets of one's own deleted when the app reads:**

```sh
sed -i '' 's|^    setOwnSets(own);$|    setOwnSets(own); void Promise.all(own.map((s) => g.phraseSets.delete(s.id)));|' src/App.tsx
st; run 7; put_back
```

`st` must print one file with 1 and 1 in each step. Each run has 1046 tests, all failures in `FAIL src/App.test.tsx`. The runs must report (the names of the new tests cut after their first words):

- step 2, 5 failed and 1041 passed: "the phrase sets screen › the switches look themed", "the phrase sets screen › a set of one's own on the sets screen", "… › there is no way in to make or change a phrase or a set: … (spec 211)", "the sets of spec 094 › the phrase sets show the eight sets after the two, off, with their sizes and tags" and "text that keeps its place at large text sizes (spec 139) › on フレーズ集, the title, the filters and the tags stop at MAX_FONT_SCALE; … (spec 139)";
- step 3, 6 failed and 1040 passed: "the phrase sets screen › no set", "the phrase sets screen › an empty 自分のフレーズ", "the phrase sets screen › a set of one's own on the sets screen", "the sets of spec 094 › the phrase sets show the eight sets after the two, …", and both tests of "the sets of spec 096" ("a new install shows 体調が悪いとき …" and "an existing device upgraded from version 9 shows 体調が悪いとき …");
- step 4, 7 failed and 1039 passed: "the phrase sets screen › a set of one's own on the sets screen", "the phrase sets screen › turning a set of one's own off", the new tests "there is no way in …", "a device with phrases of its own and a set of its own lists both …", "the phrases of one's own and of a set of one's own are practised as before, …" and "nothing stored is deleted or changed by using the app: …", and "one flat look on every screen › the phrase sets, 自分のフレーズ, a set of one's own and 意味を足す";
- step 5, 7 failed and 1039 passed: "a card shows the Japanese over the English, and no pencil", "the count at the bottom of the side of a card, and no pencil", "the phrase sets screen › the contents of a set of the app", "the phrase sets screen › the contents of 自分のフレーズ", the new test "there is no way in …", "the answers in the list › a tap shows the answer of that card only, and a second tap hides it" and "a phrase from the share menu (R-34, #390) › on 意味を足す the meaning is added and the English is corrected, and the phrase can then be practised";
- step 6, 4 failed and 1042 passed: "the phrase sets screen › the contents of 自分のフレーズ", the new tests "there is no way in …" and "a phrase shared with no Japanese keeps 「意味を足す」 on its card, …", and "a phrase from the share menu (R-34, #390) › on 意味を足す the meaning is added and the English is corrected, …";
- step 7, 7 failed and 1039 passed: the same 7 tests as step 4.

8. Remove the copies and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src e2e | git patch-id --stable | tee -a .koba/evidence/211/ac4.txt
command rm .bak/s211/*.orig && rmdir .bak/s211 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/211` (on `fd13cd8`): `npx tsc --noEmit` and `npm run -s lint` passed with no message, and `npx jest` passed, with 1091 tests in 77 test files before the change and 1046 in 77 with it. With only the code changed and no test changed, 120 tests failed and 971 passed. The three changed test files alone passed with 354 tests, the 5 new tests among them (`-t "spec 211"`: 5 passed). The breaks of steps 2 to 7 gave the counts and tests written under step 7, each test once; the copies and the output were kept outside the repository for that run, and the patch id after them was the id of AC-1. `git apply --check` of the patch succeeded on a clean worktree of `origin/main` at `fd13cd8`. The e2e flows and the app were not run on a device or simulator.

## Decisions for a human

- **The stored data is left as it is** (assistant's recommendation, pending the owner's open point on #837 about the phrases of one's own already on a device): nothing is deleted, moved or migrated, and the schema stays at 14, so this step can be undone by reverting the code. Deleting or moving them is a later spec once the owner decides; the comment on #392 also names one's own phrases among what the cloud would sync.
- **What a device with phrases of its own sees** (assistant's choice): 自分のフレーズ and its sets of its own stay listed after the sets of the app, read-only, with their switch, and are practised as before, so nothing a learner had disappears and the first default phrases of version 1, which have no set, keep a place and a switch. The other ways: hiding them (they would still be practised, unseen and with no switch) or leaving them out of practice (what was learned would stop). Recommendation: read-only with on and off.
- **自分のフレーズ shows only while it holds a phrase; an empty set of one's own stays listed** (assistant's choice): a new install shows no card of its own, and a device keeps the sets it made. An empty set can only be turned on and off and opened to nothing; hiding empty sets too would be one condition more. Recommendation: keep them listed until the data spec.
- **意味を足す stays with the share sheet, and a card with no Japanese gets 「意味を足す」** (assistant's choice): the share sheet stays until its own spec (it changes the native build and the privacy texts), and a shared phrase left without its meaning would otherwise be out of practice with no way to give it one. 意味を足す keeps 「このフレーズを消す」, so a share made by mistake can still be removed. Recommendation: keep both until the share spec removes them together.
- **The line 「アプリに入っているフレーズ集は、直したりフレーズを足したりできません。」 goes with no replacement** (assistant's choice): it explained a difference between the sets that no longer exists.
- **The e2e flows** (assistant's choice): the three flows of the removed screens are removed; the five that made their phrase on the registration screen are tagged `blocked-211` rather than rewritten blind, since they could not be run here. Writing them again on a set of the app (where 練習を始める starts with the card of today's pattern) is left to a later spec; until then `npm run e2e:ios` fails on them unless they are left out with `--exclude-tags blocked-211`.
- **`src/pastePairs.ts` stays**: the paste screen was its only user in the app, but `src/exportText.ts` still reads its type `Pair`; both go in the cleanup spec.
