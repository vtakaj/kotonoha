import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

// The middle of a screen of practice, between the row at the top (the pill and やめる) and the buttons at the bottom.
// When it fits, it is centred as a plain view was; when the text is too large for the screen (the accessibility text
// sizes), it scrolls, so the top row and the buttons stay on the screen (spec 140, #576). It does not bounce when it fits.
export function PracticeMiddle({ testID = 'practice-middle', children }: { testID?: string; children: ReactNode }) {
  return (
    <ScrollView testID={testID} style={styles.middle} contentContainerStyle={styles.middleContent} alwaysBounceVertical={false}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  middle: { flex: 1 },
  middleContent: { flexGrow: 1, justifyContent: 'center', gap: 16 },
});
