# Evidence: spec 117 privacy policy, support page and store declarations

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-22T10:37:38.566Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/117-store-privacy-docs.patch`; `git patch-id --stable` of the branch diff of `docs` against the patch file | met | The reverse check succeeded. Both patch-ids are `18070fa673289b71aaca39aaa52065edc0b2985a` |
| AC-2 | The facts the documents state hold in the code | Re-ran all eight commands and read `.koba/evidence/117/ac2.txt` | met | `enableRemoteNotifications` is `false` (app.json:22). `usesNonExemptEncryption` is `false` (app.json:44). The fetch/XHR/WebSocket grep, the analytics-dependency grep and the microphone grep print nothing. `scheduleNotificationAsync` is called at src/dailyNotice.ts:34. `durationMs` is in attemptRepository.ts and `CREATE TABLE settings` is at database.ts:45. The re-run matches ac2.txt |
| AC-3 | The privacy manifest of the share menu collects nothing | Re-ran the `node -e ... getPrivacyInfoContent()` command and read `.koba/evidence/117/ac3.txt` | met | `NSPrivacyCollectedDataTypes` is followed by `<array/>`, and `NSPrivacyTracking` by `<false/>`, in the re-run and in the file |
| AC-4 | The links between the documents work | Re-ran every `grep -c` in the criterion and listed the link targets in all six files | met | Every count is 1. Every target is one of the six files and exists under `docs/` |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` (origin/main = 4e92f03 = HEAD~1) and `git status` | met | Only the six `docs/` files in Scope changed. The only untracked folder is `.koba/evidence/117/` |
| AC-6 | The checks pass | Read `.koba/evidence/117/verify.log`, `result.json` and `.koba/verify.sh` | met | Lint, type check and unit tests ran: 43 suites, 748 tests passed. E2E skipped, as CLAUDE.md allows (off the gate). `result.json` has `ok: true`, `exit_code: 0`, `head` e01d7a9. No code or test changed |

## Files touched

- Added: `docs/privacy-policy.md`, `docs/privacy-policy.ja.md`, `docs/support.md`, `docs/support.ja.md`, `docs/store-privacy.md`, `docs/store-privacy.ja.md`
- Changes not in the spec: no
- Changes to tests or verification settings: no

## Screenshots

None (the spec asks for none; E2E is off the gate).

## Verifier's findings

- Weak tests:
  - AC-2 evidence: for the four checks that should print nothing, `ac2.txt` writes a label such as `$ git grep fetch/XHR/WebSocket (expect nothing)` instead of the exact command, so the empty output is not tied to a specific command. The verifier's re-run of the exact commands gives the same empty results, so this does not change the verdict.
  - AC-2 is narrower than what the documents claim ("nothing leaves the device"): the network grep only looks at `src/` for `fetch(`, `XMLHttpRequest` and `WebSocket`; the analytics grep only looks at the direct `dependencies` in `package.json`, not at dependencies of dependencies or native SDKs. The criterion is met as written, but it does not fully prove the claim.
  - The spec adds no new tests and changes none (0 and 0), which is reasonable for a change that only adds documents.
- Points that could not be checked from the evidence: none.
- Conditional instructions in the spec: "If it does not apply, stop and write a record instead of changing it." The patch applied (the reverse check passes and the patch-ids match), so the branch taken was "apply it and change nothing else", and no record was needed. `.koba/log/` does not exist, which fits that branch.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- The wording of `docs/privacy-policy.ja.md` and `docs/privacy-policy.md`, which will be published to the stores
- That each English file says the same as its Japanese one: `docs/support.md` / `docs/support.ja.md`, `docs/store-privacy.md` / `docs/store-privacy.ja.md`, and the two privacy policy files
- The answers in `docs/store-privacy.ja.md`, especially the 8 points marked 「未確認」 (the English file has 8 matching markers)
- The points under "Decisions for a human": publishing on GitHub for now, contact through the issues, and the in-app link to the policy being left out of this spec

## Follow-ups

- AC-2 (`specs/117-store-privacy-docs.md`): the "no network" check only greps `src/` for `fetch(`, `XMLHttpRequest` and `WebSocket`, and the analytics check only reads direct `dependencies`. Before submitting to the stores, a check of the native SDKs and dependencies of dependencies would better support the claim that "no information is collected".
- `.koba/evidence/117/ac2.txt`: for the checks that should print nothing, it records a label instead of the exact command. Recording the exact command would let the evidence be checked against the spec without re-running it.
