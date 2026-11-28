export const HEROES = [
{id:"rex",name:"Rex",price:0,currency:"coins",rarity:"Comum",color:"#4aa3ff",ability:"+5% moedas · Impulso e imunidade a obstáculos baixos"},
{id:"luna",name:"Luna",price:300,currency:"coins",rarity:"Raro",color:"#ff5fa2",ability:"+10% moedas e ímã · Ímã reforçado"},
{id:"kai",name:"Kai",price:600,currency:"coins",rarity:"Raro",color:"#3ddc84",ability:"Pulo duplo · Sprint com proteção"},
{id:"mec",name:"Mecânico",price:1500,currency:"coins",rarity:"Raro",color:"#e8a33d",ability:"Começa com escudo · Ativa escudo"},
{id:"pixel",name:"Pixel",price:1100,currency:"coins",rarity:"Raro",color:"#00e5ff",ability:"+1 pulo aéreo · Glitch"},
{id:"zed",name:"Zed",price:1200,currency:"coins",rarity:"Épico",color:"#b36bff",ability:"Aura de ímã e combo · Converte obstáculos em moedas"},
{id:"ninja",name:"Ninja",price:2500,currency:"coins",rarity:"Épico",color:"#77798d",ability:"Pulo duplo ágil · Sprint"},
{id:"atl",name:"Atleta",price:3500,currency:"coins",rarity:"Épico",color:"#2fd0c0",ability:"Pulo mais alto · Impulso"},
{id:"blaze",name:"Blaze",price:2300,currency:"coins",rarity:"Épico",color:"#ff5722",ability:"+15% velocidade · Chamas"},
{id:"nova",name:"Nova",price:2500,currency:"coins",rarity:"Lendário",color:"#ffb020",ability:"Revive uma vez e escudo inicial · Escudo refletor"},
{id:"echo",name:"Echo",price:6,currency:"keys",rarity:"Lendário",color:"#9ef0ff",ability:"Ímã forte permanente · Fantasma"}
];
export function normalizeHeroes(data={}){
 const owned=Array.isArray(data.ownedHeroes)?data.ownedHeroes.filter(id=>HEROES.some(h=>h.id===id)):[];
 if(!owned.includes("rex"))owned.unshift("rex");
 return {...data,keys:Math.max(0,Math.floor(Number(data.keys)||0)),ownedHeroes:[...new Set(owned)],equippedHero:owned.includes(data.equippedHero)?data.equippedHero:"rex"};
}
export function buyHero(data,id){
 const hero=HEROES.find(h=>h.id===id),current=normalizeHeroes(data);
 if(!hero)return{ok:false,reason:"invalid",data:current};
 if(current.ownedHeroes.includes(id))return{ok:false,reason:"owned",data:current};
 const field=hero.currency==="keys"?"keys":"totalCoins";
 if((Number(current[field])||0)<hero.price)return{ok:false,reason:"funds",data:current};
 return{ok:true,reason:"purchased",data:{...current,[field]:current[field]-hero.price,ownedHeroes:[...current.ownedHeroes,id],equippedHero:id}};
}
export function equipHero(data,id){
 const current=normalizeHeroes(data);
 return current.ownedHeroes.includes(id)?{ok:true,data:{...current,equippedHero:id}}:{ok:false,data:current};
}
