import { drawSnowmanModel } from "./snowman.js";

const PALETTES = {
  rex:{suit:"#e8edf0",accent:"#4aa3ff",dark:"#23344d",hair:"#382a36",gear:"cap"},
  luna:{suit:"#f3e8f0",accent:"#ff5fa2",dark:"#522d58",hair:"#40243f",gear:"ponytail"},
  kai:{suit:"#f0eee2",accent:"#3ddc84",dark:"#1c5947",hair:"#242b35",gear:"headband"},
  mec:{suit:"#d99a42",accent:"#e8a33d",dark:"#34465a",hair:"#4a3528",gear:"goggles"},
  pixel:{suit:"#172c4b",accent:"#00e5ff",dark:"#101c36",hair:"#243d58",gear:"visor"},
  zed:{suit:"#39314f",accent:"#b36bff",dark:"#171426",hair:"#171426",gear:"hood"},
  ninja:{suit:"#252b3b",accent:"#a7b0c7",dark:"#111724",hair:"#111724",gear:"mask"},
  atl:{suit:"#f2f3e9",accent:"#2fd0c0",dark:"#174b50",hair:"#54372b",gear:"headband"},
  blaze:{suit:"#4b2630",accent:"#ff5722",dark:"#291b2b",hair:"#3a2022",gear:"flame"},
  nova:{suit:"#dce8f6",accent:"#ffb020",dark:"#304d76",hair:"#d9e5f4",gear:"antenna"},
  echo:{suit:"#c8f8f4",accent:"#9ef0ff",dark:"#28536a",hair:"#d6ffff",gear:"visor"}
};
export const HERO_VISUALS=Object.freeze(Object.keys(PALETTES));
const rounded=(c,x,y,w,h,r,fill,stroke)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}};
function drawGear(c,gear,a,t){
  c.save();
  if(gear==="cap"){rounded(c,-13,-105,27,10,4,a,"#ffe0b2");rounded(c,1,-100,19,4,2,"#bd292b");}
  if(gear==="ponytail"){c.fillStyle="#5b3155";c.beginPath();c.ellipse(13,-91,7,17,.5,0,Math.PI*2);c.fill();c.fillStyle=a;c.beginPath();c.arc(0,-102,13,Math.PI,Math.PI*2);c.fill();c.fillRect(-13,-101,26,5);}
  if(gear==="headband"){c.fillStyle="#f4f0e2";c.fillRect(-13,-101,26,5);c.fillStyle=a;c.fillRect(8,-100,12,3);c.fillStyle="#262d37";c.beginPath();c.arc(0,-102,12,Math.PI,Math.PI*2);c.fill();}
  if(gear==="goggles"){c.fillStyle="#303d4c";c.beginPath();c.arc(0,-102,13,Math.PI,Math.PI*2);c.fill();rounded(c,-12,-100,10,6,2,"#f7c75a","#fff1b5");rounded(c,2,-100,10,6,2,"#f7c75a","#fff1b5");c.fillStyle="#fff";c.fillRect(-10,-99,3,2);c.fillRect(4,-99,3,2);}
  if(gear==="visor"){rounded(c,-14,-103,28,12,5,"#10263d",a);c.fillStyle="#bfffff";c.globalAlpha=.8;c.fillRect(-9,-99,18,2);c.globalAlpha=1;}
  if(gear==="hood"){c.fillStyle="#171426";c.beginPath();c.arc(0,-94,17,Math.PI,Math.PI*2);c.lineTo(15,-88);c.lineTo(-15,-88);c.closePath();c.fill();rounded(c,-12,-102,24,7,4,a);}
  if(gear==="mask"){c.fillStyle="#111724";c.beginPath();c.arc(0,-101,13,Math.PI,Math.PI*2);c.fill();c.fillStyle=a;c.fillRect(-12,-96,24,7);c.fillStyle="#e9f2ff";c.fillRect(-7,-101,4,2);c.fillRect(3,-101,4,2);}
  if(gear==="flame"){c.fillStyle="#39202a";c.beginPath();c.arc(0,-101,13,Math.PI,Math.PI*2);c.fill();for(let i=0;i<3;i++){c.fillStyle=i%2?"#ffb020":"#ff5722";c.beginPath();c.moveTo(-9+i*8,-103);c.quadraticCurveTo(-15+i*8,-116-t*.006%4,-5+i*8,-112);c.quadraticCurveTo(-2+i*8,-107,-9+i*8,-103);c.fill();}}
  if(gear==="antenna"){c.strokeStyle=a;c.lineWidth=3;c.beginPath();c.moveTo(6,-107);c.lineTo(10,-120);c.stroke();c.fillStyle="#fff0a5";c.shadowColor=a;c.shadowBlur=10;c.beginPath();c.arc(10,-121,4,0,Math.PI*2);c.fill();c.shadowBlur=0;rounded(c,-14,-104,28,10,5,"#dce8f6",a);}
  if(gear==="ponytail"||gear==="headband"){} 
  c.restore();
}
export function drawHeroSprite(ctx,x,y,scale,hero={},time=0,player={},shield=false,mode="run"){
  if(drawSnowmanModel(ctx,x,y,scale,time,player,mode))return;
  const id=hero?.id||"rex",p=PALETTES[id]||PALETTES.rex;
  const c=ctx,phase=time*.012,run=mode==="run",bob=mode==="lobby"?Math.sin(time*.002+id.length)*1.8:Math.abs(Math.sin(phase))*1.8;
  const stride=run?Math.sin(phase)*9:Math.sin(time*.0015)*2;
  const jumping=(player.jump||0)>0,sliding=(player.slide||0)>0;
  c.save();c.translate(x,y);c.scale(scale,scale);
  if(id==="echo"){c.globalAlpha=.82;c.shadowColor=p.accent;c.shadowBlur=14;}
  c.fillStyle="#0006";c.beginPath();c.ellipse(0,2,25,6,0,0,Math.PI*2);c.fill();
  if(shield){c.strokeStyle="#55f4ff";c.lineWidth=2.5;c.shadowColor="#55eaff";c.shadowBlur=17;c.beginPath();c.ellipse(0,-49,31,49,0,0,Math.PI*2);c.stroke();c.shadowBlur=0;}
  if(id==="nova"){c.strokeStyle=p.accent;c.lineWidth=2;c.beginPath();c.arc(0,-59,34,Math.PI*1.08,Math.PI*1.92);c.stroke();}
  if(id==="zed"||id==="ninja"||id==="echo"){
    c.fillStyle=id==="echo"?"#9ef0ff88":p.dark;c.beginPath();c.moveTo(-12,-73);c.quadraticCurveTo(-28,-57,-20+Math.sin(phase)*3,-20);c.lineTo(0,-34);c.lineTo(14,-19);c.quadraticCurveTo(29,-57,12,-73);c.closePath();c.fill();
  }
  if(!sliding){
    c.strokeStyle=p.dark;c.lineWidth=9;c.lineCap="round";c.beginPath();c.moveTo(-9,-25+bob);c.lineTo(-11+stride,-5);c.moveTo(9,-25+bob);c.lineTo(11-stride,-5);c.stroke();
    rounded(c,-22+stride,-9,17,8,4,id==="blaze"?"#ff9c35":"#f5f0df",p.accent);rounded(c,7-stride,-9,18,8,4,id==="blaze"?"#ff9c35":"#f5f0df",p.accent);
  }else{
    rounded(c,-22,-25,44,13,6,p.suit,p.accent);c.strokeStyle=p.dark;c.lineWidth=8;c.beginPath();c.moveTo(-12,-14);c.lineTo(-18,-3);c.moveTo(12,-14);c.lineTo(18,-3);c.stroke();
  }
  if(id==="mec"){rounded(c,-25,-76,13,38,4,"#b8792d","#f4ca73");rounded(c,12,-76,13,38,4,"#b8792d","#f4ca73");}
  else if(id==="nova"){rounded(c,-24,-75,9,39,4,p.dark,p.accent);rounded(c,15,-75,9,39,4,p.dark,p.accent);}
  else if(id==="atl"){rounded(c,-22,-77,7,33,3,p.accent);rounded(c,15,-77,7,33,3,p.accent);}
  else {rounded(c,-23,-74,10,35,5,p.dark,p.accent);}
  rounded(c,-19,-78+bob,38,49,10,p.suit,p.accent);
  rounded(c,-16,-72+bob,32,31,7,p.accent,p.dark);
  if(id==="mec"){c.fillStyle="#f7d46a";c.fillRect(-13,-68+bob,26,4);c.fillStyle="#24384c";c.fillRect(-4,-64+bob,8,19);c.fillStyle="#f3c66b";c.beginPath();c.arc(0,-48+bob,3,0,Math.PI*2);c.fill();}
  else if(id==="luna"){c.fillStyle="#fff0f8";c.beginPath();c.moveTo(-12,-42+bob);c.lineTo(0,-51+bob);c.lineTo(12,-42+bob);c.lineTo(0,-35+bob);c.closePath();c.fill();}
  else if(id==="pixel"){c.fillStyle="#d7ffff";for(let i=0;i<3;i++)c.fillRect(-10+i*8,-64+bob+(i%2)*7,5,5);}
  else if(id==="blaze"){c.strokeStyle="#ffad32";c.lineWidth=3;c.beginPath();c.moveTo(-12,-67+bob);c.lineTo(12,-43+bob);c.moveTo(12,-67+bob);c.lineTo(-12,-43+bob);c.stroke();}
  else if(id==="nova"){c.fillStyle="#fff0aa";c.fillRect(-3,-69+bob,6,25);c.fillRect(-11,-59+bob,22,4);}
  else if(id==="echo"){c.fillStyle="#e9ffff";c.globalAlpha=.65;c.fillRect(-3,-67+bob,6,26);c.globalAlpha=1;}
  else {c.fillStyle="#fff1b8";c.fillRect(-2,-68+bob,4,22);}
  const armSwing=run?stride*.8:Math.sin(time*.0018)*2;
  c.strokeStyle=id==="echo"?"#9ef0ff":id==="mec"?"#d7ad83":"#dca77e";c.lineWidth=7;c.lineCap="round";c.beginPath();c.moveTo(-17,-68+bob);c.lineTo(-25-armSwing,-43);c.moveTo(17,-68+bob);c.lineTo(25+armSwing,-43);c.stroke();
  if(id==="mec"){c.fillStyle="#aebdcc";c.fillRect(22+armSwing,-47,5,12);c.fillRect(19+armSwing,-44,11,4);}
  if(id==="kai"){c.strokeStyle=p.accent;c.lineWidth=4;c.beginPath();c.moveTo(-23,-48);c.lineTo(-32,-39);c.stroke();}
  c.fillStyle=id==="echo"?"#d9ffff":"#dca77e";c.beginPath();c.arc(0,-88+bob,12,0,Math.PI*2);c.fill();
  c.fillStyle=p.hair;c.beginPath();c.arc(0,-94+bob,12,Math.PI,Math.PI*2);c.fill();
  if(id==="blaze"){c.beginPath();c.moveTo(-11,-95+bob);c.lineTo(-15,-110+bob);c.lineTo(-4,-101+bob);c.lineTo(2,-114+bob);c.lineTo(7,-100+bob);c.lineTo(14,-108+bob);c.lineTo(12,-92+bob);c.closePath();c.fill();}
  if(id==="ninja"||id==="echo"){c.fillStyle=p.accent;c.fillRect(-11,-91+bob,22,5);c.fillStyle="#fff";c.fillRect(-7,-90+bob,3,2);c.fillRect(4,-90+bob,3,2);}
  else {c.fillStyle="#293347";c.fillRect(-6,-90+bob,3,2);c.fillRect(4,-90+bob,3,2);}
  drawGear(c,p.gear,p.accent,time);
  if(id==="ninja"||id==="kai"){c.strokeStyle=p.accent;c.lineWidth=3;c.beginPath();c.moveTo(10,-98);c.quadraticCurveTo(27,-90+Math.sin(phase)*5,31,-81+Math.sin(phase)*7);c.stroke();}
  if(id==="blaze"){c.shadowColor="#ff6a22";c.shadowBlur=12;c.fillStyle="#ff9d2f";c.beginPath();c.arc(-23,-53,3+Math.sin(phase*2)*1.2,0,Math.PI*2);c.fill();c.shadowBlur=0;}
  if(id==="echo"){c.globalAlpha=.35;c.fillStyle="#fff";c.beginPath();c.arc(-15,-73,4,0,Math.PI*2);c.arc(17,-49,3,0,Math.PI*2);c.fill();}
  c.restore();
}


