import {portals,normalizeQuery,sortItems} from './core.js';
const $=id=>document.getElementById(id);
const money=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2});
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;};
let latest=null,filter='all',busy=false;
const wide=new URLSearchParams(location.search).get('view')==='wide';
if(wide){document.body.classList.add('wide');$('expand').hidden=true;}else $('expand').href=chrome.runtime.getURL('popup.html?view=wide');
function direct(q){
  $('direct').hidden=!q;
  $('amazonLink').href=portals.amazon.search(q);
  $('flipkartLink').href=portals.flipkart.search(q);
}
$('query').addEventListener('input',()=>direct(normalizeQuery($('query').value)));
function render(){
  $('results').replaceChildren();$('summaries').replaceChildren();$('errors').replaceChildren();
  if(!latest){$('summaries').hidden=true;return;}
  $('summaries').hidden=false;
  for(const r of latest.portals){
    const s=el('div','summary',portals[r.portal].name);
    const sorted=sortItems(r.items);
    s.append(el('strong','',sorted.length?money.format(sorted[0].price):r.ok?'No results':'Unavailable'));
    s.append(el('small','',r.ok ? sorted.length+' priced listings · '+(r.cached?'Cached':'Fetched')+' '+new Date(r.fetchedAt).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'Search directly on store'));
    $('summaries').append(s);
    if(!r.ok){const err=el('div','error',portals[r.portal].name+': '+r.error+' ');const a=el('a','','Open store search ↗');a.href=portals[r.portal].search(latest.query);a.target='_blank';a.rel='noopener noreferrer';err.append(a);$('errors').append(err);}
  }
  const items=latest.items.filter(x=>filter==='all'||x.portalName===portals[filter].name);
  $('status').textContent=items.length+' priced listings for “'+latest.query+'” · lowest price first'+(latest.portals.some(r=>!r.ok)?' · partial results':'');
  if(!items.length){$('results').append(el('p','','No priced listings in this view. Try another term or open the store directly.'));return;}
  const lowest=latest.items[0]?.price;
  for(const x of items){
    const card=el('article','product'+(x.price===lowest?' lowest':''));
    const thumb=el('div','thumb','No image');
    if(x.imageUrl){const img=el('img');img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>thumb.replaceChildren('No image'));img.src=x.imageUrl;thumb.replaceChildren(img);}
    const details=el('div');
    details.append(el('div','store',x.portalName+(x.rating===null?' · Rating unavailable':' · ★ '+x.rating.toFixed(1)+'/5')),el('h2','',x.title));
    const price=el('div','price',money.format(x.price));
    if(x.price===lowest)price.append(el('span','badge','Lowest Price'));
    const link=el('a','buy','Buy Now ↗');link.href=x.productUrl;link.target='_blank';link.rel='noopener noreferrer';
    details.append(price,link);card.append(thumb,details);$('results').append(card);
  }
}
for(const b of document.querySelectorAll('[data-filter]'))b.addEventListener('click',()=>{filter=b.dataset.filter;for(const t of document.querySelectorAll('[data-filter]'))t.setAttribute('aria-pressed',String(t===b));if(!busy)render();});
async function syncPermission(){
  const {authorizedAccess}=await chrome.storage.local.get('authorizedAccess');
  $('authorized').checked=authorizedAccess===true;$('permission').hidden=false;
}
$('authorized').addEventListener('change',async()=>{await chrome.storage.local.set({authorizedAccess:$('authorized').checked});});
$('searchForm').addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;
  const q=normalizeQuery($('query').value);if(!q)return;direct(q);
  if(!$('authorized').checked){$('status').textContent='Automated retrieval is disabled until you confirm authorized access. Use the store links above.';return;}
  busy=true;$('searchButton').disabled=true;$('clear').disabled=true;$('authorized').disabled=true;latest=null;render();$('status').textContent='Searching Amazon and Flipkart…';
  try{
    await chrome.storage.local.set({authorizedAccess:true});
    const r=await chrome.runtime.sendMessage({target:'worker',type:'search',query:q});
    if(!r?.ok)throw new Error(r?.error||'Search service unavailable');
    latest=r;render();
  }catch(e){$('status').textContent='Search failed: '+e.message;}
  finally{busy=false;$('searchButton').disabled=false;$('clear').disabled=false;$('authorized').disabled=false;}
});
$('clear').addEventListener('click',async()=>{if(busy)return;try{const r=await chrome.runtime.sendMessage({target:'worker',type:'clear'});if(!r?.ok)throw new Error(r?.error||'Unable to clear');latest=null;render();$('query').value='';direct('');await syncPermission();$('status').textContent='Local data cleared.';}catch(e){$('status').textContent=e.message;}});
syncPermission().catch(e=>$('status').textContent='Storage unavailable: '+e.message);
