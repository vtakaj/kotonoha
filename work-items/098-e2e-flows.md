# Work item 098: The e2e flows follow the simpler home

## Request

#418: after spec 092, every e2e flow stops at its first step that needs フレーズを足す, 「最初の1枚から。」, the phrases on home, or 一覧に戻る. `register` is fixed by spec 097; the other nine are fixed here.

## Decisions

1. The flows reach 自分のフレーズ through the フレーズ集 tab and `自分のフレーズを開く`, and add a phrase with `id: 'set-add-phrase'`; they return to home with 戻る › ホーム (assistant's choice, the path a user takes).
2. default-set finds its first phrase in 会議のひとこと, since home no longer lists it (assistant's choice).
3. The change is kept as `work-items/098-e2e-flows.patch`, the exact text that passed on the simulator (assistant's choice).
