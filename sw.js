const VERSION='18.10.44';
const PREFIX='shuixu-pwa:'+self.registration.scope+':';
const CACHE=PREFIX+VERSION;
const ASSETS=['./','./index.html','./manifest.webmanifest','./icons/icon.svg','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-180.png'];
const absolute=a=>new URL(a,self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 try {
  const files=await Promise.all(ASSETS.map(a=>fetch(new Request(absolute(a),{cache:'reload'}))));
  if(files.some(r=>!r.ok))throw Error('核心檔案下載失敗');
  for(const i of [0,1]){const html=await files[i].clone().text();if(!html.includes('<meta name="shuixu-release" content="'+VERSION+'">'))throw Error('HTML 與離線服務版本不一致');}
  await Promise.all(files.map((r,i)=>c.put(absolute(ASSETS[i]),r)));
 }catch(err){await caches.delete(CACHE);throw err;}
 // Keep the current worker active until its clients close.
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;const url=new URL(r.url);if(r.mode==='navigate'&&[absolute('./'),absolute('./index.html')].includes(url.origin+url.pathname)){e.respondWith((async()=>{const c=await caches.open(CACHE);return (await c.match(absolute('./index.html')))||fetch(r)})());return}if(ASSETS.some(a=>absolute(a)===r.url))e.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(v=>v||fetch(r)));});
