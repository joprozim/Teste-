import{drawHeroSprite,drawTrailEffect,drawHoverboard}from"./hero.js";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
function roundRect(c,x,y,w,h,r,fill,stroke){
  c.beginPath();c.roundRect(x,y,w,h,r);
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.stroke();}
}
function gradient(c,x1,y1,x2,y2,stops){
  const g=c.createLinearGradient(x1,y1,x2,y2);
  for(const [p,col] of stops)g.addColorStop(p,col);
  return g;
}
const ROAD_HALF_WIDTH=.48;
const LANE_CENTER_OFFSET=.72;
function project(laneOffset,depth,w,h){
  const t=clamp(depth/720,0,1),p=Math.pow(t,1.48);
  const roadHalf=w*ROAD_HALF_WIDTH,center=w*.5;
  return {x:center+laneOffset*roadHalf*(.12+.88*p),y:h*.245+(h*.755)*p,scale:.16+.84*p,p};
}
// One coordinate system is shared by the runner, pickups, obstacles and rails.
// lane 0/1/2 maps to the exact center of the left/center/right track.
export function projectLane(lane,depth,w,h){
  return project((clamp(lane,0,2)-1)*LANE_CENTER_OFFSET,depth,w,h);
}
export function projectRail(lane,side,depth,w,h){
  const laneOffset=(clamp(lane,0,2)-1)*LANE_CENTER_OFFSET;
  return project(laneOffset+side*.14,depth,w,h);
}
function polygon(c,pts,fill,stroke){
  c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();
  c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.stroke();}
}
function drawSky(c,w,h,time){
  c.fillStyle=gradient(c,0,0,0,h*.72,[[0,"#53d8ff"],[.52,"#a7e8f3"],[1,"#f7d9a0"]]);c.fillRect(0,0,w,h);
  const sunX=w*.77,sunY=h*.16;
  const glow=c.createRadialGradient(sunX,sunY,2,sunX,sunY,w*.19);
  glow.addColorStop(0,"#fff6c8aa");glow.addColorStop(1,"#fff6c800");
  c.fillStyle=glow;c.fillRect(sunX-w*.2,sunY-w*.2,w*.4,w*.4);
  c.fillStyle="#fff0b5";c.beginPath();c.arc(sunX,sunY,Math.max(13,w*.035),0,Math.PI*2);c.fill();
  // distant hills and layered skyline
  for(let layer=0;layer<3;layer++){
    const y=h*(.29+layer*.045),amp=h*(.035+layer*.012);
    c.beginPath();c.moveTo(0,y+amp);
    for(let x=0;x<=w+20;x+=20)c.lineTo(x,y+Math.sin(x*.009+layer*2.2+time*.00012)*amp+Math.sin(x*.021+layer)*amp*.35);
    c.lineTo(w,h*.55);c.lineTo(0,h*.55);c.closePath();
    c.fillStyle=["#7bbd9d","#559d82","#397b70"][layer];c.fill();
  }
  // distant city blocks
  for(let i=0;i<18;i++){
    const bw=w*.025+(i%4)*w*.008,bh=h*(.06+(i*17%7)*.012),x=i*w/17;
    c.fillStyle=i%2?"#6d9d99":"#719a9a";
    c.fillRect(x,h*.39-bh,bw,bh);
    c.fillStyle="#d8f3d8aa";
    for(let yy=h*.4-bh+7;yy<h*.4-5;yy+=10)c.fillRect(x+4,yy,3,3);
  }
}
function drawSideScenery(c,w,h,time,offset){
  // Camadas de terreno e vegetação para dar largura e profundidade ao corredor.
  polygon(c,[{x:0,y:h*.32},{x:w*.25,y:h*.32},{x:w*.12,y:h},{x:0,y:h}],"#397f49");
  polygon(c,[{x:w,y:h*.32},{x:w*.75,y:h*.32},{x:w*.9,y:h},{x:w,y:h}],"#347747");
  // Prédios em blocos alternados, com fachadas, telhados e janelas.
  for(const side of [-1,1])for(let i=0;i<9;i++){
    const d=(i*92+offset*.42)%720,p=project(side*1.52,d,w,h),scale=p.scale;
    const bw=(15+(i%3)*7)*scale,bh=(48+(i*13%5)*12)*scale,x=p.x-bw/2,y=p.y-bh;
    const wall=i%3===0?"#d98e62":i%3===1?"#6b91a8":"#c6b27d";
    c.fillStyle="#253b45";c.fillRect(x-2*scale,y-3*scale,bw+4*scale,bh+5*scale);
    c.fillStyle=wall;c.fillRect(x,y,bw,bh);
    c.fillStyle=i%2?"#425d70":"#314b60";
    for(let wy=y+7*scale;wy<y+bh-4*scale;wy+=12*scale)
      for(let wx=x+4*scale;wx<x+bw-2*scale;wx+=9*scale){
        c.fillRect(wx,wy,4*scale,5*scale);
        c.fillStyle="#ffe6a0";c.fillRect(wx+1*scale,wy+1*scale,2*scale,2*scale);
        c.fillStyle=i%2?"#425d70":"#314b60";
      }
    c.fillStyle="#e8c18a";c.fillRect(x-2*scale,y-4*scale,bw+4*scale,4*scale);
  }
  // Árvores de formatos e alturas variados, em planos diferentes.
  for(let side of [-1,1])for(let i=0;i<12;i++){
    const d=((i*69+offset*.62)%720),p=project(side*(1.28+(i%3)*.13),d,w,h),s=5+p.scale*(22+(i%4)*5);
    const x=p.x,y=p.y;
    c.fillStyle="#62452f";c.fillRect(x-s*.11,y-s*.75,s*.22,s*.78);
    c.fillStyle=i%2?"#176b43":"#218b50";
    c.beginPath();c.arc(x,y-s*.88,s*.48,0,Math.PI*2);c.fill();
    c.fillStyle="#62bd69";c.beginPath();c.arc(x-s*.2,y-s*1.02,s*.2,0,Math.PI*2);c.fill();
  }
  // Postes de iluminação e placas de estação nas laterais.
  for(let i=0;i<7;i++){
    const d=(i*118+offset)%720;
    for(const side of [-1,1]){
      const p=project(side*1.08,d,w,h),scale=p.scale,x=p.x,y=p.y;
      c.strokeStyle="#34454b";c.lineWidth=Math.max(1,3*scale);
      c.beginPath();c.moveTo(x,y);c.lineTo(x,y-76*scale);c.lineTo(x+side*17*scale,y-76*scale);c.stroke();
      c.fillStyle="#fff0a4";c.shadowColor="#ffe58a";c.shadowBlur=10*scale;
      c.beginPath();c.arc(x+side*17*scale,y-76*scale,3*scale,0,Math.PI*2);c.fill();c.shadowBlur=0;
      if(i%3===0){
        roundRect(c,x-13*scale,y-59*scale,26*scale,13*scale,3*scale,"#176b78","#b7f5ed");
        c.fillStyle="#fff";c.font="bold "+Math.max(4,7*scale)+"px system-ui";c.textAlign="center";c.fillText("NEON",x,y-50*scale);
      }
    }
  }
  // Cabos aéreos convergindo no horizonte.
  for(let i=0;i<6;i++){
    const d=((i*132+offset)%720),a=project(-1.2,d,w,h),b=project(1.2,d,w,h);
    c.strokeStyle="#43545a";c.lineWidth=Math.max(1,1.8*a.scale);
    c.beginPath();c.moveTo(a.x,a.y-74*a.scale);c.quadraticCurveTo(w*.5,a.y-92*a.scale,b.x,b.y-74*b.scale);c.stroke();
  }
}
function drawTrain(c,w,h){
  const nearY=h*1.12,farY=h*.32,left=w*.69,right=w*1.12;
  polygon(c,[{x:left,y:farY},{x:right,y:farY+h*.015},{x:right,y:nearY},{x:left-w*.1,y:nearY}],"#173e51","#9ad8dc");
  polygon(c,[{x:left,y:farY},{x:left+w*.1,y:farY-h*.035},{x:right+w*.03,y:farY-h*.02},{x:right,y:farY+h*.015}],"#2d7888","#b6f1e8");
  for(let i=0;i<6;i++){
    const t=i/6,yy=mix(farY,nearY,t),xx=mix(left,right,t*.48);
    const winW=mix(w*.06,w*.12,t),winH=mix(h*.045,h*.13,t);
    roundRect(c,xx+winW*.18,yy+winH*.12,winW,winH,Math.max(2,winW*.12),"#173c50","#8edce2");
    c.fillStyle="#b7f5f0";c.globalAlpha=.35;c.fillRect(xx+winW*.25,yy+winH*.2,winW*.18,winH*.6);c.globalAlpha=1;
  }
  c.strokeStyle="#d2ffff";c.lineWidth=3;c.beginPath();c.moveTo(left,farY);c.lineTo(left-w*.1,nearY);c.stroke();
}
function drawTrack(c,w,h,offset){
  const horizon=h*.245,near=h*1.08;
  polygon(c,[{x:w*.5-w*.12,y:horizon},{x:w*.5+w*.12,y:horizon},{x:w*.99,y:near},{x:w*.01,y:near}],"#79634b");
  polygon(c,[{x:w*.5-w*.105,y:horizon},{x:w*.5+w*.105,y:horizon},{x:w*.94,y:near},{x:w*.06,y:near}],"#92765a");
  // ballast texture
  for(let i=0;i<95;i++){
    const d=(i*37+offset*1.8)%720,p=project((i%7-3)*.18,d,w,h);
    c.fillStyle=i%2?"#b59a73":"#65513e";c.globalAlpha=.55;
    c.fillRect(p.x,p.y,2+p.scale*4,1+p.scale*2);c.globalAlpha=1;
  }
  // sleepers recede into horizon
  for(let i=0;i<24;i++){
    const d=(i*34+offset)%720,p=project(0,d,w,h),half=(w*.1)*(p.scale);
    c.fillStyle="#4b382e";c.fillRect(w*.5-half,p.y-2-p.scale*5,half*2,4+p.scale*10);
    c.fillStyle="#b28b61";c.fillRect(w*.5-half,p.y-2-p.scale*5,half*2,Math.max(1,p.scale*2));
  }
  // Three complete railway tracks: two rails per lane, converging to the horizon.
  for(let lane=0;lane<3;lane++){
    for(const side of [-1,1]){
      const top=projectRail(lane,side,0,w,h),bottom=projectRail(lane,side,720,w,h);
      c.strokeStyle="#3a4146";c.lineWidth=7;c.beginPath();c.moveTo(top.x,top.y);c.lineTo(bottom.x,bottom.y);c.stroke();
      c.strokeStyle="#c6c8c4";c.lineWidth=3;c.beginPath();c.moveTo(top.x,top.y);c.lineTo(bottom.x,bottom.y);c.stroke();
      c.strokeStyle="#f1e6c9";c.lineWidth=1;c.beginPath();c.moveTo(top.x-1,top.y);c.lineTo(bottom.x-1,bottom.y);c.stroke();
    }
  }
  // Separators run exactly between the three track centers.
  c.strokeStyle="#f5dfb477";c.lineWidth=1.5;c.setLineDash([7,12]);
  for(const lane of [-1/3,1/3]){
    const a=project(lane,0,w,h),b=project(lane,720,w,h);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
  }
  c.setLineDash([]);
}
function drawCoin(c,x,y,r,spin){
  c.save();c.translate(x,y);c.scale(Math.max(.22,Math.abs(Math.cos(spin))),1);
  c.shadowColor="#ffd42a";c.shadowBlur=r*.9;
  const g=c.createRadialGradient(-r*.3,-r*.35,1,0,0,r);
  g.addColorStop(0,"#fff7a8");g.addColorStop(.45,"#ffc928");g.addColorStop(1,"#d77a08");
  c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
  c.shadowBlur=0;c.strokeStyle="#fff0a0";c.lineWidth=Math.max(1,r*.12);c.stroke();
  c.fillStyle="#fff4bd";c.font="bold "+(r*1.05)+"px system-ui";c.textAlign="center";c.textBaseline="middle";c.fillText("$",0,1);
  c.restore();
}
function drawObstacle(c,o,w,h){
  const p=projectLane(o.lane,o.z,w,h),s=18+p.scale*62,x=p.x,y=p.y;
  c.save();c.translate(x,y);c.shadowColor="#ff542e";c.shadowBlur=12*p.scale;
  if(o.type==="slide"){
    // Barreira baixa de estação: estrutura metálica com faixas refletivas.
    roundRect(c,-s*.72,-s*.48,s*1.44,s*.43,5*p.scale,"#e9a52e","#fff0a1");
    c.fillStyle="#34434a";c.fillRect(-s*.62,-s*.48,s*.13,s*.43);c.fillRect(s*.49,-s*.48,s*.13,s*.43);
    c.strokeStyle="#fff0a1";c.lineWidth=Math.max(1,2*p.scale);
    c.beginPath();c.moveTo(-s*.42,-s*.39);c.lineTo(-s*.2,-s*.14);c.moveTo(s*.05,-s*.39);c.lineTo(s*.27,-s*.14);c.stroke();
  }else{
    // Frente de trem: para-brisa, faixa de identificação, faróis e para-choque.
    polygon(c,[{x:-s*.55,y:-s*.12},{x:-s*.49,y:-s*.91},{x:-s*.3,y:-s*1.13},{x:s*.3,y:-s*1.13},{x:s*.49,y:-s*.91},{x:s*.55,y:-s*.12}],"#17647a","#b8f4ed");
    roundRect(c,-s*.39,-s*.88,s*.78,s*.39,5*p.scale,"#142f45","#83d9df");
    c.fillStyle="#a8eaf0";c.fillRect(-s*.31,-s*.8,s*.19,s*.23);c.fillRect(s*.12,-s*.8,s*.19,s*.23);
    c.fillStyle="#ffcc55";c.fillRect(-s*.45,-s*.39,s*.9,s*.12);
    c.fillStyle="#f7f1cf";c.beginPath();c.arc(-s*.34,-s*.2,s*.065,0,Math.PI*2);c.arc(s*.34,-s*.2,s*.065,0,Math.PI*2);c.fill();
    roundRect(c,-s*.51,-s*.12,s*1.02,s*.16,3*p.scale,"#263943","#9ac7c8");
  }
  c.restore();
}
export function drawScene(canvas,ctx,state,time,hero={id:"rex"},trail=null,board=null){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  ctx.clearRect(0,0,w,h);
  drawSky(ctx,w,h,time);
  drawSideScenery(ctx,w,h,time,state.trackOffset);
  drawTrain(ctx,w,h);
  drawTrack(ctx,w,h,state.trackOffset);
  // far track lights and sparks
  for(let i=0;i<8;i++){
    const d=(i*96+state.trackOffset*1.25)%720,p=project(i%2?1.02:-1.02,d,w,h),r=2+p.scale*5;
    ctx.fillStyle="#ffe9a2";ctx.shadowColor="#ffe08a";ctx.shadowBlur=8;
    ctx.beginPath();ctx.arc(p.x,p.y-r*5,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  }
  // depth-sorted collectibles and obstacles
  const items=[
    ...state.coinsOnTrack.map(v=>({...v,kind:"coin"})),
    ...state.powerupsOnTrack.map(v=>({...v,kind:"power"})),
    ...state.obstacles.map(v=>({...v,kind:"obstacle"}))
  ].sort((a,b)=>a.z-b.z);
  for(const item of items){
    const p=projectLane(item.lane,item.z,w,h);
    if(item.kind==="coin")drawCoin(ctx,p.x,p.y-13*p.scale,8+p.scale*11,time*.009+item.z);
    else if(item.kind==="power"){
      const style=item.type==="magnet"?{glow:"#ff72d2",fill:"#f45dbb",ink:"#4a1238",label:"M"}:item.type==="double"?{glow:"#ffe36a",fill:"#ffc83d",ink:"#503400",label:"2×"}:{glow:"#45f5ff",fill:"#31d9e8",ink:"#073b51",label:"S"};
      ctx.save();ctx.shadowColor=style.glow;ctx.shadowBlur=20*p.scale;
      ctx.fillStyle=style.fill;ctx.beginPath();ctx.arc(p.x,p.y-22*p.scale,10+p.scale*9,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=style.ink;ctx.font="bold "+(item.type==="double"?Math.max(9,10+p.scale*5):12+p.scale*8)+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(style.label,p.x,p.y-22*p.scale);ctx.restore();
    }else drawObstacle(ctx,item,w,h);
  }
  const playerX=projectLane(Number.isFinite(state.player.lanePosition)?state.player.lanePosition:state.player.lane,720,w,h).x;
  const jumpY=state.player.jump*.22;
  const size=Math.min(w*.92,h*1.1)/390;
  drawTrailEffect(ctx,playerX,h*.91-jumpY,size*1.02,trail?.color,time);
  if(state.boardTime>0)drawHoverboard(ctx,playerX,h*.91-jumpY,size*1.02,board,time,true);
  drawHeroSprite(ctx,playerX,h*.91-jumpY,size*1.02,hero,time,state.player,state.shield||state.boardTime>0,state.boardTime>0?"surf":"run");
  // cinematic edge shade and speed streaks
  const vignette=ctx.createRadialGradient(w*.5,h*.55,h*.12,w*.5,h*.55,h*.8);
  vignette.addColorStop(0,"#00000000");vignette.addColorStop(1,"#07111b55");
  ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
}
