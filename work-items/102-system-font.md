# Work item 102: The system typeface in place of M PLUS Rounded 1c

## Request

#393: change the rounded typeface M PLUS Rounded 1c to a normal one. The owner agreed with the recommendation on the issue: the system typeface of each platform, for every text, with the levels made by weight, size and colour; sizes and line heights checked on the simulator; and the font files and settings removed in the same change.

## Decisions

1. The system typeface, by setting no `fontFamily`; `fonts.body` and `fonts.heavy` become the weights 400 and 700 (assistant's choice, from the recommendation the owner agreed to).
2. The font package `@expo-google-fonts/m-plus-rounded-1c` and the `expo-font` plugin entry in `app.json` go; `expo-font` itself stays (owner's request on #393, assistant's choice for `expo-font`).
3. `design/kit.css` follows; the other mocks under `design/` are left as records (assistant's choice).
4. Decision 003 and R-18, which name M PLUS Rounded 1c, are changed in a separate docs PR that the owner merges.
5. The change is kept as `work-items/102-system-font.patch`, the exact text that passed in the prototype (assistant's choice).
