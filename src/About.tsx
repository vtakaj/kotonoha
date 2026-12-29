import { useState } from 'react';
import { FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from './Icon';
import { licenseText } from './licenseText';
import licenses from './licenses.json';
import { fonts, palette, PILL, RADIUS, TAPPABLE } from './theme';
import { typography } from './design-system/tokens/typography';
import { type } from './textStyles';

// The pages the stores ask for (spec 117): the privacy policy and the support page, on GitHub.
export const PRIVACY_URL = 'https://github.com/vtakaj/kotonoha/blob/main/docs/privacy-policy.ja.md';
export const SUPPORT_URL = 'https://github.com/vtakaj/kotonoha/blob/main/docs/support.ja.md';

type Package = { name: string; version: string; license: string | null; text: number | null };

const packages: Package[] = licenses.packages;

// このアプリについて: the privacy policy, the contact, and the licenses of the packages the app is built with (#475, #478).
export default function About({ onBack }: { onBack: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const keyOf = (p: Package) => `${p.name}@${p.version}`;
  return (
    <>
      <View style={styles.top}>
        <Pressable testID="about-back" accessibilityRole="button" accessibilityLabel="戻る" onPress={onBack} style={styles.side}>
          <Icon name="back" size={24} color={palette.text} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>
          このアプリについて
        </Text>
        <View style={styles.side} />
      </View>
      <Pressable testID="about-privacy" accessibilityRole="link" onPress={() => void Linking.openURL(PRIVACY_URL)} style={styles.row}>
        <Text style={styles.rowText}>プライバシーポリシー</Text>
      </Pressable>
      <Pressable testID="about-support" accessibilityRole="link" onPress={() => void Linking.openURL(SUPPORT_URL)} style={styles.row}>
        <Text style={styles.rowText}>お問い合わせ</Text>
      </Pressable>
      <Text style={styles.label}>ライセンス</Text>
      <Text style={type.soft}>このアプリが使っているライブラリです。名前を押すと、ライセンスの全文が出ます。</Text>
      <FlatList
        testID="license-list"
        data={packages}
        keyExtractor={keyOf}
        style={styles.list}
        renderItem={({ item }) => {
          const shown = open === keyOf(item);
          return (
            <View style={styles.item}>
              <Pressable
                testID={`license-${keyOf(item)}`}
                accessibilityRole="button"
                accessibilityState={{ expanded: shown }}
                onPress={() => setOpen(shown ? null : keyOf(item))}
              >
                <Text style={styles.name}>{`${item.name} ${item.version}`}</Text>
                <Text style={type.soft}>{item.license ?? 'ライセンスの記載なし'}</Text>
              </Pressable>
              {shown ? (
                <Text testID="license-text" selectable style={styles.text}>
                  {licenseText(item.text, licenses.texts)}
                </Text>
              ) : null}
            </View>
          );
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center' },
  side: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { ...type.heavy, fontSize: 20, flex: 1, textAlign: 'center' },
  label: { ...type.heavy, fontSize: 16 },
  row: { ...TAPPABLE, height: 48, borderRadius: PILL, backgroundColor: palette.card, justifyContent: 'center', paddingHorizontal: 20 },
  rowText: { ...fonts.body, color: palette.text, fontSize: typography.size.body },
  list: { flex: 1 },
  item: { backgroundColor: palette.flat, borderRadius: RADIUS, padding: 12, marginBottom: 8, gap: 4 },
  name: { ...fonts.heavy, color: palette.text, fontSize: 14 },
  text: { ...fonts.body, color: palette.text, fontSize: typography.size.caption },
});
