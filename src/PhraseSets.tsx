import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from './Icon';
import type { PhraseSetInfo } from './storage';
import { palette } from './theme';
import { type } from './textStyles';
import { Button } from './ui';

type Props = {
  sets: PhraseSetInfo[];
  // The set the dialog asks about, with the number of its phrases now in the database.
  dialog: { id: string; count: number } | null;
  // 外せませんでした or 足せませんでした, or empty.
  message: string;
  onBack: () => void;
  onAskRemove: (id: string) => void;
  onCancel: () => void;
  onRemove: () => void;
  onAdd: (id: string) => void;
};

const STICKER: Record<string, string> = { default: palette.sticker4, 'chunks-1': palette.sticker5 };

export default function PhraseSets({ sets, dialog, message, onBack, onAskRemove, onCancel, onRemove, onAdd }: Props) {
  const inside = sets.filter((s) => s.in);
  const outside = sets.filter((s) => !s.in);
  const asked = dialog ? sets.find((s) => s.id === dialog.id) : undefined;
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
      <Text style={styles.label}>入っているフレーズ集</Text>
      {inside.length === 0 ? <Text style={type.soft}>ありません</Text> : null}
      {inside.map((s) => (
        <View key={s.id} testID={`set-${s.id}`} style={[styles.card, { backgroundColor: STICKER[s.id] ?? palette.sticker1 }]}>
          <View style={styles.names}>
            <Text style={styles.name}>{s.name}</Text>
            <Text style={styles.size}>{s.size}</Text>
          </View>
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
          </View>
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
    </>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center' },
  side: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { ...type.heavy, fontSize: 20, flex: 1, textAlign: 'center' },
  label: { ...type.heavy, fontSize: 16 },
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
  buttons: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
});
