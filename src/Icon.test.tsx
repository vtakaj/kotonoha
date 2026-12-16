import { render, screen } from '@testing-library/react-native';
import Icon from './Icon';
import { palette } from './theme';

// react-native-svg turns colours into numbers and drops some props under Jest; plain views keep the props as written.
jest.mock('react-native-svg', () => {
  const { View } = require('react-native');
  const make = (name: string) => {
    const Part = (props: object) => <View {...props} />;
    Part.displayName = name;
    return Part;
  };
  return { __esModule: true, default: make('Svg'), Path: make('Path'), G: make('G') };
});

type Json = { type: string; props: Record<string, unknown>; children?: (Json | string)[] | null };

// Every element under the one with this testID, not including it.
function below(testID: string): Json[] {
  const out: Json[] = [];
  const walk = (n: Json | string | null | undefined, inside: boolean) => {
    if (!n || typeof n === 'string') return;
    if (inside) out.push(n);
    const now = inside || n.props.testID === testID;
    n.children?.forEach((c) => walk(c, now));
  };
  [screen.toJSON()].flat().forEach((n) => walk(n as Json, false));
  return out;
}

function expectSvg(name: string, size: number) {
  const svg = screen.getByTestId(`icon-${name}`, { includeHiddenElements: true });
  expect(svg.props.width).toBe(size);
  expect(svg.props.height).toBe(size);
  expect(svg.props.viewBox).toBe('0 0 24 24');
  expect(svg.props.accessibilityElementsHidden).toBe(true);
  expect(svg.props.importantForAccessibility).toBe('no-hide-descendants');
}

// The props that draw: on the paths or on a G that holds them.
const drawing = (name: string) => below(`icon-${name}`).map((n) => n.props);

test('the pencil icon', async () => {
  await render(<Icon name="pencil" color="#123456" />);
  expectSvg('pencil', 20);
  const parts = drawing('pencil');
  expect(parts.length).toBeGreaterThan(0);
  expect(parts.filter((p) => p.stroke === '#123456').length).toBeGreaterThan(0);
  expect(parts.filter((p) => p.fill === 'none').length).toBeGreaterThan(0);
  expect(parts.some((p) => p.fill !== undefined && p.fill !== 'none')).toBe(false);
  await screen.unmount();
  await render(<Icon name="pencil" size={22} />);
  expectSvg('pencil', 22);
});

test('the plus icon', async () => {
  await render(<Icon name="plus" color="#123456" />);
  expectSvg('plus', 20);
  const parts = drawing('plus');
  expect(parts.filter((p) => p.stroke === '#123456').length).toBeGreaterThan(0);
  expect(parts.filter((p) => p.fill === 'none').length).toBeGreaterThan(0);
  expect(parts.filter((p) => p.strokeWidth === 2.4).length).toBeGreaterThan(0);
});

test('the play icon', async () => {
  await render(<Icon name="play" color="#123456" />);
  expectSvg('play', 20);
  const parts = drawing('play');
  expect(parts.filter((p) => p.fill === '#123456').length).toBeGreaterThan(0);
  expect(parts.some((p) => p.fill === 'none')).toBe(false);
});

test('the refresh, speaker and door icons', async () => {
  for (const name of ['refresh', 'speaker', 'door'] as const) {
    await render(<Icon name={name} color="#123456" />);
    expectSvg(name, 20);
    const parts = drawing(name);
    expect(parts.length).toBeGreaterThan(0);
    expect(parts.filter((p) => p.stroke === '#123456').length).toBeGreaterThan(0);
    expect(parts.filter((p) => p.fill === 'none').length).toBeGreaterThan(0);
    expect(parts.some((p) => p.fill !== undefined && p.fill !== 'none')).toBe(false);
    expect(parts.filter((p) => p.strokeWidth === 2).length).toBeGreaterThan(0);
    await screen.unmount();
  }
});

test('the default colour is the palette text', async () => {
  await render(<Icon name="pencil" />);
  expect(drawing('pencil').some((p) => p.stroke === palette.text)).toBe(true);
});
