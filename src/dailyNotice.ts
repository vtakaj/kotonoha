import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Notice } from './noticePlan';

// The native side of the daily notification (R-35); what is scheduled is planned in noticePlan.
export const NOTICE_TITLE = '今日のひとこと目';
export const NOTICE_CHANNEL = 'daily';

// Android needs the channel before it asks for the permission and before it shows a notification.
async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(NOTICE_CHANNEL, {
    name: '毎日の通知',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function askNoticePermission(): Promise<boolean> {
  await ensureChannel();
  if ((await Notifications.getPermissionsAsync()).granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

async function replaceSchedule(notices: Notice[]) {
  // The app schedules nothing else, so everything scheduled is the old plan.
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (notices.length === 0) return;
  // Without the permission nothing would be shown; asking again is left to the switch in the settings.
  if (!(await Notifications.getPermissionsAsync()).granted) return;
  await ensureChannel();
  const now = Date.now();
  for (const n of notices) {
    if (n.at.getTime() <= now) continue;
    await Notifications.scheduleNotificationAsync({
      content: { title: NOTICE_TITLE, body: n.body, data: { chunkId: n.chunkId } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: n.at, channelId: NOTICE_CHANNEL },
    });
  }
}

// One replacement at a time, so that two quick changes cannot leave both plans scheduled.
let queue: Promise<void> = Promise.resolve();
export function scheduleNotices(notices: Notice[]): Promise<void> {
  queue = queue.then(() => replaceSchedule(notices)).catch(() => {});
  return queue;
}

// The chunk of a tapped notification, or undefined for anything else.
export function chunkIdOf(response: Notifications.NotificationResponse | null | undefined): string | undefined {
  if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return undefined;
  const id = response.notification.request.content.data?.chunkId;
  return typeof id === 'string' ? id : undefined;
}

export const useLastNoticeResponse = Notifications.useLastNotificationResponse;
export const clearLastNoticeResponse = Notifications.clearLastNotificationResponse;
