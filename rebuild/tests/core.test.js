import test from"node:test";
import assert from"node:assert/strict";
import{readFileSync}from"node:fs";
import{createInitialState,startRun,finishRun,pauseRun,resumeRun}from"../js/core/state.js";
import{updateGame}from"../js/core/loop.js";
import{collectCoins,collectPowerups,updatePowerupTimers}from"../js/systems/collectibles.js";
import{POWERUP_TYPES_LIST}from"../js/systems/track.js";
import{movePlayer,jumpPlayer,slidePlayer,updatePlayer}from"../js/entities/player.js";
import{hasCollision}from"../js/systems/collision.js";
import{updateTrack,spawnObstacle,OBSTACLE_ROUTES}from"../js/systems/track.js";
import{projectLane,projectRail}from"../js/render/scene.js";
test("corrida começa em contagem e entra em execução",()=>{const s=startRun(createInitialState());for(let i=0;i<12;i++)updateGame(s,.25);assert.equal(s.phase,"run");});
test("distância aumenta depois da contagem",()=>{const s=startRun(createInitialState());for(let i=0;i<12;i++)updateGame(s,.25);const before=s.distance;updateGame(s,.5);assert.ok(s.distance>before);});
test("jogador muda de pista sem sair dos limites",()=>{const p={lane:1,jump:0,vy:0,slide:0};movePlayer(p,-1);movePlayer(p,-1);assert.equal(p.lane,0);movePlayer(p,1);movePlayer(p,1);movePlayer(p,1);assert.equal(p.lane,2);});
test("pulo retorna ao chão",()=>{const p={lane:1,jump:0,vy:0,slide:0};jumpPlayer(p);for(let i=0;i<100;i++)updatePlayer(p,.02);assert.equal(p.jump,0);});
test("deslize tem duração limitada e não inicia no ar",()=>{const p={lane:1,jump:0,vy:0,slide:0};slidePlayer(p);assert.ok(p.slide>0);updatePlayer(p,1);assert.equal(p.slide,0);p.jump=20;slidePlayer(p);assert.equal(p.slide,0);});
test("obstáculo alto exige pulo e obstáculo baixo exige deslize",()=>{const s=createInitialState();s.obstacles=[{lane:1,z:530,type:"jump"}];assert.equal(hasCollision(s),true);s.player.jump=60;assert.equal(hasCollision(s),false);s.player.jump=0;s.obstacles=[{lane:1,z:530,type:"slide"}];assert.equal(hasCollision(s),true);s.player.slide=.3;assert.equal(hasCollision(s),false);});
test("escudo absorve uma colisão e é consumido",()=>{const s=createInitialState();s.shield=true;s.obstacles=[{lane:1,z:530,type:"jump"}];assert.equal(hasCollision(s),false);assert.equal(s.shield,false);assert.equal(s.obstacles.length,0);});
test("coleta moedas na mesma pista e mantém as outras",()=>{const s=createInitialState();s.coinsOnTrack=[{lane:1,z:530},{lane:0,z:530},{lane:1,z:200}];collectCoins(s);assert.equal(s.coins,1);assert.equal(s.runCoins,1);assert.deepEqual(s.coinsOnTrack,[{lane:0,z:530},{lane:1,z:200}]);});
test("coleta power-up de escudo na pista correta",()=>{const s=createInitialState();s.powerupsOnTrack=[{lane:1,z:530,type:"shield"},{lane:0,z:530,type:"shield"}];collectPowerups(s);assert.equal(s.shield,true);assert.deepEqual(s.powerupsOnTrack,[{lane:0,z:530,type:"shield"}]);});
test("fim de jogo calcula pontuação",()=>{const s=createInitialState();s.distance=123;s.coins=4;finishRun(s);assert.equal(s.phase,"over");assert.equal(s.score,163);});
test("nível e velocidade sobem conforme a distância",()=>{const s=createInitialState();s.distance=499;updateTrack(s,.1);assert.equal(s.level,2);assert.ok(s.speed>260);assert.ok(s.speed<=520);});

