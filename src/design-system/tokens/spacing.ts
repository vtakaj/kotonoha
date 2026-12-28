// The spacing scale of the design system (#769 leaves the values to the implementation; spec 189). Steps of 4 points,
// the six spacings the screens use most today, so a screen that takes them keeps its look. A screen may still write a
// spacing off the scale (2, 6, 10, 14 and so on); moving those onto the scale changes the layout and is not done here.
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export type SpacingToken = keyof typeof spacing;
