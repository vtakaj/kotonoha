# Work item 105: A daily notification with the chunk

## Request

#294 (R-35): send the chunk itself as a notification. The owner approved the dependency `expo-notifications` on the issue (2026-12-22).

## Decisions

1. Local notifications only, remote off in the plugin (assistant's choice).
2. Off by default; the permission is asked only when the switch is turned on (assistant's choice, the recommendation on the issue).
3. One notice a day at a chosen time (default 8:00), none on a day already practised, the body the English chunk of 今日のひとこと目 (owner's request and the recommendation on the issue).
4. The time moves by 30 minutes with − and ＋, so no picker dependency is added (assistant's choice).
5. The schedule covers 7 days and is replaced whenever it changes (assistant's choice).
6. The change is kept as `work-items/105-daily-notice.patch`, made on top of spec 104 (assistant's choice).
