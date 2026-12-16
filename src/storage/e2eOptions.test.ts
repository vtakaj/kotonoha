import { skipDefaultSetFrom } from './e2eOptions';

describe('e2eOptions', () => {
  it('the launch argument is read on iOS only', () => {
    for (const v of [true, 1, 'true', '1', 'YES']) {
      expect(skipDefaultSetFrom('ios', () => v)).toBe(true);
    }
    for (const v of [undefined, null, false, 0, 'false', 'no', '']) {
      expect(skipDefaultSetFrom('ios', () => v)).toBe(false);
    }
    const get = jest.fn(() => true);
    expect(skipDefaultSetFrom('android', get)).toBe(false);
    expect(get).not.toHaveBeenCalled();
    const keyed = jest.fn((key: string) => key === 'kotonohaE2eNoDefaultSet');
    expect(skipDefaultSetFrom('ios', keyed)).toBe(true);
    expect(keyed).toHaveBeenCalledWith('kotonohaE2eNoDefaultSet');
  });
});
