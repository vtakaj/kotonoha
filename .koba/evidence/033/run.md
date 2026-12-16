I stopped the run for spec 033. The checks pass, but the verifier rejected the change because the spec contradicts spec 034, which was merged into this branch. Only you can fix that, by amending the spec.

- **Verification:** `koba-verify 033` passed (lint, type check, and 274 unit tests in 22 suites). The implementer changed no code, because the whole implementation was already on the branch.
- **Verifier's verdict:** `reject`. AC-3 to AC-9 are met; AC-1 and AC-2 are not.
  - **Count:** AC-1 and AC-2 say a new database gets `DEFAULT_SET.phrases.length` phrases. Since spec 034, it also gets the 40 phrases of the chunk set, and the tests check the combined total. No code change can satisfy both specs.
  - **Option:** the option also skips the chunk set (`src/storage/phraseSets.ts:53`), which the spec doesn't mention. An old database (v1/v2) opened with the option moves to v3 without the chunk set and never gets it later. This breaks rule 1 ("A database that already existed is never changed by the option") and spec 034.
- **Evidence page:** `.koba/evidence/033/report.md`, with `verdict.json` set to `reject`. I rewrote both and didn't commit them, because the run stopped. `run.md` still describes the previous run.

## What you need to decide

1. **Spec amendment:** amend rule 1, AC-1 and AC-2 so the option skips both sets. Skipping only the default set won't work, because `look.yaml`, `paste.yaml` and `register.yaml` need a completely empty list. I'd write the no-option count as "the same as `prepareDatabase` gives on another empty database".
2. **Old databases:** decide whether to keep rule 1 as it is, or to apply the option only to a database that `prepareDatabase` itself created.
3. **E2E result:** read `.koba/evidence/033/e2e-ios.txt` (the `human_check`). It shows all 11 flows passed, including `default-set`. The verifier could not confirm from the evidence that it came from a real run outside the sandbox.
4. **Approval:** a person must approve this change because it touches `src/storage/**`.
5. **Branch behind main:** spec 036 is merged on main but not here. Spec 035 on main removes `e2e/chunk.yaml`, which this branch edits, so a conflict is possible later.

When the spec is amended, run `koba-run 033` again. Don't run `koba-merge 033` until then.

## Records written: 1

`.koba/log/2026-12-16-01.md` (`kind: stopped`, `category: instructions`). I couldn't file it as an issue: `gh` failed TLS certificate verification (x509), so it stays in `.koba/log/` and `koba-run` or `koba-sync` will file it.

## Draft retro

- **Record:** 2026-12-16-01
- **Proposed change (adds a check):** when a spec that was `done` is set back to `approved`, or main has been merged into the work branch since the last verdict, have `koba-run` check the spec against main before the implementer starts. Stop at that point if a criterion contradicts a later spec.
- **koba files:** `plugins/koba/bin/koba-run` (call the check before the implementer) and `plugins/koba/bin/koba-spec-check` (also run it against the specs merged since the last verdict).
- **Measure:** the next time a spec is reopened, or main is merged into its branch, the number of verifier rejects caused by a contradiction with another spec should be 0, with the problem caught by the pre-check instead.
