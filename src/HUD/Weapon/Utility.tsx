import Weapon from './Weapon';
// Tight, padded viewboxes measured from the original SVGs. Preserve aspect ratio,
// so each grenade has the same visible height without stretching its silhouette.
const bounds:Record<string,string>={
 flashbang:'-0.841 -0.841 30.145 35.303',
 hegrenade:'0.767 1.194 13.447 17.360',
 smokegrenade:'0.859 2.740 9.063 19.467',
 molotov:'18.937 21.775 65.373 95.550',
 incgrenade:'30.636 20.702 44.355 95.095',
 decoy:'4.709 17.339 95.959 112.612',
};
export default function Utility({weapon,active}:{weapon:string;active:boolean}){
 const name=weapon.replace('weapon_','');
 return <Weapon weapon={name} active={active} isGrenade {...(bounds[name]?{viewBox:bounds[name],preserveAspectRatio:'xMidYMid meet'}:{})}/>;
}
