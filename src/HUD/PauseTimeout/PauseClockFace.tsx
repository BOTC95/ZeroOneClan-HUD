import type { PauseKind } from './pauseState';
import './pauseClockFace.css';

/** Two persistent faces: countdown updates do not restart the flip or pulse. */
export default function PauseClockFace({time, kind}: {time: string; kind: PauseKind | null}) {
  const paused = kind !== null;
  const technical = kind === 'technical';
  const label = kind === 'tactical' ? 'Tactical timeout' : technical ? 'Technical pause' : 'Match paused';
  return <span className="z1661-clock" data-paused={paused ? 'true' : 'false'}>
    <span className="z1661-clock-rotor">
      <span className="z1661-clock-face z1661-clock-live" aria-hidden={paused}>{time}</span>
      <span className="z1661-clock-face z1661-clock-pause" aria-hidden={!paused}>
        <span className={`z1661-pause-symbol ${technical ? 'dots' : 'bars'}`} role="img" aria-label={label}>
          <i/><i/>{technical && <i/>}
        </span>
      </span>
    </span>
  </span>;
}
