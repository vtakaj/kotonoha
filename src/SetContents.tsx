import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Icon from './Icon';
import { TagChips } from './PhraseSets';
import type { Phrase } from './storage';
import { fonts, palette, RADIUS, stickerAt, TAPPABLE } from './theme';
import { type } from './textStyles';
import { Button } from './design-system/components/Button';

type Props = {
  id: string;
  name: string;
  tags: string[];
  // The phrases of the set, in the order to show.
  phrases: Phrase[];
  saidCount: (phraseId: string) => number;
  onBack: () => void;
  // Spec 211 (#837): no set is changed from the app any more; only a phrase shared with no Japanese yet (R-34), in
  // 自分のフレーズ or a set of one's own, still opens 意味を足す. Not set for the sets of the app.
  onAddMeaning?: (phrase: Phrase) => void;
};

export default function SetContents({ id, name, tags, phrases, saidCount, onBack, onAddMeaning }: Props) {
  // Not saved: the contents open with every answer hidden.
  const [shown, setShown] = useState<Set<string>>(new Set());
  const toggle = (phraseId: string) =>
    setShown((s) => {
      const next = new Set(s);
      if (!next.delete(phraseId)) next.add(phraseId);
      return next;
    });
  return (
    <>
      <View style={styles.top}>
        <Pressable testID="back-button" accessibilityRole="button" accessibilityLabel="戻る" onPress={onBack} style={styles.side}>
          <Icon name="back" size={24} color={palette.text} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>
          {name}
        </Text>
        <View style={styles.side} />
      </View>
      {tags.length > 0 ? (
        <View style={styles.tags}>
          <TagChips id={id} tags={tags} />
        </View>
      ) : null}
      <ScrollView style={styles.list} contentContainerStyle={styles.content}>
        {phrases.map((p, i) => (
          <View key={p.id} testID="phrase-card" style={[styles.card, { backgroundColor: stickerAt(i) }]}>
            <Pressable
              testID="phrase-reveal"
              accessibilityRole="button"
              accessibilityState={{ expanded: shown.has(p.id) }}
              accessibilityLabel={shown.has(p.id) ? `${p.native}の答え ${p.target}` : `${p.native}の答えを見る`}
              onPress={() => toggle(p.id)}
              style={styles.itemText}
            >
              <Text testID="phrase-native" style={styles.native}>
                {p.native}
              </Text>
              {/* The answer keeps its place while hidden, so the card does not change its height. */}
              <View>
                <Text testID="phrase-target" style={[styles.target, { opacity: shown.has(p.id) ? 1 : 0 }]}>
                  {p.target}
                </Text>
                {shown.has(p.id) ? null : (
                  <Text testID="phrase-hint" style={[styles.target, styles.hint]}>
                    タップで答え
                  </Text>
                )}
              </View>
            </Pressable>
            <View testID="card-side" style={styles.cardSide}>
              {onAddMeaning && p.native === '' ? (
                <Button kind="outline" label="意味を足す" testID="phrase-add-meaning" onPress={() => onAddMeaning(p)} />
              ) : (
                <View style={styles.pencil} />
              )}
              {saidCount(p.id) > 0 ? (
                <Text testID="said-count" accessibilityLabel={`言えた回数 ${saidCount(p.id)}`} style={styles.saidCount}>
                  {`${saidCount(p.id)}回`}
                </Text>
              ) : null}
            </View>
          </View>
        ))}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center' },
  side: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { ...type.heavy, fontSize: 20, flex: 1, textAlign: 'center' },
  tags: { alignItems: 'center' },
  list: { flex: 1 },
  content: { gap: 12, paddingBottom: 24 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: palette.card,
    ...TAPPABLE,
    borderRadius: RADIUS,
    paddingVertical: 14,
    paddingHorizontal: 18,
    minHeight: 72,
  },
  itemText: { flex: 1, gap: 2 },
  native: { ...fonts.body, color: palette.text, fontSize: 18 },
  target: { ...fonts.body, color: palette.textSoft, fontSize: 14 },
  hint: { position: 'absolute', top: 0, left: 0 },
  cardSide: { alignSelf: 'stretch', justifyContent: 'space-between', alignItems: 'flex-end' },
  pencil: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  saidCount: { ...fonts.body, color: palette.textSoft, fontSize: 14 },
});
