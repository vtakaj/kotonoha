import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as Speech from 'expo-speech';
import { resetVoiceCache, speak, stopSpeaking } from './speech';

jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(() => Promise.resolve()),
  getAvailableVoicesAsync: jest.fn(),
}));

const library = Speech as unknown as { speak: jest.Mock; stop: jest.Mock; getAvailableVoicesAsync: jest.Mock };

const voice = (identifier: string, language: string, quality = 'Default') => ({ identifier, name: identifier, language, quality });
const allVoices = [
  voice('ja', 'ja-JP'),
  voice('gb', 'en-GB', 'Enhanced'),
  voice('us-default', 'en-US'),
  voice('us-enhanced', 'en-US', 'Enhanced'),
];
const flush = () => new Promise<void>((resolve) => setImmediate(resolve));

beforeEach(() => {
  library.speak.mockReset();
  library.stop.mockReset();
  library.getAvailableVoicesAsync.mockReset();
  library.stop.mockImplementation(() => Promise.resolve());
  library.getAvailableVoicesAsync.mockImplementation(() => Promise.resolve(allVoices));
  resetVoiceCache();
});

test('speaks in the language of the phrase', async () => {
  speak('Thank you.', 'en');
  await flush();
  expect(library.stop).toHaveBeenCalledTimes(1);
  expect(library.speak).toHaveBeenCalledTimes(1);
  expect(library.speak).toHaveBeenCalledWith('Thank you.', { language: 'en-US', voice: 'us-enhanced' });
  expect(library.speak.mock.calls[0][1]).toEqual({ language: 'en-US', voice: 'us-enhanced' });
  expect(library.stop.mock.invocationCallOrder[0]).toBeLessThan(library.speak.mock.invocationCallOrder[0]);

  library.speak.mockClear();
  library.stop.mockClear();
  speak('Merci.', 'fr');
  expect(library.speak).toHaveBeenCalledTimes(1);
  expect(library.speak.mock.calls[0]).toEqual(['Merci.', { language: 'fr' }]);
  expect(library.stop.mock.invocationCallOrder[0]).toBeLessThan(library.speak.mock.invocationCallOrder[0]);
});

test('stops', () => {
  stopSpeaking();
  expect(library.stop).toHaveBeenCalledTimes(1);
  expect(library.speak).not.toHaveBeenCalled();
});

test('an error of the library is swallowed', async () => {
  const boom = () => {
    throw new Error('no voice');
  };
  library.speak.mockImplementation(boom);
  expect(() => speak('Thank you.', 'en')).not.toThrow();
  // Let the voice list resolve, so that the throwing speak of the library really runs.
  await flush();
  expect(library.speak).toHaveBeenCalledTimes(1);

  library.stop.mockImplementation(boom);
  expect(() => speak('Thank you.', 'en')).not.toThrow();
  expect(() => stopSpeaking()).not.toThrow();

  // A rejected stop must not become an unhandled rejection either.
  library.stop.mockImplementation(() => Promise.reject(new Error('no voice')));
  library.speak.mockImplementation(() => undefined);
  // The stop comes first: a stop made after a speech, while the voices are pending, cancels that speech.
  const results = [stopSpeaking(), speak('Thank you.', 'en')];
  expect(results).toEqual([undefined, undefined]);
  // Jest fails the test if the rejection is not handled; let a full turn of the event loop pass so it is raised.
  await new Promise<void>((resolve) => setImmediate(resolve));
  // The speech is still asked for after a stop that failed.
  expect(library.speak).toHaveBeenCalled();
});

test('an error of the library after the voice list resolved is swallowed', async () => {
  const unhandled = jest.fn();
  process.on('unhandledRejection', unhandled);
  try {
    library.speak.mockImplementation(() => {
      throw new Error('no voice');
    });
    expect(() => speak('Thank you.', 'en')).not.toThrow();
    await flush();
    expect(library.speak).toHaveBeenCalledTimes(1);
    expect(library.speak.mock.calls[0]).toEqual(['Thank you.', { language: 'en-US', voice: 'us-enhanced' }]);

    library.speak.mockImplementation(() => Promise.reject(new Error('no voice')));
    expect(() => speak('Thank you.', 'en')).not.toThrow();
    await flush();
    expect(library.speak).toHaveBeenCalledTimes(2);
    await flush();
    expect(unhandled).not.toHaveBeenCalled();
  } finally {
    process.off('unhandledRejection', unhandled);
  }
});

