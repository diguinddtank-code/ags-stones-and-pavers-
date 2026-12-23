// Tells Bing (and Copilot / ChatGPT search, which use Bing) that the site's pages changed.
// Usage, after a deploy:  node scripts/indexnow.mjs [url ...]
// With no URLs it sends every URL in the live sitemap.
const SITE = 'https://www.agsstonesandpavers.com';
// Public by design: the same value is served at /<key>.txt so Bing can check we own the site.
const key = 'd4563e0af3b9bc8d7ca6fa5368de468f';

let urls = process.argv.slice(2);
if (urls.length === 0) {
  const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation: `${SITE}/${key}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} (${urls.length} URLs)`);
