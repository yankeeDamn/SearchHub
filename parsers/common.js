import { portals, parsePrice, parseRating, productLink, imageLink } from '../core.js';
export const text = (root, selectors) => {
  for (const s of selectors) {
    const el = root.querySelector(s);
    const v = el?.textContent?.trim();
    if (v) return v.replace(/\s+/g,' ');
  }
  return '';
};
export const attr = (root, selectors, attribute) => {
  for (const s of selectors) {
    const v = root.querySelector(s)?.getAttribute(attribute)?.trim();
    if (v) return v;
  }
  return '';
};
export function item(id, {title, price, image, rating, url}) {
  const productUrl = productLink(id,url);
  const amount = parsePrice(price);
  if (!title || !productUrl || amount === null) return null;
  return {title: title.slice(0,350), price: amount, imageUrl: imageLink(image,portals[id].origin), rating: parseRating(rating), portalName: portals[id].name, productUrl};
}
export const unique = items => [...new Map(items.filter(Boolean).map(x => [x.productUrl,x])).values()].slice(0,60);
export function assertPage(doc) {
  const heading = [doc.title, ...Array.from(doc.querySelectorAll('h1,h2')).slice(0,8).map(e=>e.textContent)].join(' ');
  if (doc.querySelector('input[name="captcha"],#captchacharacters,form[action*="validateCaptcha"]') || /robot check|verify you are human|access denied|just a moment|unusual traffic|captcha/i.test(heading)) {
    throw new Error('Access blocked or verification required. Open the portal directly.');
  }
}
export function finish(doc, items, emptyPattern) {
  const clean = unique(items);
  if (clean.length) return clean;
  if (emptyPattern.test(doc.body?.textContent || '')) return [];
  throw new Error('No readable priced listings. The page layout may have changed or requires JavaScript.');
}
