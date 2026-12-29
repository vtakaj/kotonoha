// The corner radii of the design system (#769 leaves the values to the implementation; spec 189). They keep the corners
// of decision 011, item 8: one radius of 16 for every box, and fully round ends for everything else. The owner chose
// corners of 16 for the Button of #769, not a pill (the PR of spec 189, 2026-12-28).
export const radius = {
  // Every box: card, panel, cell, field, dialog, the hero.
  card: 16,
  // Above half of the tallest thing with round ends (the 96-point disc of 場面で言う): React Native cuts it to a half circle.
  pill: 999,
  // The Button of #769: corners of 16, not fully round (the owner, 2026-12-28).
  button: 16,
};

export type RadiusToken = keyof typeof radius;
