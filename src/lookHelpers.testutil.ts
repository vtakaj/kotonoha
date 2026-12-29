// Helpers shared by the tests that check the look (spec 013). Used only from *.test.tsx files.
import { screen, within } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { fonts, palette, PILL, type Palette } from './theme';

export type Style = Record<string, unknown>;

export const styleOf = (element: { props: { style?: unknown } }): Style =>
  (StyleSheet.flatten(element.props.style as never) ?? {}) as Style;

export type ButtonKind = 'primary' | 'secondary' | 'outline';

// The Button of the design system (spec 192): the face and the label of each kind.
const KINDS: Record<ButtonKind, { background: keyof Palette; label: keyof Palette; minHeight: number }> = {
  primary: { background: 'accent', label: 'onAccent', minHeight: 56 },
  secondary: { background: 'card', label: 'accent', minHeight: 56 },
  outline: { background: 'card', label: 'accent', minHeight: 44 },
};

const SIDE_WIDTHS = ['borderTopWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderRightWidth', 'borderStartWidth', 'borderEndWidth'];
const SIDE_COLOURS = ['borderTopColor', 'borderBottomColor', 'borderLeftColor', 'borderRightColor', 'borderStartColor', 'borderEndColor'];
const SHADOWS = ['shadowColor', 'shadowOffset', 'shadowOpacity', 'shadowRadius', 'elevation', 'boxShadow'];

// The one look of what can be tapped (spec 093): the same 2-point border in the text colour on every side, no edge below, no shadow.
// The values are written out here on purpose, so that a change of the shared style is noticed.
export function expectTappable(style: Style) {
  expect(style.borderWidth).toBe(2);
  expect(style.borderColor).toBe(palette.text);
  [...SIDE_WIDTHS, ...SIDE_COLOURS, ...SHADOWS].forEach((key) => expect(style[key]).toBeUndefined());
}

// The look of a Button of the design system (spec 192): corners of 16, the same 2-point border in the deep green on
// every side, no edge on one side, no shadow, and the deep green face (primary, so the border does not show) or the
// white face (secondary and outline). The values are written out here on purpose, so that a change of the button is noticed.
export function isButtonLook(style: Style) {
  return (
    style.borderRadius === 16 &&
    style.borderWidth === 2 &&
    style.borderColor === palette.accent &&
    (style.backgroundColor === palette.accent || style.backgroundColor === palette.card) &&
    [...SIDE_WIDTHS, ...SIDE_COLOURS, ...SHADOWS].every((key) => style[key] === undefined)
  );
}

// The button is the host view with the role; its label is the Text inside. Checks the look of its kind.
export function expectButton(name: string, kind: ButtonKind) {
  const spec = KINDS[kind];
  const style = styleOf(screen.getByRole('button', { name }));
  expect(style.backgroundColor).toBe(palette[spec.background]);
  expect(Number(style.minHeight)).toBe(spec.minHeight);
  expect(isButtonLook(style)).toBe(true);
  // The name is the texts inside the button joined with a space; each has the colour of the kind.
  const button = screen.getByRole('button', { name });
  const texts = within(button).getAllByText(/./);
  expect(texts.map((t) => [t.props.children].flat().join('')).join(' ')).toBe(name);
  texts.forEach((t) => expect(styleOf(t).color).toBe(palette[spec.label]));
}

type Json = { type: string; props: { style?: unknown }; children?: (Json | string)[] | null };

type Node = { json: Json; style: Style; parent: Node | null; kids: Node[]; role: boolean };

const ROLES = ['button', 'radio', 'checkbox', 'switch', 'tab'];

