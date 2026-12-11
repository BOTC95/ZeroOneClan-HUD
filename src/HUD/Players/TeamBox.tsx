import Player from './Player'
import * as I from 'csgogsi';
import './players.scss';
import { useConfig } from '../../API/contexts/actions';

interface Props {
  players: I.Player[],
  team: I.Team,
  side: 'right' | 'left',
  current: I.Player | null,
  agents: Record<string,string>,
}
const TeamBox = ({players, team, side, current, agents}: Props) => {
  const display = useConfig("display_settings");
  return (
    <div className={`z1c-teamcards ${team.side} ${side}`}>
      {players.map((player, index) => <Player
        key={player.steamid}
        player={player}
        fallbackAgent={agents[player.steamid]}
        roundKills={Number(player.state.round_kills) || 0}
        previewFire={display?.fire_effect_test === "preview" && side === "left" && index === 0}
        isObserved={!!(current && current.steamid === player.steamid)}
      />)}
    </div>
  );
}
export default TeamBox;