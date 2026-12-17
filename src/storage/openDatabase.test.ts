import { openDatabase } from './openDatabase';
import { prepareDatabase } from './phraseSets';

jest.mock('expo-sqlite', () => ({ openDatabaseAsync: jest.fn(async () => ({ fake: true })) }));
jest.mock('./phraseSets', () => ({ prepareDatabase: jest.fn(async () => undefined) }));
jest.mock('react-native', () => ({
  Platform: { OS: 'ios' },
  Settings: { get: jest.fn() },
}));

const rn = jest.requireMock('react-native') as {
  Platform: { OS: string };
  Settings: { get: jest.Mock };
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('openDatabase', () => {
  it('the launch argument reaches prepareDatabase', async () => {
    rn.Platform.OS = 'ios';
    rn.Settings.get.mockImplementation((key: string) => (key === 'kotonohaE2eNoDefaultSet' ? true : undefined));
    const db = await openDatabase();
    expect(prepareDatabase).toHaveBeenLastCalledWith(db, { skipDefaultSet: true });

    jest.clearAllMocks();
    rn.Platform.OS = 'android';
    const androidDb = await openDatabase();
    const [firstArg, secondArg] = (prepareDatabase as jest.Mock).mock.calls[0];
    expect(firstArg).toBe(androidDb);
    expect(secondArg).toEqual({ skipDefaultSet: false });
    expect(rn.Settings.get).not.toHaveBeenCalled();
  });
});
