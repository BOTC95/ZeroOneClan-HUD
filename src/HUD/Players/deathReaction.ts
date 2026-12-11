export const DEATH_REACTION_MS = 2500;

export type ObservedLife = { steamid: string | null; alive: boolean };

// Only an observed alive -> dead transition of the very same player qualifies.
export function startsDeathReaction(previous: ObservedLife, current: ObservedLife): boolean {
    return current.steamid !== null && previous.steamid === current.steamid && previous.alive && !current.alive;
}

export function showsDeathReaction(previous: ObservedLife, current: ObservedLife, reactionSteamid: string | null): boolean {
    return current.steamid !== null && !current.alive &&
        (reactionSteamid === current.steamid || startsDeathReaction(previous, current));
}
