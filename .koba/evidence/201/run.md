Spec 201 passed both machine verification and the verifier's review, and both commits are in on `koba/201-follow-ups-200`. I didn't push, open a PR or run `koba-merge`; `koba-run` does those afterwards.

- **What changed**: I applied `work-items/201-follow-ups-200.patch` and nothing else. The only files touched are `src/App.test.tsx` and `src/phraseSets/chunkSet.test.ts`, and each of the two existing tests is now stricter:
  - The spec 162 test now checks that the first block has exactly 6 words, where before it only checked that the block wasn't empty.
  - The spec 200 test now fails when a pattern's fixed words aren't found, instead of falling back to an empty list and checking nothing.
- **Verification**: `koba-verify 201` exited 0. Lint and the type check passed, and all 1,075 tests passed, the same count as `baseline.txt`.
- **Breaking the app (AC-4)**: both breaks failed exactly the tests the spec predicts. Step 2 failed 5 tests and step 3 failed 8. Afterwards the patch ID matched the spec's and nothing was left modified.
- **Verifier's verdict**: pass. All of AC-1 to AC-5 are met, with no follow-ups.
- **Evidence page**: `.koba/evidence/201/report.md`
- **For a human to check**: none.
- **Records written**: 0, so there is no draft retro.

Decisions and notes:
- **No Claude signature on commits**: your global CLAUDE.md forbids it, and that takes precedence over the attribution instruction, so neither commit has a `Co-Authored-By` line.
- **`git fetch origin` failed**: the sandbox has no SSH authentication. The local `origin/main` is 68fa40d, the same commit as the branch's starting point, so the patch was applied and checked against the base the spec expects.
- **No saved pre-check output**: the verifier noted that the evidence folder doesn't hold the output of the pre-checks. Both passed when I ran them: the grep printed 0 and `git apply --check` succeeded. The verifier said this doesn't block the merge.
