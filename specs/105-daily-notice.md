---
id: 105
title: A daily notification, off until turned on, brings the English chunk of 今日のひとこと目 at a chosen time
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/105-daily-notice.md
irreversible: []
issues: [294]
human_check: [the owner installs a new build on a phone (expo-notifications is a native module), turns on 毎日の通知 in the settings, allows it, and the next morning gets one notification with the English chunk; a tap on it starts practice of that chunk]
---

## Purpose

#294, R-35: the owner wants the chunk itself to arrive as a notification, so that one look at the phone is already practice. The owner approved the dependency `expo-notifications` on the issue. The notification is local (nothing leaves the device), off until the user turns it on, and comes at most once a day.

## Scope

- In scope: `package.json`, `package-lock.json`, `app.json`, `src/App.tsx`, `src/App.test.tsx`, `src/Settings.tsx`, `src/appConfig.test.ts`, `src/dailyNotice.ts` (new), `src/dailyNotice.test.ts` (new), `src/noticePlan.ts` (new), `src/noticePlan.test.ts` (new), `src/storage/index.ts`, `src/storage/settingsRepository.ts`, `src/storage/settingsRepository.test.ts`
- Out of scope: the database schema (the setting is two rows of the existing `settings` table, no migration); `todayPattern`; remote (push) notifications; `docs/`; `e2e/`; every other file

## The change

