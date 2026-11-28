import{createInitialState,startRun,pauseRun,resumeRun}from"./core/state.js";
import{updateGame,frameDelta}from"./core/loop.js";
import{attachInput}from"./systems/input.js";
import{loadProgress,saveRun,saveProgress}from"./systems/progress.js";
import{HEROES,buyHero,equipHero}from"./systems/heroes.js";
import{DAILY_MISSIONS,ACHIEVEMENTS,ensureMissionState}from"./systems/missions.js";
import{STORE_ITEMS,HOVERBOARDS,buyCosmetic,equipCosmetic,buyHoverboard,equipHoverboard}from"./systems/store.js";
import{drawScene}from"./render/scene.js";
import{drawLobbyScene}from"./render/lobby.js";
const canvas=document.querySelector("#game-canvas"),ctx=canvas.getContext("2d"),state=createInitialState();
const lobby=document.querySelector("#lobby"),gameplay=document.querySelector("#gameplay"),over=document.querySelector("#game-over"),hud=document.querySelector("#hud"),count=document.querySelector("#countdown"),pauseOverlay=document.querySelector("#pause-overlay"),pauseButton=document.querySelector("#pause-button");
const distance=document.querySelector("#distance"),coins=document.querySelector("#coins"),level=document.querySelector("#level"),shieldLabel=document.querySelector("#shield-status"),boardButton=document.querySelector("#board-button");
const progress=loadProgress();let savedThisRun=false,toastTimer=0;
function showProgress(){Object.assign(progress,ensureMissionState(progress));document.querySelector("#menu-best").textContent=progress.bestScore;document.querySelector("#menu-wallet").textContent=progress.totalCoins;document.querySelector("#menu-keys").textContent=progress.keys;document.querySelector("#panel-best").textContent=progress.bestScore;document.querySelector("#panel-runs").textContent=progress.totalRuns;document.querySelector("#panel-distance").textContent=progress.totalDistance+" m";document.querySelector("#hero-name").textContent=(HEROES.find(h=>h.id===progress.equippedHero)||HEROES[0]).name.toUpperCase();renderMissionMini();}
showProgress();
function resize(){const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.floor(canvas.clientWidth*dpr);canvas.height=Math.floor(canvas.clientHeight*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}window.addEventListener("resize",resize);resize();
function notify(message){const el=document.querySelector("#toast");el.textContent=message;el.style.display="block";clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display="none",2200);}
function openPanel(title,copy){document.querySelector("#modal-title").textContent=title;document.querySelector("#modal-copy").textContent=copy;document.querySelector("#heroes-content").hidden=true;document.querySelector("#missions-content").hidden=true;document.querySelector("#store-content").hidden=true;document.querySelector("#panel-modal").hidden=false;}
function closePanel(){document.querySelector("#panel-modal").hidden=true;}
function syncPauseUI(){pauseOverlay.hidden=state.phase!=="paused";pauseButton.hidden=state.phase!=="run";}
function start(){closePanel();startRun(state);savedThisRun=false;lobby.hidden=true;over.hidden=true;pauseOverlay.hidden=true;gameplay.hidden=false;hud.style.display="flex";syncPauseUI();}
function backToLobby(){over.hidden=true;gameplay.hidden=true;pauseOverlay.hidden=true;lobby.hidden=false;showProgress();}
function renderMissionMini(){
 const entries=progress.dailyMissions||[],done=entries.filter(m=>m.completed).length,first=entries.find(m=>!m.completed);
 document.querySelector("#mission-progress").textContent=done+"/"+DAILY_MISSIONS.length;
 document.querySelector("#mission-title").textContent=first?(DAILY_MISSIONS.find(m=>m.id===first.id)?.title||"Missão diária"):"Todas concluídas!";
 const percent=first?Math.round(first.progress/DAILY_MISSIONS.find(m=>m.id===first.id).target*100):100;
 document.querySelector("#mission-bar").style.width=percent+"%";
}
function renderMissions(){
 const host=document.querySelector("#missions-content");host.replaceChildren();host.hidden=false;
 const wallet=document.createElement("div");wallet.className="mission-wallet";wallet.textContent="🪙 "+progress.totalCoins.toLocaleString("pt-BR")+" moedas   ·   🔑 "+progress.keys+" chaves";host.append(wallet);
 const heading=document.createElement("h3");heading.className="mission-section-title";heading.textContent="MISSÕES DO DIA";host.append(heading);
 for(const mission of DAILY_MISSIONS){const entry=progress.dailyMissions.find(m=>m.id===mission.id)||{progress:0,completed:false};const card=document.createElement("article");card.className="mission-card"+(entry.completed?" is-complete":"");
 const top=document.createElement("div");top.className="mission-card-top";const title=document.createElement("strong");title.textContent=(entry.completed?"✓ ":"")+mission.title;const reward=document.createElement("span");reward.textContent=(mission.reward.coins?"🪙 "+mission.reward.coins:"")+" "+(mission.reward.keys?"🔑 "+mission.reward.keys:"");top.append(title,reward);
 const desc=document.createElement("p");desc.textContent=mission.description;const track=document.createElement("div");track.className="mission-progress-track";const fill=document.createElement("i");fill.style.width=Math.min(100,entry.progress/mission.target*100)+"%";track.append(fill);
 const status=document.createElement("small");status.textContent=entry.completed?"RECOMPENSA RECEBIDA":entry.progress.toLocaleString("pt-BR")+" / "+mission.target.toLocaleString("pt-BR");
 card.append(top,desc,track,status);host.append(card);}
 const sub=document.createElement("h3");sub.className="mission-section-title";sub.textContent="CONQUISTAS DA CARREIRA";host.append(sub);
 for(const achievement of ACHIEVEMENTS){const unlocked=(progress.unlockedAchievements||[]).includes(achievement.id),card=document.createElement("article");card.className="achievement-card"+(unlocked?" is-unlocked":"");
 const title=document.createElement("strong");title.textContent=(unlocked?"🏆 ":"🔒 ")+achievement.title;const desc=document.createElement("p");desc.textContent=achievement.description;const reward=document.createElement("small");reward.textContent=unlocked?"CONQUISTA DESBLOQUEADA":"Recompensa: "+(achievement.reward.coins?"🪙 "+achievement.reward.coins:"")+" "+(achievement.reward.keys?"🔑 "+achievement.reward.keys:"");card.append(title,desc,reward);host.append(card);}
}

