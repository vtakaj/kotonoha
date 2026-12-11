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
});
