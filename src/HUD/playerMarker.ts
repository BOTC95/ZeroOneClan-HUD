/** The same observer slot is used by the radar and the player card, including slot 0. */
export function observerLabel(slot: unknown): string {
  if (typeof slot === 'number' && Number.isInteger(slot) && slot >= 0) return String(slot);
  if (typeof slot === 'string' && /^\d+$/.test(slot.trim())) return slot.trim();
  return '';
}

export const OBSERVED_MARKER_FACTOR = 1.35;
export function markerMultiplier(observed: boolean): number {
  return observed ? OBSERVED_MARKER_FACTOR : 1;
}

export function isBombCarrier(health: number, weapons: readonly { type?: string; name?: string }[]): boolean {
  return health > 0 && weapons.some(weapon => weapon.type === 'C4' || weapon.name === 'weapon_c4' || weapon.name === 'c4');
}
