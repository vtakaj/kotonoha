import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from './Icon';
import Leaf from './Leaf';
import type { PhraseSetInfo } from './storage';
import { fonts, palette } from './theme';
import { type } from './textStyles';

type Props = {
  sets: PhraseSetInfo[];
  // 自分のフレーズ: the phrases with no set.
  mine: { count: number; on: boolean };
  onOpen: (id: string) => void;
  // 切り替えられませんでした, or empty.
  message: string;
  // The tag the screen is narrowed by, or null for すべて.
  filter: string | null;
  onBack: () => void;
  onFilter: (tag: string | null) => void;
  onSwitch: (id: string, on: boolean) => void;
};

const STICKER: Record<string, string> = { default: palette.sticker4, 'chunks-1': palette.sticker5 };

// Every tag that some set has, once, in order of first appearance.
const allTagsOf = (sets: PhraseSetInfo[]) => [...new Set(sets.flatMap((s) => s.tags))];

function Chip({ label, on, testID, onPress }: { label: string; on: boolean; testID: string; onPress: () => void }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={[styles.chip, on ? styles.chipOn : styles.chipOff]}
    >
      <Text style={on ? styles.chipTextOn : styles.chipTextOff}>{label}</Text>
    </Pressable>
  );
}

export function TagChips({ id, tags }: { id: string; tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <View testID={`set-tags-${id}`} style={styles.cardTags}>
      {tags.map((t) => (
        <View key={t} style={styles.small}>
          <View style={styles.smallLayer} />
          <Text style={styles.smallText}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

function Switch({ set, onPress }: { set: PhraseSetInfo; onPress: () => void }) {
  return (
    <Pressable
      testID={`set-switch-${set.id}`}
      accessibilityRole="switch"
      accessibilityLabel={set.name}
      accessibilityState={{ checked: set.on }}
      onPress={onPress}
      style={styles.switchHit}
    >
      <View
        testID={`set-switch-track-${set.id}`}
        style={[styles.track, { backgroundColor: set.on ? palette.leafTurned : palette.leafOff }]}
      >
        <View testID={`set-switch-knob-${set.id}`} style={[styles.knob, { alignSelf: set.on ? 'flex-end' : 'flex-start' }]} />
      </View>
    </Pressable>
  );
}

export default function PhraseSets({ sets, mine, message, filter, onBack, onFilter, onSwitch, onOpen }: Props) {
  const tags = allTagsOf(sets);
  // A tag that no set has any more narrows nothing.
  const active = filter !== null && tags.includes(filter) ? filter : null;
  const narrowed = active === null ? sets : sets.filter((s) => s.tags.includes(active));
  // 自分のフレーズ has no tag, so a tag hides it.
  const mineInfo: PhraseSetInfo = { id: 'mine', name: '自分のフレーズ', size: `${mine.count}フレーズ`, on: mine.on, tags: [] };
  const shown = active === null ? [...narrowed, mineInfo] : narrowed;
  return (
    <>
      <View style={styles.top}>
        <Pressable testID="back-button" accessibilityRole="button" accessibilityLabel="戻る" onPress={onBack} style={styles.side}>
          <Icon name="back" size={24} color={palette.text} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>
          フレーズ集
        </Text>
        <View style={styles.side} />
      </View>
      <View style={styles.chips}>
        <Chip label="すべて" on={active === null} testID="tag-filter-all" onPress={() => onFilter(null)} />
        {tags.map((t) => (
          <Chip key={t} label={t} on={active === t} testID={`tag-filter-${t}`} onPress={() => onFilter(active === t ? null : t)} />
        ))}
      </View>
      {active !== null ? <Text style={type.soft}>{`「${active}」のフレーズ集 ${shown.length}つ`}</Text> : null}
      {shown.map((s) => (
        <View
          key={s.id}
          testID={`set-${s.id}`}
          style={[styles.card, s.on ? { backgroundColor: STICKER[s.id] ?? palette.sticker1 } : styles.off]}
        >
          {/* The switch is beside the open button, not inside it, so that a screen reader reaches both. */}
          <Pressable
            testID={`set-open-${s.id}`}
            accessibilityRole="button"
            accessibilityLabel={`${s.name}を開く`}
            onPress={() => onOpen(s.id)}
            style={styles.open}
          >
            <Leaf state="turning" size={30} decorative masked={!s.on} />
            <View style={styles.names}>
              <Text style={[styles.name, s.on ? null : styles.soft]}>{s.name}</Text>
              <Text style={[styles.size, s.on ? null : styles.soft]}>{s.size}</Text>
              <TagChips id={s.id} tags={s.tags} />
            </View>
          </Pressable>
          <Switch set={s} onPress={() => onSwitch(s.id, !s.on)} />
          <Pressable accessibilityElementsHidden importantForAccessibility="no-hide-descendants" onPress={() => onOpen(s.id)}>
            <Icon name="chevron" size={22} color={palette.textSoft} />
          </Pressable>
        </View>
      ))}
      {message ? <Text style={type.soft}>{message}</Text> : null}
    </>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center' },
  side: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { ...type.heavy, fontSize: 20, flex: 1, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { height: 40, paddingHorizontal: 16, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: palette.accent, borderWidth: 3, borderColor: palette.accentEdge },
  chipOff: { backgroundColor: 'transparent', borderWidth: 2, borderColor: palette.line },
  chipTextOn: { fontFamily: fonts.heavy, color: palette.text, fontSize: 15 },
  chipTextOff: { fontFamily: fonts.body, color: palette.textSoft, fontSize: 15 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 4,
    borderColor: palette.card,
    borderRadius: 28,
    minHeight: 72,
    paddingVertical: 14,
    paddingLeft: 18,
    paddingRight: 8,
  },
  off: { backgroundColor: palette.card, borderStyle: 'dashed', borderWidth: 2, borderColor: palette.textSoft },
  open: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  names: { flex: 1, gap: 2 },
  name: { ...type.heavy, fontSize: 18 },
  size: { ...type.soft, fontSize: 14 },
  soft: { color: palette.textSoft },
  cardTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  small: { borderRadius: 10, overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 2 },
  smallLayer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: palette.card, opacity: 0.7 },
  smallText: { fontFamily: fonts.body, color: palette.textSoft, fontSize: 12 },
  switchHit: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  track: { width: 48, height: 28, borderRadius: 14, borderWidth: 2, borderColor: palette.line, justifyContent: 'center', paddingHorizontal: 2 },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: palette.card, borderWidth: 1.5, borderColor: palette.line },
});
