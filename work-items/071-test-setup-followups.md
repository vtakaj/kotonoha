# Work item 071: The follow-ups of specs 025, 029, 033 and 035

## Request

The follow-ups #109, #119, #135 and #148 are still open. The owner asked to work through the issues without stopping for questions.

## What we know

- `src/storage/testDatabase.ts` exports `wrapDatabase` (no migration) and `createTestDatabase` (migrated). The two copies in `src/App.test.tsx` need an unmigrated database, so `wrapDatabase` fits.
- All 26 calls of `reveal()` in `src/App.test.tsx` come after fake timers were turned on.
- The five changes pass on main, with typecheck and lint clean (tried locally before writing the spec).

## Decisions

1. Use `wrapDatabase`, not `createTestDatabase`, so the database stays as on a first launch.
2. E2E points stay open in #119 until E2E is back in the gate.
