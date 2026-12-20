import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { versionLabel } from './appVersion';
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
};

export default function Settings({ answerDelayMs, saveFailed, onChoose, onBack }: Props) {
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
      <Text testID="delay-auto" style={type.soft}>
        言えた回数が増えると、フレーズごとに5秒・3秒・2秒と短くなります。
      </Text>
      {saveFailed ? <Text style={type.soft}>保存できませんでした</Text> : null}
      <Text testID="app-version" style={styles.version}>
        {versionLabel(Platform.OS)}
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center' },
  side: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { ...type.heavy, fontSize: 20, flex: 1, textAlign: 'center' },
  label: { ...type.heavy, fontSize: 16 },
  panel: { flexDirection: 'row', gap: 8, backgroundColor: palette.card, borderRadius: 24, padding: 16 },
  choice: { flex: 1, height: 48, borderRadius: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  chosen: { backgroundColor: palette.accent, borderColor: palette.accentEdge },
  other: { backgroundColor: 'transparent', borderColor: palette.line },
  chosenText: { fontFamily: fonts.heavy, color: palette.text, fontSize: 16 },
  version: { ...type.soft, textAlign: 'center' },
  otherText: { fontFamily: fonts.body, color: palette.textSoft, fontSize: 16 },
});
