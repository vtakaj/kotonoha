import { render, screen } from '@testing-library/react-native';

const mockUseFonts = jest.fn();
const mockPrevent = jest.fn(() => Promise.resolve(true));
const mockHide = jest.fn(() => Promise.resolve());
jest.mock('expo-font', () => ({ useFonts: (map: unknown) => mockUseFonts(map) }));
jest.mock('expo-splash-screen', () => ({ preventAutoHideAsync: () => mockPrevent(), hideAsync: () => mockHide() }));
jest.mock('./App', () => {
  const { Text: MockText } = jest.requireActual('react-native');
  return () => <MockText testID="the-app">app</MockText>;
});

// Required after the mocks, so that Root keeps the launch screen when it is first loaded.
const Root = require('./Root').default as () => React.JSX.Element;
const { FONT_FILES } = require('./fonts') as typeof import('./fonts');

// ---- Spec 190 (#769): the fonts are loaded at launch, behind the launch screen ----

describe('the fonts are loaded at launch, behind the launch screen (spec 190)', () => {
  beforeEach(() => {
    mockUseFonts.mockReset();
    mockHide.mockClear();
  });

  test('the launch screen stays while the four fonts load, and nothing of the app is drawn under it (spec 190)', async () => {
    mockUseFonts.mockReturnValue([false, null]);
    await render(<Root />);
    expect(mockPrevent).toHaveBeenCalledTimes(1);
    expect(mockUseFonts).toHaveBeenCalledWith(FONT_FILES);
    expect(screen.queryByTestId('the-app')).toBeNull();
    expect(mockHide).not.toHaveBeenCalled();
  });

  test('once the fonts are loaded, the app shows and the launch screen goes (spec 190)', async () => {
    mockUseFonts.mockReturnValue([true, null]);
    await render(<Root />);
    expect(screen.getByTestId('the-app')).toBeTruthy();
    expect(mockHide).toHaveBeenCalledTimes(1);
  });

  test('a font that cannot be loaded does not keep the app closed: the app shows in the system typeface (spec 190)', async () => {
    mockUseFonts.mockReturnValue([false, new Error('no font')]);
    await render(<Root />);
    expect(screen.getByTestId('the-app')).toBeTruthy();
    expect(mockHide).toHaveBeenCalledTimes(1);
  });
});