test("os três centros das pistas ficam dentro da estrada e simétricos",()=>{const left=projectLane(0,720,400,800).x;const center=projectLane(1,720,400,800).x;const right=projectLane(2,720,400,800).x;assert.ok(left>40&&left<140);assert.equal(center,200);assert.ok(right>260&&right<360);assert.ok(Math.abs((center-left)-(right-center))<0.001);});
test("cada pista tem dois trilhos centrados no personagem",()=>{for(let lane=0;lane<3;lane++){const center=projectLane(lane,720,400,800).x;const railA=projectRail(lane,-1,720,400,800).x;const railB=projectRail(lane,1,720,400,800).x;assert.ok(railA<center&&center<railB);assert.ok(Math.abs((center-railA)-(railB-center))<0.001);}const left=projectLane(0,720,400,800).x;const mid=projectLane(1,720,400,800).x;const right=projectLane(2,720,400,800).x;assert.ok(left<mid&&mid<right);});
test("trilhos e jogador convergem para a mesma posição no horizonte",()=>{for(let lane=0;lane<3;lane++){const runner=projectLane(lane,0,390,844);const a=projectRail(lane,-1,0,390,844);const b=projectRail(lane,1,0,390,844);assert.ok(Math.abs(runner.x-(a.x+b.x)/2)<0.001);}});

import{HEROES,buyHero,equipHero,normalizeHeroes}from"../js/systems/heroes.js";
test("catálogo contém os 11 heróis originais e Rex é gratuito",()=>{assert.equal(HEROES.length,11);assert.equal(HEROES[0].id,"rex");assert.equal(HEROES[0].price,0);});
test("compra com moedas desbloqueia e equipa o herói",()=>{const r=buyHero({totalCoins:500,keys:2,ownedHeroes:["rex"],equippedHero:"rex"},"luna");assert.equal(r.ok,true);assert.equal(r.data.totalCoins,200);assert.ok(r.data.ownedHeroes.includes("luna"));assert.equal(r.data.equippedHero,"luna");});
test("saldo insuficiente não altera carteira",()=>{const r=buyHero({totalCoins:20,keys:2,ownedHeroes:["rex"],equippedHero:"rex"},"luna");assert.equal(r.ok,false);assert.equal(r.reason,"funds");assert.equal(r.data.totalCoins,20);});
test("Echo usa chaves em vez de moedas",()=>{const r=buyHero({totalCoins:900,keys:6,ownedHeroes:["rex"],equippedHero:"rex"},"echo");assert.equal(r.ok,true);assert.equal(r.data.keys,0);assert.equal(r.data.totalCoins,900);});
test("impede compra duplicada e equipar herói bloqueado",()=>{const a=buyHero({totalCoins:900,keys:2,ownedHeroes:["rex"],equippedHero:"rex"},"rex");assert.equal(a.reason,"owned");assert.equal(equipHero(a.data,"luna").ok,false);});
test("normalização remove IDs inválidos e corrige herói equipado",()=>{const r=normalizeHeroes({ownedHeroes:["rex","luna","invalid"],equippedHero:"invalid",keys:-4});assert.deepEqual(r.ownedHeroes,["rex","luna"]);assert.equal(r.equippedHero,"rex");assert.equal(r.keys,0);});

import{HERO_VISUALS}from"../js/render/hero.js";
import{DAILY_MISSIONS,ACHIEVEMENTS,ensureMissionState,applyRunMissions,applyAchievements}from"../js/systems/missions.js";
import{saveRun}from"../js/systems/progress.js";
test("os 11 heróis possuem variantes visuais próprias",()=>{assert.equal(HERO_VISUALS.length,11);assert.equal(new Set(HERO_VISUALS).size,11);for(const id of ["rex","luna","kai","mec","pixel","zed","ninja","atl","blaze","nova","echo"])assert.ok(HERO_VISUALS.includes(id));});

test("elementos com atributo hidden não podem ser reexibidos pelo CSS do lobby",()=>{const css=readFileSync(new URL("../css/game.css",import.meta.url),"utf8");assert.match(css, /\[hidden\]\s*\{\s*display:\s*none\s*!important\s*\}/);});

test("pausar congela a corrida e continuar retoma sem perder progresso",()=>{const s=startRun(createInitialState());for(let i=0;i<12;i++)updateGame(s,.25);updateGame(s,.5);const before=s.distance;assert.equal(pauseRun(s),true);assert.equal(s.phase,"paused");updateGame(s,2);assert.equal(s.distance,before);assert.equal(resumeRun(s),true);updateGame(s,.5);assert.ok(s.distance>before);});
test("não permite pausar antes da corrida nem retomar quando não está pausada",()=>{const s=createInitialState();assert.equal(pauseRun(s),false);assert.equal(resumeRun(s),false);});

