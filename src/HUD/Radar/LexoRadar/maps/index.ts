import mirageImage from "./legacy/mirage.png";
import cacheImage from "./legacy/cache.png";
import dust2Image from "./legacy/dust2.png";
import infernoImage from "./legacy/inferno.png";
import trainImage from "./legacy/train.png";
import overpassImage from "./legacy/overpass.png";
import nukeImage from "./legacy/nuke.png";
import vertigoImage from "./legacy/vertigo.png";
import anubisImage from "./legacy/anubis.png";
import ancientImage from "./legacy/ancient.png";
import { Player } from "csgogsi";
import api, { apiUrl } from "../../../../API";
import { GameMapRadar } from "../../../../API/types";

export type ZoomAreas = {
    threshold: (players: Player[]) => boolean;
    origin: number[];
    zoom: number;
};

export interface ScaleConfig {
    origin: {
        x: number;
        y: number;
    };
    pxPerUX: number;
    pxPerUY: number;
    originHeight?: number;
}

type RadarFile = string;
interface SingleLayer {
    config: ScaleConfig;
    file: RadarFile;
    zooms?: ZoomAreas[];
}

interface DoubleLayer {
    configs: {
        id: string;
        config: ScaleConfig;
        isVisible: (height: number) => boolean;
    }[];
    file: RadarFile;
    zooms?: ZoomAreas[];
}

export type MapConfig = SingleLayer | DoubleLayer;

// Bundled maps and calibration from the supplied working Lexogrine 1.0.2 HUD.
const maps: { [key: string]: MapConfig } = {
    de_mirage: {config:{origin:{x:645.7196725473384,y:340.2921393569175},pxPerUX:.20118507589946494,pxPerUY:-.20138282875746794,originHeight:-170},file:mirageImage},
    de_cache: {config:{origin:{x:361.7243823603619,y:579.553558767951},pxPerUX:.1830927328891829,pxPerUY:-.17650705879909936},file:cacheImage},
    de_dust2: {config:{origin:{x:563.1339320329055,y:736.9535330430065},pxPerUX:.2278315639654376,pxPerUY:-.22776482548619972},file:dust2Image},
    de_inferno: {config:{origin:{x:426.51386123945593,y:790.7266981544722},pxPerUX:.2041685571162696,pxPerUY:-.20465735943851654},file:infernoImage},
    de_train: {config:{origin:{x:527.365542903922,y:511.81469648562296},pxPerUX:.21532584158170223,pxPerUY:-.21299254526091588},file:trainImage},
    de_overpass: {config:{origin:{x:927.3988878244819,y:343.8221009185496},pxPerUX:.1923720959212443,pxPerUY:-.19427507725530338},file:overpassImage},
    de_nuke: {configs:[{id:"high",config:{origin:{x:473.1284773048749,y:165.7329003801045},pxPerUX:.14376095926926907,pxPerUY:-.14736670935219626},isVisible:(height: number) => height>=-450},{id:"low",config:{origin:{x:473.66746071612374,y:638.302101754172},pxPerUX:.1436068746398272,pxPerUY:-.14533406508526941},isVisible:(height: number) => height<-450}],file:nukeImage},
    de_vertigo: {configs:[{id:"high",config:{origin:{x:784.4793452283254,y:255.42597837029027},pxPerUX:.19856123172015677,pxPerUY:-.19820052722907044},isVisible:(height: number) => height>=11700},{id:"low",config:{origin:{x:780.5145858437052,y:695.4259783702903},pxPerUX:.1989615567841087,pxPerUY:-.19820052722907044},isVisible:(height: number) => height<11700}],zooms: [{ threshold: (players: Player[]) => { const alive = players.filter(p => p.state.health); return alive.length > 0 && alive.every(p => p.position[2] < 11700); }, origin: [472,1130], zoom: 2 }, { threshold: (players: Player[]) => { const alive = players.filter(p => p.state.health); return alive.length > 0 && alive.every(p => p.position[2] >= 11700); }, origin: [528,15], zoom: 1.75 }],file:vertigoImage},
    de_anubis: {config:{origin:{x:536.3392873296655,y:638.0789844851904},pxPerUX:.1907910426894958,pxPerUY:-.18993888105312648},file:anubisImage},
    de_ancient: {config:{origin:{x:583.2590342775677,y:428.92222042149115},pxPerUX:.1983512056034216,pxPerUY:-.20108163914549304},file:ancientImage},
};

