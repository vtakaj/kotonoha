---
id: 161
title: 練習する counts its ten sentences at the top (「N / 10」, the sentence in front), the same 10 as 「10問・約3分」 of home, in place of 「今日 N / M」; today's amount stays behind, and the test of spec 159 waits for the practice to move on before it counts the marks
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/161-practice-count-of-ten.md
irreversible: []
issues: [669, 677]
human_check: [on the iOS simulator or an iPhone with a development or Release build and the chunk set on, the owner (1) sees 「10問・約3分」 and 「10問で終わります」 on the hero of home, presses 練習する, and sees 「1 / 10」 at the top on the pattern card and the first sentence, 「2 / 10」 on the second, the same 「2 / 10」 on the cards of 替えて言う and the steps of 続きを言う and 質問に答える after it, then 「3 / 10」 and on up to 「10 / 10」 on the last sentence; nothing reads 「今日 N / M」; (2) presses 言えなかった once and sees the sentence come back at the end with the count still 「10 / 10」; (3) on a new install says 言えた to the end and still sees 「今日の分は終わり」 with the mark and line of はじめて、今日の分が終わった (the tap needs an iPhone); (4) with VoiceOver on, hears the pill as 「10問中3問目」 (for the third); (5) at the largest accessibility text size, sees the pill stop growing where 残り and やめる stop; (6) says whether the wording and what Decisions for a human leaves to the owner are acceptable]
---

## Purpose

