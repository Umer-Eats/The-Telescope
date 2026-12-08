/** Downward subpixel travel with continuous wrapping; horizontal position is untouched. */
export function advanceVertical(y: number, distance: number, height: number): number {
  const span = height + 8;
  return ((y + 4 + distance) % span + span) % span - 4;
}
