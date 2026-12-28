import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import HomeScenes, { type HomeScene } from './HomeScenes';
import { palette } from './theme';

const styleOf = (node: { props: Record<string, unknown> }) => (StyleSheet.flatten(node.props.style as never) ?? {}) as Record<string, unknown>;
const hidden = { includeHiddenElements: true };
const scene = (id: string, more: Partial<HomeScene> = {}): HomeScene => ({ id, name: id, icon: 'bubble', line: '0 / 4 ステップ', chosen: false, ...more });

describe('the cards of 練習する場面 (spec 180)', () => {
  test('a third scene starts a second row and keeps half the width, with an empty place beside it', async () => {
    await render(<HomeScenes scenes={[scene('a'), scene('b'), scene('c')]} onChoose={() => {}} />);
    const rows = screen.getAllByTestId('home-scenes-row');
    expect(rows).toHaveLength(2);
    expect(rows.map((r) => (r.children as { props: { testID?: string } }[]).map((c) => c.props.testID))).toEqual([
      ['home-scene-a', 'home-scene-b'],
      ['home-scene-c', 'home-scenes-gap'],
    ]);
    expect(styleOf(screen.getByTestId('home-scenes-gap'))).toEqual({ flex: 1 });
  });

  test('with a photo, the picture fills the card, the drawn icon goes, and the name and line sit at the bottom on a band of the ground colour', async () => {
    const photo = { uri: 'scene.jpg' };
    await render(<HomeScenes scenes={[scene('a', { photo }), scene('b')]} onChoose={() => {}} />);
    const image = screen.getByTestId('home-scene-a-photo');
    expect(image.props.source).toEqual(photo);
    expect(styleOf(image)).toMatchObject({ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 });
    expect(screen.queryByTestId('home-scene-a-picture', hidden)).toBeNull();
    expect(styleOf(screen.getByTestId('home-scene-a'))).toMatchObject({ justifyContent: 'flex-end', overflow: 'hidden' });
    expect(styleOf(screen.getByTestId('home-scene-a-body'))).toMatchObject({ backgroundColor: palette.ground });
    // Without a photo: the drawn icon on its disc, and no band.
    expect(screen.queryByTestId('home-scene-b-photo')).toBeNull();
    expect(screen.getByTestId('home-scene-b-picture', hidden)).toBeTruthy();
    expect(styleOf(screen.getByTestId('home-scene-b-body')).backgroundColor).toBeUndefined();
  });
});
