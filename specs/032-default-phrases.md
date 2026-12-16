---
id: 032
title: A default phrase collection
status: approved         # draft / approved / done (only a human can set approved)
work_item: work-items/032-default-phrases.md
irreversible: [the table phrases gets the column setId and the schema version becomes 2; a database created by this version holds the 30 phrases of the default set]
issues: []
human_check: [the owner reads the 30 pairs of the default set in src/phraseSets/defaultSet.ts and finds the Japanese and the English natural and not copied from a book or a site, on the simulator after deleting the app and installing this build that the top screen lists the 30 phrases with the first pair of the set on top]
---

## Purpose

A user who installs the app finds a default collection of 30 phrases and can practise at once. The empty top screen (「最初の1枚から。」) is then seen only after removing every phrase. The phrases are marked as coming from the default set, so that later work (R-20) can tell them apart.

## Scope

- In scope: the data of the default set in `src/phraseSets/defaultSet.ts`; schema version 2 in `src/storage/database.ts` (the column `setId`); adding the set to a newly created database, in a function that `src/storage/openDatabase.ts` calls; unit tests in `src/phraseSets/defaultSet.test.ts` and `src/storage/database.test.ts`
- Out of scope: any screen change, a list of sets, adding or removing a set by hand, purchases, showing where a phrase came from, the `Phrase` type returned by the repository (it does not gain `setId`), any new dependency. The E2E flows in `e2e/` that assume a new install starts empty (E2E is off the gate) are left as they are. They are every flow that checks for the empty top screen or registers a phrase and then practises it: `attempts.yaml`, `chunk.yaml`, `edit.yaml`, `hint.yaml`, `listen.yaml`, `look.yaml`, `paste.yaml`, `practice.yaml` and `register.yaml`. The implementer writes a koba record that names them, which `koba-run` turns into an issue, and a later spec fixes them

## Rules

1. **The set.** `src/phraseSets/defaultSet.ts` exports `DEFAULT_SET: { id: 'default'; phrases: { native: string; target: string }[] }` with exactly these 30 pairs, in this order (Japanese, then English):
   1. 聞き取れませんでした。もう一度言ってもらえますか / Sorry, I didn't catch that. Could you say it again?
   2. もう少しゆっくり話してもらえますか / Could you speak a little more slowly?
   3. 画面は見えていますか / Can you see my screen?
   4. 音声が途切れています / Your audio is cutting out.
   5. 少し考えさせてください / Let me think about that for a second.
   6. 確認ですが、来週からということですね / Just to confirm, you mean starting next week?
   7. いい質問ですね / That's a good question.
   8. 確認して、あとで連絡します / I'll check and get back to you.
   9. 今日はここまでにしましょう / Let's wrap up here for today.
   10. お時間をいただきありがとうございます / Thanks for your time.
   11. 少し話がそれますが / This is a bit off topic, but...
   12. それはまだ決まっていません / That hasn't been decided yet.
   13. 何か質問はありますか / Do you have any questions?
   14. 遅れてすみません / Sorry I'm late.
   15. 先に始めていてください / Please go ahead and start without me.
   16. それはどういう意味ですか / What do you mean by that?
   17. それは知りませんでした / I didn't know that.
   18. なるほど、そういうことですね / I see. That makes sense.
   19. 私もそう思います / I think so too.
   20. いつもそうとは限らないと思います / I'm not sure that's always the case.
   21. 週末は何をしていましたか / What did you do over the weekend?
   22. 最近忙しいです / I've been busy lately.
   23. 何かおすすめはありますか / Do you have any recommendations?
   24. 道に迷ったみたいです / I think I'm lost.
   25. これはいくらですか / How much is this?
   26. ちょうど仕事に出るところです / I'm about to leave for work.
   27. まだ宿題をやっています / I'm still working on my homework.
   28. 来月、京都に行く予定です / I'm planning to visit Kyoto next month.
   29. 気分によります / It depends on my mood.
   30. 難しいのは、続けることです / The hard part is keeping it up.
