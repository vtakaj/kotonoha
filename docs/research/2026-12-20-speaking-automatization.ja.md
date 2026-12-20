[English](2026-12-20-speaking-automatization.md) | 日本語

# 英語の話す自動化に関する研究まとめ（2026-12-20）

2026-12-20 に調べた、オーナーの方法が研究と整合するかのまとめ。設計判断の根拠として残すリファレンス（issue #351）。

## 結論

- 中核（チャンクを答え前に声に出して想起、成功・失敗で間隔調整）は研究とおおむね整合
- 「最初の一言」「主語→SV→SVOで卒業」「1〜5秒短縮」「二値判定」の直接検証研究はない（妥当な推論）
- 英作文は中間段階にはなるが話す自動化の主エンジンではない。書く→話す転移は部分的

## 強い証拠

- 自動化：DeKeyser技能習得理論、Ullman DPモデル。練習は技能特異的
- チャンク：Pawley & Syder (1983)、Wray (2002)、Wood (2007, 日本人)。気づかせるだけでは不十分、声に出す練習が必要（Boers & Lindstromberg 2012）
- 想起・間隔：Rowland (2014) g≈0.50、フィードバックあり0.73。Kim & Webb (2022) 分散＞集中、拡大間隔＝等間隔
- 節内ポーズ（Suzuki & Kormos）：流暢性判断と最も関連するのは節の途中のポーズ
- 英作文：Swain pushed output は気づき・正確さに効く。モダリティ一致 d=0.71 vs 不一致 d=0.27（Bibauw et al. 2022）

## 限界

- スロット variation なしに一般化しない
- 自己判定のみでは誤り強化リスク
- 日本語プロンプトだけでは状況→英語経路が未訓練
- 瞬間英作文の質の高いRCTは未確認

## 設計への示唆

1. スロット置換 → #350
2. 間隔反復 → #345
3. 日本語フェードアウト、英語だけの練習 → #349
4. チャンク＋続きを話す
5. フィードバック分離（音声モデル、録音比較、失敗時は再発声）
6. 英作文は修復ループとして少量

## 出典

2本の詳細レポート（英語自動化-研究レポート、英作文と話す力-研究レポート）はチャット側に保存してあり、このリポジトリには含まれない。

- DeKeyser, R. M. (2007). Skill acquisition theory. In B. VanPatten & J. Williams (Eds.), *Theories in second language acquisition: An introduction* (pp. 97–113). Lawrence Erlbaum. （書誌のみ確認、リンクなし）
- Ullman, M. T. (2001). A neurocognitive perspective on language: The declarative/procedural model. *Nature Reviews Neuroscience, 2*(10), 717–726. https://doi.org/10.1038/35094573
- Pawley, A., & Syder, F. H. (1983). Two puzzles for linguistic theory: Nativelike selection and nativelike fluency. In J. C. Richards & R. W. Schmidt (Eds.), *Language and communication* (pp. 191–226). Longman. （書誌のみ確認、リンクなし）
- Wray, A. (2002). *Formulaic language and the lexicon*. Cambridge University Press. https://doi.org/10.1017/CBO9780511519772
- Wood, D. (2007). Mastering the English formula: Fluency development of Japanese learners in a study abroad context. *JALT Journal, 29*(2), 209–230. https://doi.org/10.37546/jaltjj29.2-3
- Boers, F., & Lindstromberg, S. (2012). Experimental and intervention studies on formulaic sequences in a second language. *Annual Review of Applied Linguistics, 32*, 83–110. https://doi.org/10.1017/S0267190512000050
- Rowland, C. A. (2014). The effect of testing versus restudy on retention: A meta-analytic review of the testing effect. *Psychological Bulletin, 140*(6), 1432–1463. https://doi.org/10.1037/a0037559
- Kim, S. K., & Webb, S. (2022). The effects of spaced practice on second language learning: A meta-analysis. *Language Learning, 72*(1), 269–319. https://doi.org/10.1111/lang.12479
- Suzuki, S., & Kormos, J. (2020). Linguistic dimensions of comprehensibility and perceived fluency: An investigation of complexity, accuracy, and fluency in second language argumentative speech. *Studies in Second Language Acquisition, 42*(1), 143–167. https://doi.org/10.1017/S0272263119000421
- Swain, M. (1985). Communicative competence: Some roles of comprehensible input and comprehensible output in its development. In S. Gass & C. Madden (Eds.), *Input in second language acquisition* (pp. 235–253). Newbury House. （書誌のみ確認、リンクなし）
- Bibauw, S., Van den Noortgate, W., François, T., & Desmet, P. (2022). Dialogue systems for language learning: A meta-analysis. *Language Learning & Technology, 26*(1), 1–24. https://doi.org/10.64152/10125/73488
