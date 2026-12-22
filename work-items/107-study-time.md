# Work item 107: Study time and phrases said, on home and on the calendar

## Request

#385 (R-31): home shows the study time and the number of phrases practised in the last 7 days; the calendar sums by day, month and year; study time is from showing a card to its judgement, cut at 60 seconds a card; the calendar makes clear that earlier practice has no time. Owner's decision on the issue (2026-12-22).

## Decisions

1. The time is recorded per try in a new nullable column, version 11 (assistant's choice).
2. The whole time is saved and cut at 60 s when summed (assistant's choice).
3. Home uses the place left by spec 104; the calendar gets one new panel (assistant's choice).
4. The change is kept as `work-items/107-study-time.patch`, made on top of specs 105 and 106 (assistant's choice).
