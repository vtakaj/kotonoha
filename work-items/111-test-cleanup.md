# Work item 111: Two follow-ups in tests

## Request

The follow-ups #454 (spec 108) and #456 (spec 109), both in tests, as posted on the issues.

## Decisions

1. The defaults of the two notification mocks move to the `beforeEach` of the file (the verifier's first suggestion).
2. The check that repeats `TODAY_DUE_MAX` and `TODAY_NEW_MAX` goes; the behaviour assertions keep the caps (assistant's choice, posted on #454).
3. The evidence noise of #454 is left to koba (assistant's choice, posted on #454).
4. The change is kept as `work-items/111-test-cleanup.patch`, made on top of spec 109 (assistant's choice).
