import { fireEvent, render, screen, within } from '@testing-library/react-native';
import Hint from './Hint';
import { expectTappable, styleOf } from './lookHelpers.testutil';
import { fonts, palette, PILL } from './theme';

// The look of a hint itself, apart from the screens that show one (spec 155).
describe('Hint', () => {
  test('閉じる is a pill on the card with the 2-point border, its label soft at 14, on the flat lines and on the bubble (spec 155)', async () => {
    for (const bubble of [false, true]) {
      const onClose = jest.fn();
      await render(<Hint testID="hint" lines={['一行目', '二行目']} bubble={bubble} onClose={onClose} />);
      const close = within(screen.getByTestId('hint-box')).getByRole('button', { name: '閉じる' });
      const style = styleOf(close);
      expectTappable(style);
      expect(style.borderRadius).toBe(PILL);
      expect(style.backgroundColor).toBe(palette.card);
      expect(styleOf(within(close).getByText('閉じる'))).toEqual({ ...fonts.body, color: palette.textSoft, fontSize: 14 });
      await fireEvent.press(close);
      expect(onClose).toHaveBeenCalledTimes(1);
      await screen.unmount();
    }
  });

  test('the flat lines have no border, only the flat ground; the bubble has none either (spec 155)', async () => {
    for (const [bubble, ground] of [
      [false, palette.flat],
      [true, palette.sticker1],
    ] as const) {
      await render(<Hint testID="hint" lines={['一行目']} bubble={bubble} onClose={jest.fn()} />);
      const box = styleOf(screen.getByTestId('hint-box'));
      expect(box.backgroundColor).toBe(ground);
      // Every border key but the radius: none is set, on any side.
      expect(Object.keys(box).filter((key) => key.startsWith('border') && !key.endsWith('Radius'))).toEqual([]);
      await screen.unmount();
    }
  });
});
