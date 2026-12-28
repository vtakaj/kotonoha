// The eight colour tokens of the design system (#769, Hitokotome Design System v1.0). The palette of src/theme.ts takes
// its colours from here; a role the tokens do not cover keeps its own value there.
export const colors = {
  primary: '#245B43',
  primaryLight: '#E5EFE8',
  background: '#F8F7F2',
  surface: '#FFFFFF',
  accent: '#D9AD62',
  text: '#26342D',
  // 3.43:1 on background and 3.68:1 on surface: under 4.5:1, so only for large text (24 or more, or 19 or more in bold)
  // and for icons and marks, never for small text (spec 188).
  secondaryText: '#7D887F',
  border: '#E8E9E2',
};

export type ColorToken = keyof typeof colors;
