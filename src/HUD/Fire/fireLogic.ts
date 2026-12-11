export type FireStyle = "pixel" | "off";

export function resolveFireStyle(value: unknown): FireStyle {
  return value === "off" ? "off" : "pixel";
}

export function playerFire(kills: number, style: FireStyle, preview = false): boolean {
  return style !== 'off' && (preview || (Number.isFinite(kills) && kills >= 3));
}

export function teamFire(streak: number, style: FireStyle, preview = false): boolean {
  return style !== 'off' && (preview || (Number.isFinite(streak) && streak >= 6));
}
