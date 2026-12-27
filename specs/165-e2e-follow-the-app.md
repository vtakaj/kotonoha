---
id: 165
title: The ten Maestro flows of e2e/ follow the app as it is (練習する found by its id, 案内を閉じる over the first sentence of a new install, the count 「T問中N問目」 at the top), and the test of spec 161 checks that today's amount of its new install is below the ten
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/165-e2e-follow-the-app.md
irreversible: []
issues: [684, 680]
human_check: [on a Mac with Xcode and Maestro, with a Release build of the branch for the simulator installed on an iPhone simulator (the commands of "Running the flows by hand" below), the owner (1) runs each of the ten flows of e2e/ with `maestro --device <the simulator> test e2e/<name>.yaml` and sees each end without a FAILED step, as listed under "Seen when this spec was written"; (2) says whether the e2e flows may stay off the gate of CI as they are now (.koba/verify.sh, .github/workflows/koba.yml), or when they should be run, and whether what Decisions for a human leaves to the owner is acceptable]
---

## Purpose

The Maestro flows of `e2e/` had stopped matching the app before spec 162: they looked for the main button of home by `'[0-9]+問.*練習する'`, but the button reads 「練習する」 with no count (decision 011, item 7), so every flow that starts a practice stopped at that step; and since spec 162 the first sentence of a new install waits under the two lines of spec 153 until their 閉じる takes them away, which the flows did not do (#684). This spec makes the ten flows follow the app as it is, so that an owner who runs them by hand sees them pass, and adds to the test of spec 161 the one check the verifier of spec 161 asked for: on its WEDNESDAY new install, today's amount is below `PRACTICE_SIZE`, so the test keeps reproducing the case of #669 if the fixtures change (#680). It is a change of tests only: the app does not change.

Refs #684, #680.

## Before this spec

The patch was made on the state of spec 164 (#603) applied to 71b3375 (`origin/main`, d2f24b2 locally). Spec 164 is merged first; the flows were run on a build of that state. The patch also applies without spec 164 (it touches none of its lines), but it is merged after it. Before applying this patch, check, from the root of the repository:

```sh
git fetch origin
grep -c 'export const SAY_HEADING' src/sceneQuestions.ts
git apply --check work-items/165-e2e-follow-the-app.patch
```

`grep -c` must print `1` (spec 164 is merged) and `git apply --check` must succeed. If `grep -c` prints `0`, spec 164 is not merged yet: stop and wait for it. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/165-e2e-follow-the-app.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1 and `baseline.txt` are then written again from the new patch.

## Scope

- In scope: the ten flows of `e2e/` (seven change: `attempts.yaml`, `default-set.yaml`, `hint.yaml`, `listen.yaml`, `look.yaml`, `paste.yaml`, `practice.yaml`; `edit.yaml`, `register.yaml` and `smoke.yaml` pass as they are and do not change) and one line of `src/App.test.tsx`
- Out of scope: every other file, including all of `src/` but that one line (the app does not change: no button, label, test id or timer), `.koba/verify.sh` and `.koba/e2e-ios.sh` (the flows stay off the gate, as the owner decided on 2026-12-13), `.github/workflows/` (no workflow runs the flows: `koba.yml` runs lint, the type check and the unit tests on Linux, and `release.yml` builds and uploads), `package.json`, and `docs/`. No new flow, no new test, no new dependency

## The change

The change is exactly what `work-items/165-e2e-follow-the-app.patch` makes: apply it with `git apply work-items/165-e2e-follow-the-app.patch` and change nothing else. If the patch does not apply, stop as written under "Before this spec".

### The flows (#684)

- **The main button of home.** Every `'[0-9]+問.*練習する'` (a tap in `attempts`, `hint`, `listen`, `practice` and twice in `look`; an assertion in `default-set`, `look` and `paste`) is replaced by the test id of the button, `id: 'practise-button'` (it is `testID="practise-button"` in `src/App.tsx` and is already used by `register.yaml`). Where the flow means the words, the assertion also names them: `default-set.yaml` and the end of `practice.yaml` assert `id: 'practise-button'` with `text: '練習する'`. `practice.yaml` asserted `'1問.*練習する'` after やめる; it now asserts that button with 「練習する」.
- **The count at home** (`default-set.yaml`). The count the old selector looked for is now the plan of the hero (spec 146), one element read as `10問・約3分。10問で終わります`; the flow asserts it after the button.
- **The count at the top of practice** (spec 161). Right after 練習する, the five flows that practise assert the pill at the top as VoiceOver reads it, 「T問中1問目」: `1問中1問目` in `attempts`, `hint`, `listen` and `practice` (one phrase registered), `3問中1問目` twice in `look` (three phrases). T is the number of sentences of the practice, so it is 10 only with ten phrases or more; the pill shows 「1 / 1」 and 「1 / 3」 on the screen.
- **The lines of the first run** (specs 153 and 162). The flows start with `clearState`, so each is a new install and gets the two lines over the first sentence of its first practice, which hold the answer until their 閉じる takes them away. After the count, `attempts`, `hint`, `listen`, `practice` and the first practice of `look` tap `'案内を閉じる'` (the name of their 閉じる, spec 159) before they wait for the answer. In `look` the screenshot `013-ask` is taken before that tap, so it shows the lines over the sentence and the answer held. The second practice of `look` has no lines (they are shown once) and no tap. The bubble of 言えた (spec 153) shows when the answer is whole and does not cover the buttons; the flows tap 言えた and 言えなかった as before.
- **Spec 163 and spec 164.** No flow opens 型をえらぶ or 質問に答える, and none reads the label of a scene, so nothing changes for them.
- The comments of the flows say why each new step is there (decision 011 item 7, specs 161 and 162).

### The test of spec 161 (#680)

In `src/App.test.tsx`, "the count of the ten sentences in 練習する (spec 161) › 練習する shows 「1 / 10」 on the pattern card …" gets one line, right after it checks the plan of home (`${PRACTICE_SIZE}問・約3分`) and before it presses 練習する:

```ts
expect(require('./practiceSelection').todayAmount(await jest.requireActual('./storage/phraseRepository').phraseRepository(db).list(), [], WEDNESDAY, require('./todayPattern').todayPattern({ entries: await require('./storage/chunkSets').chunkPhrases(db), attempts: [], now: WEDNESDAY }).phrases.map((p: { id: string }) => p.id)).phrases.length).toBeLessThan(PRACTICE_SIZE);
```

It counts today's amount as home does on this new install (`todayAmount` of every phrase, with no try, on WEDNESDAY, led by the sentences of today's pattern, as `src/App.tsx` calls it) and checks that it is below `PRACTICE_SIZE`: 7 against 10 when this spec was written (the two sentences of today's pattern and five new phrases, `TODAY_NEW_MAX`). If the fixtures or the limits of today's amount change so that the amount reaches ten, the test fails on this line, where before it went on passing without the case of #669 (the top of the practice and today's amount then count the same ten). No test is added, removed or renamed.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/165-e2e-follow-the-app.patch` succeeds on the branch, and `git diff origin/main...HEAD -- e2e src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/165-e2e-follow-the-app.patch` (`db2fcc9ce99938bc8d5dcbd0f9d019a655844096` when this spec was written) |
| AC-2 | The test of spec 161 passes with the new line | The commands of "The test (AC-2)" below: the run exits 0, `ac2.txt` counts `1 passed` and no `failed`, and `grep -c` prints `1` |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the seven flows of `e2e/` in Scope, `src/App.test.tsx`, `specs/165-e2e-follow-the-app.md`, `work-items/165-e2e-follow-the-app.md`, `work-items/165-e2e-follow-the-app.patch`, and files under `.koba/evidence/165/`; and `git diff origin/main...HEAD --numstat -- src` prints `1	0	src/App.test.tsx` (one line added, none removed) |
| AC-4 | The new line catches a today's amount that reaches the ten, which the test did not catch without it | The steps of "Breaking the line (AC-4)" below |
| AC-5 | No flow keeps the old selector, and each flow that practises on a new install taps 案内を閉じる | `grep -l '\[0-9\]+問' e2e/*.yaml` prints nothing; `grep -c "^- tapOn: '案内を閉じる'$" e2e/attempts.yaml e2e/hint.yaml e2e/listen.yaml e2e/practice.yaml e2e/look.yaml` prints `1` for each of the five files |
| AC-6 | The checks pass, and the tests are as many as before | `.koba/verify.sh` passes, and its `Tests:` line counts as many tests as the `Tests:` line in `.koba/evidence/165/baseline.txt` (the same run on the branch before the change; 960 against 960 when this spec was written: none added, one changed, none removed) |

The flows are not run by `.koba/verify.sh` (E2E is off the gate), so their run is not an acceptance criterion: it is in `human_check`, and what was seen is under "Seen when this spec was written".

## The test (AC-2)

The `-t` pattern is the full name of the one test (its group and the start of its name), so a test added later to the group does not change the count.

```sh
mkdir -p .koba/evidence/165
E=.koba/evidence/165
npx jest src/App.test.tsx -t "the count of the ten sentences in 練習する \(spec 161\) 練習する shows 「1 / 10」 on the pattern card" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
grep -c 'phrases.length).toBeLessThan(PRACTICE_SIZE);' src/App.test.tsx
```

## Breaking the line (AC-4)

Run the steps after the change is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Every run goes through `run`, which keeps the lines that count in `.koba/evidence/165/ac4.txt`.

1. Keep copies of the two files the steps change (both temporary), and set the name of the runs:

```sh
mkdir -p .bak/s165 .koba/evidence/165
for f in practiceSelection.ts App.test.tsx; do command cp -f "src/$f" ".bak/s165/$f.orig"; done
put_back() { for f in practiceSelection.ts App.test.tsx; do command cp -f ".bak/s165/$f.orig" "src/$f"; done; }
run() { echo "== $*" >> .koba/evidence/165/ac4.txt; npx jest "$@" 2>&1 | grep -e '  ● ' -e 'Expected' -e 'Received' -e 'Tests:' | tee -a .koba/evidence/165/ac4.txt; }
T='the count of the ten sentences in 練習する \(spec 161\) 練習する shows 「1 / 10」 on the pattern card'
```

2. **Today's amount reaches the ten** (eight new phrases a day in place of five: the two sentences of today's pattern and eight new phrases):

```sh
sed -i '' 's/^export const TODAY_NEW_MAX = 5;$/export const TODAY_NEW_MAX = 8;/' src/practiceSelection.ts
git diff --stat -- src/practiceSelection.ts | tee -a .koba/evidence/165/ac4.txt
run src/App.test.tsx -t "$T"
```

1 insertion and 1 deletion. The run must report 1 failed, on the new line: `Expected: < 10` (`PRACTICE_SIZE`) and a `Received:` of 10 or more (10 when this spec was written).

3. **The same, without the new line** (the test as it was before this spec):

```sh
sed -i '' '/phrases.length).toBeLessThan(PRACTICE_SIZE);$/d' src/App.test.tsx
git diff --stat -- src/App.test.tsx | tee -a .koba/evidence/165/ac4.txt
run src/App.test.tsx -t "$T"
put_back
```

`git diff --stat` must show 1 deletion. The run must report 1 passed: without the line the test does not see that the case of #669 is gone.

4. Remove the copies and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- e2e src | git patch-id --stable | tee -a .koba/evidence/165/ac4.txt
command rm .bak/s165/*.orig && rmdir .bak/s165 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing (after the change is committed). `.bak/` is never committed.

## Running the flows by hand

From the root of the repository on a Mac with Xcode, CocoaPods and Maestro (`ios/` and `build/` are in `.gitignore` and are never committed):

```sh
CI=1 npx expo prebuild -p ios --clean --no-install
(cd ios && LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 pod install)
(cd ios && xcodebuild -workspace Hitokotome.xcworkspace -scheme Hitokotome -configuration Release -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' -derivedDataPath ../build/dd CODE_SIGNING_ALLOWED=NO build)
UDID=...   # the simulator to use
xcrun simctl install "$UDID" build/dd/Build/Products/Release-iphonesimulator/Hitokotome.app
for f in smoke default-set register edit paste listen practice attempts hint look; do
  MAESTRO_DISABLE_UPDATE_CHECK=true maestro --device "$UDID" test "e2e/$f.yaml" || echo "FAILED: $f"
done
```

`npm run e2e:ios` (`.koba/e2e-ios.sh`) does the same on a simulator of its own.

## Seen when this spec was written

On 71b3375 with spec 164 applied and committed locally (d2f24b2) and this patch applied (not committed): lint, the type check and `npx jest` pass, 960 tests (960 before, `baseline.txt`). The run of AC-2 reported 1 passed, and the `grep -c` printed 1; the checks of AC-5 printed nothing and 1 for each of the five flows. The steps of AC-4 were run on the uncommitted change, with the size of the break of step 3 taken against the copy (`git diff --no-index --numstat`) instead of `git diff --stat`: step 2 (+1 −1) reported 1 failed with `Expected: < 10` and `Received: 10`; step 3 (the line removed, 1 deletion) reported 1 passed; step 4, with `git diff HEAD -- e2e src`, printed the id of AC-1. With `TODAY_NEW_MAX = 10` the line fails with `Received: 12`. The patch applies on d2f24b2 and on 71b3375.

The flows were run on a Release build of d2f24b2 for the simulator (the app is the same with this patch), on an iPhone 14 simulator with iOS 26.5, with Maestro, one flow at a time. The flows of this patch were run twice, before and after two comment lines of five flows were reworded, and the same steps passed both times (`.koba/evidence/165/e2e.txt` keeps the step lines):

| Flow | Before (the flows of d2f24b2) | After (this patch) |
|---|---|---|
| `smoke` | passed | passed, 7 steps |
| `default-set` | failed: assert `'[0-9]+問.*練習する'` | passed, 7 steps |
| `register` | not run: `launchApp` with `clearState` stopped at "No space left on device" on the Mac (about 2 GB free) | passed, 32 steps |
| `edit` | passed | passed, 47 steps |
| `paste` | failed: assert `'[0-9]+問.*練習する'` | passed, 29 steps |
| `listen` | failed: tap `'[0-9]+問.*練習する'` | passed, 27 steps |
| `practice` | failed: tap `'[0-9]+問.*練習する'` | passed, 22 steps |
| `attempts` | failed: tap `'[0-9]+問.*練習する'` | passed, 36 steps |
| `hint` | failed: tap `'[0-9]+問.*練習する'` | passed, 19 steps |
| `look` | failed: assert `'[0-9]+問.*練習する'` | passed, 40 steps |

`practice.yaml` without its step `- tapOn: '案内を閉じる'` failed at the wait for 聞く (10 seconds): the answer held under the lines of spec 162 is not whole until they are taken away. The assertion of `Hello-en` before it passed anyway: the words not yet shown are drawn in the colour of the card, so Maestro finds them (Decisions for a human).

## Decisions for a human

- **The button by its id, not its words.** The main button reads 「練習する」, or 「もう少し練習する」 once today's amount is done (spec 146); its test id `practise-button` stays the same, and `register.yaml` already used it. The flows tap it by the id; `default-set.yaml` and `practice.yaml` also check the words 「練習する」 where the flow is about them (assistant's choice). Matching the words alone (`'練習する'`) was the other way; it would break again if the label changes.
- **The count read as 「T問中N問目」.** The pill at the top is one element whose name for VoiceOver is 「T問中N問目」 (spec 161); its text 「N / T」 is not read by Maestro apart from it. With one or three phrases T is 1 or 3, not 10 (the practice has that many sentences). The flows assert the first sentence only.
- **The plan of home in `default-set.yaml`.** The old selector looked for a count beside 練習する; the count is now the plan of the hero, 「10問・約3分」「10問で終わります」 (spec 146). The flow asserts it, so the flow of a new install still checks the ten (assistant's choice; the other flows do not).
- **The weak assertion of the answer in `practice.yaml`.** `extendedWaitUntil: visible: 'Hello-en'` passes while the answer is still held, because the hidden words are drawn in the colour of the card (`palette.card`) and stay in the tree. The flow is left as it was; its wait for 聞く is what shows the whole answer (as the comments of `hint.yaml` say). Removing the line or asserting `answer-word-shown` was the other way; that is a change for the owner.
- **No new flow.** No flow opens 型をえらぶ (spec 163) or 質問に答える (spec 164), or presses もう少し練習する, 答えを見る or 吹き出しを閉じる. This spec only makes the ten flows follow the app; adding flows for those screens is left to the owner.
- **E2E stays off the gate.** `.koba/verify.sh` runs the flows only with `KOBA_E2E=1` on a Mac, and no workflow of `.github/workflows/` runs them (`koba.yml` calls the Linux check of koba; `release.yml` builds for the stores). So they can break again without a check failing. When and where to run them (a nightly run, before a release) is the owner's decision of 2026-12-13, still open.
- **The run before the change of `register.yaml`.** It stopped at the start for a lack of disk space on the Mac, not at a step of the flow; it does not use the old selector and passed after the change, which does not touch it.
- **The one line of #680 is long.** It is one line, as #680 asks, and counts today's amount with the same functions `src/App.tsx` calls (`todayAmount`, `todayPattern`, `chunkPhrases`), read with `require` as the test file does elsewhere. A helper of its own, or an import of `todayAmount` at the top, would split it into more lines (assistant's choice to keep one).
- **Every phrase, not the phrases switched on.** The line counts today's amount over every phrase of the database, where home counts the phrases of the sets switched on with a Japanese sentence (`onPhrases`). On this test's database (`bothSetsDatabase`: both sets on, every phrase with its Japanese) the two are the same. Filtering as home does would need the switched-off ids in the line as well; if a later test of this kind switches a set off, the line should take them (assistant's choice to keep it as it is).
- **Docs (not changed here).** `docs/` says nothing of the selectors of the flows. Nothing is asked of a human there.
