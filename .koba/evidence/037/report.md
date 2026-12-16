# Evidence: spec 037 home — a pencil to correct, the times said, no tagline, 練習する in the middle and a + button

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json has no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-16T14:08:54Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | No tagline | The tagline is gone from the screen and from the source | met | `src/App.test.tsx` "the home screen has no tagline" checks that the text is absent after adding a phrase and that `App.tsx` does not contain `言えるまで`. `grep -c 言えるまで src/App.tsx` printed `0`. |
| AC-2 | Icons | testID, width and height (20 by default, 22 when given), viewBox, accessibility hiding, stroke/fill on the paths or a G | met | `src/Icon.test.tsx` has three named tests, and they pass. The paths in `src/Icon.tsx` match `design/kit.js` lines 32–35 exactly. The stroke check is loose (see Weak tests). |
| AC-3 | `Button` with `icon` | Icon size 20 and colour `palette.text` for primary; the row has gap 6; the icon comes before the label; outline uses `textSoft`; no `icon-` without `icon`; no Text without a label | met | `src/ui.test.tsx` "a button with an icon" and "a button without an icon". The no-label part is in a separate test, "a button without a label holds no text". All pass. |
| AC-4 | The pencil | Each card has no 「直す」 text and exactly one role=button labelled 直す; it is at least 44×44; it holds `icon-pencil` at 22 in `palette.text`; tree order is native, then target, then pencil; the card has no role and is not accessible | met | `src/App.test.tsx` "a card is corrected with the pencil" passes. |
| AC-5 | The pencil opens the edit screen | The second card's pencil opens the edit screen with that phrase's sentences; after save, card 1 shows the new target and card 0 is unchanged | met | Same test, second half. |
| AC-6 | Pencil at the top, count at the bottom | `card-side` style (stretch, space-between, flex-end) on all three cards; the pencil comes before `said-count` | met | "the pencil at the top, the count at the bottom" passes. |
| AC-7 | The times said | Seeds ok,ng,ok,ok / ng / none and expects 「3回」, label 言えた回数 3, body font, `textSoft`, size 14; the only icon in the side is the pencil; the other two cards have no count | met | "the times said, as a number" passes. |
| AC-8 | The count follows a practice | Practice, mark 言えた, go back to the list, card shows 「1回」 | met | "the count follows a practice" passes. |
| AC-9 | 練習する in the middle, + button | Width 200 and play icon on 練習する; `home-bottom` is centred; `add-button` comes after it; the add button has its label, no Text, plus icon at 26, 56×56, absolute/right 0/top 0, raised colours, border 3, radius at least 28; pressing it opens the register screen | met | "練習する in the middle, フレーズを足す as a + button" plus `expectAddButton()`. |
| AC-10 | + button with no phrase | With no phrase, there is no 練習する, the + button is there, and pressing it opens the register screen | met | "the + button with no phrase" passes. |
| AC-11 | Earlier tests | Full suite passes (re-run: 23 suites, 280 tests). The `git diff -G … --name-only` command prints only `src/App.test.tsx`, `src/Icon.test.tsx` and `src/ui.test.tsx`. The test diff matches the allowed changes. "the list shows no counts" was removed. | met (PR list cannot be verified) | No pull request exists yet, so the required list of changed tests could not be checked. |
| AC-12 | Scope | Changes stay within the home screen, `Button` and the new icon file | met | The `git diff --stat origin/main...HEAD -- src/storage … docs` command printed nothing. Check A of spec 013 printed nothing. |

`verify.log` records that lint, the type check and the unit tests passed (23 suites, 280 tests). The verifier re-ran lint, the type check and the full suite, and all passed. No skipped or `.only` tests were added.

## Files touched

