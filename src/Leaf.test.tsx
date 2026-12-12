import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import Leaf from './Leaf';

test('one shape, three fills', async () => {
  const flat = (state: 'pale' | 'turning' | 'turned') => {
    const el = screen.getByTestId(`leaf-${state}`);
    return StyleSheet.flatten(el.props.style) as Record<string, unknown>;
  };
  const shape = (s: Record<string, unknown>) => ({
    borderColor: s.borderColor,
    borderWidth: s.borderWidth,
    width: s.width,
    height: s.height,
    tl: s.borderTopLeftRadius,
    tr: s.borderTopRightRadius,
    bl: s.borderBottomLeftRadius,
    br: s.borderBottomRightRadius,
  });

  await render(<Leaf state="pale" />);
  const pale = flat('pale');
  await render(<Leaf state="turning" />);
  const turning = flat('turning');
  await render(<Leaf state="turned" />);
  const turned = flat('turned');

  expect(pale.borderColor).toBe('#1F6F4A');
  expect(turning.borderColor).toBe('#1F6F4A');
  expect(turned.borderColor).toBe('#1F6F4A');
  expect(shape(turning)).toEqual(shape(pale));
  expect(shape(turned)).toEqual(shape(pale));
  expect(pale.width).toBeGreaterThan(0);
  expect(pale.height).toBeGreaterThan(0);
  expect(pale.backgroundColor).toBe('#FFFFFF');
  expect(turning.backgroundColor).toBe('#6FAF88');
  expect(turned.backgroundColor).toBe('#1F6F4A');

  for (const state of ['pale', 'turning', 'turned'] as const) {
    await render(<Leaf state={state} />);
    expect(screen.getByTestId(`leaf-${state}`).props.accessibilityLabel).toBeTruthy();
    if (state === 'pale') continue;
    expect(screen.getByTestId('leaf-vein').props.accessible).toBe(false);
  }
});

test('a pale leaf has no vein', async () => {
  await render(<Leaf state="pale" />);
  expect(screen.getByTestId('leaf-pale')).toBeTruthy();
  expect(screen.queryByTestId('leaf-vein')).toBeNull();
});

test('the label names the state', async () => {
  const labels = [];
  for (const state of ['pale', 'turning', 'turned'] as const) {
    await render(<Leaf state={state} />);
    labels.push(screen.getByTestId(`leaf-${state}`).props.accessibilityLabel);
  }
  expect(labels).toEqual(['淡い', '色づき始め', '色づいた']);
});

test('the tips are at the bottom left and the top right', async () => {
  await render(<Leaf state="pale" />);
  const s = StyleSheet.flatten(screen.getByTestId('leaf-pale').props.style) as Record<string, number>;
  expect(s.width).toBe(32);
  expect(s.height).toBe(32);
  expect(s.borderBottomLeftRadius).toBeLessThanOrEqual(2);
  expect(s.borderTopRightRadius).toBeLessThanOrEqual(2);
  expect(s.borderTopLeftRadius).toBeGreaterThanOrEqual(16);
  expect(s.borderBottomRightRadius).toBeGreaterThanOrEqual(16);
});

test('a vein runs from tip to tip', async () => {
  for (const state of ['pale', 'turning', 'turned'] as const) {
    await render(<Leaf state={state} />);
    const leaf = StyleSheet.flatten(screen.getByTestId(`leaf-${state}`).props.style) as Record<string, unknown>;
    expect(leaf.alignItems).toBe('center');
    expect(leaf.justifyContent).toBe('center');
    if (state === 'pale') continue;
    expect(screen.getAllByTestId('leaf-vein')).toHaveLength(1);
    const vein = StyleSheet.flatten(screen.getByTestId('leaf-vein').props.style) as Record<string, unknown>;
    expect(vein.backgroundColor).toBe('#FFFFFF');
    expect(vein.height).toBe(2);
    expect(vein.width as number).toBeGreaterThanOrEqual(36);
    expect(vein.width as number).toBeLessThanOrEqual(46);
    expect(vein.transform).toEqual([{ rotate: '-45deg' }]);
  }
});
