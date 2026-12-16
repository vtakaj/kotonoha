import { fireEvent, render, screen } from '@testing-library/react-native';
import { styleOf } from './lookHelpers.testutil';
import { Button, OUTLINE_BUTTON_HEIGHT } from './ui';

test('the outline height is exported', async () => {
  expect(OUTLINE_BUTTON_HEIGHT).toBe(44);
  await render(<Button kind="outline" label="聞く" onPress={jest.fn()} />);
  expect(styleOf(screen.getByRole('button', { name: '聞く' })).minHeight).toBe(OUTLINE_BUTTON_HEIGHT);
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
