---
id: 120
title: "Documents only: a draft of the store listing text"
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/120-store-listing.md
irreversible: []
issues: [481]
human_check: [that the data paragraph (「データについて」, "Your data") says no more than the privacy policy, the wording of every field in `docs/store-listing.ja.md` and `docs/store-listing.md` (published to the stores), that the English says what the Japanese says, the points under Decisions for a human]
---

## Purpose

Preparation for the stores (#481, decided by the owner on 2026-12-22). The text of the store pages is drafted in the repository, where the owner can edit it before entering it in App Store Connect and the Play Console: the app's name, the App Store's subtitle, promotional text, keywords and description, and Google Play's short description. Each field fits the limit of the store's official help, and every feature it names is in the app. Screenshots and the feature graphic come later (#481).

## Scope

- In scope: `docs/store-listing.ja.md` (new), `docs/store-listing.md` (new)
- Out of scope: every other file; the code; `docs/requirements*.md`

## The change

The change is exactly what `work-items/120-store-listing.patch` makes: apply it with `git apply work-items/120-store-listing.patch` and change nothing else. If the patch does not apply, stop and write a record instead of changing it. In words: two pages, Japanese and English, each with a link to the other at the top, the official pages the limits come from, one heading per field with its limit (「上限 N 文字」「上限 N バイト」 / "up to N characters", "up to N bytes") followed by the text in a ```` ```text ```` block, and what is not decided yet (the price, the store name, the screenshots).

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/120-store-listing.patch` succeeds on the branch, and `git diff origin/main...HEAD -- docs \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/120-store-listing.patch` |
| AC-2 | Every field fits its limit | Save the script under "Check of the limits" to `$TMPDIR/limits.mjs` and run `node $TMPDIR/limits.mjs docs/store-listing.ja.md docs/store-listing.md`; it exits 0, prints 6 lines for each file, each ending in `ok`. Record the output in `.koba/evidence/120/ac2.txt` |
| AC-3 | The features the text names are in the app | Each of these prints at least one line; record the outputs in `.koba/evidence/120/ac3.txt`: `git grep -n "DELAY_CHOICES = \[3000, 5000, 7000, 9000\]" -- src`; and, for each of 3秒チャレンジ, 場面で言う, 続きを言う, ひと言目だけ, 型を練習する, 毎日の通知, 勉強時間, カレンダー, 旅行で困ったとき, 雑談をつなぐ, 進捗と遅れを伝える, 会議を回す, 聞く, まとめて足す: `git grep -n -- "<word>" -- src ':!*.test.*'`; and these, for the features named without a label: `git grep -n "export function answerDelayFor" -- src/answerDelay.ts` (the time gets shorter per phrase), `git grep -n "export function isDue" -- src/leafState.ts` (phrases said come back later), `grep -n expo-share-intent app.json` (the share menu), `git grep -n practisedToday -- src/noticePlan.ts` (no notice on a day already practised) |
| AC-4 | The pages link to each other and to the existing pages | `grep -c "(store-listing.md)" docs/store-listing.ja.md` and `grep -c "(store-listing.ja.md)" docs/store-listing.md` each print 1 or more; `docs/privacy-policy.md`, `docs/privacy-policy.ja.md`, `docs/store-privacy.md`, `docs/store-privacy.ja.md`, `docs/support.md` and `docs/support.ja.md`, which the pages link to, exist |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the two files in Scope, `specs/120-store-listing.md`, `work-items/120-store-listing.md`, `work-items/120-store-listing.patch`, and files under `.koba/evidence/120/` |
| AC-6 | The checks pass | `.koba/verify.sh` passes. No code or test changes (AC-5) |
| AC-7 | The data paragraph says what the privacy policy says | Each prints at least one line; record the outputs in `.koba/evidence/120/ac7.txt`: `grep -n "アカウントの登録もありません" docs/privacy-policy.ja.md` and `grep -n "アカウントの登録はいりません" docs/store-listing.ja.md`; `grep -n "端末の中だけに保存" docs/privacy-policy.ja.md docs/store-listing.ja.md` (both files); `grep -n "広告、利用状況の分析" docs/privacy-policy.ja.md` and `grep -n "広告や利用状況の分析" docs/store-listing.ja.md`. The listing says nothing else about data |

New tests (0). Existing tests that change (0).

### Check of the limits

Characters are counted as Unicode code points without line breaks; bytes as UTF-8.

```js
import fs from 'node:fs';
for (const f of process.argv.slice(2)) {
  const s = fs.readFileSync(f, 'utf8');
  const re = /^### .*?(?:上限 (\d+) (文字|バイト)|up to (\d+) (characters|bytes)).*\n\n```text\n([\s\S]*?)\n```/gm;
  let m, n = 0, bad = 0;
  while ((m = re.exec(s))) {
    n++;
    const limit = Number(m[1] ?? m[3]);
    const bytes = (m[2] ?? m[4]) === 'バイト' || (m[2] ?? m[4]) === 'bytes';
    const text = m[5].replace(/\n/g, '');
    const size = bytes ? Buffer.byteLength(text, 'utf8') : [...text].length;
    console.log(`${f}: ${size}/${limit}${bytes ? ' bytes' : ''} ${size <= limit ? 'ok' : 'OVER'}`);
    if (size > limit) bad++;
  }
  if (n !== 6 || bad) { console.log(`${f}: ${n} fields, ${bad} over`); process.exitCode = 1; }
}
```

(When the patch was made: Japanese 23/30, 15/30, 64/170, 94/100 bytes, 735/4000, 40/80; English 29/30, 29/30, 161/170, 76/100 bytes, 1637/4000, 72/80.)

## Decisions for a human

- **The store name adds a few words** to 「Hitokotome」 (「Hitokotome 英語のひと言目を口に出す」, "Hitokotome: Say It in English"); the name on the home screen does not change. The stores allow 30 characters; whether to use them is the owner's call.
- **No price is mentioned**, since it is not decided.
- **Google Play's description is the App Store's**, with no separate text.
- **Keywords** leave out the app's name and the names of other apps (Apple's rule); the Japanese ones fit 100 bytes, about 30 characters.
- **The contact** in the description is the support page of spec 117; the email address of #478 is not decided.
- **The English page** uses American spelling and names the listen button as 聞く, since the app's screens are in Japanese.
- The limits were read from the official help on 2026-12-22 (links on the pages).
