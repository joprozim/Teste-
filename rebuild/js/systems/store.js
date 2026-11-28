export const STORE_ITEMS = Object.freeze([
 {id:"trail_blue",name:"Rastro Ciano",category:"trails",price:0,color:"#67f4ff",description:"Rastro clássico gratuito."},
 {id:"trail_pink",name:"Rastro Aurora",category:"trails",price:350,color:"#ff72d2",description:"Partículas rosa brilhantes."},
 {id:"trail_gold",name:"Rastro Solar",category:"trails",price:700,color:"#ffd65a",description:"Partículas douradas."},
 {id:"trail_violet",name:"Rastro Neon",category:"trails",price:1100,color:"#b36bff",description:"Partículas violetas."}
]);
export const HOVERBOARDS = Object.freeze([
 {id:"board_cyan",name:"Pulse Rider",price:0,color:"#67f4ff",accent:"#2877b8",description:"Prancha clássica com propulsão ciano."},
 {id:"board_aurora",name:"Aurora Glide",price:650,color:"#ff72d2",accent:"#8c3caa",description:"Aletas curvas e energia rosa-magenta."},
 {id:"board_solar",name:"Solar Drift",price:1200,color:"#ffd65a",accent:"#d56a20",description:"Painéis dourados e impulso solar."},
 {id:"board_void",name:"Void Phantom",price:1800,color:"#b36bff",accent:"#4d328d",description:"Silhueta angular com núcleo violeta."}
]);
export function normalizeStore(data={}){
 const owned=Array.isArray(data.ownedCosmetics)?data.ownedCosmetics.filter(id=>STORE_ITEMS.some(item=>item.id===id)):["trail_blue"];
 if(!owned.includes("trail_blue"))owned.unshift("trail_blue");
 const equipped=owned.includes(data.equippedTrail)?data.equippedTrail:"trail_blue";
 const ownedBoards=Array.isArray(data.ownedBoards)?data.ownedBoards.filter(id=>HOVERBOARDS.some(item=>item.id===id)):["board_cyan"];
 if(!ownedBoards.includes("board_cyan"))ownedBoards.unshift("board_cyan");
 const equippedBoard=ownedBoards.includes(data.equippedBoard)?data.equippedBoard:"board_cyan";
 return {...data,ownedCosmetics:[...new Set(owned)],equippedTrail:equipped,ownedBoards:[...new Set(ownedBoards)],equippedBoard};
}
function purchase(data,catalog,id,ownedField,equippedField){
 const current=normalizeStore(data),item=catalog.find(entry=>entry.id===id);
 if(!item)return{ok:false,reason:"invalid",data:current};
 if(current[ownedField].includes(id))return{ok:false,reason:"owned",data:current};
 const balance=Math.max(0,Number(current.totalCoins)||0);
 if(balance<item.price)return{ok:false,reason:"funds",data:current};
 return{ok:true,reason:"purchased",data:{...current,totalCoins:balance-item.price,[ownedField]:[...current[ownedField],id],[equippedField]:id}};
}
function equip(data,id,catalog,ownedField,equippedField){
 const current=normalizeStore(data);
 if(!current[ownedField].includes(id)||!catalog.some(item=>item.id===id))return{ok:false,reason:"locked",data:current};
 return{ok:true,data:{...current,[equippedField]:id}};
}
export function buyCosmetic(data,id){return purchase(data,STORE_ITEMS,id,"ownedCosmetics","equippedTrail");}
export function equipCosmetic(data,id){return equip(data,id,STORE_ITEMS,"ownedCosmetics","equippedTrail");}
export function buyHoverboard(data,id){return purchase(data,HOVERBOARDS,id,"ownedBoards","equippedBoard");}
export function equipHoverboard(data,id){return equip(data,id,HOVERBOARDS,"ownedBoards","equippedBoard");}
