// The corner radii of the design system (#769 leaves the values to the implementation; spec 189). They keep the corners
// of decision 011, item 8: one radius of 16 for every box, and fully round ends for everything else. #769's buttons
// have "large rounded" corners: the buttons of the app are already fully round, so a button takes the pill.
export const radius = {
  // Every box: card, panel, cell, field, dialog, the hero.
  card: 16,
  // Above half of the tallest thing with round ends (the 96-point disc of 場面で言う): React Native cuts it to a half circle.
  pill: 999,
  button: 999,
};

export type RadiusToken = keyof typeof radius;
