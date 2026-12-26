// play/ 아래의 주소에 답한다. 풀린 게임 파일은 index.html이 브라우저의 창고(caches)에 넣어 둔 것이다. 창고에 없으면 첫 화면으로 돌려보내 다시 받게 한다
const HOME = new URL('./', self.location.href), PLAY = new URL('play/', HOME);
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
/** 새 판이 나왔는가. 인터넷이 없거나 느리면 받아 둔 판으로 한다 */
async function latest() { try { const c = new AbortController(), t = setTimeout(() => c.abort(), 3000), r = await fetch(new URL('version.json', HOME), { cache: 'no-store', signal: c.signal }); clearTimeout(t); return (await r.json()).v; } catch { return null; } }
async function enter(v) {
  const now = await latest(), name = `rts-play-${v}`;
  if (v && (now === null || now === v) && (await caches.has(name))) { const page = await (await caches.open(name)).match(new URL('index.html', PLAY)); if (page) return page; }
  return Response.redirect(HOME.href, 302);
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== PLAY.origin || !u.pathname.startsWith(PLAY.pathname)) return;
  if (e.request.mode === 'navigate') e.respondWith(enter(u.searchParams.get('v')));
  else e.respondWith(caches.match(u.origin + u.pathname).then(r => r ?? new Response(null, { status: 404 })));
});
