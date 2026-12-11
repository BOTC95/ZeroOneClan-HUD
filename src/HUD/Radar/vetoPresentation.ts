import type { Match } from '../../API/types';

export type DisplayTeam = {
  id?: string | null;
  name?: string | null;
  shortName?: string | null;
  side?: string;
  logoUrl?: string | null;
};

export type RadarVetoRow = {
  key: string;
  map: string;
  active: boolean;
  pick: string;
  winner: string;
  score: string;
  winnerSide: string;
  winnerId: string;
  winnerLogoUrl: string;
  finished: boolean;
  type: 'pick' | 'decider';
  pickerLogoUrl: string;
  pickerName: string;
  status: string;
};

export function mapKey(name: string): string {
  return name.trim().replace(/\\/g, '/').split('/').pop()!.toLowerCase().replace(/^de_/, '').replace(/\.bsp$/, '');
}

export function radarFormat(match: Match | null, override?: string | null): string {
  const value = String(override && override !== 'auto' ? override : match?.matchType || 'bo1').toLowerCase();
  return /^bo[1235]$/.test(value) ? value.toUpperCase() : 'BO1';
}

export function radarFreeze(phase: string | null | undefined, roundPhase?: string): boolean {
  return phase ? phase === 'freezetime' : roundPhase === 'freezetime';
}

/** Preserve the saved "freezetime" setting while including detected pauses. */
export function radarBannerVisible(visibility: string, phase: string | null | undefined, roundPhase: string | undefined, isPaused: boolean): boolean {
  return visibility !== 'disabled' && (visibility !== 'freezetime' || isPaused || radarFreeze(phase, roundPhase));
}

function getDisplayTeam(id: string | undefined, teams: DisplayTeam[]) {
  return id ? teams.find(team => team.id === id) : undefined;
}

function teamName(id: string | undefined, teams: DisplayTeam[]): string {
  return getDisplayTeam(id, teams)?.name?.trim() || '';
}

// A winner is authoritative only after the map has ended. Never infer it from a live score.
function completedWinner(veto: Match['vetos'][number], teams: DisplayTeam[], match: Match): string {
  if (veto.winner) return veto.winner;
  if (!veto.mapEnd || !veto.score) return '';
  const ids = new Set([match.left?.id, match.right?.id, ...teams.map(team => team.id)].filter(Boolean));
  const entries = Object.entries(veto.score).filter(([id, n]) => ids.has(id) && typeof n === 'number' && Number.isFinite(n) && n >= 0);
  if (entries.length !== 2 || entries[0][1] === entries[1][1]) return '';
  return entries[0][1] > entries[1][1] ? entries[0][0] : entries[1][0];
}

function mapStatus(vetoType: 'pick' | 'decider', finished: boolean): string {
  return !finished && vetoType === 'decider' ? 'DECIDER' : '';
}

export function radarVetoRows(match: Match | null, currentMap: string, teams: DisplayTeam[], format: string = 'BO1'): RadarVetoRow[] {
  const current = mapKey(currentMap);
  if (!match || !Array.isArray(match.vetos)) {
    return current ? [{
      key: `fallback-${current}`,
      map: current.toUpperCase(),
      active: true,
      pick: '',
      winner: '',
      score: '',
      winnerSide: '',
      winnerId: '',
      winnerLogoUrl: '',
      finished: false,
      type: format === 'BO1' ? 'decider' : 'pick',
      pickerLogoUrl: '',
      pickerName: '',
      status: format === 'BO1' ? 'DECIDER' : '',
    }] : [];
  }

  const rows = match.vetos.flatMap((veto, index) => {
    if (!veto.mapName || (veto.type !== 'pick' && veto.type !== 'decider')) return [];
    const map = mapKey(veto.mapName);
    if (!map) return [];

    const finished = !!(veto.mapEnd || veto.winner);
    const active = map === current && !finished;
    const winnerId = finished ? completedWinner(veto, teams, match) : '';
    let score = '';

    if (finished && veto.score) {
      const scores = Object.values(veto.score).filter(n => typeof n === 'number' && Number.isFinite(n) && n >= 0);
      const winnerScore = winnerId ? veto.score[winnerId] : undefined;
      const opponent = winnerId
        ? Object.entries(veto.score).filter(([id, n]) => id !== winnerId && Number.isFinite(n) && n >= 0)
        : [];
      if (typeof winnerScore === 'number' && Number.isFinite(winnerScore) && winnerScore >= 0 && opponent.length === 1) {
        score = `${winnerScore}–${opponent[0][1]}`;
      } else if (scores.length === 2) {
        score = scores.sort((a, b) => b - a).join('–');
      }
    }

    const picker = getDisplayTeam(veto.teamId, teams);
    const winnerTeam = getDisplayTeam(winnerId, teams);
    const winner = teamName(winnerId, teams);
    const winnerSide = winnerTeam?.side || '';
    const winnerLogoUrl = winnerTeam?.logoUrl?.trim() || '';

    return [{
      key: `${index}-${map}`,
      map: map.toUpperCase(),
      active,
      pick: veto.type === 'decider' ? 'DECIDER' : picker?.name?.trim() ? `${picker.name.trim()} PICK` : 'PICK NOT AVAILABLE',
      winner,
      score,
      winnerSide,
      winnerId,
      winnerLogoUrl,
      finished,
      type: veto.type,
      pickerLogoUrl: picker?.logoUrl?.trim() || '',
      pickerName: picker?.shortName?.trim() || picker?.name?.trim() || '',
      status: mapStatus(veto.type, finished),
    } satisfies RadarVetoRow];
  });

  if (rows.length > 0) return rows;

  return current ? [{
    key: `fallback-${current}`,
    map: current.toUpperCase(),
    active: true,
    pick: '',
    winner: '',
    score: '',
    winnerSide: '',
      winnerId: '',
      winnerLogoUrl: '',
    finished: false,
    type: format === 'BO1' ? 'decider' : 'pick',
    pickerLogoUrl: '',
    pickerName: '',
    status: format === 'BO1' ? 'DECIDER' : '',
  }] : [];
}
