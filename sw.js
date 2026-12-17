const SHELL='shell-v1',MAP='map-v1',RT='rt-v1';
const CDN=['https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js','https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css','https://cdn.jsdelivr.net/npm/pmtiles@3.2.0/dist/pmtiles.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(['./','./index.html','./manifest.json',...CDN])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.pathname.endsWith('.pmtiles')){e.respondWith(tiles(e.request));return}
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{
    if(n.ok&&(u.hostname.includes('protomaps')||u.origin===location.origin)){const c=n.clone();caches.open(RT).then(ch=>ch.put(e.request,c))}
    return n}).catch(()=>r)));
});
async function tiles(req){
  const c=await caches.open(MAP);
  const hit=await c.match(req.url,{ignoreSearch:true});
  if(!hit)return fetch(req);
  const blob=await hit.blob();
  const m=/bytes=(\d+)-(\d*)/.exec(req.headers.get('Range')||'');
  if(!m)return new Response(blob,{status:200});
  const s=+m[1],en=m[2]?Math.min(+m[2],blob.size-1):blob.size-1;
  return new Response(blob.slice(s,en+1),{status:206,headers:{'Content-Range':`bytes ${s}-${en}/${blob.size}`,'Content-Length':en-s+1,'Content-Type':'application/octet-stream','Accept-Ranges':'bytes'}});
}
