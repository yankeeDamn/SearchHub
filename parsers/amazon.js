import {text,attr,item,assertPage,finish} from './common.js';
export function parseAmazon(doc) {
  assertPage(doc);
  const results = [];
  for (const card of doc.querySelectorAll('[data-component-type="s-search-result"][data-asin]')) {
    const asin = card.getAttribute('data-asin');
    if (!/^[A-Z0-9]{10}$/i.test(asin || '')) continue;
    // Use only current offer price; never use the struck-through MRP.
    const price = text(card,['.a-price:not(.a-text-price) .a-offscreen']) ||
      (()=>{ const whole=text(card,['.a-price:not(.a-text-price) .a-price-whole']); const fraction=text(card,['.a-price:not(.a-text-price) .a-price-fraction']); return whole ? whole.replace(/\.$/,'') + (fraction ? '.'+fraction : '') : ''; })();
    results.push(item('amazon',{
      title:text(card,['h2 span','h2','[data-cy="title-recipe"] a']),
      price,
      image:attr(card,['img.s-image'],'data-src') || attr(card,['img.s-image'],'src'),
      rating:text(card,['.a-icon-star-small .a-icon-alt','.a-icon-star .a-icon-alt']) || attr(card,['[aria-label*="out of 5"]'],'aria-label'),
      url:'/dp/'+asin
    }));
  }
  return finish(doc,results,/no results for|did not match any products|we couldn't find any results/i);
}
