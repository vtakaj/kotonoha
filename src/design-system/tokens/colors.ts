// The eight light colour tokens of the design system v2, Calm Professional (#847, palette A Calm Blue; spec 213), in
// place of the greens, off-white and gold of v1.0 (#769). The palette of src/theme.ts takes its colours from here; a
// role the tokens do not cover keeps its own value there. The dark tokens of #847 are a later spec.
export const colors = {
  primary: '#1D4ED8',
  primaryLight: '#EFF6FF',
  background: '#FFFFFF',
  surface: '#F8FAFC',
  text: '#0F172A',
  // 4.76:1 on background and 4.55:1 on surface: small text reads at 4.5:1 or more (spec 213; it was 3.43:1 in v1.0).
  secondaryText: '#64748B',
  border: '#E2E8F0',
  // Only the small mark of what is done, never a fill (#847).
  success: '#15803D',
};

export type ColorToken = keyof typeof colors;
