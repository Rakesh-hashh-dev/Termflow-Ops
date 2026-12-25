// Shared by the panels and the camera: where the panels leave room for the campus.
// Keep these in step with the media queries in styles.css.
//   side   laptops: a 340 pixel panel on the left
//   sheet  upright phones and tablets: a panel over about the bottom half of the screen (Rig.jsx reads its real edge)
//   short  phones held sideways, zoomed laptops: a panel on the left, at most half the width
export const layoutOf = (width, height) => (height <= 480 && width > height ? 'short' : width <= 820 ? 'sheet' : 'side');

// In pixels. An open building card on the right takes its share when there is room for both.
// On laptops the time slider of the full day runs along the bottom.
export function freeArea(width, height, cardOpen, bar = false) {
  const layout = layoutOf(width, height);
  if (layout === 'sheet') return { left: 0, right: width, top: 56, bottom: height * 0.48 };
  if (layout === 'short') return { left: Math.min(340, width / 2) + 12, right: width - 8, top: 56, bottom: height - 8 };
  return { left: 376, right: width - 16 - (cardOpen && width >= 1180 ? 316 : 0), top: 76, bottom: height - (bar ? 104 : 20) };
}
