import { useEffect, useState } from "react";
import "./radar.scss";
import { Match } from "../../API/types";
import { Map, CSGO } from 'csgogsi';
import Radar from './Radar'
import { radarFormat, radarBannerVisible, radarVetoRows, type DisplayTeam, type RadarVetoRow } from "./vetoPresentation";
import { usePauseState } from "../PauseTimeout/PauseOverlay";
import { apiUrl } from "../../API";
import { hudIdentity } from "../../API/HUD";

import { useAction, useConfig, useOnConfigChange } from "../../API/contexts/actions";

interface Props { match: Match | null, map: Map, game: CSGO }

const buildDisplayTeam = (team: unknown, side: string): DisplayTeam => {
    const source = (team && typeof team === 'object' ? team : {}) as Record<string, unknown>;
    const id = typeof source.id === 'string' ? source.id : typeof source._id === 'string' ? source._id : null;
    const logo = typeof source.logo === 'string' ? source.logo : '';
    return {
        id,
        name: typeof source.name === 'string' ? source.name : '',
        shortName: typeof source.short_name === 'string'
            ? source.short_name
            : typeof source.shortName === 'string'
                ? source.shortName
                : typeof source.name === 'string'
                    ? source.name
                    : '',
        side,
        logoUrl: id && logo ? `${apiUrl}api/teams/logo/${id}` : '',
    };
};

const RadarMaps = ({ match, map, game }: Props) => {
    const [ radarSize, setRadarSize ] = useState(366);
    const [ showBig, setShowBig ] = useState(false);
    const branding = useConfig("display_settings");
    const [ logo, setLogo ] = useState<string[]>([]);
    useOnConfigChange("display_settings", data => {
        const value: unknown = data?.radar_banner_image;
        const candidates: string[] = [];
        const add = (v: unknown) => {
            if (typeof v !== "string") return;
            const url = v.trim();
            if (/^(https?:\/\/|data:image\/|blob:|\/|\.\.?\/)/i.test(url)) candidates.push(url);
        };
        add(data?.radar_banner_logo_url);
        add(value);
        if (value && typeof value === "object") {
            const obj = value as Record<string, unknown>;
            for (const key of ["url", "src", "dataUrl", "dataURL", "path", "data"]) add(obj[key]);
        }
        if (value) {
            const name = encodeURIComponent(hudIdentity.name || 'dev');
            const endpoint = `api/huds/${name}/display_settings/radar_banner_image?isDev=${hudIdentity.isDev}&cache=${Date.now()}`;
            candidates.push(`${apiUrl}${endpoint}`, `http://127.0.0.1:1349/${endpoint}`);
        }
        setLogo([...new Set(candidates)]);
    }, []);
    const params = new URLSearchParams(window.location.search);
    const vetoText = String(branding?.radar_veto_text ?? "").trim();
    const [showText,setShowText] = useState(false);
    useEffect(()=>{
        setShowText(false);
        if(!vetoText)return;
        const timer=window.setInterval(()=>setShowText(v=>!v),10000);
        return()=>window.clearInterval(timer);
    },[vetoText]);
    const sources = [...new Set([params.get("radarBannerLogo"), ...logo].filter((v): v is string => !!v?.trim()).map(v => v.trim()))];
    const visibility = branding?.radar_banner_visibility || "always";
    const phase = game.phase_countdowns?.phase;
    const pause = usePauseState(game.phase_countdowns, map);
    const format = radarFormat(match, branding?.scoreboard_match_format);
    const displayTeams: DisplayTeam[] = [buildDisplayTeam(map.team_ct, 'CT'), buildDisplayTeam(map.team_t, 'T')];
    const vetoRows = radarVetoRows(match, map.name, displayTeams, format);
    const showBanner = radarBannerVisible(visibility, phase, game.round?.phase, !!pause);
    const [viewportWidth,setViewportWidth] = useState(window.innerWidth);
    useEffect(()=>{
        const resize=()=>setViewportWidth(window.innerWidth);
        window.addEventListener('resize',resize);
        return()=>window.removeEventListener('resize',resize);
    },[]);
    const size = showBig ? 600 : Math.max(160,Math.round(radarSize*Math.min(1,viewportWidth/1920)));

    useAction('radarBigger', () => {
        setRadarSize(p => Math.min(600, p+10));
    }, []);

    useAction('radarSmaller', () => {
        setRadarSize(p => Math.max(160, p-10));
    }, []);

    useAction('toggleRadarView', () => {
        setShowBig(p => !p);
    }, []);

    return (
        <div id={`radar_maps_container`} className={` ${showBig ? 'preview':''}`} style={{width: size}}>
            <div className="z1c-mapname z14-header"><span className="z14-format-alone">{format}</span></div>
            {(vetoRows.length > 0 || vetoText) && <div className="z168-veto-rotation">
            <div aria-hidden={!!vetoText && showText} className={`z14-veto-strip z14-count-${Math.min(Math.max(vetoRows.length, 1), 5)}${vetoText && showText ? " z168-rotation-off" : ""}`}>
                {vetoRows.map(row => (
                    <div key={row.key} className={`z14-veto-slot${row.active ? " is-active" : ""}${row.finished ? " is-finished" : ""}${row.type === 'decider' ? " is-decider" : ""}`}>
                        {!row.finished && !!row.pickerLogoUrl && <div className="z14-veto-watermark" aria-hidden="true"><img src={row.pickerLogoUrl} alt="" /></div>}
                        <div className="z14-veto-content">
                            <strong className="z14-veto-map">{row.map}</strong>
                            {row.finished ? <FinishedMapWinner key={`${row.winnerId}:${row.winnerLogoUrl}`} row={row} /> : row.status ? <span className="z14-veto-status is-decider">{row.status}</span> : <span className="z14-veto-status is-empty" aria-hidden="true">&nbsp;</span>}
                        </div>
                    </div>
                ))}
            </div>
            {vetoText && <div className={`z168-veto-text${!showText && vetoRows.length ? " z168-rotation-off" : ""}`} aria-hidden={!showText && !!vetoRows.length}>{vetoText}</div>}
            </div>}
            <Radar radarSize={size} game={game} />
            <BannerContent key={JSON.stringify(sources)} sources={sources} visible={showBanner} />
        </div>
    );
}