- Added: `src/Icon.tsx`, `src/Icon.test.tsx`
- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/ui.tsx`, `src/ui.test.tsx`, `e2e/smoke.yaml`
- Changes not in the spec: yes
  - `src/ui.tsx`: `Button` gained an `iconSize` prop (default 20) and a `testID` prop. Change 3 names only `icon`. They are used for the + button's icon at size 26 and its testID (change 8).
  - `e2e/smoke.yaml`: the tagline assertion became `assertNotVisible`, as the spec allows; a new line `assertVisible: 'フレーズを足す'` was also added, which goes beyond "only where they rely on" the old text.
  - `src/App.tsx`: the `bottom` style changed from `paddingBottom: 24` to `marginBottom: 24` and gained `minHeight: 56`, for the absolutely placed + button.
- Changes to tests or verification settings: yes, tests only
  - `src/App.test.tsx` "buttons of the top, registration and paste screens": the check that フレーズを足す and 練習する have equal height was dropped, with no replacement. It falls within AC-11's "check the row of AC-9 instead".
  - No changes to `.koba/verify.sh`, `.koba/config.json`, the lint, tsconfig or jest config, or `package.json`.

## Screenshots

None: E2E is off the gate, and no criterion asks for a screenshot.

## Verifier's findings

- Weak tests
  - `src/Icon.test.tsx` "the pencil icon" / "the plus icon": only "at least one part" needs `stroke === color` and `fill === 'none'` (`toBeGreaterThan(0)`). AC-2 says the drawing has that stroke and fill. The pencil test does rule out any non-`none` fill.
  - `src/App.test.tsx` "a card is corrected with the pencil": the pencil's colour is read with `propsUnder('icon-pencil')` across the whole screen, not inside card `i`'s button.
  - `src/App.test.tsx` "the count follows a practice": `expect(screen.queryByTestId('said-count')).toBeNull()` runs while the practice screen is shown, so it passes trivially. The check after practice is sound.
- Points that could not be checked from the evidence
  - The pull request's lists (changed tests for AC-11, changed E2E lines for Scope, where the mock and a criterion differ): no pull request yet.
- Conditional instructions in the spec
  - "If a flow found one only by visible text, it is changed to the label." `e2e/edit.yaml`, `practice.yaml`, `register.yaml`, `paste.yaml` and other flows still use `tapOn: 'フレーズを足す'` / `tapOn: '直す'`. Both buttons now carry that text only as `accessibilityLabel`. Maestro's text selector also matching accessibility labels on iOS would justify leaving them, but this is not confirmed, and no run shows it. E2E is off the gate, so this does not block.
  - `.koba/log/` does not exist. The spec does not ask for a record.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- On the simulator (the spec's `human_check`), attach screenshots to the pull request of:
  - the home screen with three phrases, one of them said several times;
  - the home screen with no phrase.
- What to look at: the pencil sits top right and the 「N回」 count bottom right; 練習する is centred with the play icon; the + button is round and level with 練習する (a secondary button has a 6-wide bottom edge, so check that the + sits visually centred).
- The points under "Decisions for a human" in the spec.
- The list of changed tests and E2E lines, and where the mock and the criteria differ, in the pull request text.
- Run `npm run e2e:ios` by hand: the flows that tap 「フレーズを足す」 and 「直す」 now rely on the accessibility label.

## Follow-ups

- `src/App.test.tsx` "buttons of the top, registration and paste screens": add a check that 練習する and `add-button` are both 56 high (change 8), replacing the dropped equal-height check.
- `src/Icon.test.tsx` "the pencil icon" / "the plus icon": require every stroked part to use the given colour, not just at least one (AC-2).
- `src/App.test.tsx` "a card is corrected with the pencil": read the pencil colour inside `fixButtonOf(i)` instead of across the whole screen (AC-4).
- `src/App.test.tsx` "the count follows a practice": move the `said-count` absence check to the home screen before practice starts, so it is not trivially true (AC-8).
- `e2e/edit.yaml`, `e2e/practice.yaml` and the other flows that `tapOn` 「フレーズを足す」/「直す」: confirm on a Release build that Maestro still finds these buttons by their accessibility label now that they show no text.
