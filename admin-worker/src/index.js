// Atualização de publicação: sincronização do Worker ZIM Admin pelo branch main.
const COOKIE = "zim_admin_session";
// MODO DEMO TEMPORÁRIO: libera somente a interface estática e sem ações administrativas.
// Remova ou defina como false antes de conectar módulos reais.
const DEMO_MODE = true;
const DEMO_COOKIE = "zim_admin_demo";
const SESSION_SECONDS = 30 * 60;
const WINDOW_SECONDS = 15 * 60;
const MAX_ATTEMPTS = 5;

function json(data, status=200, headers={}) {
  return new Response(JSON.stringify(data), { status, headers: {
    "content-type":"application/json; charset=utf-8",
    "cache-control":"no-store",
    "x-content-type-options":"nosniff",
    ...headers
  }});
}
function html(body) {
  return new Response(body, { headers:{
    "content-type":"text/html; charset=utf-8",
    "cache-control":"no-store",
    "x-content-type-options":"nosniff",
    "referrer-policy":"no-referrer",
    "content-security-policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
  }});
}
function safeEqual(a,b) {
  const x=new TextEncoder().encode(String(a)), y=new TextEncoder().encode(String(b));
  let diff=x.length^y.length;
  for(let i=0;i<Math.max(x.length,y.length);i++) diff|=(x[i]||0)^(y[i]||0);
  return diff===0;
}
async function hmac(secret, value) {
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign","verify"]);
  const sig=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function cookieValue(request) {
  const raw=request.headers.get("Cookie")||"";
  const part=raw.split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="));
  return part ? decodeURIComponent(part.slice(COOKIE.length+1)) : "";
}
async function validSession(request,env,email) {
  if(!env.SESSION_SECRET) return false;
  const token=cookieValue(request).split(".");
  if(token.length!==2) return false;
  const [payload,signature]=token;
  let data;
  try { data=JSON.parse(atob(payload.replace(/-/g,"+").replace(/_/g,"/"))); } catch { return false; }
  if(!data || data.email!==email || data.exp<Date.now()/1000 || data.exp>Date.now()/1000+SESSION_SECONDS+60) return false;
  return safeEqual(signature,await hmac(env.SESSION_SECRET,payload));
}
function setCookie(value,maxAge=SESSION_SECONDS) {
  return `${COOKIE}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; HttpOnly; Secure; SameSite=Strict`;
}
function page() {
return html(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#07111f"><title>Painel ZIM</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 50% -10%,#123d57,#07111f 60%);color:#eefaff;font:15px system-ui,Arial;padding:24px}.wrap{max-width:900px;margin:5vh auto}.brand{font-size:13px;letter-spacing:.25em;color:#65e8ff;font-weight:900}.card{background:#0b1d2beF;border:1px solid #46dfff55;border-radius:22px;padding:26px;box-shadow:0 20px 80px #0008}.muted{color:#94b7c9}.field{display:block;width:100%;margin:12px 0;padding:14px;border-radius:12px;border:1px solid #376176;background:#06131f;color:white;font:inherit}.btn{padding:13px 18px;border:0;border-radius:12px;background:linear-gradient(100deg,#21c8f6,#5878ff);color:#03101a;font-weight:900;cursor:pointer}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-top:18px}.tile{border:1px solid #31566b;background:#0a1723;border-radius:15px;padding:17px}.tile b{display:block;margin-bottom:7px}.status{padding:10px 12px;border-radius:10px;background:#102b3a;margin:14px 0}.hidden{display:none!important}button:disabled{opacity:.5}
</style><body><main class="wrap"><div class="brand">ZIM SYSTEMS / OWNER CONSOLE</div><h1>Painel de Administração</h1><p class="muted">Neon Runner Mega · MODO DEMONSTRAÇÃO — somente interface, sem acesso administrativo real</p>
<section id="login" class="card"><h2>Acesso de demonstração</h2><p class="muted">Digite qualquer senha para abrir a prévia. Esta versão é somente visual.</p><form id="form"><label for="password">Senha administrativa</label><input class="field" id="password" type="password" autocomplete="current-password" minlength="1" maxlength="256" required><button class="btn" id="submit">Entrar no painel</button></form><div id="loginmsg" class="status" role="status">Aguardando autenticação do proprietário…</div></section>
<section id="dashboard" class="card hidden"><div style="display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap"><div><h2>Console ZIM</h2><p class="muted" id="who"></p></div><button class="btn" id="logout">Encerrar sessão</button></div><div class="status">MODO DEMONSTRAÇÃO · sem dados reais e sem ações administrativas</div><div class="grid"><div class="tile"><b>Jogadores</b><span class="muted">Módulo ainda não conectado ao backend do jogo</span></div><div class="tile"><b>Economia</b><span class="muted">Moedas e recompensas — integração pendente</span></div><div class="tile"><b>Personagens e mapas</b><span class="muted">Catálogo — integração pendente</span></div><div class="tile"><b>Eventos</b><span class="muted">Eventos e temporadas — integração pendente</span></div><div class="tile"><b>Diagnóstico</b><span class="muted">Status de serviços e registros — integração pendente</span></div><div class="tile"><b>Segurança</b><span class="muted">Login protegido e sessão temporária</span></div></div><p class="muted">Os módulos de alteração de dados só serão habilitados depois que o armazenamento do jogo tiver validação no servidor. Nenhuma ação administrativa é simulada neste painel.</p></section>
</main><script>
const $=id=>document.getElementById(id);async function check(){try{const r=await fetch('/api/session',{credentials:'same-origin'});const d=await r.json();if(d.ok){$('login').classList.add('hidden');$('dashboard').classList.remove('hidden');$('who').textContent=d.demo?'Prévia pública de demonstração':'Conectado como '+d.email;}else{$('login').classList.remove('hidden');$('dashboard').classList.add('hidden');$('loginmsg').textContent=d.message||'Confirme sua senha administrativa.';}}catch{$('loginmsg').textContent='Não foi possível verificar a sessão.';}}
$('form').addEventListener('submit',async e=>{e.preventDefault();$('submit').disabled=true;$('loginmsg').textContent='Verificando…';try{const r=await fetch('/api/login',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({password:$('password').value})});const d=await r.json();$('loginmsg').textContent=d.message||'Falha no login.';$('password').value='';if(r.ok)await check();}catch{$('loginmsg').textContent='Erro de conexão.';}finally{$('submit').disabled=false;}});
$('logout').addEventListener('click',async()=>{await fetch('/api/logout',{method:'POST',credentials:'same-origin'});location.reload();});check();
</script></body></html>`);
}
export class LoginRateLimiter {
  constructor(ctx) { this.ctx=ctx; }
  async fetch(request) {
    const now=Math.floor(Date.now()/1000);
    const state=await this.ctx.storage.get("attempts")||{count:0,reset:now+WINDOW_SECONDS};
    if(state.reset<=now){state.count=0;state.reset=now+WINDOW_SECONDS;}
    if(request.method==="POST"){
      state.count++;
      await this.ctx.storage.put("attempts",state,{expirationTtl:WINDOW_SECONDS});
    }
    return json({allowed:state.count<=MAX_ATTEMPTS,remaining:Math.max(0,MAX_ATTEMPTS-state.count),reset:state.reset});
  }
}
export default {
 async fetch(request,env,ctx) {
  const url=new URL(request.url);
  // A autenticação é feita pelo próprio painel com ADMIN_PASSWORD.
  // Não depende de Cloudflare Access nem de identidade GitHub.
  const email="Administrador";
  if(url.pathname==="/" && request.method==="GET") return page();
  if(!url.pathname.startsWith("/api/")) return new Response("Not found",{status:404});
  if(url.pathname==="/api/health" && request.method==="GET"){
    const checks={
      adminPassword:typeof env.ADMIN_PASSWORD==="string" && env.ADMIN_PASSWORD.length>0,
      sessionSecret:typeof env.SESSION_SECRET==="string" && env.SESSION_SECRET.length>0,
      loginLimiter:!!env.LOGIN_LIMITER
    };
    if(checks.loginLimiter){
      try {
        const id=env.LOGIN_LIMITER.idFromName("zim-admin-health-check");
        const stub=env.LOGIN_LIMITER.get(id);
        const response=await stub.fetch("https://limiter/health");
        checks.loginLimiter=response.ok;
      } catch { checks.loginLimiter=false; }
    }
    return json({ok:Object.values(checks).every(Boolean),checks});
  }
  if(url.pathname==="/api/session" && request.method==="GET"){
    if(DEMO_MODE && (request.headers.get("Cookie")||"").split(";").some(x=>x.trim()===DEMO_COOKIE+"=1")) return json({ok:true,demo:true,email:"Demonstração"});
    const ok=await validSession(request,env,email);
    return json({ok,email:ok?email:undefined,message:ok?"Sessão válida":"Informe sua senha administrativa."});
  }
  if(url.pathname==="/api/login" && request.method==="POST"){
    const origin=request.headers.get("Origin");
    if(origin && origin!==url.origin) return json({ok:false,message:"Origem inválida."},403);
    if(DEMO_MODE){
      let body; try{body=await request.json();}catch{return json({ok:false,message:"Pedido inválido."},400);}
      const pass=String(body?.password||"");
      if(pass.length>256) return json({ok:false,message:"Senha de teste muito longa."},400);
      return json({ok:true,demo:true,message:"Demonstração aberta. Nenhuma função administrativa está habilitada."},200,{"set-cookie":`${DEMO_COOKIE}=1; Max-Age=${SESSION_SECONDS}; Path=/; HttpOnly; Secure; SameSite=Strict`});
    }
    const missing=[];
    if(typeof env.ADMIN_PASSWORD!=="string" || !env.ADMIN_PASSWORD) missing.push("ADMIN_PASSWORD");
    if(typeof env.SESSION_SECRET!=="string" || !env.SESSION_SECRET) missing.push("SESSION_SECRET");
    if(!env.LOGIN_LIMITER) missing.push("LOGIN_LIMITER");
    if(missing.length) return json({ok:false,message:"Configuração incompleta.",missing},503);
    const ip=request.headers.get("CF-Connecting-IP")||"unknown";
    const id=env.LOGIN_LIMITER.idFromName(email+":"+ip);
    const limiter=env.LOGIN_LIMITER.get(id);
    const limit=await limiter.fetch("https://limiter/check",{method:"POST"});
    const limitData=await limit.json();
    if(!limitData.allowed) return json({ok:false,message:"Muitas tentativas. Aguarde 15 minutos."},429);
    let body;try{body=await request.json();}catch{return json({ok:false,message:"Pedido inválido."},400);}
    const pass=String(body?.password||"");
    if(pass.length>256 || !safeEqual(pass,env.ADMIN_PASSWORD)) return json({ok:false,message:"Senha incorreta."},401);
    const payload=btoa(JSON.stringify({email,exp:Math.floor(Date.now()/1000)+SESSION_SECONDS})).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
    const token=payload+"."+await hmac(env.SESSION_SECRET,payload);
    return json({ok:true,message:"Acesso autorizado."},200,{"set-cookie":setCookie(token)});
  }
  if(url.pathname==="/api/logout" && request.method==="POST"){
    return json({ok:true},200,{"set-cookie":[setCookie("",0),`${DEMO_COOKIE}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Strict`].join(", ")});
  }
  return json({ok:false,message:"Rota administrativa não implementada."},404);
 }
};
