# Evidence: spec 013 a new look — rounded shapes, a leaf with a face, an all-season palette

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: required — `app.json` (the `expo-font` config plugin that embeds the two font files), `package.json` and `package-lock.json` (three new dependencies: `react-native-svg`, `expo-font`, `@expo-google-fonts/zen-maru-gothic`)
- koba version: v0.9.0
- Date and time: 2026-12-12T14:19:00Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `src/theme.ts` exports `palettes.allSeason` (twelve roles), `palette`, `fonts` | `src/theme.test.ts`: "the all-season palette", "every palette has every role" | met | All twelve values compared with `toEqual`, length 12, `palette` is `palettes.allSeason`; a third test checks `fonts` has exactly `body` and `heavy`. Re-run: 115/115 pass |
| AC-2 | No colour written outside `src/theme.ts`, tests and `src/storage/` | Check A | met | Printed nothing |
| AC-3 | Leaf testIDs and labels kept; `leaf-body` fill per state; face parts in `ground` | `src/Leaf.test.tsx`: "one shape, three colours", "the label names the state" | met | Fill per state, every stroke/fill under `leaf-face` is `ground` or `none`, leaf is the only accessible element, three labels. `react-native-svg` mocked only in this file, as the spec allows |
| AC-4 | The three faces differ, per the "Leaf" table | "three faces" | met | Exact `d` values and circle positions per state; the three sets differ |
| AC-5 | `size` prop (height `size * 50 / 48`, default 48); `decorative` leaf | "size", "a decorative leaf" | met | Default 48×50; size 120 gives 125; `leaf-mark`, no label, hidden, not found by role or label |
| AC-6 | Top screen: `ground`, `kotonoha` in `heavy`, tagline, one 色づいた decorative leaf, header | "the top screen has the new look" | met | Ground background, header in `heavy`, tagline, one `leaf-mark` with the 色づいた mouth path. `013-home.png` matches |
| AC-7 | Each phrase is a card | "a phrase is a card" | met | `card`, radius ≥ 24, `minHeight` ≥ 72, no `height`, leaf inside, 40-character sentence whole, no `numberOfLines` |
| AC-8 | 「フレーズを足す」 label; 「葉を足す」 nowhere; 練習する only with phrases, same row | Both renamed tests from spec 009; check B | met | Button kinds, shared row and order checked. Check B printed nothing |
| AC-9 | Registration and paste screens: `ground`, fields `card` with `line` border ≥ 2, radius ≥ 12; gap above 閉じる | "the registration screen has the new look", "the paste screen has the new look" | met | Background, field background, border colour, width ≥ 2, radius ≥ 12, `marginTop` 40 above 閉じる |
| AC-10 | Each pair is a card without a leaf; 外す as outline button | "a pair is a card" | met | Three `pair-card`s with the card style, no leaf, 外す inside; outline look checked in the buttons test |
| AC-11 | Every button has its kind's background, label colour, `minHeight`, `borderRadius` | `expectButton` in `src/lookHelpers.ts`, from both button tests | met | Every button in the table covered: background, label colour, `minHeight`, radius ≥ half the height, edge or 2-wide border, equal heights for the two shared rows |
| AC-12 | Practice before the answer: pill, leaf ≥ 120 following saved results, time bar track/fill | "the look before the answer", "the leaf follows the saved results" | met | Pill, leaf ≥ 120, track `card` and height ≥ 16, `accent` fill. 色づき始め before practice shows that leaf; after 言えなかった it comes back pale |
| AC-13 | After the answer: `answer-card` with `card`; leaf still shown | "the look after the answer" | met | `answer-card` has `card` and holds the target sentence; leaf shown |
| AC-14 | End screen: leaves ≥ 80, target above native, 10 in the ScrollView, 一覧に戻る outside | "the look of the end screen", "ten leaves on the end screen" | met | Leaves ≥ 80, order of sentences, all 10 inside the ScrollView, 一覧に戻る outside. A separate test covers 今日も口に出した。 |
| AC-15 | Every text: palette colour, `fonts.body`/`fonts.heavy`, no `fontWeight` | `expectEveryTextThemed` + `expectText`, in App and Practice | met | Every listed state walked. The no-leaf end screen is in a separately named Practice test instead of the named one (trivial) |
| AC-16 | Two font files embedded with the `expo-font` plugin; none loaded at run time | Checks C, D, E | met | C and E each printed exactly the two `.ttf` names; D printed nothing; `app.json` uses the `expo-font` plugin |
| AC-17 | Light status bar on every screen | "the status bar is light" | met | `expo-status-bar` mocked; style `light` on top, registration, paste, list of pairs and practice |
| AC-18 | Files with no look are not edited | `git diff --stat` from the spec, against merge-base 273fe2f | met | Printed nothing |
| AC-19 | Earlier tests still pass; removed/renamed tests listed with replacements | `npm run test` (verify.log and re-run); `getByRole('header', …)` substitution | cannot verify | Tests pass. The removed tests are covered by new ones, but no pull request existed at the time of the cross-check, so the list could not be checked. The list is given below under "Removed or renamed tests" |
| AC-20 | Earlier flows pass with only the label changed; `smoke.yaml` unchanged | verify.log; e2e diff | met | 6/6 flows passed. Every changed line swaps 葉を足す for フレーズを足す. `smoke.yaml` unchanged |
| AC-21 | Six screenshots | `e2e/look.yaml`; each image read | met | All six present. `013-home`: three cards (one 色づき始め, two pale). `013-end`: two leaves that rose. `013-ask` is byte-identical to `013-answer` and shows the answer; the spec allows this (see the verifier's findings) |

## Files touched

- Added: `e2e/look.yaml`, `src/lookHelpers.ts`, `src/textStyles.ts`, `src/theme.test.ts`, `src/theme.ts`, `src/ui.tsx`
- Changed: `app.json`, `e2e/attempts.yaml`, `e2e/paste.yaml`, `e2e/practice.yaml`, `e2e/register.yaml`, `package-lock.json`, `package.json`, `src/App.test.tsx`, `src/App.tsx`, `src/Leaf.test.tsx`, `src/Leaf.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`
- Deleted: none
- Changes not in the spec: yes, minor —
  - `src/lookHelpers.ts` is a test-only helper that imports `@testing-library/react-native`. It sits in `src/` without a `.test` suffix, so oxlint and tsc treat it as app code. The app does not import it.
  - `src/ui.tsx` and `src/textStyles.ts` are new shared modules, inside the scope ("the look of every screen").
  - The registration screen has a new gap above まとめて足す (`pasteApart`, `marginTop: 60`): with the taller layout the button sat where Maestro's `hideKeyboard` taps. The spec leaves gaps to the implementer; the order of the controls is unchanged.
- Changes to tests or verification settings: tests yes (old colour and leaf tests replaced by stricter palette-based ones; 葉を足す renamed to フレーズを足す; see below). No diff in `.koba/`, `.claude/` or `specs/`.

## Removed or renamed tests (AC-19)

- `src/Leaf.test.tsx`: "one shape, three fills" → "one shape, three colours". "a pale leaf has no vein", "the tips are at the bottom left and the top right", "a vein runs from tip to tip" → covered by "three faces" and "one shape, three colours".
- `src/App.test.tsx`: "葉を足す is always on the top screen" → renamed "フレーズを足す is always on the top screen".
- `src/Practice.test.tsx`: "the mark buttons and the sentences use the agreed colors" and "the other practice buttons and the bar use the agreed colors" → "buttons of practice" and "the look before the answer". "the buttons after a failed save use the agreed colors" → "buttons of practice".

## Screenshots

`013-ask.png` shows the answer, not the screen before it: the screenshot was taken after the 5-second reveal. As the spec says for this case, the look before the answer is covered by AC-12 alone.

![Top screen](013-home.png)
![Registration screen](013-register.png)
![List of pairs](013-preview.png)
![Practice (taken as the first step; shows the answer)](013-ask.png)
![Practice after the answer](013-answer.png)
![End of practice](013-end.png)

## Verifier's findings

- Weak tests:
  - AC-6: the App test proves the decorative leaf is 色づいた by its mouth path only; it does not check the `leafTurned` fill. The fill is covered in `Leaf.test.tsx`, and the screenshot shows it.
  - AC-12: the pill is found as `getByText('残り 2').parent`, which depends on the tree structure. It works, but it is fragile.
- Points that could not be checked from the evidence:
  - AC-19: the list of removed or renamed tests in the pull request (no pull request existed at the time).
- Conditional instructions in the spec:
  - "If more than 5 seconds pass before the step, the screenshot shows the answer … and the pull request says so." This branch was taken: `013-ask.png` and `013-answer.png` have the same md5 (678f27c6…), and `013-ask` shows the answer card and the 言えた / 言えなかった buttons. The statement is in this page (Screenshots).
  - "If the text is not rounded, the names are wrong." `013-home.png` shows rounded text, so the `fonts` names in `src/theme.ts` are correct.
  - "If react-native-svg props are not carried under Jest, mock it in `src/Leaf.test.tsx` only." The mock was used, and it lives only in that file.
- Conflict with the project's testing rules: the `013-ask` part of AC-21 depends on timing (the screenshot was meant to land before the 5-second reveal), which goes against "Maestro cannot advance time … do not assert on the exact moment". The spec allows for it (a screenshot, not an assertion; AC-12 is the real check), but on this machine the screenshot always came out after the reveal. This is a weakness in the spec, not in the implementation.

## Things for a human to check

- The spec's `human_check`: the top screen in `013-home.png` (cards, the leaf faces told apart, the two buttons), the registration screen in `013-register.png` (the fields can be told from the ground), the list of pairs in `013-preview.png`, the practice screen in `013-ask.png` and `013-answer.png`, the end screen in `013-end.png`, and that every text in the six screenshots is in the rounded typeface
- `013-ask` is the same image as `013-answer`: the practice screen before the answer (time bar, 答えを見る) has no screenshot
- That this pull request lists the removed or renamed tests (AC-19) and says that `013-ask` shows the answer — both are in this page
- `package.json`, `package-lock.json` and `app.json` changed: three new dependencies and about 8 MB of fonts
- Android was not tried (not verified in this project yet); the `fonts` names use file names on Android, unconfirmed

## Follow-ups

- e2e/look.yaml / 013-ask.png: the "before the answer" screenshot always shows the answer. The flow probably waits for the time-bar animation to settle before it shoots (not confirmed). Find a way to capture the pre-reveal state, or drop that screenshot from the spec template.
- src/lookHelpers.ts: rename it as a test helper (for example a `*.testutil.ts` or `__tests__` location), so app code is not built from a file that imports `@testing-library/react-native`.
- src/App.test.tsx "the top screen has the new look": also check that the decorative leaf's body fill is `palette.leafTurned`.
- src/Practice.test.tsx "the look before the answer": find the 残り N pill by a testID, not by `.parent`.