test("rotas de obstáculos não repetem pista em batidas consecutivas",()=>{for(const route of OBSTACLE_ROUTES){assert.equal(route.length,6);for(let i=1;i<route.length;i++)assert.notEqual(route[i].lane,route[i-1].lane);for(const item of route)assert.ok(["jump","slide"].includes(item.type));}for(let i=0;i<3;i++)assert.notEqual(OBSTACLE_ROUTES[i].at(-1).lane,OBSTACLE_ROUTES[(i+1)%3][0].lane);});
test("gerador cria apenas um obstáculo por batida e alterna as pistas",()=>{const s=createInitialState();const first=spawnObstacle(s);const second=spawnObstacle(s);assert.equal(s.obstacles.length,2);assert.notEqual(first.lane,second.lane);assert.equal(first.z,0);assert.equal(second.z,0);});
test("troca de pista é gradual e termina exatamente na pista-alvo",()=>{const p={lane:1,lanePosition:1,jump:0,vy:0,slide:0};movePlayer(p,1);assert.equal(p.lane,2);assert.equal(p.lanePosition,1);updatePlayer(p,.02);assert.ok(p.lanePosition>1&&p.lanePosition<2);for(let i=0;i<60;i++)updatePlayer(p,.02);assert.equal(p.lanePosition,2);});
test("colisão acompanha a posição visual durante a troca de pista",()=>{const s=createInitialState();s.player.lane=2;s.player.lanePosition=1;s.obstacles=[{lane:1,z:530,type:"jump"}];assert.equal(hasCollision(s),true);s.player.lanePosition=1.8;assert.equal(hasCollision(s),false);});
test("itens coletáveis não são colocados na mesma pista do obstáculo recém-gerado",()=>{const s=createInitialState();s.obstacles=[{lane:1,z:0,type:"jump"}];s.coinSpawnIn=0;s.powerupSpawnIn=0;updateTrack(s,.01);assert.ok(s.coinsOnTrack.every(c=>c.lane!==1));assert.ok(s.powerupsOnTrack.every(p=>p.lane!==1));});

test("coleta usa a posição visual durante a troca de pista",()=>{const s=createInitialState();s.player.lane=2;s.player.lanePosition=1;s.coinsOnTrack=[{lane:1,z:530},{lane:2,z:530}];collectCoins(s);assert.equal(s.coins,1);assert.deepEqual(s.coinsOnTrack,[{lane:2,z:530}]);});
test("power-up só é coletado quando o corredor alcança a pista",()=>{const s=createInitialState();s.player.lane=2;s.player.lanePosition=1;s.powerupsOnTrack=[{lane:2,z:530,type:"shield"}];collectPowerups(s);assert.equal(s.shield,false);s.player.lanePosition=1.8;collectPowerups(s);assert.equal(s.shield,true);});

