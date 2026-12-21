// Helpers shared by the tests that check the look (spec 013). Used only from *.test.tsx files.
import { screen, within } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { fonts, palette, type Palette } from './theme';

export type Style = Record<string, unknown>;

export const styleOf = (element: { props: { style?: unknown } }): Style =>
  (StyleSheet.flatten(element.props.style as never) ?? {}) as Style;

export type ButtonKind = 'primary' | 'secondary' | 'outline';

const KINDS: Record<ButtonKind, { background?: keyof Palette; label: keyof Palette; minHeight: number; edge?: keyof Palette }> = {
  primary: { background: 'accent', label: 'text', minHeight: 56, edge: 'accentEdge' },
  secondary: { background: 'raised', label: 'text', minHeight: 56, edge: 'raisedEdge' },
  outline: { label: 'textSoft', minHeight: 44 },
};

// The button is the host view with the role; its label is the Text inside. Checks the look of its kind.
export function expectButton(name: string, kind: ButtonKind) {
  const spec = KINDS[kind];
  const style = styleOf(screen.getByRole('button', { name }));
  if (spec.background) {
    expect(style.backgroundColor).toBe(palette[spec.background]);
  } else {
    expect([undefined, 'transparent']).toContain(style.backgroundColor);
  }
  expect(Number(style.minHeight)).toBeGreaterThanOrEqual(spec.minHeight);
  expect(Number(style.borderRadius)).toBeGreaterThanOrEqual(Number(style.minHeight) / 2);
  if (spec.edge) {
    expect(style.borderColor).toBe(palette[spec.edge]);
    expect(style.borderWidth).toBe(3);
    expect(style.borderBottomColor).toBe(palette[spec.edge]);
    expect(Number(style.borderBottomWidth)).toBeGreaterThan(0);
  } else {
    expect(style.borderColor).toBe(palette.line);
    expect(style.borderWidth).toBe(2);
  }
  // The name is the texts inside the button joined with a space; each has the colour of the kind.
  const button = screen.getByRole('button', { name });
  const texts = within(button).getAllByText(/./);
  expect(texts.map((t) => [t.props.children].flat().join('')).join(' ')).toBe(name);
  texts.forEach((t) => expect(styleOf(t).color).toBe(palette[spec.label]));
}

type Json = { type: string; props: { style?: unknown }; children?: (Json | string)[] | null };

// Every Text and TextInput of the rendered tree must take its colour from the palette and its typeface from `fonts`.
export function expectEveryTextThemed() {
  const colours = Object.values(palette);
  const faces = [fonts.body, fonts.heavy];
  let count = 0;
  const walk = (n: Json | string | null | undefined) => {
    if (!n || typeof n === 'string') return;
    if (n.type === 'Text' || n.type === 'TextInput') {
      count++;
      const s = styleOf(n);
      expect(colours).toContain(s.color);
      expect(faces).toContain(s.fontFamily);
      expect(s.fontWeight).toBeUndefined();
    }
    n.children?.forEach(walk);
  };
  [screen.toJSON()].flat().forEach((n) => walk(n as Json));
  expect(count).toBeGreaterThan(0);
}

// A text named in the tables "Text colours" and "Typeface".
export function expectText(text: string, colour: keyof Palette, face: 'body' | 'heavy') {
  const s = styleOf(screen.getByText(text));
  expect(s.color).toBe(palette[colour]);
  expect(s.fontFamily).toBe(fonts[face]);
  expect(s.fontWeight).toBeUndefined();
}

// The props of every element under (and including) the one with this testID, found through the rendered tree.
export function propsUnder(testID: string): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  const walk = (n: Json | string | null | undefined, inside: boolean) => {
    if (!n || typeof n === 'string') return;
    const props = n.props as Record<string, unknown>;
    const now = inside || props.testID === testID;
    if (now) out.push(props);
    n.children?.forEach((c) => walk(c, now));
  };
  [screen.toJSON()].flat().forEach((n) => walk(n as Json, false));
  return out;
}

// The background of the outermost view.
export function rootBackground() {
  const root = [screen.toJSON()].flat()[0] as Json;
  return styleOf(root).backgroundColor;
}