// Use the winner's identity, never the map picker's logo for a completed map.
const FinishedMapWinner = ({ row }: { row: RadarVetoRow }) => {
    const [failed, setFailed] = useState(false);
    const source = row.winnerLogoUrl || (row.winnerId ? `${apiUrl}api/teams/logo/${encodeURIComponent(row.winnerId)}` : '');
    const description = row.winner ? `Winner: ${row.winner}` : 'Map winner';
    return <span className="z14-veto-winner" title={row.winner ? `${description}${row.score ? ` (${row.score})` : ''}` : row.score || 'Map finished'}>
        {source && !failed ? <img src={source} alt={description} onError={() => setFailed(true)} /> : row.winner ? <span className="z14-veto-winner-fallback">{row.winner}</span> : !row.score ? <span className="z14-veto-winner-fallback">FINISHED</span> : null}
        {row.score && <span className="z14-veto-final-score">{row.score}</span>}
    </span>;
};

export default RadarMaps;

const BannerContent = ({ sources, visible }: { sources: string[], visible: boolean }) => {
    const [index, setIndex] = useState(0);
    const source = sources[index];
    if (!source) return null;
    return <div className={`z1c-banner-collapse${visible ? " is-visible" : ""}`} aria-hidden={!visible}><div className="z1c-banner-clip"><div className="z1c-radar-banner">
        {source && <img key={source} src={source} alt="" onError={() => {
            console.warn("Z1C radar banner: image source failed", index);
            setIndex(i => i + 1);
        }} />}
    </div></div></div>;
};