test("missões diárias começam com três objetivos e reiniciam em novo dia local",()=>{const a=ensureMissionState({},new Date(2026,10,28,12));assert.equal(a.dailyMissions.length,3);const b=ensureMissionState({...a,dailyMissions:a.dailyMissions.map(m=>({...m,progress:8}))},new Date(2026,10,29,0));assert.notEqual(a.dailyMissionDate,b.dailyMissionDate);assert.ok(b.dailyMissions.every(m=>m.progress===0&&!m.completed));});
test("missões acumulam distância, moedas e corridas e pagam recompensa uma única vez",()=>{const date=new Date(2026,10,28,12);let p=ensureMissionState({totalCoins:0,keys:2},date);const a=applyRunMissions(p,{distance:1000,runCoins:30},date);p=a.progress;assert.equal(a.completed.length,2);assert.equal(p.totalCoins,180);assert.equal(p.dailyMissions.find(m=>m.id==="daily_distance").completed,true);const b=applyRunMissions(p,{distance:1000,runCoins:30},date);assert.equal(b.progress.totalCoins,180);assert.equal(b.progress.keys,3);assert.equal(b.progress.dailyMissions.find(m=>m.id==="daily_runs").completed,true);});
test("conquistas são desbloqueadas uma vez e concedem suas recompensas",()=>{const p={totalRuns:1,totalCoinsCollected:100,totalDistance:5000,totalCoins:0,keys:0};const a=applyAchievements(p);assert.deepEqual(a.unlocked,ACHIEVEMENTS.map(x=>x.id));assert.equal(a.progress.totalCoins,300);assert.equal(a.progress.keys,1);const b=applyAchievements(a.progress);assert.deepEqual(b.unlocked,[]);assert.equal(b.progress.totalCoins,300);});
test("salvar corrida integra progresso diário, moedas coletadas e conquista inicial",()=>{const date=new Date(2026,10,28,12);const p=ensureMissionState({bestScore:0,totalCoins:0,totalRuns:0,totalDistance:0,totalCoinsCollected:0,keys:2,ownedHeroes:["rex"],equippedHero:"rex"},date);const next=saveRun(p,{score:1200,distance:1200,runCoins:30},date);assert.equal(next.totalRuns,1);assert.equal(next.totalDistance,1200);assert.equal(next.totalCoinsCollected,30);assert.ok(next.unlockedAchievements.includes("first_run"));assert.equal(next.totalCoins,80+100+50+30);});
test("painel de missões existe no HTML e tem estilo dedicado",()=>{const html=readFileSync(new URL("../index.html",import.meta.url),"utf8"),css=readFileSync(new URL("../css/game.css",import.meta.url),"utf8");assert.match(html,/id="missions-content"/);assert.match(css,/#missions-content\s*\{/);});

test("ímã coleta moedas em qualquer pista dentro do alcance e respeita o limite de profundidade",()=>{const s=createInitialState();s.magnetTime=5;s.coinsOnTrack=[{lane:0,z:400},{lane:2,z:550},{lane:1,z:250}];collectCoins(s);assert.equal(s.runCoins,2);assert.deepEqual(s.coinsOnTrack,[{lane:1,z:250}]);});
test("dobro de moedas duplica moedas da corrida e recompensa salva",()=>{const s=createInitialState();s.doubleCoinsTime=5;s.coinsOnTrack=[{lane:1,z:530},{lane:0,z:530}];collectCoins(s);assert.equal(s.coins,2);assert.equal(s.runCoins,2);assert.deepEqual(s.coinsOnTrack,[{lane:0,z:530}]);});
test("power-ups de ímã e moedas 2x ativam por oito segundos",()=>{const s=createInitialState();s.powerupsOnTrack=[{lane:1,z:530,type:"magnet"},{lane:1,z:530,type:"double"}];collectPowerups(s);assert.equal(s.magnetTime,8);assert.equal(s.doubleCoinsTime,8);assert.equal(s.powerupsOnTrack.length,0);});
test("temporizadores de power-up diminuem apenas durante o jogo e nunca ficam negativos",()=>{const s=startRun(createInitialState());for(let i=0;i<12;i++)updateGame(s,.25);s.magnetTime=3;s.doubleCoinsTime=.2;updatePowerupTimers(s,.5);assert.equal(s.magnetTime,2.5);assert.equal(s.doubleCoinsTime,0);});
test("gerador alterna escudo, ímã e moedas em dobro",()=>{const s=createInitialState();s.spawnIn=999;for(let i=0;i<3;i++){s.powerupSpawnIn=0;updateTrack(s,.01);}assert.deepEqual(s.powerupsOnTrack.map(p=>p.type),POWERUP_TYPES_LIST);});
test("nova corrida limpa todos os efeitos temporários",()=>{const s=createInitialState();s.shield=true;s.magnetTime=4;s.doubleCoinsTime=6;s.powerupIndex=2;startRun(s);assert.equal(s.shield,false);assert.equal(s.magnetTime,0);assert.equal(s.doubleCoinsTime,0);assert.equal(s.powerupIndex,0);});
test("HUD e renderização identificam os três power-ups",()=>{const main=readFileSync(new URL("../js/main.js",import.meta.url),"utf8"),scene=readFileSync(new URL("../js/render/scene.js",import.meta.url),"utf8");assert.match(main,/MOEDAS 2X/);assert.match(main,/ÍMÃ/);assert.match(scene,/label:"M"/);assert.match(scene,/label:"2×"/);});


import{STORE_ITEMS,buyCosmetic,equipCosmetic,normalizeStore}from"../js/systems/store.js";
test("loja possui catálogo de rastros com item gratuito e preços válidos",()=>{assert.equal(STORE_ITEMS.length,4);assert.equal(STORE_ITEMS[0].price,0);assert.ok(STORE_ITEMS.every(item=>item.price>=0&&item.color.startsWith("#")));});
test("compra de rastro desconta moedas, desbloqueia e equipa",()=>{const p=normalizeStore({totalCoins:500});const r=buyCosmetic(p,"trail_pink");assert.equal(r.ok,true);assert.equal(r.data.totalCoins,150);assert.ok(r.data.ownedCosmetics.includes("trail_pink"));assert.equal(r.data.equippedTrail,"trail_pink");});
test("loja bloqueia saldo insuficiente e compra duplicada sem alterar moedas",()=>{const p=normalizeStore({totalCoins:20});const poor=buyCosmetic(p,"trail_pink");assert.equal(poor.ok,false);assert.equal(poor.reason,"funds");assert.equal(poor.data.totalCoins,20);const bought=buyCosmetic({...p,totalCoins:500},"trail_pink");const duplicate=buyCosmetic(bought.data,"trail_pink");assert.equal(duplicate.reason,"owned");assert.equal(duplicate.data.totalCoins,150);});
test("equipamento só aceita cosmético desbloqueado e normalização preserva itens válidos",()=>{const p=normalizeStore({ownedCosmetics:["trail_blue","trail_gold","bad"],equippedTrail:"trail_gold"});assert.deepEqual(p.ownedCosmetics,["trail_blue","trail_gold"]);assert.equal(equipCosmetic(p,"trail_gold").ok,true);assert.equal(equipCosmetic(p,"trail_pink").ok,false);});
test("loja está conectada ao painel e o rastro equipado chega aos renderizadores",()=>{const html=readFileSync(new URL("../index.html",import.meta.url),"utf8"),main=readFileSync(new URL("../js/main.js",import.meta.url),"utf8"),scene=readFileSync(new URL("../js/render/scene.js",import.meta.url),"utf8"),lobby=readFileSync(new URL("../js/render/lobby.js",import.meta.url),"utf8");assert.match(html,/id="store-content"/);assert.match(main,/renderStore/);assert.match(main,/buyCosmetic/);assert.match(scene,/drawTrailEffect/);assert.match(lobby,/drawTrailEffect/);});


import{HOVERBOARDS,buyHoverboard,equipHoverboard}from"../js/systems/store.js";
import{drawHoverboard}from"../js/render/hero.js";
test("catálogo de hoverboards oferece quatro modelos e uma prancha inicial gratuita",()=>{assert.equal(HOVERBOARDS.length,4);assert.equal(HOVERBOARDS[0].id,"board_cyan");assert.equal(HOVERBOARDS[0].price,0);assert.ok(HOVERBOARDS.every(board=>board.price>=0&&board.color.startsWith("#")));});
test("compra de hoverboard desconta moedas, desbloqueia e equipa a prancha",()=>{const p=normalizeStore({totalCoins:800});const r=buyHoverboard(p,"board_aurora");assert.equal(r.ok,true);assert.equal(r.data.totalCoins,150);assert.ok(r.data.ownedBoards.includes("board_aurora"));assert.equal(r.data.equippedBoard,"board_aurora");});
test("compra de hoverboard impede saldo insuficiente e duplicatas",()=>{const p=normalizeStore({totalCoins:100});const poor=buyHoverboard(p,"board_aurora");assert.equal(poor.reason,"funds");assert.equal(poor.data.totalCoins,100);const bought=buyHoverboard({...p,totalCoins:800},"board_aurora");const duplicate=buyHoverboard(bought.data,"board_aurora");assert.equal(duplicate.reason,"owned");assert.equal(duplicate.data.totalCoins,150);});
test("só permite equipar hoverboards desbloqueados e corrige dados inválidos",()=>{const p=normalizeStore({ownedBoards:["board_cyan","board_solar","invalid"],equippedBoard:"invalid"});assert.deepEqual(p.ownedBoards,["board_cyan","board_solar"]);assert.equal(p.equippedBoard,"board_cyan");assert.equal(equipHoverboard(p,"board_solar").data.equippedBoard,"board_solar");assert.equal(equipHoverboard(p,"board_void").ok,false);});
test("hoverboard ativa por dez segundos, pausa congela tempo e expiração é limitada",()=>{const s=startRun(createInitialState());for(let i=0;i<12;i++)updateGame(s,.25);s.spawnIn=999;s.coinSpawnIn=999;s.powerupSpawnIn=999;s.boardTime=10;updateGame(s,2);assert.equal(s.boardTime,8);pauseRun(s);updateGame(s,3);assert.equal(s.boardTime,8);resumeRun(s);updateGame(s,9);assert.equal(s.boardTime,0);});
test("hoverboard absorve uma colisão e desaparece depois do impacto",()=>{const s=createInitialState();s.boardTime=5;s.obstacles=[{lane:1,z:530,type:"jump"}];assert.equal(hasCollision(s),false);assert.equal(s.boardTime,0);assert.equal(s.obstacles.length,0);});
test("nova corrida limpa o tempo de hoverboard",()=>{const s=createInitialState();s.boardTime=7;startRun(s);assert.equal(s.boardTime,0);});
test("renderizador de hoverboard e botão mobile estão integrados",()=>{const html=readFileSync(new URL("../index.html",import.meta.url),"utf8"),main=readFileSync(new URL("../js/main.js",import.meta.url),"utf8"),scene=readFileSync(new URL("../js/render/scene.js",import.meta.url),"utf8"),lobby=readFileSync(new URL("../js/render/lobby.js",import.meta.url),"utf8");assert.equal(typeof drawHoverboard,"function");assert.match(html,/id="board-button"/);assert.match(main,/activateHoverboard/);assert.match(main,/buyHoverboard/);assert.match(scene,/drawHoverboard/);assert.match(lobby,/drawHoverboard/);});


const prototype3dSource=readFileSync(new URL("../prototype-3d/index.html",import.meta.url),"utf8");
test("protótipo 3D possui cena, loop de jogo e controles",()=>{
  assert.match(prototype3dSource,/<canvas/);
  assert.match(prototype3dSource,/requestAnimationFrame/);
  assert.match(prototype3dSource,/touchstart/);
  assert.match(prototype3dSource,/keydown/);
});
test("protótipo 3D possui obstáculos de trem e barreira",()=>{
  assert.match(prototype3dSource,/function makeTrain\(/);
  assert.match(prototype3dSource,/function makeBarrier\(/);
});

test("protótipo 3D oferece power-ups de ímã e escudo",()=>{
  assert.match(prototype3dSource,/function makePowerup\(/);
  assert.match(prototype3dSource,/magnet-status/);
  assert.match(prototype3dSource,/shield-status/);
  assert.match(prototype3dSource,/Escudo ativado/);
});
test("ímã coleta moedas próximas e escudo absorve uma colisão",()=>{
  assert.match(prototype3dSource,/magnetT>0/);
  assert.match(prototype3dSource,/if\(shieldActive\)/);
  assert.match(prototype3dSource,/shieldActive=false/);
});

test("protótipo 3D carrega o modelo GLB real do túnel",()=>{
  assert.match(prototype3dSource,/GLTFLoader/);
  assert.match(prototype3dSource,/\.\/subway-tunnel-curve\.glb/);
  assert.match(prototype3dSource,/tunnelTemplate\.clone\(true\)/);
});
test("corrida possui portão baixo para deslizar e obstáculo baixo para pular",()=>{
  assert.match(prototype3dSource,/function makeGate\(/);
  assert.match(prototype3dSource,/function makeHurdle\(/);
  assert.match(prototype3dSource,/o\.type==='train'\|\|o\.type==='hurdle'/);
  assert.match(prototype3dSource,/else if\(roll<\.84\)makeGate/);
});

test("túnel GLB é repetido sem lacunas e acompanha a velocidade da pista",()=>{
  assert.match(prototype3dSource,/TUNNEL_LENGTH=8\.7,TUNNEL_COUNT=16/);
  assert.match(prototype3dSource,/TUNNEL_LOOP=TUNNEL_LENGTH\*TUNNEL_COUNT/);
  assert.match(prototype3dSource,/t\.position\.z-=TUNNEL_LOOP/);
});
test("protótipo 3D oferece ímã, escudo e moedas em dobro em sequência",()=>{
  assert.match(prototype3dSource,/types=\['magnet','shield','double'\]/);
  assert.match(prototype3dSource,/double-status/);
  assert.match(prototype3dSource,/doubleT>0\?2:1/);
  assert.match(prototype3dSource,/powerClock=8\+Math\.random\(\)\*3/);
});

test("Three.js e GLTFLoader usam import map compatível com módulos no navegador",()=>{
  assert.match(prototype3dSource,/<script type="importmap">/);
  assert.match(prototype3dSource,/"three\/addons\/": "https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/examples\/jsm\//);
  assert.match(prototype3dSource,/import \* as THREE from 'three'/);
  assert.match(prototype3dSource,/from 'three\/addons\/loaders\/GLTFLoader\.js'/);
});

test("protótipo 3D possui catálogo de 11 personagens com desbloqueios progressivos",()=>{
  assert.match(prototype3dSource,/const HERO_CATALOG=\[/);
  for(const id of ["rex","luna","kai","mec","pixel","zed","ninja","atl","blaze","nova","echo"])assert.match(prototype3dSource,new RegExp("id:'"+id+"'"));
  assert.match(prototype3dSource,/unlock:35/);
  assert.match(prototype3dSource,/unlock:1400/);
});
test("desbloqueios de personagens são salvos e moedas coletadas avançam o progresso",()=>{
  assert.match(prototype3dSource,/neon-runner-3d-heroes-v1/);
  assert.match(prototype3dSource,/localStorage\.setItem\(HERO_SAVE_KEY/);
  assert.match(prototype3dSource,/function awardHeroCoin\(/);
  assert.match(prototype3dSource,/awardHeroCoin\(\)/);
  assert.match(prototype3dSource,/desbloqueado!/);
});
test("personagens desbloqueados possuem paletas e acessórios visuais próprios",()=>{
  assert.match(prototype3dSource,/function applyHeroVisual\(/);
  assert.match(prototype3dSource,/heroGear/);
  assert.match(prototype3dSource,/gear:'antenna'/);
  assert.match(prototype3dSource,/gear:'flame'/);
});

test("lobby 3D contém entrada, carteira, chamada para corrida e tela de personagens",()=>{
  for(const id of ["lobby-home","lobby-coins","start","open-heroes","hero-screen","hero-grid","close-heroes","equip-hero","lobby-result"])assert.match(prototype3dSource,new RegExp('id="'+id+'"'));
});
test("lobby permite selecionar e equipar personagens desbloqueados",()=>{
  assert.match(prototype3dSource,/function updateLobbyUI\(/);
  assert.match(prototype3dSource,/function showHeroScreen\(/);
  assert.match(prototype3dSource,/applyHeroVisual\(selectedHeroId\)/);
  assert.match(prototype3dSource,/heroProgress\.active=selectedHeroId/);
  assert.match(prototype3dSource,/disabled/);
});
test("lobby mantém controles de corrida e apresenta layout responsivo",()=>{
  assert.match(prototype3dSource,/@media\(max-width:720px\)/);
  assert.match(prototype3dSource,/INICIAR CORRIDA/);
  assert.match(prototype3dSource,/CONTROLES/);
  assert.match(prototype3dSource,/startBtn\.addEventListener/);
  assert.match(prototype3dSource,/function endRun\(/);
});

test("lobby inicial é uma cena 3D Three.js com estação, trem, portal e letreiro",()=>{
  assert.match(prototype3dSource,/const lobbyWorld=new THREE\.Group\(\)/);
  assert.match(prototype3dSource,/const lobbyTrain=new THREE\.Group\(\)/);
  assert.match(prototype3dSource,/const portal=new THREE\.Mesh/);
  assert.match(prototype3dSource,/const signMesh=new THREE\.Mesh/);
  assert.match(prototype3dSource,/new THREE\.CylinderGeometry\(2\.15/);
});
test("lobby 3D anima elementos e alterna corretamente entre lobby e corrida",()=>{
  assert.match(prototype3dSource,/lobbyFloaters/);
  assert.match(prototype3dSource,/portal\.rotation\.z/);
  assert.match(prototype3dSource,/function showLobbyWorld\(/);
  assert.match(prototype3dSource,/lobbyWorld\.visible=false;cityGroup\.visible=true/);
  assert.match(prototype3dSource,/document\.body\.classList\.add\('in-run'\)/);
  assert.match(prototype3dSource,/document\.body\.classList\.remove\('in-run'\)/);
});
test("lobby 3D preserva acesso aos personagens e o botão jogar",()=>{
  for(const id of ["start","open-heroes","hero-screen","hero-grid","equip-hero","open-missions","open-shop","open-settings"])assert.match(prototype3dSource,new RegExp('id="'+id+'"'));
  assert.match(prototype3dSource,/applyHeroVisual\(selectedHeroId\)/);
});


test("protótipo 3D mantém sintaxe JavaScript válida",()=>{
  const match=prototype3dSource.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(match,"script principal do protótipo deve existir");
  const js=match[1].replace(/^\s*import\s+[\s\S]*?;\s*$/gm,"");
  assert.doesNotThrow(()=>new Function(js));
});

test("IDs do protótipo 3D são únicos e seletores literais existem",()=>{
  const ids=[...prototype3dSource.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,"não deve haver IDs duplicados");
  const idSet=new Set(ids);
  const selectors=[...prototype3dSource.matchAll(/querySelector(?:All)?\(['"]#([\w-]+)['"]\)/g)].map(m=>m[1]);
  for(const id of selectors)assert.ok(idSet.has(id),"seletor sem elemento: "+id);
});

test("fim da corrida limpa obstáculos, moedas, fichas, power-ups e equipamentos visuais",()=>{
  assert.match(prototype3dSource,/function endRun\(\)[\s\S]*?obstacles\.length=pickups\.length=eventTokens\.length=powerups\.length=0/);
  assert.match(prototype3dSource,/hoverboardVisual\.visible=false/);
  assert.match(prototype3dSource,/jetpackVisual\.visible=false/);
});

test("coletas diretas aguardam o corredor alcançar visualmente a pista",()=>{
  assert.match(prototype3dSource,/Math\.abs\(runner\.position\.x-lanes\[e\.lane\]\)<\.78/);
  assert.match(prototype3dSource,/Math\.abs\(runner\.position\.x-lanes\[c\.lane\]\)<\.78/);
  assert.match(prototype3dSource,/Math\.abs\(runner\.position\.x-lanes\[p\.lane\]\)<\.78/);
});

test("configurações possuem tela, modo leve persistente e ajuste no redimensionamento",()=>{
  assert.match(prototype3dSource,/id="settings-screen"/);
  assert.match(prototype3dSource,/neon-runner-quality-v1/);
  assert.match(prototype3dSource,/visualQuality==='lite'\?Math\.min\(devicePixelRatio,1\)/);
  assert.match(prototype3dSource,/id="close-settings"/);
});

test("protótipo 3D integra missões diárias e semanais com rotação por data local",()=>{
  assert.match(prototype3dSource,/CHALLENGE_DAILY=/);
  assert.match(prototype3dSource,/CHALLENGE_WEEKLY=/);
  assert.match(prototype3dSource,/function localDayKey/);
  assert.match(prototype3dSource,/function localWeekKey/);
  assert.match(prototype3dSource,/function addChallengeProgress/);
  assert.match(prototype3dSource,/neon-runner-challenges-v1/);
});
test("estatísticas de carreira e conquistas são persistidas",()=>{
  assert.match(prototype3dSource,/neon-runner-career-v1/);
  assert.match(prototype3dSource,/function loadCareer/);
  assert.match(prototype3dSource,/career\.bestDistance/);
  assert.match(prototype3dSource,/Lenda dos trilhos/);
});
test("Super Tênis e Headstart possuem coleta, temporizadores e efeitos de corrida",()=>{
  assert.match(prototype3dSource,/sneakersT/);
  assert.match(prototype3dSource,/headstartT/);
  assert.match(prototype3dSource,/Pulos mais altos/);
  assert.match(prototype3dSource,/Aceleração e proteção/);
  assert.match(prototype3dSource,/types=\['magnet','shield','double','credit','xp','jetpack','score2x','sneakers','headstart'\]/);
});
test("temporadas aplicam paletas visuais automáticas",()=>{
  assert.match(prototype3dSource,/function applySeasonVisuals/);
  assert.match(prototype3dSource,/windowMats\.forEach/);
  assert.match(prototype3dSource,/fog:0x9abbd4/);
  assert.match(prototype3dSource,/applySeasonVisuals\(\)/);
});
test("novos power-ups e dados de carreira são limpos e salvos no ciclo correto",()=>{
  assert.match(prototype3dSource,/saveChallenges\(\);career\.runs\+\+/);
  assert.match(prototype3dSource,/sneakersT=headstartT=0/);
  assert.match(prototype3dSource,/headstartT<=0&&!ridingThisTrain/);
});

test("modo leve continua respeitado depois de redimensionar a janela",()=>{
  assert.match(prototype3dSource,/addEventListener\('resize',[\s\S]*?visualQuality==='lite'\?Math\.min\(devicePixelRatio,1\)/);
});
test("colisão calcula os limites do jogador uma vez por quadro",()=>{
  assert.match(prototype3dSource,/const playerBounds=new THREE\.Box3\(\)\.setFromObject\(runner\);for\(const o of obstacles\)/);
  assert.doesNotMatch(prototype3dSource,/for\(const o of obstacles\)\{[\s\S]{0,900}const playerBounds=new THREE\.Box3/);
});

test("protótipo 3D possui música procedural e efeitos sonoros principais",()=>{
  assert.match(prototype3dSource,/function initGameAudio/);
  assert.match(prototype3dSource,/function startGameMusic/);
  assert.match(prototype3dSource,/function audioSfx/);
  assert.match(prototype3dSource,/case'coin'/);
  assert.match(prototype3dSource,/case'train'/);
  assert.match(prototype3dSource,/case'crash'/);
  assert.match(prototype3dSource,/startGameMusic\('game'\)/);
  assert.match(prototype3dSource,/startGameMusic\('lobby'\)/);
});
test("configurações permitem ativar e desativar o som com preferência salva",()=>{
  assert.match(prototype3dSource,/id="audio-toggle"/);
  assert.match(prototype3dSource,/neon-runner-audio-v1/);
  assert.match(prototype3dSource,/setGameAudioEnabled\(!audioEnabled\)/);
});
test("coletas, controles, trens e colisões acionam efeitos sonoros",()=>{
  assert.match(prototype3dSource,/audioSfx\('coin'\)/);
  assert.match(prototype3dSource,/audioSfx\('token'\)/);
  assert.match(prototype3dSource,/audioSfx\('jump'\)/);
  assert.match(prototype3dSource,/audioSfx\('train'\)/);
  assert.match(prototype3dSource,/audioSfx\(hoverboardT>0\|\|shieldActive\?'shield':'crash'\)/);
});