test('another English voice is used when no en-US voice is installed', async () => {
  library.getAvailableVoicesAsync.mockImplementation(() => Promise.resolve([voice('ja', 'ja-JP'), voice('gb', 'en-GB')]));
  speak('Thank you.', 'en');
  await flush();
  expect(library.speak.mock.calls[0]).toEqual(['Thank you.', { language: 'en-US', voice: 'gb' }]);
});

test('no voice key when no English voice is installed', async () => {
  library.getAvailableVoicesAsync.mockImplementation(() => Promise.resolve([voice('ja', 'ja-JP')]));
  expect(() => speak('Thank you.', 'en')).not.toThrow();
  await flush();
  expect(library.speak.mock.calls[0][0]).toBe('Thank you.');
  expect(library.speak.mock.calls[0][1]).toEqual({ language: 'en-US' });
  expect(Object.keys(library.speak.mock.calls[0][1])).toEqual(['language']);
});

test('no voice key when the list of voices fails', async () => {
  library.getAvailableVoicesAsync.mockImplementation(() => Promise.reject(new Error('no list')));
  expect(() => speak('Thank you.', 'en')).not.toThrow();
  await flush();
  expect(library.speak.mock.calls[0]).toEqual(['Thank you.', { language: 'en-US' }]);
  expect(Object.keys(library.speak.mock.calls[0][1])).toEqual(['language']);
});

test('the list of voices is asked for once when an English voice was found', async () => {
  speak('One.', 'en');
  await flush();
  speak('Two.', 'en');
  speak('Three.', 'en');
  await flush();
  expect(library.getAvailableVoicesAsync).toHaveBeenCalledTimes(1);
  expect(library.speak).toHaveBeenCalledTimes(3);
  expect(library.speak.mock.calls[2]).toEqual(['Three.', { language: 'en-US', voice: 'us-enhanced' }]);
});

test('an empty list or a failure is not kept', async () => {
  library.getAvailableVoicesAsync.mockImplementationOnce(() => Promise.resolve([]));
  speak('One.', 'en');
  await flush();
  expect(library.speak.mock.calls[0][1]).toEqual({ language: 'en-US' });
  speak('Two.', 'en');
  await flush();
  expect(library.getAvailableVoicesAsync).toHaveBeenCalledTimes(2);
  expect(library.speak.mock.calls[1][1]).toEqual({ language: 'en-US', voice: 'us-enhanced' });

  resetVoiceCache();
  library.getAvailableVoicesAsync.mockReset();
  library.getAvailableVoicesAsync.mockImplementationOnce(() => Promise.reject(new Error('x')));
  library.getAvailableVoicesAsync.mockImplementation(() => Promise.resolve(allVoices));
  speak('Three.', 'en');
  await flush();
  speak('Four.', 'en');
  await flush();
  expect(library.speak.mock.calls[3][1]).toEqual({ language: 'en-US', voice: 'us-enhanced' });
});

test('a stop while the voices are pending cancels the speech', async () => {
  let resolve!: (v: unknown) => void;
  library.getAvailableVoicesAsync.mockImplementation(() => new Promise((r) => (resolve = r)));
  speak('First.', 'en');
  stopSpeaking();
  resolve(allVoices);
  await flush();
  expect(library.speak).not.toHaveBeenCalled();
});

test('a newer speech while the voices are pending cancels the older one', async () => {
  const resolvers: ((v: unknown) => void)[] = [];
  library.getAvailableVoicesAsync.mockImplementation(() => new Promise((r) => resolvers.push(r)));
  speak('First.', 'en');
  speak('Second.', 'en');
  resolvers.forEach((r) => r(allVoices));
  await flush();
  expect(library.speak).toHaveBeenCalledTimes(1);
  expect(library.speak.mock.calls[0][0]).toBe('Second.');
});

