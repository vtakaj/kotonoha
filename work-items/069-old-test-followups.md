# Work item 069: The older test follow-ups

## Request

Older follow-up issues (#174, #181, #183, #185, #188, #193) are still open. The owner asked to work through the issues without stopping for questions.

## What we know

- Spec 047 replaced taking a set out and putting it back with a switch: the tests "putting a set back", "taking a set out" and "tagging a set", and `onSubmitEditing` on `new-tag-input`, are gone. #188 is closed; #181 points 1 and 3 no longer apply.
- "no screen shows kotonoha" already checks the settings screen.
- In "chevron and trash", the drawing includes the group `G` (stroke, width, fill) and the paths (`d` only), so the per-part check is split into paths and groups.
- All six changes pass on main (tried locally before writing the spec).

## Decisions

1. One spec for every point that still applies.
2. Points that no longer apply are closed in their issues with the reason.
