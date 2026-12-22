---
id: 117
title: Documents only: the privacy policy, the support page, and the answers for the store declarations
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/117-store-privacy-docs.md
irreversible: []
issues: [476, 477, 479, 480]
human_check: [the wording of `docs/privacy-policy.ja.md` and `docs/privacy-policy.md` (published to the stores), that each English file says the same as its Japanese one, the answers in `docs/store-privacy.ja.md` with the points marked 「未確認」, the points under Decisions for a human]
---

## Purpose

Preparation for the stores, decided by the owner on 2026-12-22: a privacy policy to link from both stores (#476), the answers for Apple's App Privacy and Google's Data safety (#477), for the age and content ratings (#479) and for Apple's export compliance (#480), and a support page, which Apple requires as the support URL (#478). The app sends nothing off the device, so the policy says that no information is collected, and the answers say the same.

## Scope

- In scope: six new files, each an English and a Japanese version: `docs/privacy-policy.md`, `docs/privacy-policy.ja.md`, `docs/support.md`, `docs/support.ja.md`, `docs/store-privacy.md`, `docs/store-privacy.ja.md`
- Out of scope: every other file; `src/`; `app.json`; `docs/requirements*.md`

## The change

The change is exactly what `work-items/117-store-privacy-docs.patch` makes: apply it with `git apply work-items/117-store-privacy-docs.patch` and change nothing else. If it does not apply, stop and write a record instead of changing it. In words:

Each file starts with a link to its other language, as `docs/decisions/` does.

1. `docs/privacy-policy.md` and `docs/privacy-policy.ja.md`: no information is collected; phrases, practice records and settings stay on the device and go when the app is deleted; notifications are scheduled on the device, the share menu keeps text on the device, speech uses the device's synthesis and no microphone; no advertising, analytics or crash reporting; how the policy changes; contact through the issues of the repository.
2. `docs/support.md` and `docs/support.ja.md`: what the app is, contact through the issues, two questions, and a link to the policy.
3. `docs/store-privacy.md` and `docs/store-privacy.ja.md`: the features that matter to the declarations and where they are in the code; the answer and the official source for each declaration; what is still to be checked on the submission screens, marked 「未確認」.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/117-store-privacy-docs.patch` succeeds on the branch, and `git diff origin/main...HEAD -- docs \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/117-store-privacy-docs.patch` |
| AC-2 | The facts the documents state hold in the code | Each of these prints what is said; record the outputs in `.koba/evidence/117/ac2.txt`: `grep -n enableRemoteNotifications app.json` shows `false`; `grep -n usesNonExemptEncryption app.json` shows `false`; `git grep -nE "fetch[(]\|XMLHttpRequest\|WebSocket" -- src ':!*.test.*'` prints nothing; `node -p "Object.keys(require('./package.json').dependencies).join('\\n')" \| grep -Ei 'analytics\|crashlytics\|sentry\|bugsnag\|admob\|ads\|firebase\|amplitude\|mixpanel\|segment'` prints nothing; `git grep -n "Notifications.scheduleNotificationAsync" -- src ':!*.test.*'` shows a call in `src/dailyNotice.ts`; `git grep -n durationMs -- src/storage/attemptRepository.ts` and `git grep -n "CREATE TABLE settings" -- src/storage/database.ts` each print a line (practice time and settings are stored); `grep -nE "NSMicrophoneUsageDescription\|RECORD_AUDIO\|microphone" app.json` prints nothing (no microphone permission) |
| AC-3 | The privacy manifest of the share menu collects nothing | `node -e "console.log(require('./node_modules/expo-share-intent/plugin/build/ios/writeIosShareExtensionFiles.js').getPrivacyInfoContent())"` prints `NSPrivacyCollectedDataTypes` followed by an empty `<array/>`, and `NSPrivacyTracking` followed by `<false/>`; record the output in `.koba/evidence/117/ac3.txt` |
| AC-4 | The links between the documents work | For each base name `b` in `privacy-policy`, `support`, `store-privacy`: `grep -c "($b.ja.md)" docs/$b.md` and `grep -c "($b.md)" docs/$b.ja.md` each print 1 or more. `grep -c "(privacy-policy.md)"` prints 1 or more for `docs/support.md` and `docs/store-privacy.md`, and `grep -c "(privacy-policy.ja.md)"` for `docs/support.ja.md` and `docs/store-privacy.ja.md`. Every file named in those links exists under `docs/` |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the six files in Scope, `specs/117-store-privacy-docs.md`, `work-items/117-store-privacy-docs.md`, `work-items/117-store-privacy-docs.patch`, and files under `.koba/evidence/117/` |
| AC-6 | The checks pass | `.koba/verify.sh` passes. No code or test changes (AC-5) |

New tests (0). Existing tests that change (0).

## Decisions for a human

- **Where the policy is published:** for now the URL of the file on GitHub: `docs/privacy-policy.ja.md` for the Japanese listing and `docs/privacy-policy.md` for the English one (for example `https://github.com/vtakaj/kotonoha/blob/main/docs/privacy-policy.ja.md`); the support pages likewise, which needs no setting since the repository is public. GitHub Pages can come later; turning it on is the owner's step.
- **Contact:** the issues of the repository. Google Play also needs an email address on the listing; which one is decided on #478, and the support page will gain it then.
- **A link to the policy inside the app,** which Google requires, is not in this spec: it goes on the settings screen with the license list (#475) and the contact (#478).
- The official sources were read on 2026-12-22. Points they did not settle are marked 「未確認」 in `docs/store-privacy.ja.md`, to be checked on the submission screens.
