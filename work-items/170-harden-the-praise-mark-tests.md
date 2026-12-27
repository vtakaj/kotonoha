# Work item 170: the tests of the drawn mark check more, and give the real timers back

## Request

#712, noted by the verifier of spec 169: in `src/PraiseMark.test.tsx`, (1) the test of the mark should check the colour of the vein, the colour of the stem and the radius 17 of the disc, so that a change among the allowed colours is caught; (2) the test of the fireworks should wrap `jest.useFakeTimers()` / `jest.useRealTimers()` in try/finally. Tests only: the app does not change.

## Decisions

1. The spec is written as approved (owner's instruction).
2. The values are those of `src/PraiseMark.tsx` and agree with #712: vein `palette.leafTurning`, stem `palette.ground`, disc r 17.
3. The vein and the stem are found by their paths; no test ID is added to the app (assistant's choice).
4. No test is added, removed or renamed; the tests stay 967.
5. The patch is made on c1f944a (spec 169). If it no longer applies, it is made again and not merged by hand.
6. `docs/` is not changed.

Refs #712.
