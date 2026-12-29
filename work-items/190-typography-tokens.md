# Work item 190: the typography tokens of the design system

## Request

#769: the owner's design system (Hitokotome Design System v1.0) sets the type: Noto Sans JP for Japanese, Inter for English, headings semibold and the body regular, English phrases larger, and a scale of page title 24, section heading 18, body 15, caption 12 and English phrase 24 to 30. A later comment on #769 allows a new dependency for the two fonts. Put the type in `src/design-system/tokens/typography.ts`, load the two fonts, and make the text styles of those roles draw from the tokens.

## Decisions

1. `issues` is []: #769 is a larger redesign and stays open (Refs #769). #773 is not covered (its first point is about the colour scan of spec 188, its second about the evidence of spec 188).
2. The tokens: sizes `pageTitle` 24, `section` 18, `body` 15, `caption` 12, `phrase` 30 (one phrase size, the top of 24 to 30); weights `semibold` '600', `regular` '400'; families Noto Sans JP and Inter, regular and semibold, under the names they are loaded with.
3. The fonts come from `@expo-google-fonts/noto-sans-jp` and `@expo-google-fonts/inter` (the standard Expo way; their licences go into the licence list like every other package). Only the regular and semibold files are imported, each from its own path, so only four files are bundled (about 12.1 MB).
4. `src/Root.tsx` loads them with `useFonts` and keeps the launch screen until they are loaded; if loading fails, the app opens in the system typeface. Run-time loading, not the expo-font config plugin: the same name on iOS and Android, and a unit test checks it.
5. `fonts` in `src/theme.ts` becomes four faces (family and weight together): `body` and `heavy` in Noto Sans JP, `phrase` and `phraseHeavy` in Inter. Heavy text goes from 700 to 600. The English phrases of practice (the answer, the openings, the questions and the examples of practice, 出だしチャレンジ, 続きを言う and 場面で言う) take Inter.
6. The body is 15 (was 16): `type.body`, `type.soft` and every regular text style at 16 or 15 take the body token. Page titles, section headings, captions and the English phrase take their tokens where the size already was the token's. The page titles at 20 and 22, the section headings at 15 and 16 and the phrases at 36 keep their sizes; they are open points of the spec.
7. `scripts/licenses.mjs` takes `LICENSE_FONT` too, so the licence screen shows the SIL Open Font License of the two fonts; `src/licenses.json` is written again.
8. Not here: colours (the Secondary Text colour is its own spec, `textSoft` stays), spacing, radius, `MAX_FONT_SCALE`, the bottom bar and its labels, the line of the day on home, the components of #769, `app.json`, `docs/`.
9. Tests: 8 added (`src/design-system/tokens/typography.test.ts`, `src/Root.test.tsx`), 3 renamed and changed, 9 changed, and the test helper `src/lookHelpers.testutil.ts` checks the fonts. The tests go from 1040 to 1048.
10. The patch covers `src`, `index.ts`, `package.json`, `package-lock.json` and `scripts`, and is made on `97108a9` (main with specs 188 and 189 merged, and #777). It is applied once specs 188 and 189 are on main, followed by `npm ci`; if it no longer applies, it is made again and not merged by hand.

Refs #769.
