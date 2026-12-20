# Work item 068: The follow-ups of specs 047, 048 and 049

## Request

The verifiers of specs 047 (#208), 048 (#211) and 049 (#216) left points about the phrase-set tests. The owner asked to work through the issues without stopping for questions.

## What we know

- `PhraseSets.tsx` draws each card's leaf as `<Leaf state="turning" decorative masked={!s.on} />`; its body has the test id `leaf-body`.
- `SetContents.tsx` puts `back-button`, the header and (for an own set only) `set-edit` in one row.
- Changes 1–4 and 6 pass on main (all 157 tests of `src/App.test.tsx`, tried locally before writing the spec).

## Decisions

1. Put all six points in one spec, since they touch the same file and the same screens.
2. Count the chevron strokes (>= 3) so the "every" check cannot pass on an empty list.
