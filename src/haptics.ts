import * as Haptics from 'expo-haptics';

// Spec 149 (#608): the only file that uses expo-haptics. There is no switch in the app: the system decides whether a
// tap is felt. A failure of the library must never reach the screen.
const quietly = (run: () => unknown) => {
  try {
    Promise.resolve(run()).catch(() => {});
  } catch {
    // nothing is shown
  }
};

// 言えた: a light tap.
export function saidTap(): void {
  quietly(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
}

// Today's amount is done (or a milestone is reached): the success pattern of the system.
export function doneTap(): void {
  quietly(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
}
