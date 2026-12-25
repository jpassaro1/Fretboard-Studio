// Studio beta: isolate this app's offline cache from the original trainer.
const PREFIX='fbstudio-beta-';
const VERSION=PREFIX+'v60';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./studio.css?v=60','./studio-plus.js?v=60','./key-screenshot.js?v=54','./studio-gear.js?v=47','./studio-scales.js?v=53','./studio-scale-map.js?v=54','./studio-study.js?v=54','./studio-builder.js?v=57','./studio-chordnav.js?v=58','./studio-octaves.js?v=59','./studio-dexterity.js?v=60','./studio-amp-rack.webp','./studio-hero-strat.webp','./studio-collection-strat.webp','./studio-leolani.webp'];
const INDEX=new URL('./index.html',self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE.map(url=>new Request(url,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k.startsWith(PREFIX)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  const own=url.href.startsWith(self.registration.scope);
  if(req.mode==='navigate' && own){
    e.respondWith((async()=>{
      const cache=await caches.open(VERSION);
      try{
        const r=await fetch(req,{cache:"no-cache"});
        if(r.ok)await cache.put(INDEX,r.clone());
        return r;
      }catch(err){return (await cache.match(INDEX)) || Response.error()}
    })());return;
  }
  if(!own && !['fonts.googleapis.com','fonts.gstatic.com'].includes(url.hostname))return;
  e.respondWith((async()=>{
    const cache=await caches.open(VERSION);
    const hit=await cache.match(req);
    if(hit)return hit;
    const r=await fetch(req);
    if(r.ok||r.type==='opaque')await cache.put(req,r.clone());
    return r;
  })());
});
