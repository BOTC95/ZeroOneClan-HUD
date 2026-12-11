import { Team } from 'csgogsi';


const WinAnnouncement = ({reason, mapOver}: { team: Team; reason: string; mapOver: boolean }) => {
    const kind = mapOver ? 'map' : reason;
    const detail = kind === 'bomb' ? 'BY BOMB EXPLOSION' : kind === 'defuse' ? 'BY DEFUSE' : kind === 'time' ? 'BY TIME' : kind === 'elimination' ? 'BY ELIMINATION' : '';
    return <div className={`z116-win-card z118-${kind}`} role="status">
        <div className="z116-win-icon" aria-hidden="true">
            {kind === 'defuse' ? <svg width="40" height="40" viewBox="0 0 64 64"><circle className="z118-ring" cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="6"/><g className="z118-pliers" fill="currentColor"><path d="M32 12C27 12 27 21 29 23L28 25 24 24 23 27 26 30C26 36 20 46 24 50 27 54 29 48 27 45L31 30H33L37 45C35 48 37 54 40 50 44 46 38 36 38 30L41 27 40 24 36 25 35 23C37 21 37 12 32 12Z"/></g></svg>
            : kind === 'time' ? <svg width="40" height="40" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"><circle cx="32" cy="32" r="25"/><path d="M32 12V32L43 38"/><path className="z118-clockhand" d="M32 32V16" strokeWidth="2"/></svg>
            : kind === 'map' ? <svg width="40" height="40" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round"><path d="M19 6H45V29A13 13 0 0 1 19 29ZM19 12H7V23A12 12 0 0 0 19 35M45 12H57V23A12 12 0 0 1 45 35M32 42V55M18 57H46"/></svg>
            : kind === 'bomb' ? <svg width="40" height="40" viewBox="0 0 64 64" fill="#fff"><path d="M32 2L38 20 55 9 47 28 63 35 44 39 48 58 32 46 15 59 20 40 2 35 18 26 9 9 26 20Z"/></svg> : kind === 'elimination' ? <svg width="40" height="40" viewBox="0 0 64 64" fill="#fff"><path fillRule="evenodd" d="M15 44C0 26 13 7 32 7S64 26 49 44V56H15ZM28 29a6 6 0 1 0-12 0 6 6 0 1 0 12 0ZM48 29a6 6 0 1 0-12 0 6 6 0 1 0 12 0ZM32 35l-5 7h10ZM23 47v9h3v-9Zm8 0v9h3v-9Zm8 0v9h3v-9Z"/></svg> : <svg width="40" height="40" viewBox="0 0 64 64" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"><circle cx="32" cy="32" r="26"/><path d="m19 32 9 10 18-21"/></svg>}
        </div>
        <div className="z116-win-copy"><strong>{mapOver ? 'MAP WON' : 'ROUND WON'}</strong>{detail && <small>{detail}</small>}</div>
    </div>;
};
export default WinAnnouncement;
