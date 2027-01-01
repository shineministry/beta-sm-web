// Cache only public, content-addressed artwork. Never cache requests with
// parameters, page HTML, forms, external content, news or prayer data.
const images='shine-art-v1';
const fallback=`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Offline | Shine Ministry</title>
<style>body{margin:0;background:#102d48;color:white;display:grid;place-items:center;min-height:100vh;font:1rem/1.6 system-ui}
main{width:min(85%,32rem);padding:2rem 0}strong{color:#f3d996}h1{font:2.2rem Georgia}blockquote{margin:2rem 0;padding-left:1rem;border-left:3px solid #e6c877;font:italic 1.3rem/1.6 Georgia}
button,a{display:inline-block;border:0;border-radius:2rem;background:#efcf90;color:#122f4b;font:600 1rem system-ui;padding:.9rem 1.3rem;margin:.25rem}</style></head>
<body><main><strong>✦ Shine Ministry</strong><h1>You’re offline</h1><p>Check your connection and try again. While you wait, take a moment to pray.</p>
<blockquote>Lord Jesus, be near to me in this quiet moment. Give me peace and help me bring your love to someone today. Amen.</blockquote>
<button onclick="location.reload()">Try again</button><a href="/">Home</a></main></body></html>`;
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==location.origin||req.headers.has('range'))return;
 if(req.mode==='navigate'){
  event.respondWith(fetch(req).catch(()=>new Response(fallback,{status:503,headers:{
   'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex'
  }})));
 }else if(req.destination==='image'&&!u.search&&/\/[a-f0-9]{32}\.(jpg|png|webp)$/i.test(u.pathname)){
  event.respondWith((async()=>{
   const cache=await caches.open(images).catch(()=>null);
   const hit=await cache?.match(req);
   if(hit)return hit;
   const response=await fetch(req);
   if(cache&&response.ok&&!response.redirected&&response.headers.get('content-type')?.startsWith('image/')
      &&Number(response.headers.get('content-length')||Infinity)<1500000){
    const copy=response.clone();
    event.waitUntil((async()=>{
     const keys=await cache.keys();
     if(keys.length>=24)await cache.delete(keys[0]);
     await cache.put(req,copy);
    })().catch(()=>{}));
   }
   return response;
  })());
 }
});
