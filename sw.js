// Bla-Bla chatbot: opens the newest version when there is internet, and the saved one when there is not.
// Your chats are not in here. They stay in the storage of your browser.
const BOX='bla-bla-1',PAGE='./';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(BOX).then(c=>Promise.allSettled([PAGE,'manifest.webmanifest','icon-192.png','icon-512.png'].map(u=>c.add(new Request(u,{cache:'reload'}))))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('bla-bla-')&&k!==BOX).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const page=async url=>{const box=await caches.open(BOX),saved=()=>box.match(PAGE);
  const net=fetch(url,{cache:'no-cache'}).then(async r=>{if(r.ok&&!r.redirected)await box.put(PAGE,r.clone());return r});
  const slow=new Promise(ok=>setTimeout(ok,4000));
  try{const r=await Promise.race([net,slow]);if(r&&r.ok)return r;return await saved()||await net}catch{return await saved()||Response.error()}};
const keep=async req=>{const box=await caches.open(BOX),old=await box.match(req);const net=fetch(req).then(r=>{if(r.ok||r.type==='opaque')box.put(req,r.clone());return r});
  if(old){net.catch(()=>{});return old}return net};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(u.origin===self.location.origin){if(u.searchParams.has('fresh'))return;
    const root=new URL(self.registration.scope).pathname;
    if(r.mode==='navigate'&&[root,root+'index.html'].includes(u.pathname))return e.respondWith(page(u.pathname));
    if(/\/(icon-\d+\.png|manifest\.webmanifest)$/.test(u.pathname))e.respondWith(keep(r));return}
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(keep(r))});
