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
  return { __esModule: true, default: make('Svg'), Path: make('Path'), G: make('G'), Circle: make('Circle') };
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
  // One group carries stroke, width and fill; the paths carry neither stroke nor fill.
  const groups = parts.filter((p) => p.d === undefined);
  expect(groups).toHaveLength(1);
  expect(groups[0]).toMatchObject({ stroke: '#123456', strokeWidth: 2, fill: 'none' });
  const paths = parts.filter((p) => p.d !== undefined);
  expect(paths.length).toBeGreaterThan(0);
  for (const p of paths) {
    expect(p.stroke).toBeUndefined();
    expect(p.fill).toBeUndefined();
  }
  await screen.unmount();
  await render(<Icon name="pencil" size={22} />);
  expectSvg('pencil', 22);
});

test('the plus icon', async () => {
  await render(<Icon name="plus" color="#123456" />);
  expectSvg('plus', 20);
  const parts = drawing('plus');
  // One group carries stroke, width and fill; the paths carry neither stroke nor fill.
  const groups = parts.filter((p) => p.d === undefined);
  expect(groups).toHaveLength(1);
  expect(groups[0]).toMatchObject({ stroke: '#123456', strokeWidth: 2.4, fill: 'none' });
  const paths = parts.filter((p) => p.d !== undefined);
  expect(paths.length).toBeGreaterThan(0);
  for (const p of paths) {
    expect(p.stroke).toBeUndefined();
    expect(p.fill).toBeUndefined();
  }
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
    // One group carries stroke, width and fill; the paths carry neither stroke nor fill.
    const groups = parts.filter((p) => p.d === undefined);
    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({ stroke: '#123456', strokeWidth: 2, fill: 'none' });
    const paths = parts.filter((p) => p.d !== undefined);
    expect(paths.length).toBeGreaterThan(0);
    for (const p of paths) {
      expect(p.stroke).toBeUndefined();
      expect(p.fill).toBeUndefined();
    }
    await screen.unmount();
  }
});

const GEAR_PATH =
  'M18.99 10.29 L21.52 10.76 L21.52 13.24 L18.99 13.71 L18.16 15.74 L19.61 17.85 L17.85 19.61 L15.74 18.16 L13.71 18.99 L13.24 21.52 L10.76 21.52 L10.29 18.99 L8.26 18.16 L6.15 19.61 L4.39 17.85 L5.84 15.74 L5.01 13.71 L2.48 13.24 L2.48 10.76 L5.01 10.29 L5.84 8.26 L4.39 6.15 L6.15 4.39 L8.26 5.84 L10.29 5.01 L10.76 2.48 L13.24 2.48 L13.71 5.01 L15.74 5.84 L17.85 4.39 L19.61 6.15 L18.16 8.26Z';

test('gear and back', async () => {
  await render(<Icon name="gear" color="#123456" size={24} />);
  expectSvg('gear', 24);
  const gear = drawing('gear');
  expect(gear.some((p) => p.d === GEAR_PATH)).toBe(true);
  expect(gear.some((p) => p.cx === 12 && p.cy === 12 && p.r === 3)).toBe(true);
  expect(gear.filter((p) => p.stroke === '#123456').length).toBeGreaterThan(0);
  expect(gear.filter((p) => p.strokeWidth === 2).length).toBeGreaterThan(0);
  expect(gear.filter((p) => p.strokeLinecap === 'round' && p.strokeLinejoin === 'round').length).toBeGreaterThan(0);
  expect(gear.filter((p) => p.fill === 'none').length).toBeGreaterThan(0);
  expect(gear.some((p) => p.fill !== undefined && p.fill !== 'none')).toBe(false);
  await screen.unmount();

  await render(<Icon name="back" color="#123456" size={24} />);
  expectSvg('back', 24);
  const back = drawing('back');
  expect(back.some((p) => p.d === 'M15 5l-7 7 7 7')).toBe(true);
  expect(back.filter((p) => p.stroke === '#123456').length).toBeGreaterThan(0);
  expect(back.filter((p) => p.strokeWidth === 2.4).length).toBeGreaterThan(0);
  expect(back.filter((p) => p.strokeLinecap === 'round' && p.strokeLinejoin === 'round').length).toBeGreaterThan(0);
  expect(back.filter((p) => p.fill === 'none').length).toBeGreaterThan(0);
  expect(back.some((p) => p.fill !== undefined && p.fill !== 'none')).toBe(false);
});

test('chevron and trash', async () => {
  await render(<Icon name="chevron" color="#123456" size={22} />);
  expectSvg('chevron', 22);
  const chevron = drawing('chevron');
  expect(chevron.filter((p) => p.d !== undefined).map((p) => p.d)).toEqual(['M9 5l7 7-7 7']);
  const chevronGroups = chevron.filter((p) => p.d === undefined);
  expect(chevronGroups).toHaveLength(1);
  expect(chevronGroups[0]).toMatchObject({ stroke: '#123456', strokeWidth: 2.4, fill: 'none' });
  expect(chevron.some((p) => p.fill !== undefined && p.fill !== 'none')).toBe(false);
  await screen.unmount();

  await render(<Icon name="trash" color="#123456" size={22} />);
  expectSvg('trash', 22);
  const trash = drawing('trash');
  expect(trash.filter((p) => p.d !== undefined).map((p) => p.d)).toEqual([
    'M4 7h16',
    'M9 7V4h6v3',
    'M6 7l1 13h10l1-13',
    'M10 11v5M14 11v5',
  ]);
  const trashGroups = trash.filter((p) => p.d === undefined);
  expect(trashGroups).toHaveLength(1);
  expect(trashGroups[0]).toMatchObject({ stroke: '#123456', strokeWidth: 2, fill: 'none' });
  expect(trash.some((p) => p.fill !== undefined && p.fill !== 'none')).toBe(false);
});

