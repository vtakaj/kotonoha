# Work item 193: domutils held at 4.1.0 or later

## Request

#778: `domutils` 3.1.0 to 4.0.2 has six advisories (two High); the fixed version is 4.1.0, and Dependabot made no pull request. The only path is `react-native-svg` 15.16.0 → `css-select` 5.2.2 → `domutils` 3.2.2, and no 3.x release has the fix. Hold `domutils` at 4.1.0 or later with `overrides`, regenerate `src/licenses.json` with the lockfile (Dependabot's #777 failed `src/licenses.test.ts` for want of it), and check that `css-select` still works under Node, Jest and Metro.

## Decisions

1. `issues` is [778]: the change clears every advisory #778 names.
2. `overrides` rather than a parent update: `react-native-svg` 15.16.2 (the latest) still asks for `css-select ^5.1.0`, and `css-select` 5 asks for `domutils ^3.1.0` (assistant's check).
3. The override is on `domutils`, not on `css-select` (to 7, which asks for `domutils ^4` itself): it moves only what the advisories name and leaves the selector engine of `react-native-svg/css` at the major version it asks for (assistant's choice).
4. The range is `^4.1.0`, which resolves to 4.1.2 today (assistant's choice).
5. `domutils` 4 no longer exports `isTag`, so `css-select` 5 without an adapter breaks; `react-native-svg`, its only user, always passes an adapter of its own, so nothing breaks (assistant's check, recorded under Decisions for a human).
6. The app does not import `react-native-svg/css`; Metro leaves `css-select` and `domutils` out of the bundle (same bundle hash before and after). Under Jest the CSS entry did not load before the change either (ES modules of `css-what` 8), and no test loads it (assistant's check).
7. `src/licenses.json` is written by `npm run licenses`, not by hand.
8. Tests: none added or changed; 1056 before and after.
9. The patch covers `package.json`, `package-lock.json` and `src` and is made on `3bb3f20` (main `ec62662` with specs 188 to 192). It applies once spec 190 is on main; if it no longer applies, it is made again and not merged by hand.

Refs #778.
