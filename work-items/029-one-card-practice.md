# Work item 029: Practice on one card

## Request

The owner chose a practice flow from design proposals (a canvas outside the repository, 2026-12-16): first the native sentence is shown, then 2 seconds later the English appears from left to right. The question and the answer should not look like two screens.

## Requirements served

- R-2 in `docs/requirements.md`: the native language is shown, and after some seconds the language being learned is shown

## Background

Today (specs 002, 013, 014) the native sentence is large while waiting; when the answer comes, it shrinks and the answer card appears under it. The screen changes shape, which reads as a second screen. The answer starts after 5 seconds and steps at 0.8 seconds a word; 「答えを見る」 shows it at once.

The proposal the owner chose draws one card: the native sentence, a thin bar for 2 seconds, then the English word by word from the left in a place kept for it. 聞く and the marks become usable when the answer is whole. The proposal also had a button to play the showing again, faint marks while the answer appears, and no 「答えを見る」.

## What is already decided

1. One card holds the native sentence and the answer; nothing moves when the answer appears
2. 2 seconds of waiting, then the answer from the left, word by word (0.24 seconds a word, from the proposal)
3. The colours, typeface and sticker cards of the proposal (look A) are a later spec
