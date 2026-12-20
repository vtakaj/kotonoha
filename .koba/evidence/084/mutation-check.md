# Mutation checks for spec 084 (all reverted)

## AC-1: isDue ignores `now`

Working-tree change: `isDue` in `src/leafState.ts` returns true on its first line; the first assertion of the test
(`at10` with the five phrases) removed from `src/practiceSelection.test.ts`.

`npx jest src/practiceSelection.test.ts -t "not due yet comes last"` failed at the nine-phrase assertion
(`src/practiceSelection.test.ts:117`, with `now` on day 10):

    Expected: g0 g1 g2 g3 t0 t1 t2 t3 t4 notdue
    Received: g0 g1 g2 g3 notdue t0 t1 t2 t3 t4

Both changes reverted.

## AC-2: App.tsx calls selectPractice without `new Date()`

Working-tree change: `selectPractice(onPhrases, attempts, new Date())` became `selectPractice(onPhrases, attempts)`.

`npx jest src/App.test.tsx -t "puts a turned phrase not due yet"` failed:

    expect(screen.getByTestId('native-sentence').props.children).toBe('いま')
    Expected: "いま"
    Received: "あとで"

Change reverted.