// What the owner's rule says of the screen now shown (spec 093). Returns how many elements with a role there are, and
// fails when there is none, so that a screen with nothing to tap is not passed by mistake.
export function expectOneFlatLook(): number {
  const all: Node[] = [];
  const build = (n: Json | string | null | undefined, parent: Node | null) => {
    if (!n || typeof n === 'string') return;
    const props = n.props as Record<string, unknown>;
    const node: Node = {
      json: n,
      style: styleOf(n),
      parent,
      kids: [],
      role: ROLES.includes(String(props.accessibilityRole ?? props.role ?? '')),
    };
    all.push(node);
    parent?.kids.push(node);
    n.children?.forEach((c) => build(c, node));
  };
  [screen.toJSON()].flat().forEach((n) => build(n as Json, null));

  const ancestors = (n: Node): Node[] => (n.parent ? [n.parent, ...ancestors(n.parent)] : []);
  const descendants = (n: Node): Node[] => n.kids.flatMap((k) => [k, ...descendants(k)]);
  const aroundRole = (n: Node) => n.role || ancestors(n).some((a) => a.role) || descendants(n).some((d) => d.role);
  const idOf = (n: Node) => String((n.json.props as Record<string, unknown>).testID ?? '');
  const hasFace = (s: Style) => s.backgroundColor !== undefined && s.backgroundColor !== 'transparent';
  const shownFaces = [palette.card, palette.raised, palette.flat, palette.ground];
  const isTappable = (s: Style) =>
    s.borderWidth === 2 && s.borderColor === palette.text && [...SIDE_WIDTHS, ...SIDE_COLOURS, ...SHADOWS].every((k) => s[k] === undefined);

  all.forEach((n) => {
    const s = n.style;
    const id = idOf(n);
    const label = `${n.json.type}${id ? `#${id}` : ''}`;
    // No shadow, no edge on one side (the top line of the tab bar is the one exception), no white border.
    SHADOWS.forEach((k) => expect([label, k, s[k]]).toEqual([label, k, undefined]));
    SIDE_WIDTHS.forEach((k) => {
      if (id === 'tabbar' && k === 'borderTopWidth') return;
      expect([label, k, s[k]]).toEqual([label, k, undefined]);
    });
    [s.borderColor, ...SIDE_COLOURS.map((k) => s[k])].forEach((c) => expect([label, c]).not.toEqual([label, palette.card]));

    const isField = n.json.type === 'TextInput';
    const isDay = id === 'dash-day';
    // What has a role and a face has the look of what can be tapped, or the look of a Button of the design system
    // (spec 192); the day cells keep their own frame.
    if (n.role && hasFace(s) && !isDay) expect([label, isTappable(s) || isButtonLook(s)]).toEqual([label, true]);
    // A border in the text colour is only on, inside or around something with a role, or on a field.
    const bordered = Number(s.borderWidth ?? 0) > 0 && s.borderColor === palette.text;
    if (bordered && !isField && id !== 'month-key-swatch') expect([label, aroundRole(n)]).toEqual([label, true]);
    // A card or panel that is not tapped itself is white, flat or on the ground, unless it holds what is tapped and has the border of it.
    // A card or panel is a box (spec 127: RADIUS); what is fully round (PILL: a tag, a badge) is not one.
    if (!n.role && hasFace(s) && Number(s.borderRadius ?? 0) >= 14 && s.borderRadius !== PILL && !shownFaces.includes(s.backgroundColor as string)) {
      expect([label, isTappable(s) && aroundRole(n)]).toEqual([label, true]);
    }
  });

  const roles = all.filter((n) => n.role).length;
  expect(roles).toBeGreaterThan(0);
  return roles;
}

// Every Text and TextInput of the rendered tree must take its colour from the palette and its font and weight, together, from `fonts` (spec 190).
export function expectEveryTextThemed() {
  const colours = Object.values(palette);
  const faces = Object.values(fonts).map((f) => `${f.fontFamily} ${f.fontWeight}`);
  let count = 0;
  const walk = (n: Json | string | null | undefined) => {
    if (!n || typeof n === 'string') return;
    if (n.type === 'Text' || n.type === 'TextInput') {
      count++;
      const s = styleOf(n);
      expect(colours).toContain(s.color);
      expect(faces).toContain(`${s.fontFamily} ${s.fontWeight}`);
    }
    n.children?.forEach(walk);
  };
  [screen.toJSON()].flat().forEach((n) => walk(n as Json));
  expect(count).toBeGreaterThan(0);
}

// A text named in the tables "Text colours" and "Typeface".
export function expectText(text: string, colour: keyof Palette, face: keyof typeof fonts) {
  const s = styleOf(screen.getByText(text));
  expect(s.color).toBe(palette[colour]);
  expect(s.fontWeight).toBe(fonts[face].fontWeight);
  expect(s.fontFamily).toBe(fonts[face].fontFamily);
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

// A node of the tree as `screen` gives it: what placeIn reads.
export type TreeNode = { parent: TreeNode | null; children: unknown[] };

// The place, in the column of the screen, of the child that holds a node.
export function placeIn(column: TreeNode, node: unknown): number {
  let n = node as TreeNode;
  while (n.parent && n.parent !== column) n = n.parent;
  expect(n.parent).toBe(column);
  return column.children.indexOf(n);
}
