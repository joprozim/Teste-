export function createInitialState(){
  return {
    phase:"menu", distance:0, coins:0, speed:260, baseSpeed:260, elapsed:0, countdown:3,
    level:1, player:{lane:1,lanePosition:1,jump:0,vy:0,slide:0}, obstacles:[], coinsOnTrack:[],
    powerupsOnTrack:[], shield:false, magnetTime:0, doubleCoinsTime:0, boardTime:0, powerupIndex:0,
    spawnIn:0, coinSpawnIn:1.1, powerupSpawnIn:8, trackOffset:0, lastFrame:0,
    score:0, runCoins:0, routeIndex:0, routeStep:0, lastObstacleLane:1
  };
}
export function startRun(state){Object.assign(state,createInitialState(),{phase:"countdown"});return state;}
export function finishRun(state){state.phase="over";state.score=Math.floor(state.distance)+state.coins*10;return state;}
export function pauseRun(state){if(state.phase!=="run")return false;state.phase="paused";return true;}
export function resumeRun(state){if(state.phase!=="paused")return false;state.phase="run";return true;}
