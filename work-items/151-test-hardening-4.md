# Work item 151: the test follow-ups of specs 144, 145, 146 and 150

## Request

Fix the test points the verifier left on spec 144 (#607), spec 145 (#614), spec 150 (#617) and spec 146 (#619). Only tests change.

## Decisions

1. The four issues go in one spec, written as approved.
2. #607: the contrast is checked for every scene of `SCENES` against its fill in `SCENE_COLOURS`, so a scene without a colour fails too (assistant's choice).
3. #617: a new test, so that the test of the 次へ path stays as it is (assistant's choice).
4. #619 (2): the stroke count is checked for each tile, with the tile named in the failure (assistant's choice).
5. The change is kept as `work-items/151-test-hardening-4.patch` (assistant's choice).

Every point of the four issues is taken. None is left out.

Refs #607, #614, #617, #619.
