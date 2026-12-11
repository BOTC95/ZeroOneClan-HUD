import Utility from '../Weapon/Utility';
import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import { Player } from "csgogsi";
import Weapon from "./../Weapon/Weapon";
import Avatar from "./Avatar";
import TeamLogo from "./../MatchBar/TeamLogo";
import "./observed.scss";
import { getCountry } from "./../countries";
import { ArmorHelmet, ArmorFull, HealthFull, Bullets } from './../../assets/Icons';
import { apiUrl } from './../../API';
import { useAction, useConfig } from "../../API/contexts/actions";
import { DEATH_REACTION_MS, startsDeathReaction, showsDeathReaction } from "./deathReaction";
import { healthPercent } from "./healthVisual";
import type { ObservedLife } from "./deathReaction";


const Statistic = React.memo(({ label, value }: { label: string; value: string | number, }) => {
	return (
		<div className="stat">
			<div className="label">{label}</div>
			<div className="value">{value}</div>
		</div>
	);
});

const Observed = ({ player, fallbackAgent }: { player: Player | null; fallbackAgent?: string }) => {
	const [ showCam, setShowCam ] = useState(true);
    const display = useConfig("display_settings");
    const grayHealth = display?.player_health_style !== "classic";
    const steamid = player?.steamid ?? null;
    const alive = !!player && player.state.health > 0;
    const previousLife = useRef<ObservedLife>({ steamid: null, alive: false });
    const [reactionSteamid, setReactionSteamid] = useState<string | null>(null);
    const currentLife: ObservedLife = { steamid, alive };
    // Keep the existing mirror mounted even on the first dead-player frame.
    const deathReaction = showsDeathReaction(previousLife.current, currentLife, reactionSteamid);

    useLayoutEffect(() => {
        const current: ObservedLife = { steamid, alive };
        const start = startsDeathReaction(previousLife.current, current);
        previousLife.current = current;
        if (!start) {
            setReactionSteamid(null);
            return;
        }
        setReactionSteamid(steamid);
        const timer = window.setTimeout(() => setReactionSteamid(null), DEATH_REACTION_MS);
        // Changing spectator target, respawning or unmounting cancels the hold.
        return () => window.clearTimeout(timer);
    }, [steamid, alive]);

	useAction('toggleCams', () => {
		setShowCam(p => !p);
	});

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.altKey && event.code === "KeyC" && !event.repeat) setShowCam(p => !p);
        };
        if (new URLSearchParams(window.location.search).has("cameraDebug")) window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);
	if (!player) return null;
	
	const country = player.country || player.team.country;
	const currentWeapon = player.weapons.filter(weapon => weapon.state === "active")[0];
	const grenades = player.weapons.filter(weapon => weapon.type === "Grenade");
	const { stats } = player;
	const ratio = stats.deaths === 0 ? stats.kills : stats.kills / stats.deaths;
	const countryName = country ? getCountry(country) : null;
	return (
		<div className={`observed ${player.team.side}${deathReaction ? " z133-death-reaction" : ""}${grayHealth ? " z165-hp-mode" : ""}`} style={grayHealth ? {"--z165-lost": `${100-healthPercent(player.state.health)}%`} as React.CSSProperties : undefined}>
			<div className="main_row">
				<Avatar fallbackAgent={fallbackAgent} teamId={player.team.id} url={player.avatar} steamid={player.steamid} height={180} width={320} showCam={showCam && (alive || deathReaction)} slot={player.observer_slot} />
				<TeamLogo team={player.team} height={35} width={35} />
				<div className="username_container">
					<div className="username">{player.name}</div>
					<div className="real_name">{player.realName}</div>
				</div>
				<div className="flag">{countryName ? <img src={`${apiUrl}files/img/flags/${countryName.replace(/ /g, "-")}.png`} alt={countryName} /> : ''}</div>
				<div className="grenade_container">
					{grenades.map(grenade => <React.Fragment key={`${player.steamid}_${grenade.name}_${grenade.ammo_reserve || 1}`}>
						<Utility weapon={grenade.name} active={grenade.state === "active"} />
						{
							grenade.ammo_reserve === 2 ? <Utility weapon={grenade.name} active={grenade.state === "active"} /> : null}
					</React.Fragment>)}
				</div>
			</div>
			<div className="stats_row">
				<div className="health_armor_container">
					<div className="health-icon icon">
						<HealthFull />
					</div>
					<div className="health text">{player.state.health}</div>
					<div className="armor-icon icon">
						{player.state.helmet ? <ArmorHelmet /> : <ArmorFull />}
					</div>
					<div className="health text">{player.state.armor}</div>
				</div>
				<div className="statistics">
					<Statistic label={"K"} value={stats.kills} />
					<Statistic label={"A"} value={stats.assists} />
					<Statistic label={"D"} value={stats.deaths} />
					<Statistic label={"K/D"} value={ratio.toFixed(2)} />
				</div>
				<div className="ammo">
					<div className="ammo_icon_container">
						<Bullets />
					</div>
					<div className="ammo_counter">
						<div className="ammo_clip">{(currentWeapon && currentWeapon.ammo_clip) || "-"}</div>
						<div className="ammo_reserve">/{(currentWeapon && currentWeapon.ammo_reserve) || "-"}</div>
					</div>
				</div>
			</div>
		</div>
	);
}

export default Observed;