function renderStore(){
 const host=document.querySelector("#store-content");host.replaceChildren();host.hidden=false;
 const wallet=document.createElement("div");wallet.className="heroes-wallet";wallet.textContent="🪙 "+progress.totalCoins.toLocaleString("pt-BR")+" moedas";host.append(wallet);
 const addSection=(title,items,ownedField,equippedField,buy,equip)=>{
  const heading=document.createElement("h3");heading.className="mission-section-title";heading.textContent=title;host.append(heading);
  const grid=document.createElement("div");grid.className="store-grid";
  for(const item of items){
   const owned=(progress[ownedField]||[]).includes(item.id),equipped=progress[equippedField]===item.id;
   const card=document.createElement("article");card.className="store-card"+(equipped?" is-equipped":"");
   const preview=document.createElement("span");preview.className="store-preview";preview.style.setProperty("--trail-color",item.color);preview.textContent=title.includes("PRANCHAS")?"▱":"✦";
   const name=document.createElement("strong");name.textContent=item.name;
   const desc=document.createElement("p");desc.textContent=item.description;
   const action=document.createElement("button");action.className="hero-action";
   if(equipped){action.textContent="✓ EQUIPADO";action.disabled=true;}
   else if(owned){action.textContent="EQUIPAR";action.addEventListener("click",()=>{const r=equip(progress,item.id);if(!r.ok)return;Object.assign(progress,r.data);saveProgress(progress);showProgress();renderStore();notify(item.name+" equipado!");});}
   else{action.textContent=item.price===0?"GRÁTIS":"🪙 "+item.price.toLocaleString("pt-BR");action.addEventListener("click",()=>{const r=buy(progress,item.id);if(!r.ok){notify(r.reason==="funds"?"Moedas insuficientes!":"Não foi possível comprar este item.");return;}Object.assign(progress,r.data);saveProgress(progress);showProgress();renderStore();notify(item.name+" comprado e equipado!");});}
   card.append(preview,name,desc,action);grid.append(card);
  }
  host.append(grid);
 };
 addSection("RASTROS DE CORRIDA",STORE_ITEMS,"ownedCosmetics","equippedTrail",buyCosmetic,equipCosmetic);
 addSection("PRANCHAS VOADORAS",HOVERBOARDS,"ownedBoards","equippedBoard",buyHoverboard,equipHoverboard);
}
function activateHoverboard(){
 if(state.phase!=="run"||state.boardTime>0)return false;
 if(!(progress.ownedBoards||[]).includes(progress.equippedBoard))return false;
 state.boardTime=10;notify("Hoverboard ativada! Proteção por 10 segundos.");return true;
}

