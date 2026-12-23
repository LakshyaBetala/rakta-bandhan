// Tells Bing, and the search engines that share its list, that our pages changed.
// Google does not use this: it reads the sitemap. Run after publishing: npm run indexnow
const HOST = 'raktabandhan.com';
// Not a secret. public/<key>.txt proves that the site is ours.
const KEY = 'e100c60d86fed72eeb49e76b24ea3d42';

const text = async (url) => {
  const reply = await fetch(url);
  if (!reply.ok) throw new Error(`${url} answered ${reply.status}`);
  return reply.text();
};
if ((await text(`https://${HOST}/${KEY}.txt`)).trim() !== KEY) throw new Error('The key file is not live yet');
const urlList = [...(await text(`https://${HOST}/sitemap-0.xml`)).matchAll(/<loc>(.+?)<\/loc>/g)].map((m) => m[1]);
const reply = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, urlList }),
});
console.log(`Sent ${urlList.length} pages. Answer: ${reply.status} ${reply.statusText}`);
if (!reply.ok) process.exit(1);
