import {parseAmazon} from '../parsers/amazon.js';
import {parseFlipkart} from '../parsers/flipkart.js';
const out=document.getElementById('output');
const doc=s=>new DOMParser().parseFromString(s,'text/html');
const checks=[
 ['Amazon sale price, title, rating',()=>{const r=parseAmazon(doc('<div data-component-type="s-search-result" data-asin="B012345678"><h2><span>Fixture Guitar</span></h2><span class="a-price a-text-price"><span class="a-offscreen">₹2,000</span></span><span class="a-price"><span class="a-offscreen">₹1,499</span></span><i class="a-icon-star-small"><span class="a-icon-alt">4.3 out of 5 stars</span></i></div>'));return r.length===1&&r[0].price===1499&&r[0].rating===4.3&&r[0].title==='Fixture Guitar';}],
 ['Flipkart title, current price, duplicate links',()=>{const r=parseFlipkart(doc('<div><a href="/guitar/p/itm123?pid=x" title="Fixture Guitar">Fixture Guitar</a><a href="/guitar/p/itm123?pid=x"><div class="Nx9bqj">₹1,399</div><div class="XQDdHH">4.2</div></a></div>'));return r.length===1&&r[0].price===1399&&r[0].rating===4.2;}],
 ['Explicit empty results',()=>parseAmazon(doc('<p>No results for fixture</p>')).length===0],
 ['Captcha rejected',()=>{try{parseAmazon(doc('<title>Robot Check</title>'));return false;}catch{return true;}}],
 ['Unknown layout rejected',()=>{try{parseFlipkart(doc('<p>Unknown layout</p>'));return false;}catch{return true;}}],
 ['Unpriced item is not fabricated',()=>{try{parseAmazon(doc('<div data-component-type="s-search-result" data-asin="B012345678"><h2>Missing price</h2></div>'));return false;}catch{return true;}}]
];
let failures=0;
for(const [name,fn] of checks){let pass=false;try{pass=fn();}catch{}if(!pass)failures++;out.textContent+=(pass?'PASS ':'FAIL ')+name+'\n';}
document.title=failures?'FAIL':'PASS';out.textContent+='\n'+(checks.length-failures)+'/'+checks.length+' passed';
