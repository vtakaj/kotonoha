# Work item 077: Shorter time before the answer, by times said

## Request

#304 (owner): shorten the time before the answer step by step as a phrase is said more often (for example 5 s → 3 s → 2 s), so that getting faster is seen. Keep the manual choice in the settings.

## What we know

- The setting (3, 5, 7, 9 s; 7 by default) is taken once when practice starts and used for every phrase.
- Practice gets the saved attempts of before the practice; the said count of a phrase is its `ok` results.

## Decisions

1. Per phrase: said 2 times → at most 5 s, 4 → at most 3 s, 6 → at most 2 s. The setting is the longest time and the start.
2. Count from the results saved before practice began.
3. Show 「〈n〉秒に短縮」 under the bar when shortened; explain it in the settings.
