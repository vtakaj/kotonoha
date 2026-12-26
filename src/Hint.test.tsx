import { fireEvent, render, screen, within } from '@testing-library/react-native';
import Hint from './Hint';
import { expectTappable, styleOf } from './lookHelpers.testutil';
import { MAX_FONT_SCALE } from './textStyles';
import { fonts, palette, PILL } from './theme';

// The look of a hint itself, apart from the screens that show one (spec 155).
describe('Hint', () => {
  test('閉じる is a pill on the card with the 2-point border, its label soft at 14, on the flat lines and on the bubble (spec 155)', async () => {
    for (const bubble of [false, true]) {
      const onClose = jest.fn();
      await render(<Hint testID="hint" lines={['一行目', '二行目']} bubble={bubble} closeLabel="案内を閉じる" onClose={onClose} />);
      const close = within(screen.getByTestId('hint-box')).getByRole('button', { name: '案内を閉じる' });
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
      await render(<Hint testID="hint" lines={['一行目']} bubble={bubble} closeLabel="案内を閉じる" onClose={jest.fn()} />);
      const box = styleOf(screen.getByTestId('hint-box'));
      expect(box.backgroundColor).toBe(ground);
      // Every border key but the radius: none is set, on any side.
      expect(Object.keys(box).filter((key) => key.startsWith('border') && !key.endsWith('Radius'))).toEqual([]);
      await screen.unmount();
    }
  });

  test('the lines stop growing at MAX_FONT_SCALE, as 閉じる does, and 閉じる is named by closeLabel while it reads 閉じる (spec 159)', async () => {
    for (const bubble of [false, true]) {
      await render(<Hint testID="hint" lines={['一行目', '二行目']} bubble={bubble} closeLabel="吹き出しを閉じる" onClose={jest.fn()} />);
      // #666: at the largest text size the lines took half the screen; they stop where the rest of the app stops.
      const lines = screen.getAllByTestId('hint-line');
      expect(lines).toHaveLength(2);
      for (const line of lines) expect(line.props.maxFontSizeMultiplier).toBe(MAX_FONT_SCALE);
      // #667: the name is the one given, and no button is named 閉じる alone; the word shown stays 閉じる.
      const close = screen.getByRole('button', { name: '吹き出しを閉じる' });
      expect(screen.queryByRole('button', { name: '閉じる' })).toBeNull();
      expect(within(close).getByText('閉じる').props.maxFontSizeMultiplier).toBe(MAX_FONT_SCALE);
      await screen.unmount();
    }
  });
});
