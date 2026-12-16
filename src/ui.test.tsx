import { fireEvent, render, screen } from '@testing-library/react-native';
import { styleOf } from './lookHelpers.testutil';
import { palette } from './theme';
import { Button, OUTLINE_BUTTON_HEIGHT } from './ui';

// react-native-svg turns colours into numbers under Jest; plain views keep the props as written.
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

// Every element of the rendered tree, in tree order.
function allNodes(): Json[] {
  const out: Json[] = [];
  const walk = (n: Json | string | null | undefined) => {
    if (!n || typeof n === 'string') return;
    out.push(n);
    n.children?.forEach(walk);
  };
  [screen.toJSON()].flat().forEach((n) => walk(n as Json));
  return out;
}

// The colour the icon is drawn in, read from the paths or the G inside it.
function iconColour(testID: string): unknown {
  const nodes = allNodes();
  const start = nodes.findIndex((n) => n.props.testID === testID);
  const inside = nodes.slice(start + 1).find((n) => n.props.stroke !== undefined || n.props.fill !== undefined);
  return inside?.props.fill !== undefined && inside.props.fill !== 'none' ? inside.props.fill : inside?.props.stroke;
}

test('the outline height is exported', async () => {
  expect(OUTLINE_BUTTON_HEIGHT).toBe(44);
  await render(<Button kind="outline" label="聞く" onPress={jest.fn()} />);
  expect(styleOf(screen.getByRole('button', { name: '聞く' })).minHeight).toBe(OUTLINE_BUTTON_HEIGHT);
});

test('a button with an icon', async () => {
  await render(<Button kind="primary" label="練習する" icon="play" onPress={jest.fn()} />);
  const icon = screen.getByTestId('icon-play', { includeHiddenElements: true });
  expect(icon.props.width).toBe(20);
  expect(icon.props.height).toBe(20);
  expect(iconColour('icon-play')).toBe(palette.text);
  const row = icon.parent as NonNullable<typeof icon.parent>;
  expect(styleOf(row).flexDirection).toBe('row');
  expect(styleOf(row).gap).toBe(6);
  // The icon comes before the label text, in the same row.
  const label = screen.getByText('練習する');
  expect(label.parent).toBe(row);
  const children = row.children as unknown[];
  expect(children.indexOf(icon)).toBeGreaterThanOrEqual(0);
  expect(children.indexOf(icon)).toBeLessThan(children.indexOf(label));

  await screen.unmount();
  await render(<Button kind="outline" label="聞く" icon="play" onPress={jest.fn()} />);
  expect(styleOf(screen.getByText('聞く')).color).toBe(palette.textSoft);
  expect(iconColour('icon-play')).toBe(palette.textSoft);
});

test('a button without an icon', async () => {
  await render(<Button kind="secondary" label="聞く" onPress={jest.fn()} />);
  expect(allNodes().some((n) => String(n.props.testID ?? '').startsWith('icon-'))).toBe(false);
  expect(screen.getByText('聞く')).toBeTruthy();
});

test('a button without a label holds no text', async () => {
  await render(<Button kind="secondary" icon="plus" accessibilityLabel="足す" onPress={jest.fn()} />);
  expect(screen.getByTestId('icon-plus', { includeHiddenElements: true })).toBeTruthy();
  expect(allNodes().some((n) => n.type === 'Text')).toBe(false);
});

test('a disabled button', async () => {
  const onPress = jest.fn();
  await render(<Button kind="primary" label="言えた" disabled onPress={onPress} />);
  const button = screen.getByRole('button', { name: '言えた' });
  expect(button.props.accessibilityState).toMatchObject({ disabled: true });
  expect(styleOf(button).opacity).toBe(0.35);
  await fireEvent.press(button);
  expect(onPress).not.toHaveBeenCalled();
});

test('a button without disabled', async () => {
  const onPress = jest.fn();
  await render(<Button kind="primary" label="言えた" onPress={onPress} />);
  const button = screen.getByRole('button', { name: '言えた' });
  expect(button.props.accessibilityState?.disabled).toBeFalsy();
  expect(styleOf(button).opacity).toBeUndefined();
  await fireEvent.press(button);
  expect(onPress).toHaveBeenCalledTimes(1);
});
