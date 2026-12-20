English | [日本語](2026-12-20-speaking-automatization.ja.md)

# Research summary on automatizing spoken English (2026-12-20)

A summary of research checked on 2026-12-20 on whether the owner's method fits the research. Kept as a reference for design decisions (issue #351).

## Conclusion

- The core (recalling a chunk aloud before the answer, adjusting intervals by success or failure) is broadly consistent with the research
- No study directly tests the "first word", "graduate at subject → SV → SVO", "cut 1 to 5 seconds", or "binary self-rating" ideas (they are reasonable inferences)
- Writing English is a useful intermediate step but not the main engine for automatizing speaking. Transfer from writing to speaking is partial

## Strong evidence

- Automatization: DeKeyser's skill acquisition theory, Ullman's declarative/procedural (DP) model. Practice is skill-specific
- Chunks: Pawley & Syder (1983), Wray (2002), Wood (2007, Japanese learners). Raising awareness alone is not enough; practice of saying them aloud is needed (Boers & Lindstromberg 2012)
- Retrieval and spacing: Rowland (2014) g≈0.50, 0.73 with feedback. Kim & Webb (2022) spaced > massed, expanding intervals = equal intervals
- Mid-clause pauses (Suzuki & Kormos): the pauses most related to fluency judgements are those in the middle of a clause
- Writing English: Swain's pushed output helps noticing and accuracy. Modality match d=0.71 vs mismatch d=0.27 (Bibauw et al. 2022)

## Limits

- Do not generalize without slot variation
- Self-rating alone risks reinforcing errors
- Japanese prompts alone leave the situation → English path untrained
- No high-quality RCT of the "instant English composition" (瞬間英作文) method has been found

## Implications for design

1. Slot substitution → #350
2. Spaced repetition → #345
3. Fading out Japanese, English-only practice → #349
4. Chunk + continue speaking
5. Separate feedback (audio model, recording comparison, re-speak on failure)
6. Writing English as a repair loop, in small amounts

## References

The two detailed reports (英語自動化-研究レポート, 英作文と話す力-研究レポート) are kept on the chat side and are not in this repository.

- DeKeyser, R. M. (2007). Skill acquisition theory. In B. VanPatten & J. Williams (Eds.), *Theories in second language acquisition: An introduction* (pp. 97–113). Lawrence Erlbaum. (Citation checked only; no link)
- Ullman, M. T. (2001). A neurocognitive perspective on language: The declarative/procedural model. *Nature Reviews Neuroscience, 2*(10), 717–726. https://doi.org/10.1038/35094573
- Pawley, A., & Syder, F. H. (1983). Two puzzles for linguistic theory: Nativelike selection and nativelike fluency. In J. C. Richards & R. W. Schmidt (Eds.), *Language and communication* (pp. 191–226). Longman. (Citation checked only; no link)
- Wray, A. (2002). *Formulaic language and the lexicon*. Cambridge University Press. https://doi.org/10.1017/CBO9780511519772
- Wood, D. (2007). Mastering the English formula: Fluency development of Japanese learners in a study abroad context. *JALT Journal, 29*(2), 209–230. https://doi.org/10.37546/jaltjj29.2-3
- Boers, F., & Lindstromberg, S. (2012). Experimental and intervention studies on formulaic sequences in a second language. *Annual Review of Applied Linguistics, 32*, 83–110. https://doi.org/10.1017/S0267190512000050
- Rowland, C. A. (2014). The effect of testing versus restudy on retention: A meta-analytic review of the testing effect. *Psychological Bulletin, 140*(6), 1432–1463. https://doi.org/10.1037/a0037559
- Kim, S. K., & Webb, S. (2022). The effects of spaced practice on second language learning: A meta-analysis. *Language Learning, 72*(1), 269–319. https://doi.org/10.1111/lang.12479
- Suzuki, S., & Kormos, J. (2020). Linguistic dimensions of comprehensibility and perceived fluency: An investigation of complexity, accuracy, and fluency in second language argumentative speech. *Studies in Second Language Acquisition, 42*(1), 143–167. https://doi.org/10.1017/S0272263119000421
- Swain, M. (1985). Communicative competence: Some roles of comprehensible input and comprehensible output in its development. In S. Gass & C. Madden (Eds.), *Input in second language acquisition* (pp. 235–253). Newbury House. (Citation checked only; no link)
- Bibauw, S., Van den Noortgate, W., François, T., & Desmet, P. (2022). Dialogue systems for language learning: A meta-analysis. *Language Learning & Technology, 26*(1), 1–24. https://doi.org/10.64152/10125/73488
