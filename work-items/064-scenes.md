# Work item 064: Start from a scene

## Request

On 2026-12-20 the owner filed #251: scene cards on home (「会議で」「雑談で」「旅行で」 …) that lead into the first words of that scene, so the reason to learn a phrase is clear. The owner asked to work through the issues without stopping for questions.

## What we know

- The chunk set has 32 patterns; none has a scene. The last four (`takes-about`, `first-time`, `recommendation-for`, `more-slowly`) are travel phrases.
- The mock (`design/home-first-words.html`, merged in #255) shows the scenes as a proposal: 会議で 7, 進み具合を伝える 11, 雑談で 4, 旅行で 4, with six patterns in none.
- Pattern practice is started with `selectPatterns` (spec 035 and later), five patterns at most.

## Decisions

1. The scenes live in their own module, `src/scenes.ts`, so the chunk set data does not change.
2. A sixth group is avoided: the six patterns the mock left out (depends on, the hard part is, ideally, wondering if, looks like there's, turned out to be) become 「考えを伝える」, so every pattern has one scene.
3. A tap practises the scene's patterns (pattern practice); a screen listing a scene's phrases is not made.
4. The row is shown as a feature, without the mock's 「案」 mark.
