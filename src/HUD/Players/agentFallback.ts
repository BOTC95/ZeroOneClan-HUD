// V16.4: assign unique agent portraits per current side. Sort a copy, not the displayed roster.
export const AGENT_IDS = {"CT": ["ct-buckshot", "ct-mccoy", "ct-farlow", "ct-kask", "ct-chemhaz"], "T": ["t-darryl", "t-rezan", "t-voltzmann", "t-kev", "t-number-k"]} as const;
type AgentPlayer = { steamid: string; observer_slot?: number | string | null; team: { side: string } };
export function assignAgents(players: readonly AgentPlayer[]): Record<string, string> {
  const result: Record<string, string> = {};
  const slot = (p: AgentPlayer) => p.observer_slot == null || p.observer_slot === '' || !Number.isFinite(Number(p.observer_slot)) ? Infinity : Number(p.observer_slot);
  for (const side of ['CT','T'] as const) {
    const roster = players.filter(p => p.team.side === side).sort((a,b) => slot(a) - slot(b) || a.steamid.localeCompare(b.steamid));
    roster.forEach((p,i) => { result[p.steamid] = `agents/${AGENT_IDS[side][i % 5]}.png`; });
  }
  return result;
}
export function avatarSources(photo: string | null, agent: string | undefined, logo: string | undefined, mode: string | undefined): string[] {
  const candidates = mode === 'always' ? [logo, photo, agent] : mode === 'team_logo_if_missing' ? [photo, logo, agent] : [photo, agent, logo];
  return [...new Set(candidates.filter((x): x is string => typeof x === 'string' && !!x.trim()))];
}