function renderHeroes(){
 const host=document.querySelector("#heroes-content");host.replaceChildren();host.hidden=false;
 const wallet=document.createElement("div");wallet.className="heroes-wallet";wallet.textContent="🪙 "+progress.totalCoins.toLocaleString("pt-BR")+"   🔑 "+progress.keys;host.append(wallet);
 const grid=document.createElement("div");grid.className="heroes-grid";
 for(const hero of HEROES){const owned=progress.ownedHeroes.includes(hero.id),equipped=progress.equippedHero===hero.id,card=document.createElement("article");card.className="hero-card"+(equipped?" is-equipped":"");
 const head=document.createElement("div");head.className="hero-card-head";const avatar=document.createElement("span");avatar.className="hero-avatar";avatar.style.setProperty("--hero-color",hero.color);avatar.textContent=hero.name.slice(0,1);
 const details=document.createElement("div");details.className="hero-details";const name=document.createElement("div");name.className="hero-name";name.textContent=hero.name;const rarity=document.createElement("small");rarity.textContent=hero.rarity;details.append(name,rarity);head.append(avatar,details);card.append(head);
 const ability=document.createElement("p");ability.className="hero-ability";ability.textContent=hero.ability;card.append(ability);
 const action=document.createElement("button");action.className="hero-action";
 if(equipped){action.textContent="✓ EQUIPADO";action.disabled=true;}
 else if(owned){action.textContent="EQUIPAR";action.addEventListener("click",()=>{const r=equipHero(progress,hero.id);if(!r.ok)return;Object.assign(progress,r.data);saveProgress(progress);showProgress();renderHeroes();notify(hero.name+" equipado!");});}
 else{action.textContent=(hero.currency==="keys"?"🔑 ":"🪙 ")+hero.price.toLocaleString("pt-BR");action.addEventListener("click",()=>{const r=buyHero(progress,hero.id);if(!r.ok){notify(r.reason==="funds"?"Você ainda não tem recursos suficientes.":"Não foi possível comprar este herói.");return;}Object.assign(progress,r.data);saveProgress(progress);showProgress();renderHeroes();notify(hero.name+" desbloqueado e equipado!");});}
 card.append(action);grid.append(card);}
 host.append(grid);
}
window.addEventListener("keydown",e=>{if(e.key==="Escape"||e.key.toLowerCase()==="p"){if(pauseRun(state)){e.preventDefault();syncPauseUI();}else if(resumeRun(state)){e.preventDefault();syncPauseUI();}}});
pauseButton.addEventListener("click",()=>{if(pauseRun(state))syncPauseUI();});
boardButton.addEventListener("click",activateHoverboard);document.querySelector("#resume-button").addEventListener("click",()=>{if(resumeRun(state))syncPauseUI();});document.querySelector("#pause-restart-button").addEventListener("click",start);document.querySelector("#pause-menu-button").addEventListener("click",backToLobby);
document.querySelector("#start-button").addEventListener("click",start);document.querySelector("#restart-button").addEventListener("click",start);document.querySelector("#menu-button").addEventListener("click",backToLobby);document.querySelector("#close-modal").addEventListener("click",closePanel);
document.querySelector("#heroes-button").addEventListener("click",()=>{openPanel("SELEÇÃO DE HERÓIS","Escolha seu corredor. Heróis desbloqueados podem ser equipados; novos heróis são comprados com moedas ou chaves.");renderHeroes();});
document.querySelector("#missions-button").addEventListener("click",()=>{openPanel("MISSÕES E CONQUISTAS","Complete objetivos nas corridas para ganhar moedas e chaves. As recompensas são creditadas automaticamente.");renderMissions();});
document.querySelector("#modes-button").addEventListener("click",()=>openPanel("MODOS DE JOGO","Os modos Clássico, Treino, Fever e Revezamento serão conectados durante a migração dos sistemas originais."));
document.querySelector("#ranking-button").addEventListener("click",()=>openPanel("RANKING","Seu recorde local está salvo. O ranking será integrado quando o sistema de classificação for migrado."));
document.querySelector("#shop-button").addEventListener("click",()=>{openPanel("LOJA","Compre e equipe rastros cosméticos usando as moedas conquistadas nas corridas.");renderStore();});
document.querySelector("#settings-button").addEventListener("click",()=>openPanel("CONFIGURAÇÕES","As opções de áudio, idioma e acessibilidade serão conectadas na etapa de migração das configurações."));
document.querySelector("#profile-button").addEventListener("click",()=>openPanel("PERFIL","Estatísticas locais da sua carreira aparecem no painel de progresso. O perfil original será integrado depois."));
attachInput(canvas,state,activateHoverboard);
function tick(now){const dt=frameDelta(now,state.lastFrame||now);state.lastFrame=now;if(!lobby.hidden){const hero=HEROES.find(h=>h.id===progress.equippedHero)||HEROES[0];drawLobbyScene(canvas,ctx,now,hero,STORE_ITEMS.find(item=>item.id===progress.equippedTrail),HOVERBOARDS.find(item=>item.id===progress.equippedBoard));}else{updateGame(state,dt);count.textContent=state.phase==="countdown"?String(Math.ceil(state.countdown)):"";syncPauseUI();if(state.phase==="over"){if(!savedThisRun){const beforeMissions=(progress.dailyMissions||[]).filter(m=>m.completed).length,beforeAchievements=(progress.unlockedAchievements||[]).length;Object.assign(progress,saveRun(progress,state));savedThisRun=true;document.querySelector("#final-distance").textContent=Math.floor(state.distance);document.querySelector("#final-score").textContent=state.score;document.querySelector("#final-coins").textContent=state.runCoins;document.querySelector("#final-best").textContent=progress.bestScore;showProgress();const newMissions=(progress.dailyMissions||[]).filter(m=>m.completed).length-beforeMissions,newAchievements=(progress.unlockedAchievements||[]).length-beforeAchievements;if(newMissions>0||newAchievements>0)notify("Objetivo concluído! Recompensas adicionadas.");}over.hidden=false;gameplay.hidden=true;}drawScene(canvas,ctx,state,now,HEROES.find(h=>h.id===progress.equippedHero)||HEROES[0],STORE_ITEMS.find(item=>item.id===progress.equippedTrail),HOVERBOARDS.find(item=>item.id===progress.equippedBoard));distance.textContent=Math.floor(state.distance);coins.textContent=state.coins;level.textContent=state.level;boardButton.hidden=state.phase!=="run";boardButton.disabled=state.boardTime>0;boardButton.textContent=state.boardTime>0?"PRANCHA "+Math.ceil(state.boardTime)+"s":"PRANCHA · B";const activeBoosts=[];if(state.boardTime>0)activeBoosts.push("HOVERBOARD "+Math.ceil(state.boardTime)+"s");if(state.shield)activeBoosts.push("ESCUDO");if(state.magnetTime>0)activeBoosts.push("ÍMÃ "+Math.ceil(state.magnetTime)+"s");if(state.doubleCoinsTime>0)activeBoosts.push("MOEDAS 2X "+Math.ceil(state.doubleCoinsTime)+"s");shieldLabel.textContent=activeBoosts.length?activeBoosts.join(" · "):"SEM POWER-UP";}requestAnimationFrame(tick);}
requestAnimationFrame(tick);