export const normalizeMapName = (name: string) => {
    const base = name.trim().toLowerCase().replace(/\\/g, '/').split('/').pop() || '';
    const clean = base.replace(/\.(vpk|bsp|vmap|dem)$/i, '');
    return clean.startsWith('de_') ? clean : `de_${clean}` in maps ? `de_${clean}` : clean;
};
export let mapLoadStatus: 'loading' | 'ready' | 'error' = 'loading';
let pending: Promise<void> | null = null;
export function loadMaps(): Promise<void> {
    if (pending) return pending;
    pending = api.maps.get().then((newMaps) => {
        if (!Array.isArray(newMaps)) throw new Error('Invalid LHM map response');
        newMaps.forEach((map) => {
            if (!Array.isArray(map.radars) || maps[normalizeMapName(map.lhmId)]) return;
            const mainRadar: GameMapRadar | null =
                map.radars.find((radar) => radar.lhmId === "default") ||
                map.radars[0] ||
                null;
            const hasMultipleRadars = map.radars.length > 1;
            if (!mainRadar) return;

            if (!hasMultipleRadars) {
                maps[normalizeMapName(map.lhmId)] = {
                    config: {
                        origin: {
                            x: mainRadar.originX || 0,
                            y: mainRadar.originY || 0,
                        },
                        pxPerUX: mainRadar.pxPerUX || 0,
                        pxPerUY: mainRadar.pxPerUY || 0,
                    },
                    file: `${apiUrl}api/game-maps/cs2/image/${map.lhmId}/radar`,
                };
            } else {
                maps[normalizeMapName(map.lhmId)] = {
                    configs: map.radars.map((m: any) => ({
                        id: m.lhmId,
                        config: {
                            origin: {
                                x: m.originX || 0,
                                y: m.originY || 0,
                            },
                            pxPerUX: m.pxPerUX || 0,
                            pxPerUY: m.pxPerUY || 0,
                        },
                        isVisible: (height: number) =>
                            (m.visibleUnderHeight !== null
                                ? m.visibleUnderHeight < height
                                : true) &&
                            (m.visibleOverHeight !== null
                                ? m.visibleOverHeight > height
                                : true),
                    })),
                    file: `${apiUrl}api/game-maps/cs2/image/${map.lhmId}/radar`,
                };
            }

            if (map.lhmId === "de_vertigo") {
                maps[normalizeMapName(map.lhmId)].zooms = [
                    {
                        threshold: (players: Player[]) => {
                            const alivePlayers = players.filter(
                                (player) => player.state.health
                            );
                            return (
                                alivePlayers.length > 0 &&
                                alivePlayers.every((player) => player.position[2] < 11700)
                            );
                        },
                        origin: [472, 1130],
                        zoom: 2,
                    },
                    {
                        threshold: (players: Player[]) => {
                            const alivePlayers = players.filter(
                                (player) => player.state.health
                            );
                            return (
                                alivePlayers.length > 0 &&
                                players
                                    .filter((player) => player.state.health)
                                    .every((player) => player.position[2] >= 11700)
                            );
                        },
                        origin: [528, 15],
                        zoom: 1.75,
                    },
                ];
            }
        });
        mapLoadStatus = 'ready';
    }).catch((error) => {
        mapLoadStatus = 'error';
        console.warn('Z1C radar: map API failed', error);
    }).finally(() => { pending = null; });
    return pending;
}
// Local maps are available immediately; only request API for unknown maps.

export default maps;
