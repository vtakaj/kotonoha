// The E2E flows launch with this argument to get a new database without the default set. Only iOS reads it:
// Settings.get is an iOS-only API, and Maestro is run on iOS only.
const KEY = 'kotonohaE2eNoDefaultSet';

export function skipDefaultSetFrom(os: string, get: (key: string) => unknown): boolean {
  if (os !== 'ios') return false;
  const v = get(KEY);
  return v === true || v === 1 || v === 'true' || v === '1' || v === 'YES';
}
