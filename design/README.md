# design

Mocks of the screens, made before the code. A spec that changes how a screen looks first changes the mock here; the owner checks it in the pull request, and the spec then points to the mock.

- `kit.css`: the palette, typeface and buttons of the app (`src/theme.ts`, `src/ui.tsx`). Keep it in step with them.
- `kit.js`: the leaf (leaf B of the proposals, chosen by the owner) and the line icons. The icon paths here are the reference for `src/Icon.tsx`.
- `home.html`: the home screen (spec 037).
- `practice.html`: the practice screen while the answer flows in and when answered (spec 038).
- `timer-bar.html`: the time-left bar of practice in the accent (spec 040; the owner chose it over purple and green).
- `settings.html`: the gear on the home screen and the settings screen with the seconds before the answer (spec 040), the phrase sets screen and its confirmation (spec 041).
- `explain.html`: the explanation by the on-device AI (#166, on hold).
- `tags.html`: tags on phrase sets, the filter row and the sheet to tag a set (spec 044).
- `dashboard.html`: the home screen as a dashboard, the phrase sets behind the book button (the app's sets read only, own sets created and edited in one sheet) (#200, proposal).
- `home-first-words.html`: home with the first words as the hero: today's first words said by the leaf (#249, #253), the phrase said yesterday (#252), the 3-second challenge and its entry (#250), scenes (#251), the stats made small; the first launch (proposal).
- `home-nav.html`: home with a footer navigation (ホーム／カレンダー／フレーズ集), one look for what can be tapped and a flat look for what only shows, the target of 練習する, the criteria of 言えた／もうちょい／まだ, and the calendar moved to its own screen (#340–#343, proposal).
- `wireframes.html`: the app as it is now (after spec 082): every screen and state, the transitions, and the Android back order, drawn from the source as wireframes (#297). Not a proposal.

Open a file in a browser from a checkout with `node_modules` installed (the typeface is read from there). Sizes are in points: one CSS pixel is one point of a 390 × 844 iPhone.

The design canvas on claude.ai is for comparing proposals; only what was chosen is put here.
