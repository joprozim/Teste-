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
function drawHero(c,x,y,s,t,hero={id:"rex",color:"#4aa3ff"}){
 c.save();c.translate(x,y);const bob=Math.sin(t*.0024)*s*.035;c.translate(0,bob);
 c.fillStyle="#0007";c.beginPath();c.ellipse(0,0,s*.42,s*.09,0,0,Math.PI*2);c.fill();
 // shadowed silhouette, sneakers, legs
 c.strokeStyle="#17233e";c.lineWidth=s*.13;c.lineCap="round";c.beginPath();c.moveTo(-s*.12,-s*.43);c.lineTo(-s*.18,-s*.08);c.moveTo(s*.12,-s*.43);c.lineTo(s*.18,-s*.08);c.stroke();
 rr(c,-s*.34,-s*.11,s*.3,s*.12,5,"#f5f5e8");rr(c,s*.06,-s*.11,s*.3,s*.12,5,"#f5f5e8");
 rr(c,-s*.28,-s*.91,s*.56,s*.52,12,hero.color||"#4aa3ff","#ffdf9a");rr(c,-s*.23,-s*.86,s*.46,s*.35,8,hero.id==="mec"?"#b7c3d0":hero.id==="ninja"?"#24283b":hero.id==="nova"?"#ffe18a":"#4ed4dc");
 c.strokeStyle="#e7b28c";c.lineWidth=s*.095;c.beginPath();c.moveTo(-s*.25,-s*.78);c.lineTo(-s*.4,-s*.43);c.moveTo(s*.25,-s*.78);c.lineTo(s*.4,-s*.43);c.stroke();
 c.fillStyle="#dca47d";c.beginPath();c.arc(0,-s*1.08,s*.19,0,Math.PI*2);c.fill();
 c.fillStyle="#382a36";c.beginPath();c.arc(0,-s*1.13,s*.2,Math.PI,Math.PI*2);c.fill();
 rr(c,-s*.22,-s*1.3,s*.44,s*.13,6,hero.id==="ninja"?"#25283b":hero.color||"#4aa3ff","#ffd1a2");c.fillStyle=hero.id==="pixel"?"#00f5ff":hero.id==="blaze"?"#ff9a28":"#ffd05b";c.fillRect(-s*.06,-s*.88,s*.12,s*.3);
 c.restore();
}
export function drawLobbyScene(canvas,ctx,time,hero={id:"rex",color:"#4aa3ff"}){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 ctx.clearRect(0,0,w,h);drawCity(ctx,w,h,time);drawTrain(ctx,w,h,time);drawPlatform(ctx,w,h,time);
 // station lamps and animated light streaks
 for(let i=0;i<6;i++){const x=(i*w/5+(time*.012)%w)%w;ctx.fillStyle="#7cecff";ctx.shadowColor="#42dfff";ctx.shadowBlur=16;ctx.fillRect(x,h*.31,3,h*.34);ctx.shadowBlur=0;}
 const scale=Math.min(w*.34,h*.48,230);drawHero(ctx,w*.5,h*.88,scale,time,hero);
 const haze=ctx.createLinearGradient(0,h*.45,0,h);haze.addColorStop(0,"#07132900");haze.addColorStop(1,"#07132999");ctx.fillStyle=haze;ctx.fillRect(0,h*.4,w,h*.6);
}
