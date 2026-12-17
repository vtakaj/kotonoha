import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Icon from './Icon';
import type { PhraseSetInfo } from './storage';
import { fonts, palette } from './theme';
import { type } from './textStyles';
import { Button } from './ui';

type Props = {
  sets: PhraseSetInfo[];
  // The set the dialog asks about, with the number of its phrases now in the database.
  dialog: { id: string; count: number } | null;
  // 外せませんでした or 足せませんでした, or empty.
  message: string;
  // The tag the screen is narrowed by, or null for すべて.
  filter: string | null;
  // The set whose tags the sheet edits, and whether the last save failed.
  tagSheet: { id: string; failed: boolean } | null;
  onBack: () => void;
  onAskRemove: (id: string) => void;
  onCancel: () => void;
  onRemove: () => void;
  onAdd: (id: string) => void;
  onFilter: (tag: string | null) => void;
  onOpenTags: (id: string) => void;
  onCloseTags: () => void;
  onSaveTags: (id: string, tags: string[]) => void;
};

const STICKER: Record<string, string> = { default: palette.sticker4, 'chunks-1': palette.sticker5 };

// Every tag that some set has, once, in order of first appearance.
const allTagsOf = (sets: PhraseSetInfo[]) => [...new Set(sets.flatMap((s) => s.tags))];

function Chip({ label, on, testID, role, onPress }: { label: string; on: boolean; testID: string; role: 'button' | 'checkbox'; onPress: () => void }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole={role}
      accessibilityState={role === 'button' ? { selected: on } : { checked: on }}
      onPress={onPress}
      style={[styles.chip, on ? styles.chipOn : styles.chipOff]}
    >
      <Text style={on ? styles.chipTextOn : styles.chipTextOff}>{label}</Text>
    </Pressable>
  );
}

