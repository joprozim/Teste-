export const DAILY_MISSIONS=[
 {id:"daily_distance",title:"Corredor incansável",description:"Percorra 1.000 metros em corridas.",stat:"distance",target:1000,reward:{coins:80,keys:0}},
 {id:"daily_coins",title:"Caçador de moedas",description:"Colete 30 moedas durante as corridas.",stat:"coins",target:30,reward:{coins:100,keys:0}},
 {id:"daily_runs",title:"De volta à pista",description:"Finalize 2 corridas.",stat:"runs",target:2,reward:{coins:0,keys:1}}
];
export const ACHIEVEMENTS=[
 {id:"first_run",title:"Primeiros passos",description:"Finalize sua primeira corrida.",stat:"totalRuns",target:1,reward:{coins:50,keys:0}},
 {id:"coin_collector",title:"Colecionador",description:"Colete 100 moedas em toda a carreira.",stat:"totalCoinsCollected",target:100,reward:{coins:100,keys:0}},
 {id:"marathon",title:"Maratonista",description:"Percorra 5.000 metros no total.",stat:"totalDistance",target:5000,reward:{coins:150,keys:1}}
];
const dayKey=date=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
export function ensureMissionState(progress={},date=new Date()){
 const today=dayKey(date),missions=progress.dailyMissionDate===today&&Array.isArray(progress.dailyMissions)?progress.dailyMissions:DAILY_MISSIONS.map(m=>({id:m.id,progress:0,completed:false}));
 return {...progress,dailyMissionDate:today,dailyMissions:missions.map(m=>({...m}))};
}
export function applyRunMissions(progress,state,date=new Date()){
 const next=ensureMissionState(progress,date),fresh=[];
 next.dailyMissions=next.dailyMissions.map(entry=>{
  const definition=DAILY_MISSIONS.find(m=>m.id===entry.id);if(!definition||entry.completed)return entry;
  const amount=definition.stat==="distance"?Math.floor(state.distance):definition.stat==="coins"?Math.max(0,state.runCoins):1;
  const value=Math.min(definition.target,Math.max(0,entry.progress)+amount),completed=value>=definition.target;
  if(completed){next.totalCoins=(next.totalCoins||0)+definition.reward.coins;next.keys=(next.keys||0)+definition.reward.keys;fresh.push(definition.id);}
  return {...entry,progress:value,completed};
 });
 return {progress:next,completed:fresh};
}
export function applyAchievements(progress){
 const next={...progress,unlockedAchievements:[...(progress.unlockedAchievements||[])]},fresh=[];
 for(const achievement of ACHIEVEMENTS){
  if(next.unlockedAchievements.includes(achievement.id))continue;
  if((Number(next[achievement.stat])||0)<achievement.target)continue;
  next.unlockedAchievements.push(achievement.id);next.totalCoins=(next.totalCoins||0)+achievement.reward.coins;next.keys=(next.keys||0)+achievement.reward.keys;fresh.push(achievement.id);
 }
 return {progress:next,unlocked:fresh};
}
