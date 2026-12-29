import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { StyleSheet, Text } from 'react-native';
import { styleOf } from './lookHelpers.testutil';
import { MAX_FONT_SCALE } from './textStyles';
import { palette } from './theme';
import { Button, OUTLINE_BUTTON_HEIGHT } from './design-system/components/Button';
import { PracticeMiddle } from './ui';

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

test('every kind of button has corners of 16 and keeps the 2-point border, now in the deep green (spec 127; spec 192)', async () => {
  for (const kind of ['primary', 'secondary', 'outline'] as const) {
    await render(<Button kind={kind} label={kind} onPress={jest.fn()} />);
    expect(styleOf(screen.getByRole('button', { name: kind }))).toMatchObject({ borderRadius: 16, borderWidth: 2, borderColor: palette.accent });
  }
});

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
  expect(iconColour('icon-play')).toBe(palette.onAccent);
  const row = icon.parent as NonNullable<typeof icon.parent>;
  expect(styleOf(row).flexDirection).toBe('row');
  expect(styleOf(row).gap).toBe(8);
  // The icon comes before the label text, in the same row.
  const label = screen.getByText('練習する');
  expect(label.parent).toBe(row);
  const children = row.children as unknown[];
  expect(children.indexOf(icon)).toBeGreaterThanOrEqual(0);
  expect(children.indexOf(icon)).toBeLessThan(children.indexOf(label));

  await screen.unmount();
  await render(<Button kind="outline" label="聞く" icon="play" onPress={jest.fn()} />);
  expect(styleOf(screen.getByText('聞く')).color).toBe(palette.accent);
  expect(iconColour('icon-play')).toBe(palette.accent);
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

describe('a lead before the label', () => {
  test('a lead is a text of its own between the icon and the label, in the look of the label', async () => {
    await render(<Button kind="primary" lead="10問" label="練習する" icon="play" onPress={jest.fn()} />);
    const icon = screen.getByTestId('icon-play', { includeHiddenElements: true });
    const lead = screen.getByText('10問');
    const label = screen.getByText('練習する');
    const row = icon.parent as NonNullable<typeof icon.parent>;
    expect(lead.parent).toBe(row);
    expect(label.parent).toBe(row);
    expect(styleOf(row).flexDirection).toBe('row');
    expect(styleOf(row).gap).toBe(8);
    const children = row.children as unknown[];
    expect(children.indexOf(icon)).toBeLessThan(children.indexOf(lead));
    expect(children.indexOf(lead)).toBeLessThan(children.indexOf(label));
    expect(styleOf(lead)).toEqual(styleOf(label));
    expect(styleOf(lead).fontSize).toBe(18);
    expect(styleOf(lead).color).toBe(palette.onAccent);
    expect(screen.getByRole('button', { name: '10問 練習する' })).toBeTruthy();
  });

  test('without an icon, the lead and the label are in one row; with no lead, nothing is added', async () => {
    await render(<Button kind="secondary" lead="3問" label="練習する" onPress={jest.fn()} />);
    const lead = screen.getByText('3問');
    const label = screen.getByText('練習する');
    const row = lead.parent as NonNullable<typeof lead.parent>;
    expect(label.parent).toBe(row);
    expect(styleOf(row).flexDirection).toBe('row');
    expect(styleOf(row).gap).toBe(8);
    expect((row.children as unknown[]).indexOf(lead)).toBeLessThan((row.children as unknown[]).indexOf(label));

    await screen.unmount();
    await render(<Button kind="primary" label="練習する" onPress={jest.fn()} />);
    expect(allNodes().filter((n) => n.type === 'Text')).toHaveLength(1);
  });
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

// ---- Spec 139: the text of what has a fixed size stops growing at MAX_FONT_SCALE (#508) ----

describe('text that keeps its place at large text sizes (spec 139)', () => {
  test('MAX_FONT_SCALE leaves every standard text size of iOS as it is and stops before the accessibility sizes (spec 139)', () => {
    // React Native on iOS scales text by 1.353 at extra-extra-extra-large, the largest standard size, and by 1.786 at
    // accessibility-medium, the first accessibility size (RCTAccessibilityManager).
    expect(MAX_FONT_SCALE).toBe(1.4);
    expect(MAX_FONT_SCALE).toBeGreaterThanOrEqual(1.353);
    expect(MAX_FONT_SCALE).toBeLessThan(1.786);
  });

  test('the label and the lead of every kind of button stop at MAX_FONT_SCALE, so they stay inside the pill (spec 139)', async () => {
    // MAX_FONT_SCALE, written out so that a missing cap is not read as undefined = undefined.
    const CAP = 1.4;
    for (const kind of ['primary', 'secondary', 'outline'] as const) {
      // #508: 「10問 練習する」 ran off both sides of its button at the largest text size.
      await render(<Button kind={kind} lead="10問" label="練習する" icon="play" onPress={jest.fn()} />);
      const texts = allNodes().filter((n) => n.type === 'Text');
      expect(texts).toHaveLength(2);
      for (const t of texts) expect([kind, t.props.maxFontSizeMultiplier]).toEqual([kind, CAP]);
      await screen.unmount();
      await render(<Button kind={kind} label="練習する" onPress={jest.fn()} />);
      expect(screen.getByText('練習する').props.maxFontSizeMultiplier).toBe(CAP);
      await screen.unmount();
    }
  });
});

// ---- Spec 140: the middle of practice scrolls at large text sizes, so やめる stays on the screen (#576) ----

describe('the middle of practice scrolls (spec 140)', () => {
  test('PracticeMiddle is a vertical scroll view that takes the room left and centres what fits, without a bounce (spec 140)', async () => {
    await render(
      <PracticeMiddle>
        <Text>おはよう</Text>
      </PracticeMiddle>,
    );
    const middle = screen.getByTestId('practice-middle');
    expect(middle.type).toBe('RCTScrollView');
    expect(middle.props.horizontal).toBeFalsy();
    // flex 1 as the plain view had, so the buttons below stay at the bottom; the content grows to the room and is
    // centred as before, and only what is taller than the room scrolls.
    expect(styleOf(middle)).toEqual({ flex: 1 });
    expect(StyleSheet.flatten(middle.props.contentContainerStyle)).toEqual({ flexGrow: 1, justifyContent: 'center', gap: 16 });
    expect(middle.props.alwaysBounceVertical).toBe(false);
    expect(within(middle).getByText('おはよう')).toBeTruthy();
  });
});
