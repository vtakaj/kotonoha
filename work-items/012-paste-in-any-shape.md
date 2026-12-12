# Work item 012: Register many phrases at once by pasting text in any shape

## Request

Register many phrases at once by pasting text as it comes (a list, a table, Japanese and English on alternating lines). The app tells the two languages apart and pairs them; the user does not prepare a two-column list (issue #41).

## Requirements served

- R-5 in `docs/requirements.md` ("register today's phrase collection after a ChatGPT live chat"), the thinnest slice: many phrases in one go, from text copied on the phone
- The gap listed there: "Registering many phrases at once is not possible"

It does not add phrase collections (R-4) and does not finish R-5.

## Background

Phrases are registered one pair at a time, with two fields and one button (spec 009). A day's batch from a chat is 10 to 30 pairs. Issue #20 asked for pasting a two-column list; the owner closed it because such a list is hard to make on a phone, and chose this way instead: paste whatever was copied, and let the app find the pairs.

The language pair is fixed to Japanese and English (`src/storage/types.ts`), so the script of a piece of text tells its language.

## What is already decided

By the owner:

1. The pasted text needs no fixed shape. The app tells Japanese from English by the characters and pairs neighbours
2. Before saving, the user sees the pairs that were read

Proposed in issue #41 and taken here as defaults; the owner approves them together with the spec:

3. A pair that is already registered, or that appears twice in the paste, is left out and counted
4. A piece without a partner is left out and counted; it does not stop the paste
5. The pasted order is kept in the list, the first pair on top
6. Before saving, a pair can be removed but not edited
7. No new dependency; the app does not read the clipboard itself; the data shape does not change
