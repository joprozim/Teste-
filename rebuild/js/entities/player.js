export function movePlayer(player,direction){
  const current=Number.isFinite(player.lane)?player.lane:1;
  player.lane=Math.max(0,Math.min(2,current+Math.sign(direction)));
  if(!Number.isFinite(player.lanePosition))player.lanePosition=current;
  return player;
}
export function jumpPlayer(player){if(player.jump<=0&&player.slide<=0){player.vy=560;player.jump=1;}return player;}
export function slidePlayer(player){if(player.jump<=0){player.slide=.72;}return player;}
export function updatePlayer(player,dt){
  if(!Number.isFinite(player.lanePosition))player.lanePosition=Number.isFinite(player.lane)?player.lane:1;
  const target=Math.max(0,Math.min(2,Number.isFinite(player.lane)?player.lane:1));
  // Frame-rate-independent easing; visual position follows the selected lane.
  const blend=1-Math.exp(-14*Math.max(0,dt));
  player.lanePosition+=(target-player.lanePosition)*blend;
  if(Math.abs(target-player.lanePosition)<.006)player.lanePosition=target;
  if(player.jump>0||player.vy!==0){player.jump+=player.vy*dt;player.vy-=1450*dt;if(player.jump<=0){player.jump=0;player.vy=0;}}
  if(player.slide>0)player.slide=Math.max(0,player.slide-dt);
  return player;
}
