import{drawHeroSprite,drawTrailEffect,drawHoverboard}from"./hero.js";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function grad(c,x1,y1,x2,y2,stops){const g=c.createLinearGradient(x1,y1,x2,y2);for(const [p,col] of stops)g.addColorStop(p,col);return g;}
function rr(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
function drawCity(c,w,h,t){
 c.fillStyle=grad(c,0,0,0,h,[[0,"#14285b"],[.42,"#2676a1"],[1,"#f4a45c"]]);c.fillRect(0,0,w,h);
 const sx=w*.78,sy=h*.19,glow=c.createRadialGradient(sx,sy,2,sx,sy,w*.22);glow.addColorStop(0,"#fff5bfaa");glow.addColorStop(1,"#fff5bf00");c.fillStyle=glow;c.fillRect(sx-w*.22,sy-w*.22,w*.44,w*.44);
 c.fillStyle="#ffe9ad";c.beginPath();c.arc(sx,sy,Math.max(12,w*.027),0,Math.PI*2);c.fill();
 for(let layer=0;layer<3;layer++){const base=h*(.42+layer*.055);c.fillStyle=["#386f86","#245b76","#183e62"][layer];c.beginPath();c.moveTo(0,base);for(let x=0;x<=w+20;x+=20)c.lineTo(x,base+Math.sin(x*.009+layer*2+t*.00012)*h*.035);c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.fill();}
 for(let i=0;i<22;i++){const bw=w*(.025+(i%3)*.008),bh=h*(.11+(i*13%9)*.018),x=i*w/21;c.fillStyle=i%2?"#214b70":"#1c4269";c.fillRect(x,h*.49-bh,bw,bh);c.fillStyle="#9deaff99";for(let yy=h*.5-bh+8;yy<h*.5-4;yy+=12)c.fillRect(x+5,yy,3,4);}
}
function drawTrain(c,w,h,t){
 const y=h*.55,trainX=((t*.035)%(w*1.8))-w*.65,tw=w*.54,th=h*.19;
 c.save();c.translate(trainX,y);
 rr(c,0,-th,tw,th*.83,12,"#173c65","#8aeaff");
 c.fillStyle="#23a6c2";c.fillRect(0,-th,tw,th*.16);
 for(let i=0;i<5;i++){rr(c,tw*.045+i*tw*.185,-th*.78,tw*.145,th*.38,6,"#a5efff","#e8ffff");c.fillStyle="#fff8";c.fillRect(tw*.06+i*tw*.185,-th*.74,tw*.035,th*.28);}
 c.fillStyle="#f8bd3c";c.fillRect(0,-th*.12,tw,th*.07);
 c.fillStyle="#101c3a";for(let i=0;i<6;i++){c.beginPath();c.arc(tw*.09+i*tw*.16,0,th*.12,0,Math.PI*2);c.fill();}
 c.restore();
}
function drawPlatform(c,w,h,t){
 c.fillStyle="#182947";c.fillRect(0,h*.7,w,h*.3);
 c.fillStyle="#263f62";c.fillRect(0,h*.69,w,h*.035);
 c.fillStyle="#ffd35d";c.fillRect(0,h*.69,w,h*.012);
 for(let i=0;i<24;i++){const x=(i*w/24+(t*.04)% (w/24))%w;c.fillStyle="#83dfff55";c.fillRect(x,h*.73,2,h*.22);}
 c.fillStyle="#111c32";c.fillRect(0,h*.94,w,h*.06);
}
export function drawLobbyScene(canvas,ctx,time,hero={id:"rex",color:"#4aa3ff"},trail=null,board=null){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 ctx.clearRect(0,0,w,h);drawCity(ctx,w,h,time);drawTrain(ctx,w,h,time);drawPlatform(ctx,w,h,time);
 // station lamps and animated light streaks
 for(let i=0;i<6;i++){const x=(i*w/5+(time*.012)%w)%w;ctx.fillStyle="#7cecff";ctx.shadowColor="#42dfff";ctx.shadowBlur=16;ctx.fillRect(x,h*.31,3,h*.34);ctx.shadowBlur=0;}
 const scale=Math.min(w*.34,h*.48,230);drawTrailEffect(ctx,w*.5,h*.88,scale/100,trail?.color,time);drawHoverboard(ctx,w*.5,h*.88,scale/100,board,time,false);drawHeroSprite(ctx,w*.5,h*.88,scale/100,hero,time,{},false,"lobby");
 const haze=ctx.createLinearGradient(0,h*.45,0,h);haze.addColorStop(0,"#07132900");haze.addColorStop(1,"#07132999");ctx.fillStyle=haze;ctx.fillRect(0,h*.4,w,h*.6);
}
