# Work item 119: the license texts joined into paragraphs

## Request

#495 (follow-ups of spec 118): the license texts break their lines early on the phone (seen on the simulator, PR #494), and no test shows a package without a license file.

## Decisions

1. Join the lines when shown, not in `src/licenses.json` (assistant's choice).
2. Test the package without a file through a function, since the list does not draw that row in the tests (assistant's choice, after trying to scroll the list in the test).
3. The other two points of #495 (the stale `run.md` of the evidence and the wording of spec 118's AC-2) are answered on #495 and not changed here (assistant's choice).
4. The change is kept as `work-items/119-license-text.patch` (assistant's choice).
