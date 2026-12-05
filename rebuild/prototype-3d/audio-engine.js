/* Neon Runner Mega — audio engine (Web Audio) */
(function(){
  let ctx=null, musicTimer=null, musicMode=null, musicStep=0;
  const sfxGain=0.95;
  // Lobby um pouco mais alto; corrida mantém nível confortável
  const musicGainGame=0.48, musicGainLobby=0.78;

  function ensure(){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return null;
    if(!ctx)ctx=new AC();
    if(ctx.state==='suspended'){try{ctx.resume()}catch(e){}}
    return ctx;
  }

  function beep(freq,dur,type,vol,slide){
    const c=ensure(); if(!c)return;
    const t0=c.currentTime;
    const osc=c.createOscillator(), gain=c.createGain(), filt=c.createBiquadFilter();
    osc.type=type||'square';
    osc.frequency.setValueAtTime(Math.max(20,freq),t0);
    if(slide)osc.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t0+dur);
    filt.type='lowpass'; filt.frequency.value=4200;
    gain.gain.setValueAtTime(Math.max(0.0001,(vol||0.08)*sfxGain),t0);
    gain.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    osc.connect(filt); filt.connect(gain); gain.connect(c.destination);
    osc.start(t0); osc.stop(t0+dur+0.03);
  }

  function noise(dur,vol){
    const c=ensure(); if(!c)return;
    const n=Math.max(1,Math.floor(c.sampleRate*dur));
    const buf=c.createBuffer(1,n,c.sampleRate), data=buf.getChannelData(0);
    for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/n,1.6);
    const src=c.createBufferSource(), gain=c.createGain(), filt=c.createBiquadFilter();
    src.buffer=buf; filt.type='bandpass'; filt.frequency.value=900; filt.Q.value=0.7;
    gain.gain.value=(vol||0.05)*sfxGain;
    src.connect(filt); filt.connect(gain); gain.connect(c.destination);
    src.start();
  }

  // Buzina de trem: dois tons graves longos (estilo horn)
  function trainHorn(){
    const c=ensure(); if(!c)return;
    const t0=c.currentTime;
    function blast(freq, start, dur, vol){
      const osc=c.createOscillator(), gain=c.createGain(), filt=c.createBiquadFilter();
      osc.type='sawtooth';
      osc.frequency.setValueAtTime(freq, t0+start);
      filt.type='lowpass'; filt.frequency.value=900;
      gain.gain.setValueAtTime(0.0001, t0+start);
      gain.gain.linearRampToValueAtTime(vol*sfxGain, t0+start+0.04);
      gain.gain.setValueAtTime(vol*sfxGain, t0+start+dur*0.7);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0+start+dur);
      osc.connect(filt); filt.connect(gain); gain.connect(c.destination);
      osc.start(t0+start); osc.stop(t0+start+dur+0.05);
    }
    blast(185, 0.00, 0.42, 0.11);
    blast(233, 0.00, 0.42, 0.08);
    blast(175, 0.48, 0.55, 0.12);
    blast(220, 0.48, 0.55, 0.09);
    noise(0.15, 0.02);
  }

  function sfx(name){
    try{
      if(!ensure())return;
      switch(String(name||'')){
        case 'coin': beep(980,0.06,'square',0.06); setTimeout(()=>beep(1480,0.09,'square',0.05),55); break;
        case 'token': beep(660,0.07,'triangle',0.07); setTimeout(()=>beep(990,0.1,'triangle',0.06),70); setTimeout(()=>beep(1320,0.12,'triangle',0.05),140); break;
        case 'jump': beep(180,0.14,'triangle',0.09,520); break;
        case 'slide': noise(0.12,0.045); beep(160,0.1,'sawtooth',0.03,80); break;
        case 'lane': beep(420,0.05,'square',0.04); setTimeout(()=>beep(560,0.05,'square',0.035),40); break;
        case 'power': beep(300,0.08,'sawtooth',0.05); setTimeout(()=>beep(450,0.08,'sawtooth',0.05),70); setTimeout(()=>beep(700,0.14,'square',0.05),150); break;
        case 'hover': beep(240,0.2,'sine',0.05,480); setTimeout(()=>beep(480,0.18,'sine',0.04,240),120); break;
        case 'train': trainHorn(); break;
        case 'crash': noise(0.22,0.08); beep(120,0.25,'sawtooth',0.07,40); break;
        case 'shield': beep(520,0.08,'triangle',0.06); setTimeout(()=>beep(780,0.12,'triangle',0.05),60); break;
        case 'gameover': beep(400,0.18,'square',0.07,200); setTimeout(()=>beep(220,0.28,'triangle',0.06,90),160); break;
        default: beep(440,0.06,'square',0.03); break;
      }
    }catch(e){console.warn('sfx',e)}
  }

  function stopMusic(){
    if(musicTimer){clearInterval(musicTimer);musicTimer=null}
    musicMode=null; musicStep=0;
  }

  function musicTick(){
    const c=ensure(); if(!c||!musicMode)return;
    const step=musicStep++;
    const isGame=musicMode==='game';
    const base=isGame?[98,123,147,185,147,123]:[130,164,196,164];
    const note=base[step%base.length];
    const mg=isGame?musicGainGame:musicGainLobby;
    const t0=c.currentTime;
    const osc=c.createOscillator(), gain=c.createGain();
    osc.type=isGame?'square':'sine';
    osc.frequency.value=note*(step%8===4?2:1);
    gain.gain.setValueAtTime(0.0001,t0);
    gain.gain.linearRampToValueAtTime((isGame?0.03:0.055)*mg,t0+0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001,t0+(isGame?0.18:0.32));
    osc.connect(gain); gain.connect(c.destination);
    osc.start(t0); osc.stop(t0+0.36);
    if(isGame&&step%4===0){
      const kick=c.createOscillator(), kg=c.createGain();
      kick.type='sine'; kick.frequency.setValueAtTime(140,t0); kick.frequency.exponentialRampToValueAtTime(50,t0+0.12);
      kg.gain.setValueAtTime(0.05*mg,t0); kg.gain.exponentialRampToValueAtTime(0.0001,t0+0.14);
      kick.connect(kg); kg.connect(c.destination); kick.start(t0); kick.stop(t0+0.15);
    }
  }

  function startMusic(mode){
    try{
      ensure();
      const next=String(mode||'lobby');
      if(musicMode===next&&musicTimer)return;
      stopMusic();
      musicMode=next; musicStep=0;
      musicTimer=setInterval(musicTick, next==='game'?220:300);
      musicTick();
    }catch(e){console.warn('music',e)}
  }

  window.__neonSfx = sfx;
  window.__neonMusic = startMusic;
  window.audioSfx = sfx;
  window.startGameMusic = startMusic;

  const unlock=()=>{try{ensure()}catch(e){}
    document.removeEventListener('touchstart',unlock);
    document.removeEventListener('pointerdown',unlock);
  };
  document.addEventListener('touchstart',unlock,{once:true,passive:true});
  document.addEventListener('pointerdown',unlock,{once:true});

  if(window.__pendingSfx){window.__pendingSfx.forEach(sfx);window.__pendingSfx=null}
  if(window.__pendingMusic){startMusic(window.__pendingMusic);window.__pendingMusic=null}

  console.info('[audio] Neon Runner audio engine ready (lobby louder + train horn)');
})();
