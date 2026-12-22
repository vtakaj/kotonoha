---
id: 116
title: Dependencies only: plist is held at 5.0.1 or later, out of the reach of CVE-2026-124078
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/116-plist-override.md
irreversible: []
issues: [474]
human_check: []
---

## Purpose

Dependabot alert 9: `plist` below 5.0.1 has a high-severity vulnerability (CVE-2026-124078). The lockfile has `plist` 3.1.1, which comes in through `expo-share-intent` → `@expo/config-plugins` → `xcode` 4.0.0 → `simple-plist` 1.3.1, and `simple-plist` asks for `plist ^3.0.5`. `xcode` and `simple-plist` are at their latest versions, so no parent can be updated instead: `plist` is held at `^5.0.1` with `overrides` in `package.json`, as `glob`, `minimatch` and `css-what` already are.

## Scope

- In scope: `package.json` (one line in `overrides`), `package-lock.json`
- Out of scope: every other file; `src/`; `docs/`; `e2e/`

## The change

The change is exactly what `work-items/116-plist-override.patch` makes: apply it with `git apply work-items/116-plist-override.patch` and change nothing else; do not run `npm install` to regenerate the lockfile. If it does not apply, stop and write a record instead of changing it. In words: `"plist": "^5.0.1"` is added to `overrides` in `package.json`, and in `package-lock.json` the entry `node_modules/plist` becomes 5.2.2 (which no longer depends on `base64-js`).

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/116-plist-override.patch` succeeds on the branch, and `git diff origin/main...HEAD -- package.json package-lock.json \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/116-plist-override.patch` |
| AC-2 | Only plist 5.0.1 or later is installed | Do not run `npm ci` or `npm install`: inside the sandbox they cannot remove some files of `node_modules` and leave it broken (#483); `node_modules` is installed outside the sandbox. `npm ls plist --all` exits 0, every line that names `plist@` reads `plist@5.2.2` (under `simple-plist@1.3.1`), and no line contains `invalid`. The word `overridden` after the version is allowed: npm may print it for a version set by `overrides`. If it shows `plist@3.1.1`, `node_modules` was installed from the old lockfile: stop and write a record. Record the output in `.koba/evidence/116/ac2.txt` |
| AC-3 | The alert is gone from the audit | `npm audit --omit=dev --json` and `npm audit --json` have no entry under `vulnerabilities` named `plist`; record the `plist` lookup (`jq '.vulnerabilities.plist'` prints `null`) in `.koba/evidence/116/ac3.txt` |
| AC-4 | simple-plist still reads and writes plist files | From the repository root, `node -e "const a=require('assert'),sp=require('simple-plist');const o={a:1,s:'x',l:['y']};a.deepStrictEqual(sp.parse(sp.stringify(o)),o);console.log('round trip ok')"` prints `round trip ok` and exits 0. Record the output in `.koba/evidence/116/ac4.txt` |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only `package.json`, `package-lock.json`, `specs/116-plist-override.md`, `work-items/116-plist-override.md`, `work-items/116-plist-override.patch`, and files under `.koba/evidence/116/` |
| AC-6 | The checks pass | `.koba/verify.sh` passes. No test file changes (AC-5), so the number of tests is the one on `origin/main` |

New tests (0). Existing tests that change (0).

(A prototype was made on main: with the patch and `npm install`, lint, the type check and `npx jest` (748 tests) pass, and `simple-plist` round-trips a plist. `npx expo prebuild --platform ios --no-install --clean` succeeds, and its `ios/` folder is the same as with `plist` 3.1.1 but for the random object IDs of `project.pbxproj`, which differ on every run.)

## Decisions for a human

- **plist 5 is ES modules only**, and `simple-plist` loads it with `require`. This works on Node 22.12 and later (`require` of ES modules); the workflows use Node 24. On an older Node, `expo prebuild` would fail when it loads `xcode`.
- **The override can go** once `simple-plist` (or `xcode`) asks for `plist` 5 itself.
- Dependabot security updates are on for the repository; no pull request came, presumably because 5.0.1 is outside the range `simple-plist` allows (not confirmed).
