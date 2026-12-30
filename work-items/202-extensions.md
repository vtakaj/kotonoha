# Work item 202: the extensions data

## Request

#806: the owner decided (2026-12-30) that practice that makes a sentence longer does not ask the learner to add on by themselves but practises, between steps, the finished sentence of a short core with one chunk added after it, and that each core needs its matching extension (docs/requirements.md, the principles of practice and "The opening and the longer sentence (2026-12-30)"). Spec 200 gave the sentences of the chunk set their cores and listed the extensions data under "Later". Write, for each of the 37 patterns of the chunk set, one extension (a short core of the pattern and exactly one chunk after it, with Japanese), as a proposal for the owner to check. Nothing reads it yet; practising it between steps is the next spec. No visible change.

## Decisions

1. The spec is written as approved. `issues` is []: #806 is a docs issue the owner closes (Refs #806).
2. New `src/phraseSets/chunkExtensions.ts`: `CHUNK_EXTENSIONS: Record<id, { core, chunk, native, target, from? }>`, one per pattern. `target` is `${core} ${chunk}` and the end mark of the pattern's phrases (`?` or `.`); the chunk is one to four words.
3. 33 extensions build on a sentence of the pattern said in one block (no core in spec 200): `from` names it, and the core and the end mark are that sentence word for word. The 4 patterns whose two phrases both have a core in spec 200 get a new core.
4. No extension is a phrase, swap (spec 126) or example (spec 130) of its pattern, in English or in Japanese.
5. A chunk may follow a pattern that ends in fixed words (yet, again, more slowly, and get back to you, move on to ~); every fixed word stays in the core.
6. No existing file changes; no export was needed. Nothing in the app imports the new file.
7. Tests: 5 added in a new file, none renamed or changed. The tests go from 1075 to 1080.
8. The patch covers `src` and is made on `origin/main` at `ca06309`. If it no longer applies, it is made again and not merged by hand.

Refs #806.
