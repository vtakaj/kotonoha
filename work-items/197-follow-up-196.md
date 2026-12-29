# Work item 197: the follow-up of spec 196

## Request

Follow-up #799: the point the verifier noted when it passed spec 196. The hit samples of the font and weight rule only check that something matched (`length > 0`); checking the expected matched text of each sample would stop a sample from passing on an unintended match. It did not block the merge.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind). `issues` lists 799: its one point is covered.
2. Tests only. No production code changes; the test found no fault.
3. Each hit sample is a pair of the sample and the list of the texts matched, compared as a whole with `toEqual`, in the form the samples that must not match already have. A second, unwanted match in a sample fails too.
4. The expected texts are what the patterns of spec 196 take today, also where that is only a part of the sample (`'NotoSansJP_4`, `fontFamily={family`). The patterns are not changed.
5. The test is not renamed: what it claims is the same. 1 test changed, none added or removed. The tests stay at 1066.
6. The patch covers `src` and is made on `origin/main` at `d718d1e`. If it no longer applies, it is made again and not merged by hand.

Refs #799.
