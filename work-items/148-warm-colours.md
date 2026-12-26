# Work item 148: the colours of #608

## Request

Do the colour part of #608: the owner chose a warm off-white, deep green, pale green and a restrained gold, and left the exact values to us. Set them in the palette of `src/theme.ts`, keep every text at 4.5:1 or more on its fill, and show the ratios. The primary button is deep green with a white label. The icon and the launch screen are a later spec. この7日間 and 今週○日 (147) and the haptics and celebration (149) are other specs.

## Decisions

1. The patch is made on main 18af467 (specs up to 152 merged).
2. The values: ground `#FAF7F0`, card `#FFFFFF`, flat `#EFEAE0`, ink `#23211C`, textSoft `#5C574E`, accent `#1F5A44`, onAccent `#FFFFFF` (new), leafPale `#D4EAD6`, leafTurning `#A8D5AE`, leafTurned `#5FAE7A`, leafOff `#D9D3C7`, stickers `#F7DC86`, `#BFE3C9`, `#F6C7B8`, `#BFDBEA`, `#D9CEEC`, pattern `#245F73` (deep teal), gold `#B8892B` (new) (assistant's choice).
3. The primary label and icon are `onAccent`; the black 2-point border of what can be tapped stays (assistant's choice).
4. The chips filled with the accent (すべて on 型をえらぶ, tags, the choices of the settings) take the pale green with dark text, since dark text is 2.0:1 on the deep green (assistant's choice).
5. The gold is a short bar under 「できた！」 only, never text.
6. `app.json`, the icon and the launch screen keep the colours of look A; the tests stop requiring them to equal the palette.
7. 5 tests are added (one a guard that passes without the change); 21 are changed; none is renamed or removed. The ratios are computed by a new test of `src/theme.test.ts`.
8. The docs (decision 003, R-18) are for the owner's docs pull request.
9. The spec is written as approved, as the owner asked (#608: 「投票どおり全部進めてください」).
10. The change is kept as `work-items/148-warm-colours.patch` (as specs 130 to 146).

Refs #608.
