import{normalizeHeroes}from"./heroes.js";
import{normalizeStore}from"./store.js";
import{applyRunMissions,applyAchievements,ensureMissionState}from"./missions.js";
const STORAGE_KEY="neon-runner-mega-progress-v1";
export function loadProgress(){
 const empty=ensureMissionState(normalizeStore(normalizeHeroes({bestScore:0,totalCoins:0,totalRuns:0,totalDistance:0,totalCoinsCollected:0,keys:2,ownedHeroes:["rex"],equippedHero:"rex",unlockedAchievements:[]})));
 try{const raw=globalThis.localStorage?.getItem(STORAGE_KEY);if(!raw)return empty;const data=JSON.parse(raw);return ensureMissionState(normalizeStore(normalizeHeroes({...empty,...data,bestScore:Math.max(0,Number(data.bestScore)||0),totalCoins:Math.max(0,Number(data.totalCoins)||0),totalRuns:Math.max(0,Number(data.totalRuns)||0),totalDistance:Math.max(0,Number(data.totalDistance)||0),totalCoinsCollected:Math.max(0,Number(data.totalCoinsCollected)||0),unlockedAchievements:Array.isArray(data.unlockedAchievements)?data.unlockedAchievements:[]})));}catch{return empty;}
}
export function saveProgress(progress,date=new Date()){const next=ensureMissionState(normalizeStore(normalizeHeroes(progress)),date);try{globalThis.localStorage?.setItem(STORAGE_KEY,JSON.stringify(next));}catch{}return next;}
export function saveRun(progress,state,date=new Date()){
 let next={...progress,bestScore:Math.max(progress.bestScore,state.score),totalCoins:(progress.totalCoins||0)+state.runCoins,totalCoinsCollected:(progress.totalCoinsCollected||0)+state.runCoins,totalRuns:(progress.totalRuns||0)+1,totalDistance:(progress.totalDistance||0)+Math.floor(state.distance)};
 next=applyRunMissions(next,state,date).progress;
 next=applyAchievements(next).progress;
 return saveProgress(next,date);
}
