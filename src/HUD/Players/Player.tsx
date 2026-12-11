import Utility from '../Weapon/Utility';
import * as I from "csgogsi";
import Weapon from "./../Weapon/Weapon";
import Avatar from "./Avatar";
import Armor from "./../Indicators/Armor";
import Bomb from "./../Indicators/Bomb";
import Defuse from "./../Indicators/Defuse";
import React from "react";
import FitName from "./FitName";
import { healthPercent } from "./healthVisual";
import { observerLabel } from "../playerMarker";
import { useConfig } from "../../API/contexts/actions";
import FireLayer from "../Fire/FireLayer";
import { resolveFireStyle, playerFire } from "../Fire/fireLogic";

interface IProps {
  player: I.Player,
  isObserved: boolean,
  roundKills: number,
  previewFire: boolean,
  fallbackAgent?: string,
}

const compareWeapon = (weaponOne: I.WeaponRaw, weaponTwo: I.WeaponRaw) => {
  if (weaponOne.name === weaponTwo.name &&
    weaponOne.paintkit === weaponTwo.paintkit &&
    weaponOne.type === weaponTwo.type &&
    weaponOne.ammo_clip === weaponTwo.ammo_clip &&
    weaponOne.ammo_clip_max === weaponTwo.ammo_clip_max &&
    weaponOne.ammo_reserve === weaponTwo.ammo_reserve &&
    weaponOne.state === weaponTwo.state
  ) return true;

  return false;
}

const compareWeapons = (weaponsObjectOne: I.Weapon[], weaponsObjectTwo: I.Weapon[]) => {
  const weaponsOne = [...weaponsObjectOne].sort((a, b) => a.name.localeCompare(b.name))
  const weaponsTwo = [...weaponsObjectTwo].sort((a, b) => a.name.localeCompare(b.name))

  if (weaponsOne.length !== weaponsTwo.length) return false;

  return weaponsOne.every((weapon, i) => compareWeapon(weapon, weaponsTwo[i]));
}

const arePlayersEqual = (playerOne: I.Player, playerTwo: I.Player) => {
  if (playerOne.name === playerTwo.name &&
    playerOne.steamid === playerTwo.steamid &&
    playerOne.observer_slot === playerTwo.observer_slot &&
    playerOne.defaultName === playerTwo.defaultName &&
    playerOne.clan === playerTwo.clan &&
    playerOne.stats.kills === playerTwo.stats.kills &&
    playerOne.stats.assists === playerTwo.stats.assists &&
    playerOne.stats.deaths === playerTwo.stats.deaths &&
    playerOne.stats.mvps === playerTwo.stats.mvps &&
    playerOne.stats.score === playerTwo.stats.score &&
    playerOne.state.health === playerTwo.state.health &&
    playerOne.state.armor === playerTwo.state.armor &&
    playerOne.state.helmet === playerTwo.state.helmet &&
    playerOne.state.defusekit === playerTwo.state.defusekit &&
    playerOne.state.flashed === playerTwo.state.flashed &&
    playerOne.state.smoked === playerTwo.state.smoked &&
    playerOne.state.burning === playerTwo.state.burning &&
    playerOne.state.money === playerTwo.state.money &&
    playerOne.state.round_killhs === playerTwo.state.round_killhs &&
    playerOne.state.round_kills === playerTwo.state.round_kills &&
    playerOne.state.round_totaldmg === playerTwo.state.round_totaldmg &&
    playerOne.state.equip_value === playerTwo.state.equip_value &&
    playerOne.state.adr === playerTwo.state.adr &&
    playerOne.avatar === playerTwo.avatar &&
    !!playerOne.team.id === !!playerTwo.team.id &&
    playerOne.team.side === playerTwo.team.side &&
    playerOne.country === playerTwo.country &&
    playerOne.realName === playerTwo.realName &&
    compareWeapons(playerOne.weapons, playerTwo.weapons)
  ) return true;

  return false;
}
const Player = ({ player, isObserved, roundKills, previewFire, fallbackAgent }: IProps) => {

  const display = useConfig("display_settings");
  const fireStyle = resolveFireStyle(display?.fire_effect_style);
  const grayHealth = display?.player_health_style !== "classic";
  const weapons = player.weapons.map(weapon => ({ ...weapon, name: weapon.name.replace("weapon_", "") }));
  const primary = weapons.filter(weapon => weapon.name !== 'taser' && !['C4', 'Pistol', 'Knife', 'Grenade', undefined].includes(weapon.type))[0] || null;
  const secondary = weapons.filter(weapon => weapon.type === "Pistol")[0] || null;
  const grenades = weapons.filter(weapon => weapon.type === "Grenade");
  const dead = player.state.health === 0;
  const slot = observerLabel(player.observer_slot);
  const zeus = weapons.find(weapon => weapon.name === "taser");
  const mainWeapon = primary || secondary || weapons.find(w => w.type === "Knife");
  const onFire = playerFire(roundKills, fireStyle, previewFire);
  return (
    <div className={`z1c-card ${grayHealth ? "z165-hp-mode" : ""} ${dead ? "dead" : ""} ${isObserved ? "active" : ""} ${onFire ? "z1521-player-fire" : ""}`}>
      <div className="z1c-portrait">
        <Avatar fallbackAgent={fallbackAgent} teamId={player.team.id} steamid={player.steamid} url={player.avatar} height={92} width={92} showSkull={false} showCam={false} sidePlayer={true} />
        
        
        {onFire && <FireLayer style={fireStyle} kind="player" />}
      </div>
      {slot !== "" && <div className="z163-slot-anchor"><span className="z15-observer-slot" title={`Radar ${slot}`}>{slot}</span></div>}
      <div className="z1c-card-panel" style={{"--z165-lost": `${100-healthPercent(player.state.health)}%`} as React.CSSProperties}>
        <div className="z1c-money">${player.state.money}</div>
        <div className="z1c-health"><span>{player.state.health}</span><Armor health={player.state.health} armor={player.state.armor} helmet={player.state.helmet} /><Bomb player={player} /><Defuse player={player} /></div>
        <FitName name={player.name} />
        <div className="z1c-hp-track"><div style={{width: `${Math.max(0,Math.min(100,player.state.health))}%`}} /></div>
        <div className="z1c-numbers"><span title="Kills">K {player.stats.kills}</span><span title="Deaths">D {player.stats.deaths}</span></div>
        <div className="z168-weapon-row">
          {!dead && mainWeapon ? <Weapon weapon={mainWeapon.name} active={mainWeapon.state === "active"} /> : null}
          {!dead && zeus ? <Weapon weapon="taser" active={zeus.state === "active"} className="z168-zeus" /> : null}
        </div>
        <div className="z1c-grenades z168-utility-row">{!dead && grenades.map(g => <React.Fragment key={g.name}><Utility weapon={g.name} active={g.state === "active"} />{g.ammo_reserve === 2 ? <Utility weapon={g.name} active={false} /> : null}</React.Fragment>)}</div>
      </div>
    </div>
  );
}

const arePropsEqual = (prevProps: Readonly<IProps>, nextProps: Readonly<IProps>) => {
  if (prevProps.isObserved !== nextProps.isObserved || prevProps.roundKills !== nextProps.roundKills || prevProps.previewFire !== nextProps.previewFire || prevProps.fallbackAgent !== nextProps.fallbackAgent) return false;

  return arePlayersEqual(prevProps.player, nextProps.player);
}

export default React.memo(Player, arePropsEqual);
//export default Player;
