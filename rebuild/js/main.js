import{createInitialState,startRun}from"./core/state.js";
import{updateGame,frameDelta}from"./core/loop.js";
import{attachInput}from"./systems/input.js";
import{loadProgress,saveRun}from"./systems/progress.js";
import{drawScene}from"./render/scene.js";
import{drawLobbyScene}from"./render/lobby.js";
const canvas=document.querySelector("#game-canvas"),ctx=canvas.getContext("2d"),state=createInitialState();
const lobby=document.querySelector("#lobby"),gameplay=document.querySelector("#gameplay"),over=document.querySelector("#game-over"),hud=document.querySelector("#hud"),count=document.querySelector("#countdown");
const distance=document.querySelector("#distance"),coins=document.querySelector("#coins"),level=document.querySelector("#level"),shieldLabel=document.querySelector("#shield-status");
const progress=loadProgress();let savedThisRun=false,toastTimer=0;
function showProgress(){document.querySelector("#menu-best").textContent=progress.bestScore;document.querySelector("#menu-wallet").textContent=progress.totalCoins;document.querySelector("#panel-best").textContent=progress.bestScore;document.querySelector("#panel-runs").textContent=progress.totalRuns;document.querySelector("#panel-distance").textContent=progress.totalDistance+" m";}
showProgress();
function resize(){const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.floor(canvas.clientWidth*dpr);canvas.height=Math.floor(canvas.clientHeight*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
window.addEventListener("resize",resize);resize();
function notify(message){const el=document.querySelector("#toast");el.textContent=message;el.style.display="block";clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display="none",2200);}
function openPanel(title,copy){document.querySelector("#modal-title").textContent=title;document.querySelector("#modal-copy").textContent=copy;document.querySelector("#panel-modal").hidden=false;}
function closePanel(){document.querySelector("#panel-modal").hidden=true;}
function start(){closePanel();startRun(state);savedThisRun=false;lobby.hidden=true;over.hidden=true;gameplay.hidden=false;hud.style.display="flex";}
function backToLobby(){over.hidden=true;gameplay.hidden=true;lobby.hidden=false;showProgress();}
document.querySelector("#start-button").addEventListener("click",start);
document.querySelector("#restart-button").addEventListener("click",start);
document.querySelector("#menu-button").addEventListener("click",backToLobby);
document.querySelector("#close-modal").addEventListener("click",closePanel);
document.querySelector("#heroes-button").addEventListener("click",()=>openPanel("HERÓIS","A seleção de personagens será conectada à coleção original na próxima etapa. Seu progresso atual está preservado."));
document.querySelector("#missions-button").addEventListener("click",()=>openPanel("MISSÕES","O painel de missões está sendo preparado para receber as missões diárias e semanais do Neon Runner original."));
document.querySelector("#modes-button").addEventListener("click",()=>openPanel("MODOS DE JOGO","Os modos Clássico, Treino, Fever e Revezamento serão conectados durante a migração dos sistemas originais."));
document.querySelector("#ranking-button").addEventListener("click",()=>openPanel("RANKING","Seu recorde local está salvo. O ranking será integrado quando o sistema de classificação for migrado."));
document.querySelector("#shop-button").addEventListener("click",()=>openPanel("LOJA","A loja visual está pronta para receber heróis, trilhas, pranchas e melhorias. As compras ainda não estão ativadas nesta reconstrução."));
document.querySelector("#settings-button").addEventListener("click",()=>openPanel("CONFIGURAÇÕES","As opções de áudio, idioma e acessibilidade serão conectadas na etapa de migração das configurações."));
document.querySelector("#profile-button").addEventListener("click",()=>openPanel("PERFIL","Estatísticas locais da sua carreira aparecem no painel de progresso. O perfil original será integrado depois."));
attachInput(canvas,state);
function tick(now){const dt=frameDelta(now,state.lastFrame||now);state.lastFrame=now;
 if(!lobby.hidden){drawLobbyScene(canvas,ctx,now);}
 else{updateGame(state,dt);count.textContent=state.phase==="countdown"?String(Math.ceil(state.countdown)):"";if(state.phase==="over"){if(!savedThisRun){Object.assign(progress,saveRun(progress,state));savedThisRun=true;document.querySelector("#final-distance").textContent=Math.floor(state.distance);document.querySelector("#final-score").textContent=state.score;document.querySelector("#final-coins").textContent=state.runCoins;document.querySelector("#final-best").textContent=progress.bestScore;showProgress();}over.hidden=false;gameplay.hidden=true;}drawScene(canvas,ctx,state,now);distance.textContent=Math.floor(state.distance);coins.textContent=state.coins;level.textContent=state.level;shieldLabel.textContent=state.shield?"ESCUDO ATIVO":"SEM ESCUDO";}
 requestAnimationFrame(tick);}
requestAnimationFrame(tick);
