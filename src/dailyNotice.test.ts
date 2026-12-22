import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { askNoticePermission, chunkIdOf, NOTICE_CHANNEL, scheduleNotices } from './dailyNotice';

jest.mock('expo-notifications', () => ({
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  DEFAULT_ACTION_IDENTIFIER: 'expo.modules.notifications.actions.DEFAULT',
  setNotificationChannelAsync: jest.fn(async () => null),
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => undefined),
  scheduleNotificationAsync: jest.fn(async () => 'id'),
  useLastNotificationResponse: jest.fn(),
  clearLastNotificationResponse: jest.fn(),
}));

const mocked = Notifications as jest.Mocked<typeof Notifications>;
const granted = (on: boolean) => ({ granted: on }) as Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>;
const os = Platform.OS;

beforeEach(() => {
  jest.clearAllMocks();
  // A test may give these its own implementation; each test starts again from the defaults.
  mocked.cancelAllScheduledNotificationsAsync.mockImplementation(async () => undefined);
  mocked.scheduleNotificationAsync.mockImplementation(async () => 'id');
  mocked.getPermissionsAsync.mockResolvedValue(granted(true));
  mocked.requestPermissionsAsync.mockResolvedValue(granted(true));
});
afterEach(() => {
  Platform.OS = os;
  jest.useRealTimers();
});

