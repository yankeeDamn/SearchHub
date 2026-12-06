export const TTL = 30 * 60 * 1000;
export const portals = {
  amazon: { name: 'Amazon', origin: 'https://www.amazon.in', search: q => 'https://www.amazon.in/s?k=' + encodeURIComponent(q) },
  flipkart: { name: 'Flipkart', origin: 'https://www.flipkart.com', search: q => 'https://www.flipkart.com/search?q=' + encodeURIComponent(q) }
};
export const normalizeQuery = q => typeof q === 'string' ? q.trim().replace(/\s+/g, ' ').slice(0, 160) : '';
export const cacheKey = (id, q) => 'searchhub:v1:' + id + ':' + normalizeQuery(q).toLowerCase();
export const fresh = (entry, now = Date.now()) => !!entry && Array.isArray(entry.items) && Number.isFinite(entry.fetchedAt) && now >= entry.fetchedAt && now - entry.fetchedAt < TTL;
export function sortItems(items) {
  return [...items].filter(x => Number.isFinite(x.price) && x.price > 0).sort((a,b) => a.price - b.price || a.title.localeCompare(b.title));
}
export function parsePrice(value) {
  const s = String(value ?? '').trim();
  if (!/^(?:₹\s*|(?:INR|Rs\.?)[\s]*)?(?:\d+|\d{1,3}(?:,\d{2,3})+)(?:\.\d{1,2})?\.?$/i.test(s)) return null;
  const n = Number(s.replace(/₹|INR|Rs\.?|,|\s/gi,'').replace(/\.$/,''));
  return Number.isFinite(n) && n > 0 ? n : null;
}
export function parseRating(value) {
  const m = String(value ?? '').trim().match(/^([0-5](?:\.\d+)?)(?:\s*(?:out of 5(?: stars)?|\/\s*5|★))?$/i);
  const n = m ? Number(m[1]) : NaN;
  return n > 0 && n <= 5 ? n : null;
}
export function productLink(id, raw) {
  try {
    const u = new URL(raw, portals[id].origin);
    if (u.origin !== portals[id].origin || u.username || u.password) return null;
    if (id === 'amazon') {
      const m = u.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?:\/|$)/i);
      return m ? u.origin + '/dp/' + m[1].toUpperCase() : null;
    }
    if (id === 'flipkart' && /\/p\/[^/]+/.test(u.pathname)) {
      const pid = u.searchParams.get('pid');
      return u.origin + u.pathname + (pid ? '?pid=' + encodeURIComponent(pid) : '');
    }
  } catch {}
  return null;
}
export function imageLink(raw, origin) {
  try {
    if (!raw) return null;
    const u = new URL(raw, origin);
    return u.protocol === 'https:' && !u.username && !u.password ? u.href : null;
  } catch { return null; }
}
