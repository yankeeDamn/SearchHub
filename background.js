import {portals,normalizeQuery,cacheKey,fresh,sortItems} from './core.js';
let creating;
const inflight=new Map();
const docUrl=chrome.runtime.getURL('offscreen.html');
async function ensureParser() {
  if(creating) return creating;
  creating=(async()=>{
    const contexts=await chrome.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT'],documentUrls:[docUrl]});
    if(!contexts.length) await chrome.offscreen.createDocument({url:'offscreen.html',reasons:['DOM_PARSER'],justification:'Parse authorized marketplace search HTML without rendering or executing it.'});
  })();
  try { await creating; } finally { creating=null; }
}
async function readPortal(id,q) {
  const key=cacheKey(id,q);
  const stored=(await chrome.storage.local.get(key))[key];
  if(fresh(stored)) return {portal:id,ok:true,cached:true,...stored};
  if(inflight.has(key)) return inflight.get(key);
  const job=(async()=>{
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),12000);
    try {
      const response=await fetch(portals[id].search(q),{credentials:'omit',redirect:'error',signal:controller.signal,headers:{Accept:'text/html'}});
      if(!response.ok) throw new Error('Portal returned HTTP '+response.status);
      if(!response.headers.get('content-type')?.includes('text/html')) throw new Error('Unexpected response type');
      const html=await response.text();
      if(html.length>8_000_000) throw new Error('Response too large');
      await ensureParser();
      const parsed=await chrome.runtime.sendMessage({target:'parser',portal:id,html});
      if(!parsed?.ok) throw new Error(parsed?.error || 'Parser unavailable');
      const entry={items:parsed.items,fetchedAt:Date.now()};
      try {await chrome.storage.local.set({[key]:entry});} catch { /* results still usable */ }
      return {portal:id,ok:true,cached:false,...entry};
    } catch(e) {
      return {portal:id,ok:false,error:e.name==='AbortError'?'Portal timed out':e.message || 'Portal unavailable',items:[]};
    } finally {clearTimeout(timer);}
  })();
  inflight.set(key,job);
  try{return await job;} finally{inflight.delete(key);}
}
async function prune() {
  const data=await chrome.storage.local.get(null);
  const keys=Object.keys(data).filter(k=>k.startsWith('searchhub:v1:'));
  const expired=keys.filter(k=>!fresh(data[k]));
  const overflow=keys.filter(k=>fresh(data[k])).sort((a,b)=>data[b].fetchedAt-data[a].fetchedAt).slice(48);
  if(expired.length||overflow.length) await chrome.storage.local.remove([...expired,...overflow]);
}
async function search(raw) {
  const q=normalizeQuery(raw);
  if(!q) throw new Error('Enter a product to search');
  const settings=await chrome.storage.local.get('authorizedAccess');
  if(settings.authorizedAccess!==true) throw new Error('Confirm authorized access before live retrieval.');
  await prune();
  const results=await Promise.all(Object.keys(portals).map(async id=>{
    try{return await readPortal(id,q);}catch(e){return {portal:id,ok:false,error:e.message,items:[]};}
  }));
  return {ok:true,query:q,portals:results,items:sortItems(results.flatMap(r=>r.items))};
}
chrome.runtime.onMessage.addListener((m,sender,reply)=>{
  if(m?.target!=='worker'||sender.id!==chrome.runtime.id) return;
  if(m.type==='search') {
    search(m.query).then(reply,e=>reply({ok:false,error:e.message}));
    return true;
  }
  if(m.type==='clear') {
    Promise.allSettled([...inflight.values()]).then(()=>chrome.storage.local.clear()).then(()=>reply({ok:true}),e=>reply({ok:false,error:e.message}));
    return true;
  }
});
