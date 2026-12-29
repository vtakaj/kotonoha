import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import About from './About';
import { versionLabel } from './appVersion';
import { noticeTimeLabel } from './noticePlan';
import Icon from './Icon';
import { DELAY_CHOICES, NOTICE_STEP_MINUTES } from './storage';
import { fonts, palette, PILL, RADIUS, TAPPABLE } from './theme';
import { typography } from './design-system/tokens/typography';
import { MAX_FONT_SCALE, type } from './textStyles';

type Props = {
  // The delay shown as chosen, in milliseconds.
  answerDelayMs: number;
  saveFailed: boolean;
  onChoose: (ms: number) => void;
  firstWordsOnly: boolean;
  firstWordsSaveFailed: boolean;
  onChooseFirstWords: (on: boolean) => void;
  // The daily notification (R-35).
  noticeOn: boolean;
  noticeMinutes: number;
  noticeDenied: boolean;
  noticeSaveFailed: boolean;
  onSwitchNotice: (on: boolean) => void;
  onNoticeTime: (minutes: number) => void;
  onBack: () => void;
};

const DAY_MINUTES = 24 * 60;

export default function Settings({
  answerDelayMs,
  saveFailed,
  onChoose,
  firstWordsOnly,
  firstWordsSaveFailed,
  onChooseFirstWords,
  noticeOn,
  noticeMinutes,
  noticeDenied,
  noticeSaveFailed,
  onSwitchNotice,
  onNoticeTime,
  onBack,
}: Props) {
  const step = (by: number) => onNoticeTime((noticeMinutes + by + DAY_MINUTES) % DAY_MINUTES);
  const [aboutOpen, setAboutOpen] = useState(false);
  if (aboutOpen) return <About onBack={() => setAboutOpen(false)} />;
  return (
    <>
      <View style={styles.top}>
        <Pressable testID="back-button" accessibilityRole="button" accessibilityLabel="戻る" onPress={onBack} style={styles.side}>
          <Icon name="back" size={24} color={palette.text} />
        </Pressable>
        <Text accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.title}>
          設定
        </Text>
        <View style={styles.side} />
      </View>
      {/* Below the title the screen scrolls, so that a small screen or large text still reaches the last row (#475). */}
      <ScrollView testID="settings-scroll" style={styles.scroll} contentContainerStyle={styles.scrollContent}>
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
                <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={checked ? styles.chosenText : styles.otherText}>{`${ms / 1000}秒`}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={type.soft}>日本語が出てから、英語が流れはじめるまで。</Text>
        <Text testID="delay-auto" style={type.soft}>
          言えた回数が増えると、フレーズごとに5秒・3秒・2秒と短くなります。
        </Text>
        {saveFailed ? <Text style={type.soft}>保存できませんでした</Text> : null}
        <Text style={styles.label}>判定するところ</Text>
        <View style={styles.panel}>
          {(
            [
              { id: 'judge-whole', label: '文ぜんぶ', on: false },
              { id: 'judge-first', label: 'ひと言目だけ', on: true },
            ] as const
          ).map(({ id, label, on }) => {
            const checked = on === firstWordsOnly;
            return (
              <Pressable
                key={id}
                testID={id}
                accessibilityRole="radio"
                accessibilityState={{ checked }}
                onPress={() => onChooseFirstWords(on)}
                style={[styles.choice, checked ? styles.chosen : styles.other]}
              >
                <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={checked ? styles.chosenText : styles.otherText}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={type.soft}>ひと言目だけ：答えは文の書き出しだけが出ます。判定のあとに全文が出ます。</Text>
        {firstWordsSaveFailed ? (
          <Text testID="judge-save-failed" style={type.soft}>
            保存できませんでした
          </Text>
        ) : null}
        <Text style={styles.label}>毎日の通知</Text>
        <View style={styles.noticePanel}>
          <View style={styles.noticeRow}>
            {/* Spec 142 (#590): 1日1回 is a word of its own, so a large text size moves it to the next line whole and never leaves 回 alone. */}
            <View testID="notice-label" style={styles.noticeLabel}>
              <Text style={styles.noticeWords}>今日のひとこと目を、</Text>
              <Text style={styles.noticeWords}>1日1回</Text>
            </View>
            <Pressable
              testID="notice-switch"
              accessibilityRole="switch"
              accessibilityLabel="毎日の通知"
              accessibilityState={{ checked: noticeOn }}
              onPress={() => onSwitchNotice(!noticeOn)}
              style={styles.switchHit}
            >
              <View testID="notice-switch-track" style={[styles.track, { backgroundColor: noticeOn ? palette.leafTurned : palette.leafOff }]}>
                <View style={[styles.knob, { alignSelf: noticeOn ? 'flex-end' : 'flex-start' }]} />
              </View>
            </Pressable>
          </View>
          <View style={styles.noticeRow}>
            <Text style={styles.noticeText}>時刻</Text>
            <Pressable testID="notice-earlier" accessibilityRole="button" accessibilityLabel="30分早く" onPress={() => step(-NOTICE_STEP_MINUTES)} style={styles.stepper}>
              <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.stepperText}>−</Text>
            </Pressable>
            <Text testID="notice-time" maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.noticeTime}>
              {noticeTimeLabel(noticeMinutes)}
            </Text>
            <Pressable testID="notice-later" accessibilityRole="button" accessibilityLabel="30分遅く" onPress={() => step(NOTICE_STEP_MINUTES)} style={styles.stepper}>
              <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.stepperText}>＋</Text>
            </Pressable>
          </View>
        </View>
        <Text testID="notice-note" style={type.soft}>
          英語のチャンクがそのまま届きます。その日に練習していれば届きません。
        </Text>
        {noticeDenied ? (
          <Text testID="notice-denied" style={type.soft}>
            通知が許可されていません。端末の設定で許可してください
          </Text>
        ) : null}
        {noticeSaveFailed ? (
          <Text testID="notice-save-failed" style={type.soft}>
            保存できませんでした
          </Text>
        ) : null}
        <Pressable testID="about-button" accessibilityRole="button" onPress={() => setAboutOpen(true)} style={styles.aboutRow}>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.aboutText}>このアプリについて</Text>
        </Pressable>
        <Text testID="app-version" style={styles.version}>
          {versionLabel(Platform.OS)}
        </Text>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center' },
  scroll: { flex: 1 },
  // The gap of the screen's root (16), and room below the version.
  scrollContent: { gap: 16, paddingBottom: 32 },
  side: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { ...type.heavy, fontSize: 20, flex: 1, textAlign: 'center' },
  label: { ...type.heavy, fontSize: 16 },
  panel: { flexDirection: 'row', gap: 8, backgroundColor: palette.card, borderRadius: RADIUS, padding: 16 },
  // Spec 142 (#586): at least 48 and taller when the label wraps (a narrow screen at a large text size); the label stops at MAX_FONT_SCALE.
  choice: { ...TAPPABLE, flex: 1, minHeight: 48, paddingVertical: 4, borderRadius: PILL, alignItems: 'center', justifyContent: 'center' },
  chosen: { backgroundColor: palette.leafPale },
  other: { backgroundColor: palette.card },
  chosenText: { ...fonts.heavy, color: palette.text, fontSize: 16 },
  version: { ...type.soft, textAlign: 'center' },
  aboutText: { ...fonts.body, color: palette.text, fontSize: typography.size.body },
  aboutRow: { ...TAPPABLE, height: 48, borderRadius: PILL, backgroundColor: palette.card, justifyContent: 'center', paddingHorizontal: 20 },
  otherText: { ...fonts.body, color: palette.textSoft, fontSize: typography.size.body },
  noticePanel: { backgroundColor: palette.card, borderRadius: RADIUS, padding: 16, gap: 8 },
  noticeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  noticeText: { ...fonts.body, color: palette.text, fontSize: typography.size.body, flex: 1 },
  noticeLabel: { flex: 1, flexDirection: 'row', flexWrap: 'wrap' },
  noticeWords: { ...fonts.body, color: palette.text, fontSize: typography.size.body },
  noticeTime: { ...fonts.heavy, color: palette.text, fontSize: 20, minWidth: 64, textAlign: 'center' },
  stepper: { ...TAPPABLE, width: 48, height: 48, borderRadius: PILL, backgroundColor: palette.card, alignItems: 'center', justifyContent: 'center' },
  stepperText: { ...fonts.heavy, color: palette.text, fontSize: 20 },
  // The same switch as the phrase sets have.
  switchHit: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  track: { width: 48, height: 28, borderRadius: PILL, borderWidth: 2, borderColor: palette.line, justifyContent: 'center', paddingHorizontal: 2 },
  knob: { width: 20, height: 20, borderRadius: PILL, backgroundColor: palette.card, borderWidth: 1.5, borderColor: palette.line },
});
