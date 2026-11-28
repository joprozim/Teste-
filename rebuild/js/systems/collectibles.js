const playerLane=state=>Number.isFinite(state.player.lanePosition)?state.player.lanePosition:state.player.lane;
const inLane=(state,lane)=>Math.abs(lane-playerLane(state))<.34;
export function collectCoins(state){
  const remaining=[],magnetActive=state.magnetTime>0,doubleActive=state.doubleCoinsTime>0;
  for(const coin of state.coinsOnTrack){
    const inRange=coin.z>=500&&coin.z<=565;
    const magnetRange=magnetActive&&coin.z>=340&&coin.z<=565;
    if((inRange&&inLane(state,coin.lane))||(magnetRange)){
      const amount=doubleActive?2:1;state.coins+=amount;state.runCoins+=amount;
    }else remaining.push(coin);
  }
  state.coinsOnTrack=remaining;return state.coins;
}
export function collectPowerups(state){
  const remaining=[];
  for(const item of state.powerupsOnTrack){
    if(item.z>=500&&item.z<=565&&inLane(state,item.lane)){
      if(item.type==="shield")state.shield=true;
      else if(item.type==="magnet")state.magnetTime=8;
      else if(item.type==="double")state.doubleCoinsTime=8;
    }else remaining.push(item);
  }
  state.powerupsOnTrack=remaining;return state.shield||state.magnetTime>0||state.doubleCoinsTime>0;
}
export function updatePowerupTimers(state,dt){
  state.magnetTime=Math.max(0,(state.magnetTime||0)-dt);
  state.doubleCoinsTime=Math.max(0,(state.doubleCoinsTime||0)-dt);
  return state;
}
