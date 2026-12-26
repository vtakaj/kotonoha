# Work item 152: joining of the license lines is shown on real data

## Request

Fix the point the verifier left on spec 119 (#498): test 3 of `src/licenseText.test.ts`, which runs over every text of `src/licenses.json`, passes even when `reflow` returns its input unchanged. Add a check that at least one real text comes out with fewer lines. Only tests change.

## Decisions

1. The spec is written as approved.
2. The check is a new test, so that test 3 stays as it is (assistant's choice).
3. The lines of the file and of the shown text are split the same way (`\r\n`, `\r` or `\n`), so that reading `\r\n` as `\n` does not count as joining (assistant's choice).
4. The change is kept as `work-items/152-license-joining-on-real-data.patch` (assistant's choice).

The one point of the issue is taken. None is left out.

Refs #498.
