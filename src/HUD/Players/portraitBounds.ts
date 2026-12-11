export type PortraitBounds = { x: number; y: number; width: number; height: number };

/** Ignore almost invisible alpha pixels; return the visible image rectangle. */
export function portraitBounds(data: Uint8ClampedArray, width: number, height: number): PortraitBounds | null {
  if (width <= 0 || height <= 0 || data.length < width * height * 4) return null;
  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] < 24) continue;
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
  }
  if (right < left || bottom < top) return null;
  // Preserve a pixel of antialiasing around the subject.
  left = Math.max(0, left - 1); top = Math.max(0, top - 1);
  right = Math.min(width - 1, right + 1); bottom = Math.min(height - 1, bottom + 1);
  return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}