export function drawTrailEffect(ctx,x,y,scale,color="#67f4ff",time=0){
 if(!color||color==="#67f4ff"&&time===0)return;
 ctx.save();ctx.globalCompositeOperation="lighter";
 for(let i=0;i<4;i++){
  const phase=time*.004+i*1.7,px=x+Math.sin(phase)*scale*(7+i*3),py=y+scale*(5+i*8);
  ctx.globalAlpha=.68-i*.13;ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=10*scale;
  ctx.beginPath();ctx.arc(px,py,Math.max(1.5,scale*(2.8-i*.35)),0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}


const BOARD_STYLES={
 board_cyan:{body:"#173d66",edge:"#67f4ff",accent:"#d9ffff"},
 board_aurora:{body:"#542653",edge:"#ff72d2",accent:"#ffe1fa"},
 board_solar:{body:"#65401b",edge:"#ffd65a",accent:"#fff0ad"},
 board_void:{body:"#302052",edge:"#b36bff",accent:"#e8d7ff"}
};
export function drawHoverboard(ctx,x,y,scale,board={},time=0,active=false){
 const style=BOARD_STYLES[board?.id]||BOARD_STYLES.board_cyan;
 const pulse=active?1+Math.sin(time*.012)*.08:1;
 ctx.save();ctx.translate(x,y+5+Math.sin(time*.006)*1.5);ctx.scale(scale*pulse,scale);
 ctx.shadowColor=style.edge;ctx.shadowBlur=active?20:8;
 ctx.fillStyle=style.body;ctx.strokeStyle=style.edge;ctx.lineWidth=2.4;
 ctx.beginPath();ctx.moveTo(-35,-2);ctx.lineTo(-25,-9);ctx.lineTo(22,-9);ctx.lineTo(36,-2);ctx.lineTo(27,5);ctx.lineTo(-27,5);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.shadowBlur=0;ctx.fillStyle=style.accent;ctx.beginPath();ctx.moveTo(-20,-5);ctx.lineTo(19,-5);ctx.lineTo(25,-2);ctx.lineTo(-24,-2);ctx.closePath();ctx.fill();
 ctx.fillStyle=style.edge;ctx.globalAlpha=active ? .85 : .45;
 for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(-18+i*18,7,5,2+Math.sin(time*.01+i)*.7,0,0,Math.PI*2);ctx.fill();}
 ctx.globalAlpha=1;
 if(active){ctx.strokeStyle=style.edge;ctx.lineWidth=1.4;ctx.globalAlpha=.7;ctx.beginPath();ctx.moveTo(-17,11);ctx.lineTo(-27,20+Math.sin(time*.01)*2);ctx.moveTo(0,11);ctx.lineTo(0,22);ctx.moveTo(17,11);ctx.lineTo(27,20-Math.sin(time*.01)*2);ctx.stroke();}
 ctx.restore();
}
