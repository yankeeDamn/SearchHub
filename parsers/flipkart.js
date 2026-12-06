import {text,attr,item,assertPage,finish} from './common.js';
const prices=['.Nx9bqj','._30jeq3','.hZ3P6w','[data-testid="price"]'];
const titles=['.KzDlHZ','.wjcEIp','.WKTcLC','._4rR01T','.s1Q9rs','[data-testid="product-title"]'];
const ratings=['.XQDdHH','._3LWZlK','.MKiFS6','[data-testid="rating"]'];
export function parseFlipkart(doc) {
  assertPage(doc);
  const results=[];
  for (const anchor of doc.querySelectorAll('a[href*="/p/"]')) {
    // Walk only a few ancestors; reject containers holding different product links.
    let card=anchor;
    for(let depth=0; card && depth<6 && card!==doc.body; depth++,card=card.parentElement) {
      const href=anchor.getAttribute('href');
      const other=[...card.querySelectorAll('a[href*="/p/"]')].some(a=>a.getAttribute('href')?.split('?')[0]!==href?.split('?')[0]);
      if(other) break;
      const price=text(card,prices);
      const title=text(card,titles) || anchor.getAttribute('title') || attr(card,['img[alt]'],'alt');
      if(!price || !title) continue;
      results.push(item('flipkart',{title,price,rating:text(card,ratings),
        image:attr(card,['img.DByuf4','img._396cs4','img'],'data-src') || attr(card,['img.DByuf4','img._396cs4','img'],'src'),url:href}));
      break;
    }
  }
  return finish(doc,results,/sorry, no results found|no products found|could not find any results/i);
}
