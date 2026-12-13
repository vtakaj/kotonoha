import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as Speech from 'expo-speech';
import { speak, stopSpeaking } from './speech';

jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(() => Promise.resolve()),
}));

const library = Speech as unknown as { speak: jest.Mock; stop: jest.Mock };

beforeEach(() => {
  library.speak.mockReset();
  library.stop.mockReset();
  library.stop.mockImplementation(() => Promise.resolve());
});

test('speaks in the language of the phrase', () => {
  speak('Thank you.', 'en');
  expect(library.stop).toHaveBeenCalledTimes(1);
  expect(library.speak).toHaveBeenCalledTimes(1);
  expect(library.speak).toHaveBeenCalledWith('Thank you.', { language: 'en-US' });
  expect(library.speak.mock.calls[0][1]).toEqual({ language: 'en-US' });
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

  library.stop.mockImplementation(boom);
  expect(() => speak('Thank you.', 'en')).not.toThrow();
  expect(() => stopSpeaking()).not.toThrow();

  // A rejected stop must not become an unhandled rejection either.
  library.stop.mockImplementation(() => Promise.reject(new Error('no voice')));
  library.speak.mockImplementation(() => undefined);
  const unhandled = jest.fn();
  process.on('unhandledRejection', unhandled);
  try {
    const results = [speak('Thank you.', 'en'), stopSpeaking()];
    expect(results).toEqual([undefined, undefined]);
    // unhandledRejection is raised after the microtasks; let a full turn of the event loop pass.
    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(unhandled).not.toHaveBeenCalled();
  } finally {
    process.off('unhandledRejection', unhandled);
  }
  // The speech is still asked for after a stop that failed.
  expect(library.speak).toHaveBeenCalled();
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
