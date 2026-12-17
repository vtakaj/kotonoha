import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from './Icon';
import { DELAY_CHOICES } from './storage';
import { fonts, palette } from './theme';
import { type } from './textStyles';

type Props = {
  // The delay shown as chosen, in milliseconds.
  answerDelayMs: number;
  saveFailed: boolean;
  onChoose: (ms: number) => void;
  onBack: () => void;
  // The number of phrase sets in the list.
  setCount: number;
  onOpenSets: () => void;
};

export default function Settings({ answerDelayMs, saveFailed, onChoose, onBack, setCount, onOpenSets }: Props) {
  return (
    <>
      <View style={styles.top}>
        <Pressable testID="back-button" accessibilityRole="button" accessibilityLabel="戻る" onPress={onBack} style={styles.side}>
          <Icon name="back" size={24} color={palette.text} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>
          設定
        </Text>
        <View style={styles.side} />
      </View>
      <Text style={styles.label}>答えが出るまでの時間</Text>
      <View style={styles.panel}>
        {DELAY_CHOICES.map((ms) => {
          const checked = ms === answerDelayMs;
          return (
            <Pressable
              key={ms}
              testID={`delay-${ms}`}
              accessibilityRole="radio"
              accessibilityState={{ checked }}
              onPress={() => onChoose(ms)}
              style={[styles.choice, checked ? styles.chosen : styles.other]}
            >
              <Text style={checked ? styles.chosenText : styles.otherText}>{`${ms / 1000}秒`}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={type.soft}>日本語が出てから、英語が流れはじめるまで。</Text>
      {saveFailed ? <Text style={type.soft}>保存できませんでした</Text> : null}
      <Text style={styles.label}>フレーズ</Text>
      <Pressable
        testID="phrase-sets-row"
        accessibilityRole="button"
        accessibilityLabel="フレーズ集"
        onPress={onOpenSets}
        style={styles.row}
      >
        <Text style={styles.rowText}>フレーズ集</Text>
        <View style={styles.rowEnd}>
          <Text style={type.soft}>{setCount === 0 ? 'なし' : `${setCount}つ`}</Text>
          <Icon name="chevron" size={22} color={palette.textSoft} />
        </View>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center' },
  side: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { ...type.heavy, fontSize: 20, flex: 1, textAlign: 'center' },
  label: { ...type.heavy, fontSize: 16 },
  panel: { flexDirection: 'row', gap: 8, backgroundColor: palette.card, borderRadius: 24, padding: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: palette.card,
    borderRadius: 24,
    minHeight: 64,
    paddingLeft: 18,
    paddingRight: 12,
  },
  rowText: { ...type.body, fontSize: 18 },
  rowEnd: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  choice: { flex: 1, height: 48, borderRadius: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  chosen: { backgroundColor: palette.accent, borderColor: palette.accentEdge },
  other: { backgroundColor: 'transparent', borderColor: palette.line },
  chosenText: { fontFamily: fonts.heavy, color: palette.text, fontSize: 16 },
  otherText: { fontFamily: fonts.body, color: palette.textSoft, fontSize: 16 },
});