test('a phrase in another language passes no voice and does not ask for voices', () => {
  speak('Merci.', 'fr');
  expect(Object.keys(library.speak.mock.calls[0][1])).toEqual(['language']);
  expect(library.getAvailableVoicesAsync).not.toHaveBeenCalled();
});

const samantha = 'com.apple.voice.compact.en-US.Samantha';

test('a novelty voice is not chosen', async () => {
  library.getAvailableVoicesAsync.mockImplementation(() =>
    Promise.resolve([voice('com.apple.speech.synthesis.voice.Bubbles', 'en-US'), voice(samantha, 'en-US')]),
  );
  speak('Thank you.', 'en');
  await flush();
  expect(library.speak.mock.calls[0]).toEqual(['Thank you.', { language: 'en-US', voice: samantha }]);
});

test('an Eloquence voice is not chosen', async () => {
  library.getAvailableVoicesAsync.mockImplementation(() =>
    Promise.resolve([voice('com.apple.eloquence.en-US.Eddy', 'en-US'), voice(samantha, 'en-US')]),
  );
  speak('Thank you.', 'en');
  await flush();
  expect(library.speak.mock.calls[0]).toEqual(['Thank you.', { language: 'en-US', voice: samantha }]);
});

test('a left-out voice is not chosen even when Enhanced', async () => {
  library.getAvailableVoicesAsync.mockImplementation(() =>
    Promise.resolve([voice('com.apple.speech.synthesis.voice.Whisper', 'en-US', 'Enhanced'), voice(samantha, 'en-US')]),
  );
  speak('Thank you.', 'en');
  await flush();
  expect(library.speak.mock.calls[0]).toEqual(['Thank you.', { language: 'en-US', voice: samantha }]);
});

test('the fallback to another English voice leaves voices out', async () => {
  const daniel = 'com.apple.voice.compact.en-GB.Daniel';
  library.getAvailableVoicesAsync.mockImplementation(() =>
    Promise.resolve([
      voice('com.apple.speech.synthesis.voice.Bubbles', 'en-US'),
      voice('com.apple.eloquence.en-GB.Reed', 'en-GB'),
      voice(daniel, 'en-GB'),
    ]),
  );
  speak('Thank you.', 'en');
  await flush();
  expect(library.speak.mock.calls[0]).toEqual(['Thank you.', { language: 'en-US', voice: daniel }]);
});

test('only left-out English voices are like no English voice', async () => {
  library.getAvailableVoicesAsync.mockImplementation(() =>
    Promise.resolve([
      voice('ja-ordinary', 'ja-JP'),
      voice('com.apple.speech.synthesis.voice.Zarvox', 'en-US'),
      voice('com.apple.eloquence.en-US.Eddy', 'en-US'),
      voice('com.apple.eloquence.en-GB.Reed', 'en-GB'),
    ]),
  );
  speak('One.', 'en');
  await flush();
  speak('Two.', 'en');
  await flush();
  expect(library.speak).toHaveBeenCalledTimes(2);
  expect(library.speak.mock.calls[0][1]).toEqual({ language: 'en-US' });
  expect(Object.keys(library.speak.mock.calls[0][1])).toEqual(['language']);
  expect(Object.keys(library.speak.mock.calls[1][1])).toEqual(['language']);
  expect(library.getAvailableVoicesAsync).toHaveBeenCalledTimes(2);
});

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sourceFiles(join(dir, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [join(dir, e.name)] : [],
  );
}

test('only the speech module uses the library', () => {
  const files = sourceFiles(__dirname).filter((f) => /['"]expo-speech['"]/.test(readFileSync(f, 'utf8')));
  expect(files.map((f) => f.slice(__dirname.length + 1)).sort()).toEqual(['speech.test.ts', 'speech.ts']);
});
