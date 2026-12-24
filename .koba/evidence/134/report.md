# Evidence: spec 134 accessibility — names, figures with units, chip and filter hit areas

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-24T14:15:33Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/134-a11y-names-targets.patch`, and the patch-id of the branch's `src` diff against the patch file's | met | The reverse check succeeds. Both patch-ids are `27e81d2cef4b959d707f04753c2f395fbfc75a40`, the id the spec gives. |
| AC-2 | The new tests pass | `.koba/evidence/134/ac2.txt`; re-ran `npx jest -t "spec 134"` | met | `Tests: 814 skipped, 5 passed, 819 total`; same result on re-run. The 5 test names match the spec's list, in the group "names and places to press (spec 134)". |
| AC-3 | The changed test passes | `ac3.txt`; re-ran the command | met | `Tests: 311 skipped, 1 passed, 312 total`. In the diff, the only change to the test is the name it looks the tile up by, 3秒チャレンジ to 3秒で言える？. |
| AC-4 | The new tests fail without the change | `.koba/evidence/134/ac4.txt` | met | `Tests: 5 failed, 814 skipped, 819 total`, each of the 5 spec-134 tests listed as failing. The patch-id line after the files were put back is the AC-1 id. `.bak/` is not present and was not committed. |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Only `src/App.test.tsx`, `src/App.tsx` and `src/PhraseSets.tsx`, all in Scope. The spec, work item and patch files were already on main. |
| AC-6 | The checks pass, and no test is removed | `verify.log`, `result.json` (ok, exit 0, head 27d9086); full unit tests on an `origin/main` copy (2fcad21) | met | The branch passes with 819 tests; main gives 814, so exactly 5 more. Lint and the type check pass on re-run. The spec's 822/817 figures were measured on fb68b66, before spec 133 was merged; the criterion is relative, so it still holds. |

## Files touched

- Changed: `src/App.test.tsx`, `src/App.tsx`, `src/PhraseSets.tsx`
- Changes not in the spec: no (the source diff is exactly the patch)
- Changes to tests or verification settings: no change to verification settings (`.koba/`, `package.json`, lint and jest settings unchanged). In tests, 5 tests added and 1 existing test ("home has the 3-second challenge") changed as the spec names; no `skip`, `only` or `todo`, none removed or renamed.

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test: "on home, each figure of この7日間 is one element read with its unit": the expected label for `week-time` is built from the time the screen shows (`` `この7日間、勉強時間 ${shown}` ``). The shown time itself is not pinned (for example to `0分`). The spec asks for "the time as shown", so this is acceptable, but a wrong time would still pass.
- Weak test: "3秒で言える？ is read and pressed by the words it shows": for the tiles 場面で言う and 続きを言う, the test only checks that the label starts with the shown name (`startsWith`). For 3秒で言える？ it checks the exact label.
- Weak test: the chip and filter tests check the style values (slop plus height reaches 44, the padding and negative margin are there). A unit test cannot show that the slop really responds to touch on a device; that is left to human check (4), as the spec says.
- Conditional instruction "If the patch does not apply, stop and write a record": the patch applied (patch-ids match, reverse check succeeds), so the record branch was not taken.
- Conditional instruction "Do not run `npm ci` or `npm install`": nothing shows either was run; `package.json` and the lock file are unchanged.
- Conflicts with the project's testing rules: none. Unit tests only, no E2E flow or screenshot; the spec names the one existing test it changes.

## Things for a human to check

From the spec's `human_check`:

1. On a real iPhone with VoiceOver (or Accessibility Inspector on the simulator), home reads 「3秒で言える？」 on its tile, and 「この7日間、勉強時間 N分」 and 「この7日間、口に出したフレーズ Nフレーズ」 each as one stop.
2. The calendar reads 「今日 N回練習」 and 「続けて N日」 each as one stop.
3. With Voice Control on a real iPhone, 「3秒で言える？をタップ」 opens the challenge.
4. With VoiceOver off, taps just above and below a scene chip of 場面からえらぶ (within 3 pt) open the scene, and taps just above and below a filter of フレーズ集 (within 2 pt) change the filter. Whether the padding fix really removes the clipping is unconfirmed until this check.
5. The chips, the filters and what is around them sit where they were before: the operator attaches before and after screenshots of home and フレーズ集 in a comment on the pull request.

## Follow-ups

- `src/App.test.tsx`, "on home, each figure of この7日間 is one element read with its unit (spec 134)": pin the expected study time (for example `勉強時間` with a fixed value) instead of building the expected label from the shown text.