describe('scheduleNotices', () => {
  test('replaces the schedule: everything is cancelled, then each notice is scheduled at its time with the chunk', async () => {
    jest.useFakeTimers({ now: new Date(2026, 6, 1, 6) });
    const notices = [
      { at: new Date(2026, 6, 1, 8), chunkId: 'feel-like', body: 'I feel like ~' },
      { at: new Date(2026, 6, 2, 8), chunkId: 'other', body: 'Other ~' },
    ];
    await scheduleNotices(notices);
    expect(mocked.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);
    expect(mocked.cancelAllScheduledNotificationsAsync.mock.invocationCallOrder[0]).toBeLessThan(
      mocked.scheduleNotificationAsync.mock.invocationCallOrder[0],
    );
    expect(mocked.scheduleNotificationAsync.mock.calls.map((c) => c[0])).toEqual([
      {
        content: { title: '今日のひとこと目', body: 'I feel like ~', data: { chunkId: 'feel-like' } },
        trigger: { type: 'date', date: new Date(2026, 6, 1, 8), channelId: NOTICE_CHANNEL },
      },
      {
        content: { title: '今日のひとこと目', body: 'Other ~', data: { chunkId: 'other' } },
        trigger: { type: 'date', date: new Date(2026, 6, 2, 8), channelId: NOTICE_CHANNEL },
      },
    ]);
  });

  test('a notice whose time passed while it was planned is not scheduled', async () => {
    jest.useFakeTimers({ now: new Date(2026, 6, 1, 8, 1) });
    await scheduleNotices([
      { at: new Date(2026, 6, 1, 8), chunkId: 'a', body: 'A' },
      { at: new Date(2026, 6, 2, 8), chunkId: 'b', body: 'B' },
    ]);
    expect(mocked.scheduleNotificationAsync.mock.calls.map((c) => c[0].content.body)).toEqual(['B']);
  });

  test('an empty plan only cancels', async () => {
    await scheduleNotices([]);
    expect(mocked.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);
    expect(mocked.scheduleNotificationAsync).not.toHaveBeenCalled();
    expect(mocked.getPermissionsAsync).not.toHaveBeenCalled();
  });

  test('without the permission nothing is scheduled and nothing is asked', async () => {
    mocked.getPermissionsAsync.mockResolvedValue(granted(false));
    await scheduleNotices([{ at: new Date(Date.now() + 60_000), chunkId: 'a', body: 'A' }]);
    expect(mocked.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);
    expect(mocked.scheduleNotificationAsync).not.toHaveBeenCalled();
    expect(mocked.requestPermissionsAsync).not.toHaveBeenCalled();
  });

  test('two replacements that overlap run one after the other: only the second plan stays scheduled', async () => {
    jest.useFakeTimers({ now: new Date(2026, 6, 1, 6) });
    const scheduled: string[] = [];
    mocked.cancelAllScheduledNotificationsAsync.mockImplementation(async () => {
      scheduled.length = 0;
    });
    // The first plan is slow: its permission check is held until the second has been asked for.
    let release!: () => void;
    mocked.getPermissionsAsync.mockImplementationOnce(() => new Promise((r) => (release = () => r(granted(true)))));
    mocked.scheduleNotificationAsync.mockImplementation(async (req) => {
      scheduled.push(req.content.body as string);
      return 'id';
    });
    const first = scheduleNotices([{ at: new Date(2026, 6, 1, 8), chunkId: 'a', body: 'First' }]);
    const second = scheduleNotices([{ at: new Date(2026, 6, 1, 9), chunkId: 'b', body: 'Second' }]);
    await Promise.resolve();
    await Promise.resolve();
    release();
    await Promise.all([first, second]);
    expect(scheduled).toEqual(['Second']);
    expect(mocked.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(2);
  });

  test('a failure is swallowed and the next replacement still runs', async () => {
    mocked.cancelAllScheduledNotificationsAsync.mockRejectedValueOnce(new Error('native'));
    await expect(scheduleNotices([])).resolves.toBeUndefined();
    await scheduleNotices([]);
    expect(mocked.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(2);
  });
});

describe('askNoticePermission', () => {
  test('granted already: not asked again', async () => {
    expect(await askNoticePermission()).toBe(true);
    expect(mocked.requestPermissionsAsync).not.toHaveBeenCalled();
  });

  test('not yet granted: asked, and the answer is given back', async () => {
    mocked.getPermissionsAsync.mockResolvedValue(granted(false));
    mocked.requestPermissionsAsync.mockResolvedValueOnce(granted(true));
    expect(await askNoticePermission()).toBe(true);
    mocked.requestPermissionsAsync.mockResolvedValueOnce(granted(false));
    expect(await askNoticePermission()).toBe(false);
    expect(mocked.requestPermissionsAsync).toHaveBeenCalledTimes(2);
  });

  test('Android makes the channel before asking; iOS has none', async () => {
    Platform.OS = 'ios';
    await askNoticePermission();
    expect(mocked.setNotificationChannelAsync).not.toHaveBeenCalled();
    Platform.OS = 'android';
    mocked.getPermissionsAsync.mockResolvedValue(granted(false));
    await askNoticePermission();
    expect(mocked.setNotificationChannelAsync).toHaveBeenCalledWith(NOTICE_CHANNEL, { name: '毎日の通知', importance: 3 });
    expect(mocked.setNotificationChannelAsync.mock.invocationCallOrder[0]).toBeLessThan(mocked.requestPermissionsAsync.mock.invocationCallOrder[0]);
  });
});

test('chunkIdOf: the chunk of a tap on the notification, nothing for anything else', () => {
  const response = (actionIdentifier: string, data: Record<string, unknown>) =>
    ({ actionIdentifier, notification: { request: { content: { data } } } }) as unknown as Notifications.NotificationResponse;
  expect(chunkIdOf(response('expo.modules.notifications.actions.DEFAULT', { chunkId: 'feel-like' }))).toBe('feel-like');
  expect(chunkIdOf(response('expo.modules.notifications.actions.DEFAULT', {}))).toBeUndefined();
  expect(chunkIdOf(response('expo.modules.notifications.actions.DEFAULT', { chunkId: 3 }))).toBeUndefined();
  expect(chunkIdOf(response('dismiss', { chunkId: 'feel-like' }))).toBeUndefined();
  expect(chunkIdOf(null)).toBeUndefined();
  expect(chunkIdOf(undefined)).toBeUndefined();
});
