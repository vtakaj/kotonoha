# Work item 121: no 閉じる at the bottom of the registration and edit screens

## Request

#336: the owner decided on 2026-12-22 to remove the bottom 閉じる, to match the other screens, before release 0.13.0.

## Decisions

1. All four 閉じる buttons go, including both steps of まとめて足す (assistant's reading of #336, which names フレーズを足す, まとめて足す and 直す).
2. Tests press the arrow by its test id `back-button`; the E2E flows tap 「戻る」 (assistant's choice).
3. The change is kept as `work-items/121-no-close-button.patch` (assistant's choice).
