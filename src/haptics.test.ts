import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as Haptics from 'expo-haptics';
import { doneTap, saidTap } from './haptics';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

const library = Haptics as unknown as { impactAsync: jest.Mock; notificationAsync: jest.Mock };
const flush = () => new Promise<void>((resolve) => setImmediate(resolve));

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sourceFiles(join(dir, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [join(dir, e.name)] : [],
  );
}

beforeEach(() => {
  library.impactAsync.mockReset();
  library.notificationAsync.mockReset();
});

describe('haptics (spec 149)', () => {
  test('言えた is a light impact and today done the success notification, one each, and only this module uses expo-haptics (spec 149)', () => {
    saidTap();
    expect(library.impactAsync.mock.calls).toEqual([['light']]);
    expect(library.notificationAsync).not.toHaveBeenCalled();
    doneTap();
    expect(library.notificationAsync.mock.calls).toEqual([['success']]);
    expect(library.impactAsync).toHaveBeenCalledTimes(1);
    const files = sourceFiles(__dirname).filter((f) => /['"]expo-haptics['"]/.test(readFileSync(f, 'utf8')));
    expect(files.map((f) => f.slice(__dirname.length + 1)).sort()).toEqual(['haptics.test.ts', 'haptics.ts']);
  });

  test('a failure of the library, thrown or rejected, never reaches the screen (spec 149)', async () => {
    library.impactAsync.mockImplementation(() => {
      throw new Error('no haptics');
    });
    library.notificationAsync.mockImplementation(() => Promise.reject(new Error('no haptics')));
    expect(() => saidTap()).not.toThrow();
    expect(() => doneTap()).not.toThrow();
    // An unhandled rejection would fail the test run.
    await flush();
    expect(library.impactAsync).toHaveBeenCalledTimes(1);
    expect(library.notificationAsync).toHaveBeenCalledTimes(1);
  });
});
