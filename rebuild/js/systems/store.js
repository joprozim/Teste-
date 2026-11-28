export const STORE_ITEMS = Object.freeze([
 {id:"trail_blue",name:"Rastro Ciano",category:"trails",price:0,color:"#67f4ff",description:"Rastro clássico gratuito."},
 {id:"trail_pink",name:"Rastro Aurora",category:"trails",price:350,color:"#ff72d2",description:"Partículas rosa brilhantes."},
 {id:"trail_gold",name:"Rastro Solar",category:"trails",price:700,color:"#ffd65a",description:"Partículas douradas."},
 {id:"trail_violet",name:"Rastro Neon",category:"trails",price:1100,color:"#b36bff",description:"Partículas violetas."}
]);
export function normalizeStore(data={}){
 const owned=Array.isArray(data.ownedCosmetics)?data.ownedCosmetics.filter(id=>STORE_ITEMS.some(item=>item.id===id)):["trail_blue"];
 if(!owned.includes("trail_blue"))owned.unshift("trail_blue");
 const equipped=owned.includes(data.equippedTrail)?data.equippedTrail:"trail_blue";
 return {...data,ownedCosmetics:[...new Set(owned)],equippedTrail:equipped};
}
export function buyCosmetic(data,id){
 const current=normalizeStore(data),item=STORE_ITEMS.find(entry=>entry.id===id);
 if(!item)return{ok:false,reason:"invalid",data:current};
 if(current.ownedCosmetics.includes(id))return{ok:false,reason:"owned",data:current};
 const balance=Math.max(0,Number(current.totalCoins)||0);
 if(balance<item.price)return{ok:false,reason:"funds",data:current};
 return{ok:true,reason:"purchased",data:{...current,totalCoins:balance-item.price,ownedCosmetics:[...current.ownedCosmetics,id],equippedTrail:id}};
}
export function equipCosmetic(data,id){
 const current=normalizeStore(data);
 if(!current.ownedCosmetics.includes(id))return{ok:false,reason:"locked",data:current};
 return{ok:true,data:{...current,equippedTrail:id}};
}
