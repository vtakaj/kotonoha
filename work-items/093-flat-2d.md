# Work item 093: One flat (2D) look for buttons, cards and the practice page

## Request

#381: the owner prefers 2D. Stop the 3D-style buttons with a thick bottom edge on every screen (home: 今日のひとこと目, 3秒で言える？, the scene chips, 練習する, 復習する; practice: 言えた／言えなかった, 聞く; the calendar, the phrase sets, the settings, and every other button and card). The thick edge also told the user what can be tapped (#340, #373, spec 089 "raised and flat"); colour and a black border take over that job, as one rule in the theme and the shared button, not as patches per screen.

## Decisions

1. What can be tapped: a coloured face and a 2-point black border (`text`), the same on every side; no thick bottom edge, no shadow (owner's decision on #381). The look is one shared style, `TAPPABLE` in `src/theme.ts`, used by `Button` and every tappable card, chip and choice.
2. What is only shown: white or light grey, with a light border or none (owner's decision); here none.
3. No white borders anywhere: they melt into the background (owner's decision).
4. Black borders only on what can be tapped, so the whole UI does not get heavy (owner's decision).
5. 言えた and 言えなかった on the practice page: the same shape and size, only the colour differs, so that neither looks like the right answer (owner's decision).
6. The palette does not change; no new role. The sticker colours stay on what can be tapped (today's card, 3秒で言える？, the scene chips, the set cards, the phrase cards of a set) and leave the cards that are only shown (the answer card, the pattern card and chip, the challenge card, 今日 and 続けて on the calendar, the pair cards) (assistant's reading of decision 2).
7. The day cells of the calendar, the tab bar and the icon-only buttons keep their look, as in spec 089 (assistant's proposal; see the spec).
8. The rule is checked on every screen by one test helper that walks the rendered tree, instead of one test per screen.
