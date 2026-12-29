---
id: 193
title: Dependencies only — domutils is held at 4.1.0 or later with overrides, out of the reach of its six advisories (two High), and src/licenses.json follows the lockfile
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/193-domutils-advisories.md
irreversible: []
issues: [778]
human_check: []
---

## Purpose

#778: `domutils` 3.1.0 to 4.0.2 has six advisories, two of them High (GHSA-42h4-gpjh-8xhf, excessive CPU in `removeSubsets()`; GHSA-67qx-9g9r-35qr, `getFeed()` multiplying media objects) and four Moderate (GHSA-qx47-vpjg-465w, GHSA-f3vc-4w2g-4762, GHSA-5pwf-qwq7-cwxj, GHSA-pvqx-4ghw-x6gp). The fixed version is 4.1.0. The lockfile has `domutils` 3.2.2, which comes in through `react-native-svg` 15.16.0 → `css-select` 5.2.2, and `css-select` 5 asks for `domutils ^3.1.0`. No 3.x release has the fix, and `react-native-svg` (15.16.2 is the latest) still asks for `css-select ^5.1.0`, so no parent can be updated instead: `domutils` is held at `^4.1.0` with `overrides` in `package.json`, as `glob`, `minimatch`, `css-what` and `plist` already are. Dependabot made no pull request; a pull request of Dependabot for another package (#777) failed `src/licenses.test.ts` because `src/licenses.json` was not regenerated, so this spec regenerates it with the lockfile.

The app does not use the code that the advisories are about. `css-select` is only loaded by the CSS entry of `react-native-svg` (`react-native-svg/css`, `SvgCss` and its kin), which nothing in `src/` imports, and Metro leaves it out of the bundle. Even there, `react-native-svg` passes `css-select` an adapter of its own, so no function of `domutils` is called. The change clears the audit; a user sees nothing new.

Refs #778.

## Before this spec

The patch was made on `proto/193`, a branch on `3bb3f20` (`origin/main` at `ec62662`, release 0.27.0, with the patches of specs 188, 189, 190, 191 and 192 applied). It touches only `package.json`, `package-lock.json` and `src/licenses.json`, but spec 190 added the two font packages to all three, so the patch applies only once spec 190 is merged (it does not apply on `ec62662` itself; it applies on `0952bad`, spec 190, and specs 191 and 192 do not touch these files). It is applied on `origin/main` once specs 188 to 192 are merged. Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c '"@expo-google-fonts/inter"' package.json
grep -c '^    "css-what": "\^8.1.0",$' package.json
grep -c '"domutils"' package.json
npm ls domutils --all
git apply --check work-items/193-domutils-advisories.patch
```

The first `grep -c` must print `1` (spec 190 is merged), the second `1`, the third `0`, `npm ls` must show `domutils@3.2.2` under `css-select@5.2.2` and nothing else, and `git apply --check` must succeed. If spec 190 is not merged, do not apply this patch. If `git apply --check` fails (most likely on `src/licenses.json` or `package-lock.json`, after another change of dependencies), do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/193-domutils-advisories.patch`), and leave the patch to be made again on the new `origin/main` (one line in `overrides`, `npm install` outside the sandbox, `npm run licenses`). The id of AC-1 and the counts of AC-3 are then written again from the new patch.

## Scope

- In scope: `package.json` (one line in `overrides`), `package-lock.json`, `src/licenses.json` (as `npm run licenses` writes it)
- Out of scope: every other file; the code and the tests of `src/`; `react-native-svg` and `css-select` themselves; the other advisories of `npm audit` (`node-forge` through `expo`, and those of the dev tools); `docs/`; `e2e/`. No new dependency

## The change

The change is exactly what `work-items/193-domutils-advisories.patch` makes: apply it with `git apply work-items/193-domutils-advisories.patch` and change nothing else; do not run `npm install` to regenerate the lockfile. In words:

