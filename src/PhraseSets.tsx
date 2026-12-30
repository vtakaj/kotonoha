import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from './Icon';
import Leaf from './Leaf';
import type { PhraseSetInfo } from './storage';
import { fonts, palette, PILL, RADIUS, stickerAt, TAPPABLE } from './theme';
import { typography } from './design-system/tokens/typography';
import { MAX_FONT_SCALE, type } from './textStyles';

type Props = {
  sets: PhraseSetInfo[];
  // The sets of one's own (spec 049), after the sets of the app. Spec 211 (#837): none is made any more; those a device
  // has are listed to be opened and turned on and off.
  own: PhraseSetInfo[];
  // 自分のフレーズ: the phrases with no set.
  mine: { count: number; on: boolean };
  onOpen: (id: string) => void;
  // 切り替えられませんでした, or empty.
  message: string;
  // The tag the screen is narrowed by, or null for すべて.
  filter: string | null;
  onFilter: (tag: string | null) => void;
  onSwitch: (id: string, on: boolean) => void;
};

const STICKER: Record<string, string> = {
  default: palette.sticker4,
  'chunks-1': palette.sticker5,
  'run-meetings': palette.sticker2,
  'ask-and-check': palette.sticker3,
  'progress-and-delays': palette.sticker4,
  'give-opinions': palette.sticker5,
  'small-talk': palette.sticker2,
  family: palette.sticker3,
  'travel-trouble': palette.sticker4,
  prepositions: palette.sticker5,
  'feeling-unwell': palette.sticker2,
  'make-plans': palette.sticker3,
  'requests-and-thanks': palette.sticker4,
  'bugs-and-trouble': palette.sticker5,
  'family-mornings-and-nights': palette.sticker2,
  restaurant: palette.sticker3,
  'getting-around': palette.sticker4,
  hobbies: palette.sticker5,
};

// Every tag that some set has, once, in order of first appearance.
const allTagsOf = (sets: PhraseSetInfo[]) => [...new Set(sets.flatMap((s) => s.tags))];

// Spec 134: a filter is 40 high; the slop keeps the place to press at 44 (HIG) without changing how it looks.
const FILTER_SLOP = { top: 2, bottom: 2 };

function Chip({ label, on, testID, onPress }: { label: string; on: boolean; testID: string; onPress: () => void }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      hitSlop={FILTER_SLOP}
      style={[styles.chip, on ? styles.chipOn : styles.chipOff]}
    >
      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={on ? styles.chipTextOn : styles.chipTextOff}>{label}</Text>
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
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.smallText}>{t}</Text>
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

export default function PhraseSets({ sets, own, mine, message, filter, onFilter, onSwitch, onOpen }: Props) {
  const everySet = [...sets, ...own];
  const tags = allTagsOf(everySet);
  // A tag that no set has any more narrows nothing.
  const active = filter !== null && tags.includes(filter) ? filter : null;
  const narrowed = active === null ? everySet : everySet.filter((s) => s.tags.includes(active));
  // The i-th set of one's own takes sticker2 to sticker5 in turn, never sticker1 (自分のフレーズ).
  const stickerOf = (id: string) => {
    const i = own.findIndex((s) => s.id === id);
    return i >= 0 ? stickerAt(1 + (i % 4)) : (STICKER[id] ?? palette.sticker1);
  };
  // 自分のフレーズ has no tag, so a tag hides it. Spec 211 (#837): nothing adds to it from the app any more, so it shows
  // only while it holds a phrase (a device that had some, or a share, R-34).
  const mineInfo: PhraseSetInfo = { id: 'mine', name: '自分のフレーズ', size: `${mine.count}フレーズ`, on: mine.on, tags: [] };
  const shown = active === null && mine.count > 0 ? [...narrowed, mineInfo] : narrowed;
  return (
    <>
      <View style={styles.top}>
        <View style={styles.side} />
        <Text accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.title}>
          フレーズ集
        </Text>
        <View style={styles.side} />
      </View>
      <View testID="tag-filters" style={styles.filters}>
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
          style={[styles.card, s.on ? { backgroundColor: stickerOf(s.id) } : styles.off]}
        >
          {/* The switch is beside the open button, not inside it, so that a screen reader reaches both. */}
          <Pressable
            testID={`set-open-${s.id}`}
            accessibilityRole="button"
            accessibilityLabel={`${s.name}を開く`}
            onPress={() => onOpen(s.id)}
            style={styles.open}
          >
            <Leaf state="turning" size={30} masked={!s.on} />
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
  // A hit slop never reaches past the view that holds it, so the row is as high as the slop and pulled back by as much.
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: FILTER_SLOP.top, marginVertical: -FILTER_SLOP.top },
  chip: { height: 40, paddingHorizontal: 16, borderRadius: PILL, alignItems: 'center', justifyContent: 'center' },
  chipOn: { ...TAPPABLE, backgroundColor: palette.leafPale },
  chipOff: { ...TAPPABLE, backgroundColor: palette.card },
  chipTextOn: { ...fonts.heavy, color: palette.text, fontSize: typography.size.body },
  chipTextOff: { ...fonts.body, color: palette.textSoft, fontSize: typography.size.body },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...TAPPABLE,
    borderRadius: RADIUS,
    minHeight: 72,
    paddingVertical: 14,
    paddingLeft: 18,
    paddingRight: 8,
  },
  off: {
    backgroundColor: palette.card,
    borderStyle: 'dashed',
    borderWidth: 2,
    borderColor: palette.textSoft,
  },
  open: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  names: { flex: 1, gap: 2 },
  name: { ...type.heavy, fontSize: 18 },
  size: { ...type.soft, fontSize: 14 },
  soft: { color: palette.textSoft },
  cardTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  small: { borderRadius: PILL, overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 2 },
  smallLayer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: palette.card, opacity: 0.7 },
  smallText: { ...fonts.body, color: palette.textSoft, fontSize: typography.size.caption },
  switchHit: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  track: { width: 48, height: 28, borderRadius: PILL, borderWidth: 2, borderColor: palette.line, justifyContent: 'center', paddingHorizontal: 2 },
  knob: { width: 20, height: 20, borderRadius: PILL, backgroundColor: palette.card, borderWidth: 1.5, borderColor: palette.line },
});