2. **Schema version 2.** `SCHEMA_VERSION` becomes `2`. `migrate(db)` brings a database of version 0 or 1 to version 2: version 0 gets the tables of version 1 first; then the step to version 2 adds the column `setId TEXT` (no default, so existing rows hold NULL) to `phrases` and sets `PRAGMA user_version = 2`. A database of version 2 is not changed. No existing row, column or index is removed or changed. `migrate` resolves to `{ created: boolean }`, `true` only when the database was at version 0 before the call
3. **Adding the set.** A function `addPhraseSet(db, set)` in `src/storage/phraseSets.ts` inserts every pair of `set` into `phrases` with `setId` equal to `set.id`, languages `ja` and `en`, a new id each, and one shared `createdAt`, in one transaction (all or none). The pairs are inserted last-first, as `addMany` does, so the first pair of the set is listed on top; each row is inserted by its own call of `runAsync`. The sentences are stored as given
4. **When the set is added.** `prepareDatabase(db)` in `src/storage/phraseSets.ts` calls `migrate(db)` and, only when it resolves `{ created: true }`, calls `addPhraseSet(db, DEFAULT_SET)`. `openDatabase()` calls `prepareDatabase` in place of `migrate`. A database of version 1, with or without phrases, gets no phrase from the set. If the app is stopped between the two steps, the database is at version 2 and does not get the set; this is accepted. `createTestDatabase()` keeps calling `migrate` only, so the unit tests start with no phrase as before
5. **Order of practice.** Which phrases of the set a first practice picks, and in what order, is not decided by this spec: they share one `createdAt`, and `selectPractice` (spec 010) is not changed
6. **Afterwards** the phrases of the set are ordinary phrases: the repository returns them with the same fields as any other phrase, and correcting, removing, practising and writing out work on them unchanged. They have no attempts, so their leaves start pale

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `DEFAULT_SET.id` is `default` and `DEFAULT_SET.phrases` equals the 30 pairs of rule 1 in that order | `src/phraseSets/defaultSet.test.ts`: "the default set is the 30 pairs of spec 032" (compared with a literal written in the test) |
| AC-2 | Every pair is well formed: each native sentence holds a Japanese character, each target sentence holds a Latin letter, no sentence holds a tab, a carriage return or a line feed or has spaces at either end, no two pairs share the same native or the same target, and no target equals the target of an example in `chunks` from `src/chunks.ts` | `src/phraseSets/defaultSet.test.ts`: "every pair of the default set is well formed" |
| AC-3 | Exactly five pairs (26 to 30) are practised as patterns: `chunkFor(target)` from `src/chunks.ts` gives a pattern for those five targets and `undefined` for the other 25 | `src/phraseSets/defaultSet.test.ts`: "five pairs of the default set open with a pattern" |
| AC-4 | A new database: on an empty in-memory database, `prepareDatabase` leaves `PRAGMA user_version` at 2 and `phrases` with 30 rows, each with `setId` `default`, `nativeLang` `ja`, `targetLang` `en`, one shared `createdAt` and distinct ids; `phraseRepository(db).list()` returns the 30 pairs with the first pair of rule 1 first and the last pair last | `src/storage/database.test.ts`: "a new database gets the default set" |
| AC-5 | A database of version 1: an in-memory database built with the version 1 schema (written out in the test) and holding two phrases and one attempt is brought to version 2 by `prepareDatabase`; it then holds the same two phrases with `setId` NULL and the same attempt, and no other phrase. The same with no phrase at version 1 gives no phrase | `src/storage/database.test.ts`: "an existing database keeps its phrases and gets no set" |
| AC-6 | `migrate` resolves `{ created: true }` on an empty database and `{ created: false }` on a database of version 1 or 2; calling `prepareDatabase` twice on the same new database leaves 30 phrases, not 60; after removing all 30 with the repository, `prepareDatabase` on the same database leaves 0 phrases | `src/storage/database.test.ts`: "the set is added once" |
| AC-7 | `addPhraseSet` is all or none: when the third call of `runAsync` that inserts into `phrases` throws (a test database wrapped for this), no row of the set is left in `phrases` | `src/storage/database.test.ts`: "adding a set is all or none" |
| AC-8 | The phrases of the set are ordinary: after `prepareDatabase` on a new database, removing one with the repository leaves 29, correcting one changes only its two sentences, `exportText` of the list gives 30 lines, the set's phrases start with no attempt, recording an attempt on one with the attempt repository works as for any phrase, and each object `list()` returns has exactly the keys `id`, `native`, `target`, `nativeLang`, `targetLang` and `createdAt` (no `setId`) | `src/storage/database.test.ts`: "the phrases of the set are ordinary phrases" |
| AC-9 | `src/storage/openDatabase.ts` calls `prepareDatabase` and not `migrate`; `src/storage/testDatabase.ts` still calls `migrate` and not `prepareDatabase` | `grep -c prepareDatabase src/storage/openDatabase.ts` prints at least 1 and `grep -c "migrate(" src/storage/openDatabase.ts` prints 0; `grep -c "migrate(" src/storage/testDatabase.ts` prints at least 1 and `grep -c prepareDatabase src/storage/testDatabase.ts` prints 0 |
| AC-10 | No screen file changes, no dependency is added, and no existing test is removed or renamed | `git diff --name-only origin/main...HEAD -- src/App.tsx src/Practice.tsx src/ui.tsx src/Leaf.tsx package.json package-lock.json app.json` prints nothing; `git diff -G "^[[:space:]]*it[.(]" --name-only origin/main...HEAD -- src`, `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- src` and `git diff -G "^[[:space:]]*describe[.(]" --name-only origin/main...HEAD -- src` list only new test files, or files whose diff the verifier reads and finds only added tests |
| AC-11 | The checks pass | `.koba/verify.sh` passes |
| AC-12 | The E2E flows left broken are recorded | The verifier finds, under `.koba/log/`, a record of this run that names the nine flows listed under Out of scope |

## Decisions for a human

- None. The owner decided the default collection is in 1.0 (pull request #123). The 30 pairs are the assistant's proposal; the owner reads them in the pull request of the work (`human_check`)
