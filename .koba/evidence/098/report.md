# Evidence: spec 098 the e2e flows reach 自分のフレーズ, 会議のひとこと and home the way the app now does

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-21T15:08:12Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The flows are what the patch makes | `git apply --check -R work-items/098-e2e-flows.patch` on HEAD 96d08e0 | met | It succeeded, so the whole patch is applied. `git patch-id --stable` gives `d04aa612…` for both the commit diff (`git diff HEAD~1 HEAD`) and the patch file, so the commit is exactly the patch. HEAD~1 is origin/main and the merge base (1251bdb) |
| AC-2 | Only the nine flows change, and nothing else | `git diff --name-only origin/main...HEAD` | met | It prints only the nine `e2e/*.yaml` files in Scope. `src/`, `docs/`, `design/`, `.koba/` and `e2e/register.yaml` are not touched |
| AC-3 | No flow taps or asserts what home no longer shows | The exact `git grep` from the criterion | met | It printed nothing (exit code 1, no matches). `一覧に戻る` became `ホームに戻る` in attempts and listen; the `フレーズを足す` taps became `id: 'set-add-phrase'` |
| AC-4 | The checks pass, with the same unit tests as the base branch | `verify.log`, `result.json` | met | Lint, type check and unit tests passed: 37 suites, 621 tests, `ok: true`, `exit_code: 0`, `head` 96d08e0, `uncommitted: []`. The base count is not recorded, but no file under `src/`, no Jest config and no `package.json` differs from origin/main, so the test files are identical |

## Files touched

- Changed: `e2e/attempts.yaml`, `e2e/default-set.yaml`, `e2e/edit.yaml`, `e2e/hint.yaml`, `e2e/listen.yaml`, `e2e/look.yaml`, `e2e/paste.yaml`, `e2e/practice.yaml`, `e2e/smoke.yaml`
- Changes not in the spec: no
- Changes to tests or verification settings: no (`.koba/verify.sh`, `.koba/config.json`, the lint settings and all unit tests are unchanged)

## Screenshots

None. E2E is off the gate, and no criterion relies on a screenshot.

## Verifier's findings

- AC-4: the evidence does not state the base branch's test count. "Same count" holds because no file under `src/` changed, not because two counts were compared.
- AC-1 to AC-3 check only the text of the flows, not whether they pass. The spec says this is intended, and the `human_check` covers it.
- Conditional instructions in the spec: none.
- `CLAUDE.md` says a spec does not ask for an E2E flow or a screenshot. This spec edits the flows and renames screenshots 013-home and 012-home to 013-set and 012-set; it states the departure under "Decisions for a human", as specs 095 and 097 did. No criterion asks the gate to run a flow or relies on a screenshot.
- No new assertion depends on timing: the practice flow checks `1問.*練習する` and `はじめて／言えず` on home after やめる, which are states, not a moment.

## Things for a human to check

- `human_check`: the owner runs `npm run e2e:ios` against a Release build on the iOS simulator and sees every flow pass (attempts, default-set, edit, hint, listen, look, paste, practice, smoke; register is checked with spec 097).
- The renamed screenshots 013-set and 012-set should show the contents of 自分のフレーズ.

## Follow-ups

- In `e2e/attempts.yaml`, the screenshot `008-list` keeps its old name, but it is now taken inside フレーズ集 › 自分のフレーズ, not on a home list. It could be renamed to match 012-set and 013-set.
