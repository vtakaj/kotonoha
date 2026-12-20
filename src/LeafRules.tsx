import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Leaf from './Leaf';
import { LEAF_LABEL, type LeafState } from './leafState';
import { type } from './textStyles';
import { palette } from './theme';
import { Button } from './ui';

// The mark at the top right of the leaves panel (spec 087). The hit area is 44; the mark is 28.
export function LeafRulesButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      testID="leaf-rules-button"
      accessibilityRole="button"
      accessibilityLabel="葉の色の決まり"
      onPress={onPress}
      style={styles.help}
    >
      <View testID="leaf-rules-mark" style={styles.mark}>
        <Text style={styles.markText}>？</Text>
      </View>
    </Pressable>
  );
}

type Example = { days: { day: string; ok: boolean }[]; note?: string };
type Rule = { state: LeafState; id: string; body: string; examples: Example[] };

const ok = (day: string) => ({ day, ok: true });
const ng = (day: string) => ({ day, ok: false });

const RULES: Rule[] = [
  {
    state: 'turned',
    id: 'turned',
    body: '最後に「言えた」を続けて押した日が、2日以上ある',
    examples: [{ days: [ok('月'), ok('水')] }],
  },
  {
    state: 'turning',
    id: 'turning',
    body: '続けて「言えた」を押したのが、まだ1日だけ。または、言えたの葉になったあとで「言えなかった」を押した',
    examples: [
      { days: [ok('月'), ok('月')], note: '別の日にもう一度言えたら「言えた」' },
      { days: [ok('月'), ok('水'), ng('金')], note: 'また2日つづけて言えたら「言えた」' },
    ],
  },
  {
    state: 'pale',
    id: 'pale',
    body: 'まだ練習していない。または、言えたの葉になる前に「言えなかった」を押した',
    examples: [{ days: [ok('月'), ng('火')], note: '言えなかったら、数え直し' }],
  },
];

const ORDER_LINE =
  '「練習する」は、はじめてのフレーズ → 最後に言えなかったフレーズ → もうちょい → 言えた の順に10問を出します。言えたは、また出す日が来たものが先です。';

// The sheet over home that gives the rules behind the three leaves, and the order of 練習する.
export function LeafRulesSheet({ onClose }: { onClose: () => void }) {
  return (
    <View testID="leaf-rules" accessibilityViewIsModal style={styles.overlay}>
      <Pressable testID="leaf-rules-shade" accessibilityLabel="閉じる" onPress={onClose} style={styles.shade} />
      <View testID="leaf-rules-sheet" style={styles.sheet}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
          <Text accessibilityRole="header" style={styles.title}>
            葉の色の決まり
          </Text>
          {RULES.map((rule) => (
            <View key={rule.id} testID={`leaf-rule-${rule.id}`} style={styles.rule}>
              <Leaf state={rule.state} size={40} decorative />
              <View style={styles.ruleText}>
                <Text style={styles.name}>{LEAF_LABEL[rule.state]}</Text>
                <Text style={styles.body}>{rule.body}</Text>
                {rule.examples.map((example, i) => (
                  <View key={i} testID={`leaf-rule-${rule.id}-example`} style={styles.example}>
                    <Text style={styles.small}>例：</Text>
                    {example.days.map((d, j) => (
                      <View
                        key={j}
                        testID={d.ok ? 'day-tag-ok' : 'day-tag-ng'}
                        style={[styles.tag, { backgroundColor: d.ok ? palette.leafTurning : palette.sticker3 }]}
                      >
                        <Text style={styles.tagText}>{`${d.day} ${d.ok ? '言えた' : '言えなかった'}`}</Text>
                      </View>
                    ))}
                    {example.note ? <Text style={styles.small}>{example.note}</Text> : null}
                  </View>
                ))}
              </View>
            </View>
          ))}
          <View testID="leaf-rules-order" style={styles.order}>
            <Text style={styles.small}>{ORDER_LINE}</Text>
          </View>
        </ScrollView>
        <Button kind="secondary" label="閉じる" onPress={onClose} />
      </View>
    </View>
  );
}

const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;

const styles = StyleSheet.create({
  help: { position: 'absolute', top: 0, right: 0, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  mark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.card,
    borderWidth: 2,
    borderColor: palette.line,
    borderBottomWidth: 4,
  },
  markText: { ...type.heavy, fontSize: 15 },
  overlay: { ...fill, justifyContent: 'flex-end' },
  shade: { ...fill, backgroundColor: palette.text, opacity: 0.45 },
  sheet: {
    backgroundColor: palette.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 20,
    paddingHorizontal: 24,
    paddingBottom: 34,
    gap: 12,
    maxHeight: '90%',
  },
  scroll: { flexShrink: 1 },
  content: { gap: 12 },
  title: { ...type.heavy, fontSize: 20 },
  rule: { flexDirection: 'row', gap: 12 },
  ruleText: { flex: 1, gap: 6 },
  name: { ...type.heavy, fontSize: 17 },
  body: { ...type.body, fontSize: 15 },
  example: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  small: { ...type.soft, fontSize: 13 },
  tag: { borderWidth: 1.5, borderColor: palette.line, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  tagText: { ...type.body, fontSize: 12 },
  order: { backgroundColor: palette.ground, borderRadius: 14, paddingVertical: 8, paddingHorizontal: 12 },
});
