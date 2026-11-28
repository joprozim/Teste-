export function hasCollision(state){
  const index=state.obstacles.findIndex(o=>o.z>500&&o.z<565&&Math.abs(o.lane-(Number.isFinite(state.player.lanePosition)?state.player.lanePosition:state.player.lane))<.34&&
    (o.type==="jump"?state.player.jump<42:state.player.slide<=0));
  if(index<0)return false;
  if(state.boardTime>0){state.boardTime=0;state.obstacles.splice(index,1);return false;}
  if(state.shield){state.shield=false;state.obstacles.splice(index,1);return false;}
  return true;
}
