Spec 036 is done: `koba-verify` passed and the verifier's verdict is **pass**. Push, the pull request and `koba-merge` are left to `koba-run`. If this wasn't started by `koba-run`, run `koba-merge 036` on this branch.

- **Verification:** passed with exit code 0. Lint, the type check and the unit tests (278 of 278) all passed at commit 368e688. E2E is off the gate and was skipped.
- **Verifier's verdict:** pass, after one fix (1 of the 3 allowed).
  - This run picked up where an earlier one stopped: the implementation commit 6459d24 was already in place, so I started at the cross-check.
  - The first cross-check rejected it on AC-5. After the change, the existing test `an error of the library is swallowed` no longer actually ran an `en-US` speech while the library was throwing an error.
  - The fix (368e688) makes that test wait for the voice list so the throwing call really runs. It also adds a test where the library throws after the voice list arrives, and splits the AC-3 cases into two tests. The second cross-check then passed every criterion.
- **Evidence page:** `.koba/evidence/036/report.md`, with the verdict in `.koba/evidence/036/verdict.json`. Both are committed in 4eca702.
- **For a human to check:**
  - The spec's human check: the owner taps 「聞く」 on their iPhone in a TestFlight build and hears the English phrase in an English voice, then says so in a comment on the pull request.
  - The verifier left two test follow-ups; `koba-merge` will open an issue for them:
    - The name of `no voice key when no English voice is installed or the list fails` no longer matches what it covers (only the no-English-voice case). That test also doesn't check that `speak` doesn't throw.
    - `no voice key when the list of voices fails` doesn't check for an unhandled rejection by itself. It relies on Jest failing the test if one occurs.
  - AC-4b (a stop cancels a speech still waiting for the voice list) and AC-5 (the existing test keeps passing) pull against each other. That's why the order of calls in the existing test had to change. The verifier judged it not to weaken the test, but it's worth fixing the next time the spec is revised.
- **Records written:** 0. The problem was caught by the cross-check, so nothing slipped past verification and no human fixed anything. There is no draft retro.
