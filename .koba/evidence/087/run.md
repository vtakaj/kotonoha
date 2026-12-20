Spec 087 passed both checks again on this branch, now that main (spec 086, PR #366) is merged into it. No code changed in this run.

- **Verification:** `koba-verify 087` passed (exit code 0, koba v0.11.0): lint, type check and all 551 unit tests.
- **Verifier's verdict:** pass. All 10 acceptance criteria are met, with no changes outside the spec and nothing that weakens verification.
- **What was done:** the implementation and tests from the earlier run were already committed, so the implementer only ran verification. I committed the refreshed evidence and verdict as `033e2c8 Evidence: spec 087`. Following your CLAUDE.md, the commit has no Claude signature.
- **Evidence page:** `.koba/evidence/087/report.md`
- **Merge:** I did not push, open a PR, or run the merge. If this run was not started by `koba-run`, please run `koba-merge 087` on this branch.

**Things for a human to check (on a device):**
- On a 375-point-wide iPhone, each of the three criterion lines fits on one line under its count, with no wrap and nothing cut, and reads well.
- The ？ at the top right of the leaves panel is easy to hit and does not crowd the name of the まだ column.
- The 葉の色の決まり sheet comes up over home with the dim shade, and its rules, day tags and order line read well.
- 閉じる, a tap on the shade, and the Android back button each close the sheet.

**Follow-ups (these did not block the merge):**
- The test for the sheet should also check the text style of the もうちょい rule body (body font, 15, `text`). Today only the 言えた and まだ rule bodies are checked.
- No unit test checks whether the ？ overlaps the まだ column's name or count. Check this on the device; if it overlaps, add padding or a test in a later spec.

No records were written in this run, so there is no draft retro.