1. **`package.json`**: `"domutils": "^4.1.0"` is added to `overrides`, after `css-what`.
2. **`package-lock.json`**: `node_modules/domutils` becomes 4.1.2 (was 3.2.2) and `node_modules/dom-serializer`, which only `domutils` uses, 3.2.0 (was 2.0.0), with `entities` 9.0.0 under it (was 4.5.0). `domhandler` 6.0.1 and `domelementtype` 3.0.0 are added under `domutils` and under `dom-serializer`; the `domhandler` 5.0.3 and `domelementtype` 2.3.0 that `css-select` asks for stay. No other entry changes.
3. **`src/licenses.json`**: the versions of `domutils`, `dom-serializer` and `entities` follow the lockfile, `domhandler` 6.0.1 and `domelementtype` 3.0.0 are added (BSD-2-Clause, the same text as their older versions), and the license text of `dom-serializer` is its new one. The licence screen shows them.

`domutils` 4 is ES modules only (`"type": "module"`, Node 20.19 or later); `css-select` 5 loads it with `require`, as it already loads `css-what` 8. The project asks for Node 22.12 or later, where `require` of ES modules works.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/193-domutils-advisories.patch` succeeds on the branch, and `git diff origin/main...HEAD -- package.json package-lock.json src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/193-domutils-advisories.patch` (`5d28c8b5a0e8bef573b665283661b9a3ac34fed6` when this spec was written, from `git diff 3bb3f20 HEAD -- package.json package-lock.json src` on `proto/193`) |
| AC-2 | Only domutils 4.1.0 or later is installed | Do not run `npm ci` or `npm install` inside the sandbox (#483); `node_modules` is installed outside it. `npm ls domutils --all` exits 0, its only `domutils@` line reads `domutils@4.1.2` (under `css-select@5.2.2`), and no line contains `invalid`; `npm ls "domutils@0 - 4.0.99" --all` prints `(empty)`. The word `overridden` after a version is allowed. Record both outputs in `.koba/evidence/193/ac2.txt` |
| AC-3 | Only the files in Scope change, and in them only what "The change" names | `git diff --name-only origin/main...HEAD` prints only `package.json`, `package-lock.json`, `src/licenses.json`, `specs/193-domutils-advisories.md`, `work-items/193-domutils-advisories.md`, `work-items/193-domutils-advisories.patch` and files under `.koba/evidence/193/`. `git diff --numstat origin/main...HEAD -- package.json package-lock.json src/licenses.json` prints `1 0`, `86 16` and `16 4`. The verifier reads the diff of `package-lock.json` and names in the report every `node_modules/…` entry that is not `domutils`, `dom-serializer` or one under them |
| AC-4 | The advisories of domutils are gone from the audit | `npm audit --omit=dev --json` and `npm audit --json` have no entry under `vulnerabilities` named `domutils`, `css-select` or `react-native-svg` (`jq '.vulnerabilities.domutils'` and the same for the two others print `null`). Record the lookups and the `metadata.vulnerabilities` line of `--omit=dev` in `.koba/evidence/193/ac4.txt` |
| AC-5 | css-select still loads and selects under Node | From the repository root, `node -e "const cs=require('css-select');const k=(n)=>n.children||[];const a={isTag:(n)=>typeof n==='object',getParent:(n)=>n.parent||null,getChildren:k,getName:(n)=>n.tag,getText:()=>'',getAttributeValue:(n,x)=>n.props[x],hasAttrib:(n,x)=>x in n.props,getSiblings:(n)=>n.parent?k(n.parent):[n],existsOne:(t,ns)=>ns.some((n)=>t(n)\|\|a.existsOne(t,k(n))),findOne:(t,ns)=>{for(const n of ns){if(t(n))return n;const r=a.findOne(t,k(n));if(r)return r}return null},findAll:(t,ns)=>ns.flatMap((n)=>[...(t(n)?[n]:[]),...a.findAll(t,k(n))]),removeSubsets:(ns)=>ns};const r={tag:'rect',props:{class:'a'}},s={tag:'svg',props:{},children:[r]};r.parent=s;console.log(cs.selectAll('svg > rect.a',s,{xmlMode:true,adapter:a}).length)"` prints `1` and exits 0 (an adapter of its own, as `react-native-svg` passes). Record the output in `.koba/evidence/193/ac5.txt` |
| AC-6 | The bundle of the app does not take in domutils | `npx expo export --platform ios --output-dir dist/export193 --no-bytecode --source-maps` succeeds, and no source of its `.map` file contains `node_modules/domutils`, `node_modules/css-select` or `node_modules/react-native-svg/src/css` (`dist` is ignored by git). Record the three counts (`0`) in `.koba/evidence/193/ac6.txt` |
| AC-7 | The checks pass, and the tests are the ones on `origin/main` | `.koba/verify.sh` passes, among them `src/licenses.test.ts` (the list and `package-lock.json` agree). No test file changes (AC-3), so the `Tests:` line counts what `.koba/evidence/193/baseline.txt` counts (1056 when this spec was written) |

New tests (0). Existing tests that change (0).

## Seen when this spec was written

On `proto/193` (on `3bb3f20`): lint, the type check and `npx jest` passed with 1056 tests before the change and 1056 with it, `src/licenses.test.ts` among them (3 tests). `npm audit --omit=dev` went from 27 entries (23 moderate, 4 high) to 24 (23 moderate, 1 high): `domutils`, `css-select` and `react-native-svg` left it; what is left is `node-forge` (high) through `@expo/code-signing-certificates`, and `expo` with the packages that depend on it (moderate). `npx expo export --platform ios` gave a bundle of 925 modules with the same file name (a hash of the JavaScript) before and after the change; its source map names no file of `domutils`, `css-select` or `react-native-svg/src/css`. With an import of `react-native-svg/css` added to `index.ts` for one run, Metro bundled `css-select` (its ES module build) and `domutils` 4.1.2 without an error. The app was not run on a device or simulator.

## Decisions for a human

- **`overrides` of `domutils`, not of `css-select`** (assistant's choice). `css-select` 7 asks for `domutils ^4` itself, but `react-native-svg` asks for `css-select ^5.1.0`, and an override two major versions up would change the selector engine `react-native-svg/css` runs on (not tried). Holding `domutils` changes only what the advisories name.
- **`css-select` 5 without an adapter no longer works with `domutils` 4**: `domutils` 4 no longer exports `isTag`, which the default adapter of `css-select` 5 uses, so `selectAll(query, node)` without the `adapter` option throws `adapter.isTag is not a function`. Nothing in the dependency tree calls it that way: `react-native-svg` is the only package that depends on `css-select`, and it always passes its own adapter (`isTag` and eleven other functions). If a later dependency uses `css-select` 5 without an adapter, this override has to be looked at again.
- **`react-native-svg/css` at run time is not checked on a device** (未確認 when this spec was written): the app does not use it; Metro bundles it with `domutils` 4, and `css-select` with an adapter selects under Node (AC-5).
- **Under Jest the CSS entry of `react-native-svg` does not load, before and after the change**: Jest, as configured (the jest-expo preset, no transform of `node_modules/css-what` or `node_modules/domutils`), cannot `require` the ES modules of `css-what` 8 or `domutils` 4. No test loads it, so nothing changes; a future test of `SvgCss` would need `transformIgnorePatterns` widened.
- **Node 20.19 or later** is needed by `domutils` 4 when something loads it with `require` under Node; the project asks for 22.12 and the workflows use Node 24.
- **The override can go** once `react-native-svg` asks for a `css-select` that asks for `domutils` 4.1.0 or later itself.
- **Dependabot made no pull request**, presumably because 4.1.0 is outside the range `css-select` 5 allows (not confirmed).