test('tag', async () => {
  await render(<Icon name="tag" color="#123456" size={22} />);
  expectSvg('tag', 22);
  const parts = drawing('tag');
  expect(parts.some((p) => p.d === 'M3 12V4h8l10 10-8 8z')).toBe(true);
  expect(parts.some((p) => p.cx === 7.5 && p.cy === 8.5 && p.r === 1.5)).toBe(true);
  expect(parts.filter((p) => p.stroke === '#123456').length).toBeGreaterThan(0);
  expect(parts.filter((p) => p.strokeWidth === 2).length).toBeGreaterThan(0);
  expect(parts.filter((p) => p.fill === 'none').length).toBeGreaterThan(0);
  expect(parts.some((p) => p.fill !== undefined && p.fill !== 'none')).toBe(false);
});

test('book', async () => {
  await render(<Icon name="book" color="#123456" size={26} />);
  expectSvg('book', 26);
  const parts = drawing('book');
  expect(parts.some((p) => p.d === 'M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z')).toBe(true);
  expect(parts.some((p) => p.d === 'M12 6.5v13')).toBe(true);
  expect(parts.filter((p) => p.stroke === '#123456').length).toBeGreaterThan(0);
  expect(parts.filter((p) => p.strokeWidth === 2).length).toBeGreaterThan(0);
  expect(parts.filter((p) => p.strokeLinecap === 'round' && p.strokeLinejoin === 'round').length).toBeGreaterThan(0);
  expect(parts.filter((p) => p.fill === 'none').length).toBeGreaterThan(0);
  expect(parts.some((p) => p.fill !== undefined && p.fill !== 'none')).toBe(false);
});

// The drawing props of a line icon of the footer: one G with stroke 2, round caps and joins, no fill; the paths carry none.
function expectLineIcon(name: string, paths: string[]) {
  expectSvg(name, 22);
  const parts = drawing(name);
  expect(parts.filter((p) => p.d !== undefined).map((p) => p.d)).toEqual(paths);
  const groups = parts.filter((p) => p.d === undefined);
  expect(groups).toHaveLength(1);
  expect(groups[0]).toMatchObject({ stroke: '#123456', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' });
  for (const p of parts.filter((x) => x.d !== undefined)) {
    expect(p.stroke).toBeUndefined();
    expect(p.fill).toBeUndefined();
  }
}

test('the home icon of the footer', async () => {
  await render(<Icon name="home" color="#123456" size={22} />);
  expectLineIcon('home', ['M4 11l8-7 8 7', 'M6 9.5V20h12V9.5', 'M10 20v-5h4v5']);
});

// The rounded rect of the mock (x 4, y 5.5, 16 x 15, rx 2.5) is a path; the mock's Rect is not in this mock, so a Rect would not render.
test('the calendar icon of the footer', async () => {
  await render(<Icon name="calendar" color="#123456" size={22} />);
  expectLineIcon('calendar', [
    'M6.5 5.5h11a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18V8a2.5 2.5 0 0 1 2.5-2.5z',
    'M4 10h16M8.5 3.5v4M15.5 3.5v4',
  ]);
});

test('the default colour is the palette text', async () => {
  await render(<Icon name="pencil" />);
  expect(drawing('pencil').some((p) => p.stroke === palette.text)).toBe(true);
});

test('the clock of the tile 3秒で言える？ is a circle with its hands, in the colour given (spec 130)', async () => {
  await render(<Icon name="clock" size={20} color={palette.accent} />);
  expectSvg('clock', 20);
  const parts = below('icon-clock').map((n) => n.props);
  expect(parts.filter((p) => p.cx !== undefined)).toEqual([expect.objectContaining({ cx: 12, cy: 13, r: 8 })]);
  expect(parts.filter((p) => p.d !== undefined).map((p) => p.d)).toEqual(['M12 9v4l2.5 2M9 2h6']);
  expect(parts.filter((p) => p.stroke !== undefined)).toEqual([expect.objectContaining({ stroke: palette.accent, fill: 'none', strokeWidth: 2 })]);
});

test('the speech bubble of the tile 質問に答える is one line path, in the colour given (spec 163)', async () => {
  await render(<Icon name="bubble" color="#123456" />);
  expectSvg('bubble', 20);
  const parts = drawing('bubble');
  expect(parts.filter((p) => p.d !== undefined).map((p) => p.d)).toEqual(['M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z']);
  const groups = parts.filter((p) => p.d === undefined);
  expect(groups).toHaveLength(1);
  expect(groups[0]).toMatchObject({ stroke: '#123456', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' });
});