Home says 練習する is 「10問・約3分」, but the top of the practice counted today's amount (「今日 0 / 7」, then 「今日 7 / 7」 with three sentences still to come) (#669). The owner decided on 2026-12-27: the top of the practice shows which of its ten sentences is in front, on the same ground as 「10問・約3分」 (PRACTICE_SIZE); today's amount (`todayAmount`) stays behind as the record of the day and is not shown in the practice. With 「今日 N / M」 gone, the test of spec 159 cannot wait on it, so it now waits for the practice to move on, which it does only once a mark is saved, before it counts the marks in the database (#677). What spec 159 made (today's amount taken when practice begins, 「今日の分は終わり」, the milestone of the first completion and one success tap) does not change.

Refs #669, #677.

## Before this spec

The patch was made on 0791b2a (`origin/main`, with spec 160 merged). Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c 'todayCount={ladder' src/App.tsx
git apply --check work-items/161-practice-count-of-ten.patch
```

`grep -c` must print `1` and `git apply --check` must succeed. If either does not, stop and write a record instead of changing anything.

## Scope

- In scope: `src/Practice.tsx`, `src/App.tsx`, `src/Practice.test.tsx`, `src/App.test.tsx`
- Out of scope: every other file, including `src/practiceSelection.ts` (`todayAmount` and `PRACTICE_SIZE` do not change), the home screen, the end screen, `e2e/` (no flow reads the pill) and `docs/`. No new dependency

## The change

The change is exactly what `work-items/161-practice-count-of-ten.patch` makes: apply it with `git apply work-items/161-practice-count-of-ten.patch` and change nothing else. The patch adds no dependency, so nothing is installed. If the patch does not apply, stop and write a record instead of changing it.

- `src/Practice.tsx`: the prop `todayCount` (`{ done, total }` of today's amount) is replaced by `countSentences` (boolean). Given, and with at least one sentence, the top shows the pill `sentence-count` (it was `today-count`) in place of 残り, reading `` `${N} / ${T}` ``: T is the number of sentences of the practice (`phrases`, the sentences of its patterns and the phrases after them; PRACTICE_SIZE for 練習する when there are enough phrases), and N is T less the sentences behind the card in front that were never shown. So the pattern card and the first sentence are 「1 / T」; a card of 替えて言う and a step of 続きを言う or 場面で言う keep the number of the sentence before them; a sentence that comes back after 言えなかった does not count again (it comes after every first showing, so the count stays at T). The pill is one element read as `` `${T}問中${N}問目` ``; its text keeps `maxFontSizeMultiplier={MAX_FONT_SCALE}`, as 残り does. `todayLeft`, `todayDone`, the end screen, the milestone and `doneTap` are not touched.
- `src/App.tsx`: a ladder (練習する, the notice, もう少し練習する) passes `countSentences={ladder}` in place of `todayCount`. `amount` and `practiceLeft` (today's amount, taken when practice begins, spec 159) are kept as they are; `amount` is no longer passed to the practice for display.

New tests (3):

- `src/Practice.test.tsx`, group "the count of the sentences at the top (spec 161)":
  - "countSentences: the top shows N / T in place of 残り; T counts the sentences, N the one in front; the swaps, the steps after them and a sentence that comes back keep N (spec 161)". One pattern of two sentences with three swaps and its steps of 続きを言う and 場面で言う, then two phrases: 1 / 4 on the card and the first sentence, 2 / 4 on the second, on each swap and each step, 3 / 4, then 4 / 4, and 4 / 4 again when the missed phrase comes back; the label `4問中4問目` and so on; no 残り and nothing with 今日.
  - "without countSentences the top shows 残り, and with no sentence it shows no count (spec 161)".
- `src/App.test.tsx`, group "the count of the ten sentences in 練習する (spec 161)", placed after the group of spec 125: "練習する shows 「1 / 10」 on the pattern card and, at each sentence, which of the ten it is, the same 10 as 「10問・約3分」 of home; the swaps keep the number and nothing shows 今日 N / M (spec 161)". A new install on WEDNESDAY (today's amount fewer than ten sentences, as in #669): home shows `${PRACTICE_SIZE}問・約3分`; the pill reads `1 / 10` (label `10問中1問目`) on the card, `i / 10` on each swap and step, `i + 1 / 10` on each sentence, never 「今日 N / M」; after each 言えた it waits for 答えを見る of the next card; the end still shows 「今日の分は終わり」 and ten marks are saved.

Changed existing tests (13):

| File | Test | What changes | Issue |
|---|---|---|---|
| `src/App.test.tsx` | "the end of the first practice of a new install (spec 159) › a new install that finishes today's amount in its first 練習する …" | After each 言えた it waits (`screen.findByText`) for 答えを見る of the next card (the end screen after the last), which comes only once the mark is saved, then checks the pill (`i + 2 / 10`, or `i + 1 / 10` while swaps follow) and that the database holds `i + 1` marks. `countNow` and `total` (read from 「今日 N / M」) are gone. What it checks at the end does not change | #677 |
| `src/App.test.tsx` | "practice starts with ten phrases, the oldest new one first" | 「今日 0 / 5」 → `1 / ${PRACTICE_SIZE}` | #669 |
| `src/App.test.tsx` | "練習する puts a turned phrase not due yet after one that is due" | 「今日 0 / 1」 → 「1 / 2」 | #669 |
| `src/App.test.tsx` | "the card practises today's pattern" | `today-count` → `sentence-count` | #669 |
| `src/App.test.tsx` | "the daily notification (R-35, #294) › a tapped notification starts practice of its chunk at its first sentence, …" and "… › 練習する shows the card of today's pattern, its sentences, then today's share: PRACTICE_SIZE sentences in all (spec 124)" | `today-count` → `sentence-count` (2 tests) | #669 |
| `src/App.test.tsx` | "もう少し練習する (spec 125) › もう少し練習する climbs …" and "… › the practice of today's pattern alone keeps 残り …" | `today-count` → `sentence-count` (2 tests; also renamed, below) | #669 |
| `src/App.test.tsx` | "替えて言う after the sentences of the pattern (spec 128) › … do not move N / T …" | `todayN` (N of 今日 N / M) → `countN` (N of N / T); the swaps still keep it (also renamed) | #669 |
| `src/App.test.tsx` | "続きを言う and 場面で言う after 替えて言う (spec 129) › … do not move N / T …" | `todayN` → `countN`; N is checked on each step (unchanged), and after the second step, with the third sentence in front, it is N + 1 (also renamed) | #669 |
| `src/App.test.tsx` | "after a practice ends by itself (spec 132) › pattern practice and scene practice after the practice of a notice has ended …" | its helper checks no `sentence-count` (was `today-count`) | #669 |
| `src/Practice.test.tsx` | "text that keeps its place at large text sizes (spec 139) › on practice, the pill at the top, やめる, …" and "the middle of practice scrolls at large text sizes (spec 140) › on a card the chip, …" | `todayCount={{ done: 0, total: 25 }}` → `countSentences`, `today-count` → `sentence-count` (2 tests) | #669 |

Renamed existing tests (4): the group "今日 N / M and もう少し練習する (spec 125)" is now "もう少し練習する (spec 125)" (its two tests); in the tests of spec 128 and spec 129, 「do not move 今日 N / M」 is now 「do not move N / T」.

Removed existing tests (2): `src/Practice.test.tsx` "todayCount: the top shows 今日 N / M in place of 残り, read at each render (spec 125)" and `src/App.test.tsx` "今日 N / M and もう少し練習する (spec 125) › 練習する shows 今日 N / M at the top; M counts the sentences of today's pattern and N moves once a sentence is marked (spec 125)": what they checked is no longer shown; the new tests take their place.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/161-practice-count-of-ten.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/161-practice-count-of-ten.patch` (`092fa0c64241756adf84df05935b11626500ab5d` when this spec was written) |
| AC-2 | The new tests and the tests of spec 159 and 160 pass | The commands of "The tests (AC-2)" below: the run exits 0, the `Tests:` line in `ac2.txt` counts no `failed`, and each of the six tests listed under "The tests (AC-2)" is `passed` in `ac2-names.txt` (6 passed when this spec was written; a test added later whose name has spec 159, 160 or 161 only adds to the count) |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/161-practice-count-of-ten.md`, `work-items/161-practice-count-of-ten.md`, `work-items/161-practice-count-of-ten.patch`, and files under `.koba/evidence/161/` |
| AC-4 | The new tests catch a count that is not the sentence in front, and a ladder without the count; the tests of spec 159 and 160 still reproduce #668; no test reads 「今日 N / M」 | The steps of "Breaking the app (AC-4)" below |
| AC-5 | The checks pass, and the tests are 1 more | `.koba/verify.sh` passes, and its `Tests:` line counts 1 test more than the `Tests:` line in `.koba/evidence/161/baseline.txt` (the same run on the branch before the change; 942 against 941 when this spec was written: 3 added, 2 removed, 13 changed (4 of them also renamed)) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/161
npx jest src/App.test.tsx src/Practice.test.tsx -t "spec 159|spec 160|spec 161" --json --outputFile=.koba/evidence/161/ac2.json > .koba/evidence/161/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' .koba/evidence/161/ac2-full.txt > .koba/evidence/161/ac2.txt
node -e 'for (const f of require("./.koba/evidence/161/ac2.json").testResults) for (const a of f.assertionResults) if (a.status !== "pending") console.log(a.status + " | " + a.fullName)' > .koba/evidence/161/ac2-names.txt
```

The six tests (each must be `passed` in `ac2-names.txt`):

1. `src/Practice.test.tsx` "the count of the sentences at the top (spec 161) countSentences: the top shows N / T in place of 残り; T counts the sentences, N the one in front; the swaps, the steps after them and a sentence that comes back keep N (spec 161)"
2. `src/Practice.test.tsx` "the count of the sentences at the top (spec 161) without countSentences the top shows 残り, and with no sentence it shows no count (spec 161)"
3. `src/Practice.test.tsx` "the two notes of the first practice are told apart (spec 159) with the two lines and the bubble both on the screen, …" (of spec 159, not changed; it matches the filter)
4. `src/App.test.tsx` "the count of the ten sentences in 練習する (spec 161) 練習する shows 「1 / 10」 on the pattern card and, at each sentence, which of the ten it is, …"
5. `src/App.test.tsx` "the end of the first practice of a new install (spec 159) a new install that finishes today's amount in its first 練習する …"
6. `src/App.test.tsx` "the end of a practice of 型をえらぶ that finishes today's amount (spec 160) a practice started from 型をえらぶ …"

## Breaking the app (AC-4)

Run the steps after the change of `src` is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Every run goes through `run`, which keeps the lines that count in `.koba/evidence/161/ac4.txt`.

1. Keep copies of the files the steps change (all temporary), and set the names of the runs:

```sh
mkdir -p .bak/s161 .koba/evidence/161
for f in App.tsx Practice.tsx; do command cp -f "src/$f" ".bak/s161/$f.orig"; done
B="$(git merge-base origin/main HEAD)"
put_back() { for f in App.tsx Practice.tsx; do command cp -f ".bak/s161/$f.orig" "src/$f"; done; }
run() { echo "== $*" >> .koba/evidence/161/ac4.txt; npx jest "$@" 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/161/ac4.txt; }
T='spec 159|spec 160|spec 161'
```

2. **N counts the marks saved, not the sentence in front.** Change only the line of N:

```sh
sed -i '' 's/const sentenceNo = phrases.length - notShown;/const sentenceNo = new Set(saved.map((s) => s.phraseId)).size;/' src/Practice.tsx
git diff --stat -- src/Practice.tsx | tee -a .koba/evidence/161/ac4.txt
run src/App.test.tsx src/Practice.test.tsx -t "$T"
put_back
```

`git diff --stat` must show 1 insertion and 1 deletion in `src/Practice.tsx`. The run must report 4 failed and 2 passed, the failed ones the two tests of "the count of the sentences at the top (spec 161)", the test of "the count of the ten sentences in 練習する (spec 161)" and the test of spec 159.

3. **A ladder without the count (残り again).**

```sh
sed -i '' 's/countSentences={ladder}/countSentences={false}/' src/App.tsx
run src/App.test.tsx -t "$T"
put_back
```

It must report 2 failed and 1 passed, the failed ones the test of "the count of the ten sentences in 練習する (spec 161)" and the test of spec 159.

4. **#668 again.** Put back the line that hands practice what is left of today's amount at each render:

```sh
sed -i '' 's/todayLeft={practiceLeft}/todayLeft={amount.left.map((p) => p.id)}/' src/App.tsx
run src/App.test.tsx -t "$T"
put_back
```

It must report 2 failed and 1 passed, the failed ones the test of spec 159 and the test of spec 160, each named on a line of its own.

5. **No test reads 「今日 N / M」 or `today-count`, and the part for spec 159 has no empty `act`.**

```sh
grep -c -e 'today-count' -e 'todayCount' src/App.test.tsx src/Practice.test.tsx src/App.tsx src/Practice.tsx | tee -a .koba/evidence/161/ac4.txt
awk '/^\/\/ ---- Spec 159 /,/^\/\/ ---- Spec 160 /' src/App.test.tsx | grep -c -e 'await act(async () => {})' -e '今日 \$' | tee -a .koba/evidence/161/ac4.txt
```

The first must print `0` for each of the four files; the second must print `0`.

6. Remove the copies and check that nothing is left changed:

```sh
git diff "$B" -- src | git patch-id --stable | tee -a .koba/evidence/161/ac4.txt
command rm .bak/s161/*.orig && rmdir .bak/s161 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing (after the change is committed). `.bak/` is never committed.

## Seen when this spec was written

On 0791b2a with the patch applied (not committed): lint, the type check and `npx jest` pass, 942 tests (941 before). The run of AC-2 reported 6 passed, and three runs of it in a row each reported 6 passed. Step 2 reported 4 failed and 2 passed, step 3 2 failed and 1 passed, step 4 2 failed (spec 159 and spec 160) and 1 passed, each named as above.

## Decisions for a human

- **The wording is 「N / T」 with no unit**, as the example the owner gave (「1 / 10」) and as 「N / M 言えた」 of 3秒チャレンジ; VoiceOver reads it as 「T問中N問目」 (one element, as the tiles of the calendar are since spec 134). 「N問目 / 10問」 or 「N / 10問」 would be longer in the pill next to やめる (assistant's choice).
- **What N is.** The sentence in front, counted from 1, so the practice opens on 「1 / 10」 and the last sentence is 「10 / 10」. The pattern card belongs to its first sentence; the cards of 替えて言う and the steps of 続きを言う and 場面で言う are not among the ten (spec 128, 129), so they keep the number of the sentence before them; a sentence that comes back after 言えなかった is not a new one, so the count stays at 10 (assistant's choice). Counting the marks done (「0 / 10」 at the start) was the other way; it reads as progress rather than 「何問目」.
- **T is the sentences of this practice**, which is PRACTICE_SIZE whenever there are enough phrases, the same constant as 「10問・約3分」. With fewer phrases on the device (for example two), T is that number, while home still says 10問 (it did before this spec too). Whether home should then say the smaller number is left to the owner.
- **Today's amount is no longer shown during practice.** It is still taken when practice begins and decides 「今日の分は終わり」, the milestone and the tap (spec 159), and the hero's 「できた！」. A user no longer sees, inside a practice, when today's amount is reached; the end screen still says it.
- **The test of spec 159 waits on 答えを見る of the next card** (or the end screen), which the practice shows only after the promise of `onMark` (the save) is settled, so the count of the marks cannot race the save (#677). The read back is not waited on by itself any more; #668 is still reproduced (step 4), because what is left empties well before the last mark. The test of spec 160 already waited for the practice to move on and is not changed.
- **Docs (not changed here)**: R-33 of `docs/requirements.md` and `docs/requirements.ja.md` says 「今日 N / M」 shows in practice when the amount is done; `docs/decisions/011-redesign-practice-first.md` and `.ja.md` (items 2 and 3) say the top line shows 「今日 N / M」. A human should change them to say the top counts the ten sentences (「N / 10」) and today's amount is shown on the end screen and on home.
- **The testID** of the pill is `sentence-count` (was `today-count`), since it no longer counts today; no E2E flow reads it (assistant's choice).
