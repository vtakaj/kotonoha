import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Icon from './Icon';
import Leaf from './Leaf';
import type { PhraseSetInfo } from './storage';
import { fonts, palette, PILL, RADIUS, stickerAt, TAPPABLE } from './theme';
import { typography } from './design-system/tokens/typography';
import { MAX_FONT_SCALE, type } from './textStyles';
import { Button } from './design-system/components/Button';

type Props = {
  sets: PhraseSetInfo[];
  // The sets of one's own (spec 049), after the sets of the app.
  own: PhraseSetInfo[];
  onCreate: () => void;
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

export default function PhraseSets({ sets, own, onCreate, mine, message, filter, onFilter, onSwitch, onOpen }: Props) {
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
  // 自分のフレーズ has no tag, so a tag hides it.
  const mineInfo: PhraseSetInfo = { id: 'mine', name: '自分のフレーズ', size: `${mine.count}フレーズ`, on: mine.on, tags: [] };
  const shown = active === null ? [...narrowed, mineInfo] : narrowed;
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
      <Button kind="secondary" icon="plus" label="フレーズ集をつくる" testID="set-create" onPress={onCreate} />
      {message ? <Text style={type.soft}>{message}</Text> : null}
    </>
  );
}

type SheetProps = {
  title: string;
  submitLabel: string;
  initialName: string;
  initialTags: string[];
  // Every tag some set has, in the order of the tag row.
  knownTags: string[];
  error: '' | 'taken' | 'failed';
  onSubmit: (name: string, tags: string[]) => void;
  onCancel: () => void;
  // Only when editing.
  onDelete?: () => void;
};

// The sheet that makes or edits a set of one's own (spec 049). The screen mounts it anew each time, so it starts clean.
export function SetSheet({ title, submitLabel, initialName, initialTags, knownTags, error, onSubmit, onCancel, onDelete }: SheetProps) {
  const [name, setName] = useState(initialName);
  const [on, setOn] = useState<string[]>(initialTags);
  const [added, setAdded] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const chips = [...knownTags, ...added];
  const toggle = (t: string) => setOn((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));
  const addDraft = () => {
    const t = draft.trim();
    if (t === '') return;
    if (!chips.includes(t)) setAdded((cur) => [...cur, t]);
    setOn((cur) => (cur.includes(t) ? cur : [...cur, t]));
    setDraft('');
  };
  return (
    <View style={styles.overlay}>
      <View testID="set-shade" style={styles.shade} />
      <KeyboardAvoidingView behavior="padding" style={styles.avoid} testID="set-avoid">
        <View testID="set-sheet" style={styles.sheet}>
          <Text style={styles.sheetTitle}>{title}</Text>
          <Text style={styles.label}>名前</Text>
          <TextInput
            testID="set-name-input"
            accessibilityLabel="名前"
            placeholder="名前（例：旅行で使う）"
            placeholderTextColor={palette.textSoft}
            autoFocus
            value={name}
            onChangeText={setName}
            style={styles.field}
          />
          <Text style={styles.label}>タグ</Text>
          <View style={styles.chips}>
            {chips.map((t) => {
              const checked = on.includes(t);
              return (
                <Pressable
                  key={t}
                  testID={`tag-choice-${t}`}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked }}
                  onPress={() => toggle(t)}
                  style={[styles.chip, checked ? styles.chipOn : styles.chipOff]}
                >
                  <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={checked ? styles.chipTextOn : styles.chipTextOff}>{t}</Text>
                </Pressable>
              );
            })}
          </View>
          <TextInput
            testID="new-tag-input"
            accessibilityLabel="新しいタグ"
            placeholder="タグの名前（例：旅行）"
            placeholderTextColor={palette.textSoft}
            value={draft}
            onChangeText={setDraft}
            style={styles.field}
          />
          <Pressable testID="new-tag-add" accessibilityRole="button" onPress={addDraft} style={[styles.chip, styles.chipOff, styles.chipAdd]}>
            <Icon name="plus" size={16} color={palette.textSoft} />
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.chipTextOff}>新しいタグ</Text>
          </Pressable>
          {error === 'taken' ? <Text style={type.soft}>同じ名前のフレーズ集があります</Text> : null}
          {error === 'failed' ? <Text style={type.soft}>保存できませんでした</Text> : null}
          <View style={styles.row}>
            <Button kind="secondary" label="やめる" onPress={onCancel} style={styles.grow} />
            <Button
              kind="primary"
              label={submitLabel}
              disabled={name.trim() === ''}
              onPress={() => onSubmit(name, chips.filter((t) => on.includes(t)))}
              style={styles.grow}
            />
          </View>
          {onDelete ? (
            <Pressable testID="set-delete" accessibilityRole="button" onPress={onDelete} style={styles.deleteHit}>
              <Text style={styles.deleteText}>このフレーズ集を消す</Text>
            </Pressable>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// Asked over the sheet before a set of one's own is deleted.
export function DeleteDialog({ name, count, failed, onCancel, onConfirm }: { name: string; count: number; failed: boolean; onCancel: () => void; onConfirm: () => void }) {
  return (
    <View style={[styles.overlay, styles.dialogOverlay]}>
      <View testID="set-delete-shade" style={styles.shade} />
      <View testID="set-delete-dialog" style={styles.dialog}>
        <Text style={styles.sheetTitle}>{`「${name}」を消しますか？`}</Text>
        <Text style={type.soft}>{`${count}フレーズと、言えた回数も消えます。元に戻せません。`}</Text>
        {failed ? <Text style={type.soft}>消せませんでした</Text> : null}
        <Button kind="secondary" label="やめる" onPress={onCancel} />
        <Button kind="primary" label="消す" testID="set-delete-confirm" onPress={onConfirm} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center' },
  side: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { ...type.heavy, fontSize: 20, flex: 1, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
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
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  shade: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: palette.text, opacity: 0.45 },
  avoid: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    gap: 14,
    padding: 24,
    paddingBottom: 40,
    backgroundColor: palette.ground,
    borderTopLeftRadius: RADIUS,
    borderTopRightRadius: RADIUS,
  },
  sheetTitle: { ...type.heavy, fontSize: typography.size.section },
  label: { ...type.soft, fontSize: 14 },
  field: {
    ...fonts.body,
    color: palette.text,
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: 16,
    backgroundColor: palette.card,
    borderWidth: 2,
    borderColor: palette.line,
    borderRadius: PILL,
  },
  chipAdd: { flexDirection: 'row', gap: 6, alignSelf: 'flex-start', borderStyle: 'dashed' },
  row: { flexDirection: 'row', gap: 12 },
  grow: { flex: 1 },
  deleteHit: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  deleteText: { ...fonts.heavy, fontSize: 15, color: palette.accentEdge, textAlign: 'center' },
  dialogOverlay: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: { width: '100%', gap: 14, padding: 24, backgroundColor: palette.ground, borderRadius: RADIUS },
  switchHit: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  track: { width: 48, height: 28, borderRadius: PILL, borderWidth: 2, borderColor: palette.line, justifyContent: 'center', paddingHorizontal: 2 },
  knob: { width: 20, height: 20, borderRadius: PILL, backgroundColor: palette.card, borderWidth: 1.5, borderColor: palette.line },
});
