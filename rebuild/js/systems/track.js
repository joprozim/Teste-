const LANES=[0,1,2];
// One obstacle per beat. Routes alternate lanes and obstacle actions so every
// obstacle can be handled with one clear input; patterns loop with variation.
const ROUTES=[
 [{lane:1,type:"jump"},{lane:0,type:"slide"},{lane:2,type:"jump"},{lane:1,type:"slide"},{lane:0,type:"jump"},{lane:2,type:"slide"}],
 [{lane:0,type:"jump"},{lane:1,type:"slide"},{lane:2,type:"jump"},{lane:0,type:"slide"},{lane:1,type:"jump"},{lane:2,type:"slide"}],
 [{lane:1,type:"slide"},{lane:0,type:"jump"},{lane:2,type:"slide"},{lane:1,type:"jump"},{lane:0,type:"slide"},{lane:2,type:"jump"}]
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function nextObstacle(state){
  const route=ROUTES[state.routeIndex%ROUTES.length];
  const step=state.routeStep%route.length;
  const item=route[step];
  state.routeStep++;
  if(state.routeStep>=route.length){state.routeStep=0;state.routeIndex=(state.routeIndex+1)%ROUTES.length;}
  return {...item,z:0};
}
function safePickupLane(state){
  const recent=state.obstacles.find(o=>o.z<210);
  const choices=LANES.filter(l=>!recent||l!==recent.lane);
  return choices[Math.floor(Math.random()*choices.length)];
}
export function spawnObstacle(state){
  const obstacle=nextObstacle(state);
  state.obstacles.push(obstacle);
  state.lastObstacleLane=obstacle.lane;
  return obstacle;
}
export function updateTrack(state,dt){
  state.distance+=state.speed*dt/10;
  state.level=1+Math.floor(state.distance/500);
  state.speed=Math.min(520,state.baseSpeed+(state.level-1)*12);
  state.trackOffset=(state.trackOffset+state.speed*dt)%80;
  state.spawnIn-=dt;
  if(state.spawnIn<=0){
    spawnObstacle(state);
    // Keep a readable reaction window even at maximum speed.
    state.spawnIn=Math.max(.72,1.3-state.distance/1800);
  }
  for(const o of state.obstacles)o.z+=state.speed*dt;
  state.obstacles=state.obstacles.filter(o=>o.z<720);
  for(const c of state.coinsOnTrack)c.z+=state.speed*dt;
  state.coinsOnTrack=state.coinsOnTrack.filter(c=>c.z<720);
  state.coinSpawnIn-=dt;
  if(state.coinSpawnIn<=0){
    const lane=safePickupLane(state);
    for(let i=0;i<4;i++)state.coinsOnTrack.push({lane,z:-i*34});
    state.coinSpawnIn=1.65;
  }
  for(const p of state.powerupsOnTrack)p.z+=state.speed*dt;
  state.powerupsOnTrack=state.powerupsOnTrack.filter(p=>p.z<720);
  state.powerupSpawnIn-=dt;
  if(state.powerupSpawnIn<=0){
    state.powerupsOnTrack.push({lane:safePickupLane(state),z:0,type:"shield"});
    state.powerupSpawnIn=12+Math.random()*5;
  }
}
export const OBSTACLE_ROUTES=ROUTES.map(route=>route.map(item=>({...item})));