The change is exactly what `work-items/105-daily-notice.patch` makes, on top of spec 104: apply it with `git apply work-items/105-daily-notice.patch` and change nothing else. The patch applies only once spec 104 (#441) is merged into main; if it does not apply, stop and write a record instead of changing it. In words:

1. **Dependency** (`package.json`, `package-lock.json`): `expo-notifications ~58.1.12`, added with `npx expo install` (its own dependencies come with it in the lock). **App config** (`app.json`): the plugin `["expo-notifications", { "enableRemoteNotifications": false }]` before the release signing plugin, which stays last. Without it, prebuild applies the plugin with remote notifications on and adds the `aps-environment` entitlement.
2. **Settings** (`src/Settings.tsx`): a section 「毎日の通知」 under 「判定するところ」 and above the version. Its panel has the row 「今日のひとこと目を、1日1回」 with a switch (role switch, label 「毎日の通知」, off by default, the look of the switches of フレーズ集), and the row 「時刻」 with 「−」 「8:00」 「＋」 (labels 「30分早く」「30分遅く」), which move the time by 30 minutes and wrap between 0:00 and 23:30. Under it: 「英語のチャンクがそのまま届きます。その日に練習していれば届きません。」. When the permission is refused: 「通知が許可されていません。端末の設定で許可してください」; when the save fails: 「保存できませんでした」.
3. **Storage** (`src/storage/settingsRepository.ts`): `dailyNotice` ('1' / '0', off with no row or any other value) and `noticeMinutes` (minutes from 0:00 on the half hour, 480 with no row or a value off the half hours; a value off the half hours is refused).
4. **Permission** (`src/dailyNotice.ts`): asked only when the switch is turned on, never at launch; not asked again when already granted; on Android the channel 「daily」 is made first. When refused, the switch stays off and nothing is stored.
5. **Schedule** (`src/noticePlan.ts`, `src/dailyNotice.ts`, `src/App.tsx`): the next 7 days (`NOTICE_DAYS`), each at the chosen time, with the title 「今日のひとこと目」, the body the `pattern` of the chunk `todayPattern` gives for that day (e.g. 「I feel like ~」) and the data `{ chunkId }`. No notice on a day with any saved attempt, nor at a time already past. The whole schedule is cancelled and scheduled again, one replacement at a time, whenever the plan changes: launch, a saved attempt, a new day, a set turned on or off, the switch or the time. Off empties it. Without the permission nothing is scheduled.
6. **Tap** (`src/App.tsx`): a tap on the notification, while the app runs or when it opened the app (once the phrases are read), closes the settings, the contents of a set and フレーズ集, and starts the practice of that chunk as the ▶ of 今日のひとこと目 does; the response is then cleared so it is not handled twice. While something is being written or practised (register, paste, edit, a sheet, practice, the challenge, 続きを言う, 場面で言う) the app only opens. A chunk with no phrase on the device starts nothing.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/105-daily-notice.patch` succeeds on the branch |
| AC-2 | The only new direct dependency is `expo-notifications` | `git diff origin/main...HEAD -- package.json` adds only the line of `expo-notifications` |
| AC-3 | Notifications are local only | `src/appConfig.test.ts` › "app.json › notifications are local only: the expo-notifications plugin has remote notifications off" passes; `npx expo config --type introspect --json` is saved as `.koba/evidence/105/introspect.json`, and in it `ios.entitlements` has no key `aps-environment` and `ios.infoPlist.UIBackgroundModes` does not contain `remote-notification` |
| AC-4 | The settings, the permission, the schedule and the tap behave as above | the tests listed below pass |
| AC-5 | The tests catch a notice on a day already practised, and a tap that starts practice while busy | (a) In the working tree, change `for (let day = practisedToday ? 1 : 0;` in `src/noticePlan.ts` to `for (let day = 0;` and run `npx jest src/App.test.tsx -t "no notification on a day already practised"`; (b) change `if (busy || !chunk || own.length === 0) return;` in `src/App.tsx` to `if (!chunk || own.length === 0) return;` and run `npx jest src/App.test.tsx -t "a tap during the 3-second challenge"`. Record in `.koba/evidence/105/` both Jest outputs, each of which must show that test failing; then undo both changes |
| AC-6 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/105-daily-notice.md`, `work-items/105-daily-notice.md`, `work-items/105-daily-notice.patch`, and files under `.koba/evidence/105/` |
| AC-7 | The checks pass, with 30 more tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the total on `git merge-base origin/main HEAD` plus 30 |

New tests (30):
  - `src/App.test.tsx` › "the daily notification (R-35, #294) › the settings show 毎日の通知, off and at 8:00 until changed; nothing is asked or scheduled"
  - `src/App.test.tsx` › "the daily notification (R-35, #294) › turned on and allowed: it is on, stored, and the next 7 days are scheduled with the English chunk at 8:00"
  - `src/App.test.tsx` › "the daily notification (R-35, #294) › turned on and not allowed: the switch stays off with a short message, and nothing is stored or scheduled"
  - `src/App.test.tsx` › "the daily notification (R-35, #294) › turned off: the schedule is emptied and the switch is stored off"
  - `src/App.test.tsx` › "the daily notification (R-35, #294) › the time moves by 30 minutes, is stored, and the schedule follows it"
  - `src/App.test.tsx` › "the daily notification (R-35, #294) › the time wraps between 0:00 and 23:30; a failed save keeps the stored time and says so"
  - `src/App.test.tsx` › "the daily notification (R-35, #294) › no notification on a day already practised: one saved attempt today leaves today out"
  - `src/App.test.tsx` › "the daily notification (R-35, #294) › practice today takes today's notification away"
  - `src/App.test.tsx` › "the daily notification (R-35, #294) › a tapped notification starts practice of its chunk, as the ▶ of the card does"
  - `src/App.test.tsx` › "the daily notification (R-35, #294) › a tap that opened the app starts the practice once the phrases are read"
  - `src/App.test.tsx` › "the daily notification (R-35, #294) › a tap during the 3-second challenge only opens the app: the challenge goes on"
  - `src/App.test.tsx` › "the daily notification (R-35, #294) › a tap for a chunk not on the device starts nothing"
  - `src/appConfig.test.ts` › "app.json › notifications are local only: the expo-notifications plugin has remote notifications off"
  - `src/dailyNotice.test.ts` › "scheduleNotices › replaces the schedule: everything is cancelled, then each notice is scheduled at its time with the chunk"
  - `src/dailyNotice.test.ts` › "scheduleNotices › a notice whose time passed while it was planned is not scheduled"
  - `src/dailyNotice.test.ts` › "scheduleNotices › an empty plan only cancels"
  - `src/dailyNotice.test.ts` › "scheduleNotices › without the permission nothing is scheduled and nothing is asked"
  - `src/dailyNotice.test.ts` › "scheduleNotices › a failure is swallowed and the next replacement still runs"
  - `src/dailyNotice.test.ts` › "askNoticePermission › granted already: not asked again"
  - `src/dailyNotice.test.ts` › "askNoticePermission › not yet granted: asked, and the answer is given back"
  - `src/dailyNotice.test.ts` › "askNoticePermission › Android makes the channel before asking; iOS has none"
  - `src/dailyNotice.test.ts` › "chunkIdOf: the chunk of a tap on the notification, nothing for anything else"
  - `src/noticePlan.test.ts` › "the time label"
  - `src/noticePlan.test.ts` › "a week of notices at the chosen time, each the English chunk of 今日のひとこと目 of that day"
  - `src/noticePlan.test.ts` › "a time already past today is left out"
  - `src/noticePlan.test.ts` › "a day with any saved attempt has no notice; the next day has one"
  - `src/noticePlan.test.ts` › "no chunk phrase on the device: nothing is planned"
  - `src/storage/settingsRepository.test.ts` › "the daily notification is off with no row and for any value but 1, and is stored as 1 or 0"
  - `src/storage/settingsRepository.test.ts` › "the notification time is 8:00 with no row and for a stored value that is not a half hour of the day"
  - `src/storage/settingsRepository.test.ts` › "a saved notification time is read back; one off the half hours is refused and nothing is written"

Existing tests that change (1):
  - `src/appConfig.test.ts` › "app.json › the release signing plugin is the last plugin and the others are unchanged": the expected plugins gain the entry of expo-notifications.

`src/App.test.tsx` also gains `jest.mock('expo-notifications', …)` and an `afterEach` that resets it, outside any test, as `expo-speech` and `expo-sqlite` are mocked; without it every test that renders `App` fails. No other existing test changes.

(A prototype was made before writing this spec, first on origin/main 4c2bbf3 (686 tests, 658 + 28, before the two tests of the wrap and of a busy tap were added), then on the branch of spec 104 (`koba/104-no-leaf-states`, 2c45459), where the one conflict (the imports of `App.tsx`) was resolved and the call that closed the removed rules sheet was dropped: with the patch, `npx tsc --noEmit` and `npx oxlint --deny-warnings src` print no error and `npx jest` passes 685 tests, 655 + 30. On the iOS simulator, with a new native build, the settings showed the section; turning the switch on asked the permission once, the switch turned on after 許可, and ＋ moved the time to 8:30.)

## Decisions for a human

- **The body is the chunk's `pattern`** (「I feel like ~」), not the opening on the card (「I feel like...」) nor a whole example sentence.
- **The time moves in steps of 30 minutes with − and ＋,** since a free time picker needs one more dependency.
- **A tap while something is being written or practised only opens the app;** the practice does not start after it either.
- **If the permission is taken away in the OS settings,** the switch stays on and nothing is scheduled; the switch does not turn itself off.
- **The schedule reaches 7 days ahead.** After a week without opening the app, the notifications stop, which fits "no nagging".
- **While the app is in front at the time, nothing is shown** (no foreground handler).
- **Android is not checked on a device:** exact alarms (without `SCHEDULE_EXACT_ALARM` the notice comes at an inexact time) and the channel.
- **A new native build is needed** before the owner can see this on a phone.
- **One busy state is tested for the tap (the 3-second challenge).** All eight share the one guard `busy` in `src/App.tsx`, and AC-5 (b) shows the test fails when that guard goes.
