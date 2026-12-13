# Work item 022: Dependencies — clear the seven alerts on glob, minimatch and css-what

## Request

Resolve the open Dependabot alerts (issue #60). All are of medium severity and all are on indirect dependencies.

## Requirements served

- No requirement in `docs/requirements.md` asks for this. It is on the list of what is left for version 1.0 (issue #54): the app goes to a store with no known open alert

## Background

GitHub reports seven alerts: two on `glob` (fixed in 14.0.6), two on `minimatch` (fixed in 11.0.1 and 11.0.8), three on `css-what` (fixed in 8.1.0). The installed copies are `glob` 7.2.3, 10.5.0 and 13.0.7, `minimatch` 3.1.5, 9.0.9 and 10.2.6, and `css-what` 6.2.2. Their parents do not yet ask for the fixed versions, and the Dependabot security updates for them fail.

## What is already decided

1. The three packages are moved with `overrides` in `package.json`; no other dependency changes
2. No alert is dismissed
3. The code and the tests of the app do not change
