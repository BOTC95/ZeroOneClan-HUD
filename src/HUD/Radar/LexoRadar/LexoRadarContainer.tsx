import { Player, Bomb, Grenade, FragOrFireBombOrFlashbandGrenade } from 'csgogsi';
import maps, { loadMaps, mapLoadStatus, normalizeMapName } from './maps';
import { useEffect, useState } from 'react';
import LexoRadar from './LexoRadar';
import { RadarPlayerObject, RadarGrenadeObject } from './interface';
import { EXPLODE_TIME_FRAG, explosionPlaces, extendGrenade, extendPlayer, grenadesStates, playersStates } from './utils';
import { GSI } from '../../../API/HUD';

const DESCALE_ON_ZOOM = true;
interface IProps {
    players: Player[],
    bomb?: Bomb | null,
    player: Player | null,
    grenades: Grenade[]
    size?: number,
    mapName: string
}

GSI.prependListener("data", () => {
    
    const currentGrenades = GSI.current?.grenades || []
    grenadesStates.unshift(currentGrenades);
    grenadesStates.splice(5);

    playersStates.unshift(GSI.current?.players || []);
    playersStates.splice(5);
});

GSI.prependListener("data", data => {
    const { last } = GSI;
    if(!last) return;

    for(const grenade of data.grenades.filter((grenade): grenade is FragOrFireBombOrFlashbandGrenade => grenade.type === "frag")){
        const old = last.grenades.find((oldGrenade): oldGrenade is FragOrFireBombOrFlashbandGrenade => oldGrenade.id === grenade.id);
        if(!old) continue;

        if(grenade.lifetime >= EXPLODE_TIME_FRAG && old.lifetime < EXPLODE_TIME_FRAG){
            explosionPlaces[grenade.id] = grenade.position;
        }
    }
    for(const grenadeId of Object.keys(explosionPlaces)){
        const doesExist = data.grenades.some(grenade => grenade.id === grenadeId);
        if(!doesExist){
            delete explosionPlaces[grenadeId];
        }
    }
});

const LexoRadarContainer = ({ size = 300, mapName: rawMapName, bomb, player, players, grenades }: IProps) => {


    const mapName = normalizeMapName(rawMapName);
    const [, refresh] = useState(0);
    useEffect(() => {
        let active = true;
        const check = () => {
            if (maps[mapName]) { refresh(n => n + 1); return; }
            void loadMaps().then(() => { if (active) refresh(n => n + 1); });
        };
        check();
        const timer = window.setInterval(() => { if (!maps[mapName]) check(); }, 5000);
        return () => { active = false; window.clearInterval(timer); };
    }, [mapName]);
    if (!(mapName in maps)) {
        return <div className="map-container" style={{ width: size, height: size, overflow: "hidden" }}>
            {mapLoadStatus === 'error' ? 'Radar: LHM map API unavailable' : mapLoadStatus === 'loading' ? 'Loading radar…' : `Radar not found: ${mapName}`}
            <div style={{ fontSize: 12 }}>Map: {rawMapName}</div>
        </div>;
    }
    const playersExtended: RadarPlayerObject[] = players.map(pl => extendPlayer({ player: pl, steamId: player?.steamid || null, mapName })).flat().filter((entry): entry is RadarPlayerObject => entry !== null);
    const grenadesExtended =  grenades.map(grenade => extendGrenade({ grenade, side: players.find(player => player.steamid === grenade.owner)?.team.side || 'CT', mapName })).filter(entry => entry !== null).flat() as RadarGrenadeObject[];
    const config = maps[mapName];

    const zooms = config && config.zooms || [];

    const activeZoom = zooms.find(zoom => zoom.threshold(playersExtended.map(pl => pl.player)));

    const reverseZoom = 1/(activeZoom && activeZoom.zoom || 1);
    // s*(1024-s)/2048
    return <div className="map-container" style={{ width: size, height: size, overflow: "hidden" }}>
        <div style={{ width: 1024, height: 1024, transform: `scale(${size / 1024})`, transformOrigin: "top left" }}>
        <LexoRadar
            players={playersExtended}
            grenades={grenadesExtended}
            bomb={bomb}
            mapName={mapName}
            mapConfig={config}
            zoom={activeZoom}
            reverseZoom={DESCALE_ON_ZOOM ? reverseZoom.toFixed(2) : '1'}
        />
        </div>
    </div>;
}

export default LexoRadarContainer;
