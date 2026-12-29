// The eight colour tokens of the design system (#769, Hitokotome Design System v1.0). The palette of src/theme.ts takes
// its colours from here; a role the tokens do not cover keeps its own value there.
export const colors = {
  primary: '#245B43',
  primaryLight: '#E5EFE8',
  background: '#F8F7F2',
  surface: '#FFFFFF',
  accent: '#D9AD62',
  text: '#26342D',
  // 3.43:1 on background and 3.68:1 on surface, under 4.5:1: the owner chose it for the soft text after seeing a sample
  // (#769; spec 191), so that text has a floor of 3:1 and the other text keeps 4.5:1.
  secondaryText: '#7D887F',
  border: '#E8E9E2',
};

export type ColorToken = keyof typeof colors;