function TagSheet({
  set,
  known,
  failed,
  onClose,
  onSave,
}: {
  set: PhraseSetInfo;
  known: string[];
  failed: boolean;
  onClose: () => void;
  onSave: (tags: string[]) => void;
}) {
  const [added, setAdded] = useState<string[]>([]);
  const [on, setOn] = useState<string[]>(set.tags);
  const [text, setText] = useState('');
  const row = [...known, ...added.filter((t) => !known.includes(t))];
  const toggle = (tag: string) => setOn((cur) => (cur.includes(tag) ? cur.filter((t) => t !== tag) : [...cur, tag]));
  const add = () => {
    const tag = text.trim();
    if (!tag) return;
    if (!row.includes(tag)) setAdded((cur) => [...cur, tag]);
    setOn((cur) => (cur.includes(tag) ? cur : [...cur, tag]));
    setText('');
  };
  return (
    <View style={styles.overlay}>
      <View style={styles.shade} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetWrap}>
        <View testID="tags-sheet" style={styles.sheet}>
          <Text style={styles.name}>{`「${set.name}」のタグ`}</Text>
          <View style={styles.chips}>
            {row.map((tag) => (
              <Chip key={tag} label={tag} on={on.includes(tag)} testID={`tag-choice-${tag}`} role="checkbox" onPress={() => toggle(tag)} />
            ))}
          </View>
          <TextInput
            testID="new-tag-input"
            accessibilityLabel="新しいタグ"
            placeholder="タグの名前（例：旅行）"
            placeholderTextColor={palette.textSoft}
            value={text}
            onChangeText={setText}
            onSubmitEditing={add}
            style={styles.input}
          />
          <Pressable testID="new-tag-add" accessibilityRole="button" onPress={add} style={[styles.chip, styles.chipOff, styles.chipAdd]}>
            <Icon name="plus" size={16} color={palette.textSoft} />
            <Text style={styles.chipTextOff}>新しいタグ</Text>
          </Pressable>
          {failed ? <Text style={type.soft}>保存できませんでした</Text> : null}
          <View style={styles.buttons}>
            <Button kind="secondary" label="やめる" onPress={onClose} style={styles.half} />
            <Button kind="primary" label="保存" onPress={() => onSave(row.filter((t) => on.includes(t)))} style={styles.half} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function TagChips({ id, tags }: { id: string; tags: string[] }) {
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

function TagsButton({ set, onPress }: { set: PhraseSetInfo; onPress: () => void }) {
  return (
    <Pressable
      testID={`tags-${set.id}`}
      accessibilityRole="button"
      accessibilityLabel={`${set.name}のタグ`}
      onPress={onPress}
      style={styles.trash}
    >
      <Icon name="tag" size={22} color={palette.textSoft} />
    </Pressable>
  );
}

export default function PhraseSets({
  sets,
  dialog,
  message,
  filter,
  tagSheet,
  onBack,
  onAskRemove,
  onCancel,
  onRemove,
  onAdd,
  onFilter,
  onOpenTags,
  onCloseTags,
  onSaveTags,
}: Props) {
  const tags = allTagsOf(sets);
  // A tag that no set has any more narrows nothing.
  const active = filter !== null && tags.includes(filter) ? filter : null;
  const shown = active === null ? sets : sets.filter((s) => s.tags.includes(active));
  const inside = shown.filter((s) => s.in);
  const outside = shown.filter((s) => !s.in);
  const asked = dialog ? sets.find((s) => s.id === dialog.id) : undefined;
  const tagged = tagSheet ? sets.find((s) => s.id === tagSheet.id) : undefined;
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
        <Chip label="すべて" on={active === null} testID="tag-filter-all" role="button" onPress={() => onFilter(null)} />
        {tags.map((t) => (
          <Chip key={t} label={t} on={active === t} testID={`tag-filter-${t}`} role="button" onPress={() => onFilter(active === t ? null : t)} />
        ))}
      </View>
      {active !== null ? <Text style={type.soft}>{`「${active}」のフレーズ集 ${shown.length}つ`}</Text> : null}
      <Text style={styles.label}>入っているフレーズ集</Text>
      {inside.length === 0 ? <Text style={type.soft}>ありません</Text> : null}
      {inside.map((s) => (
        <View key={s.id} testID={`set-${s.id}`} style={[styles.card, { backgroundColor: STICKER[s.id] ?? palette.sticker1 }]}>
          <View style={styles.names}>
            <Text style={styles.name}>{s.name}</Text>
            <Text style={styles.size}>{s.size}</Text>
            <TagChips id={s.id} tags={s.tags} />
          </View>
          <TagsButton set={s} onPress={() => onOpenTags(s.id)} />
          <Pressable
            testID={`remove-${s.id}`}
            accessibilityRole="button"
            accessibilityLabel={`${s.name}を外す`}
            onPress={() => onAskRemove(s.id)}
            style={styles.trash}
          >
            <Icon name="trash" size={22} color={palette.textSoft} />
          </Pressable>
        </View>
      ))}
      {outside.length > 0 ? <Text style={styles.label}>足せるフレーズ集</Text> : null}
      {outside.map((s) => (
        <View key={s.id} testID={`set-${s.id}`} style={[styles.card, styles.off]}>
          <View style={styles.names}>
            <Text style={styles.name}>{s.name}</Text>
            <Text style={styles.size}>{s.size}</Text>
            <TagChips id={s.id} tags={s.tags} />
          </View>
          <TagsButton set={s} onPress={() => onOpenTags(s.id)} />
          <Button
            kind="secondary"
            label="足す"
            icon="plus"
            testID={`add-${s.id}`}
            accessibilityLabel={`${s.name}を足す`}
            style={styles.add}
            onPress={() => onAdd(s.id)}
          />
        </View>
      ))}
      <Text style={type.soft}>自分で足したフレーズは、フレーズ集には入らず一覧に残ります。</Text>
      {message ? <Text style={type.soft}>{message}</Text> : null}
      {dialog && asked ? (
        <View style={styles.overlay}>
          <View style={styles.shade} />
          <View testID="remove-dialog" style={styles.dialog}>
            <Text style={styles.name}>{`「${asked.name}」を外しますか？`}</Text>
            <Text style={type.soft}>
              {`${dialog.count}のフレーズが一覧から消えます。言えた回数も消えます。あとで足し直せますが、回数は戻りません。`}
            </Text>
            <View style={styles.buttons}>
              <Button kind="secondary" label="やめる" onPress={onCancel} style={styles.half} />
              <Button kind="primary" label="外す" onPress={onRemove} style={styles.half} />
            </View>
          </View>
        </View>
      ) : null}
      {tagSheet && tagged ? (
        <TagSheet
          key={tagged.id}
          set={tagged}
          known={tags}
          failed={tagSheet.failed}
          onClose={onCloseTags}
          onSave={(next) => onSaveTags(tagged.id, next)}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center' },
  side: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { ...type.heavy, fontSize: 20, flex: 1, textAlign: 'center' },
  label: { ...type.heavy, fontSize: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { height: 40, paddingHorizontal: 16, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: palette.accent, borderWidth: 3, borderColor: palette.accentEdge },
  chipOff: { backgroundColor: 'transparent', borderWidth: 2, borderColor: palette.line },
  chipAdd: { flexDirection: 'row', gap: 4, borderStyle: 'dashed', alignSelf: 'flex-start' },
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
  names: { flex: 1, gap: 2 },
  name: { ...type.heavy, fontSize: 18 },
  size: { ...type.soft, fontSize: 14 },
  cardTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  small: { borderRadius: 10, overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 2 },
  smallLayer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: palette.card, opacity: 0.7 },
  smallText: { fontFamily: fonts.body, color: palette.textSoft, fontSize: 12 },
  trash: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  add: { height: 44, minHeight: 44, paddingHorizontal: 12 },
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center', padding: 24 },
  shade: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: palette.text, opacity: 0.45 },
  dialog: {
    width: '100%',
    gap: 14,
    padding: 24,
    backgroundColor: palette.ground,
    borderWidth: 4,
    borderColor: palette.card,
    borderRadius: 32,
  },
  sheetWrap: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  sheet: {
    gap: 14,
    padding: 24,
    paddingBottom: 40,
    backgroundColor: palette.ground,
    borderTopWidth: 4,
    borderColor: palette.card,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  input: {
    fontFamily: fonts.body,
    color: palette.text,
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: 16,
    backgroundColor: palette.card,
    borderWidth: 2,
    borderColor: palette.line,
    borderRadius: 24,
  },
  buttons: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
});
