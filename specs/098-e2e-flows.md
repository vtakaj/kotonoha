---
id: 098
title: The e2e flows reach 自分のフレーズ, 会議のひとこと and home the way the app now does
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/098-e2e-flows.md
irreversible: []
issues: [418]
human_check: [the owner runs `npm run e2e:ios` and sees every flow pass (attempts, default-set, edit, hint, listen, look, paste, practice, smoke; register is checked with spec 097)]
---

## Purpose

Since spec 092 made home simpler, home no longer shows フレーズを足す, 「最初の1枚から。」 or the phrases; they are in the contents of a set (フレーズ集 › 自分のフレーズ, or 会議のひとこと for the default set), and the end of practice says ホームに戻る. Every e2e flow stopped at its first step that needed them (#418). Spec 097 brought `register` up to date; this spec does the same for the other nine. Nothing the user sees changes, and no file under `src/` changes.

## Scope

- In scope: `e2e/attempts.yaml`, `e2e/default-set.yaml`, `e2e/edit.yaml`, `e2e/hint.yaml`, `e2e/listen.yaml`, `e2e/look.yaml`, `e2e/paste.yaml`, `e2e/practice.yaml`, `e2e/smoke.yaml`
- Out of scope: `e2e/register.yaml` (spec 097); every file under `src/`; `docs/`; `design/`; `.koba/`

## The change

The nine flows become exactly what `work-items/098-e2e-flows.patch` makes of them: apply it with `git apply work-items/098-e2e-flows.patch` and change nothing else. In words, the patch does only these things:

1. Where a flow tapped フレーズを足す on home, it taps フレーズ集, then `自分のフレーズを開く`, then `id: 'set-add-phrase'` (look and paste first assert 「最初の1枚から。」 there, as they did on home).
2. Where a flow went on to home after registering (to tap 練習する), it taps 戻る, then ホーム.
3. Where a flow looked at the phrases or their leaves on home, it opens フレーズ集 › `自分のフレーズを開く` first, also after `stopApp` and `launchApp`.
4. 一覧に戻る becomes ホームに戻る (attempts, listen).
5. default-set asserts 練習する on home, then opens フレーズ集 › `会議のひとことを開く` and finds the first phrase there; smoke asserts the three tabs instead of フレーズを足す; practice asserts `1問.*練習する` and `はじめて／言えず` on home after やめる.
6. Screenshots 013-home and 012-home become 013-set and 012-set (they now show 自分のフレーズ); the comment lines at the top of attempts, default-set, look and practice say where the flow now looks.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The flows are what the patch makes | `git apply --check -R work-items/098-e2e-flows.patch` succeeds on the branch (the patch is applied in full) |
| AC-2 | Only the nine flows change, and nothing else | `git diff --name-only origin/main...HEAD` prints only the nine files in Scope, `specs/098-e2e-flows.md`, `work-items/098-e2e-flows.md`, `work-items/098-e2e-flows.patch`, and files under `.koba/evidence/098/` |
| AC-3 | No flow taps or asserts what home no longer shows | `git grep -n -e "'フレーズを足す'" -e "一覧に戻る" -- e2e/attempts.yaml e2e/default-set.yaml e2e/edit.yaml e2e/hint.yaml e2e/listen.yaml e2e/look.yaml e2e/paste.yaml e2e/practice.yaml e2e/smoke.yaml` prints nothing (`register.yaml` is left to spec 097) |
| AC-4 | The checks pass, with the same unit tests as the base branch | `.koba/verify.sh` passes; the unit test count is the count on the base branch |

No existing unit test changes.

`e2e/` is outside the gate, and no criterion asks the gate to run a flow. Before this spec was written, each of the nine flows, as the patch makes it, was run with Maestro on the iOS simulator against a debug build of origin/main, and every step passed; on origin/main each stopped as #418 lists. The Release run is the owner's `human_check`.

## Decisions for a human

- **This spec departs from the rule in `CLAUDE.md` that a spec does not ask for an E2E flow,** as specs 095 and 097 did: #418 is about the flows themselves. The criteria only check the text of the flows; whether they pass is the owner's `human_check`.
- **The change is given as a patch,** so that the implementer applies the steps that were seen to pass rather than writing them again.
- **The flows check less on home than before.** Home no longer lists phrases or leaves, so those checks moved to the contents of the set. If the owner wants home itself checked more (for example 今日のひとこと目), that is a later spec.
