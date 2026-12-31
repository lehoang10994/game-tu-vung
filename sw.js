// Giữ cả game trên máy để mở được khi không có mạng. Mã V đổi theo nội dung game nên có bản mới thì máy tự tải lúc có mạng, lần mở sau sẽ thấy.
const V='game-cc046b56832a',FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
// Tải đủ mọi tệp rồi mới cất. Trang tải về phải đúng bản V, nếu máy chủ còn trả trang cũ thì bỏ, lần sau thử lại.
self.addEventListener('install',e=>e.waitUntil((async()=>{const R=await Promise.all(FILES.map(async f=>{const q=new Request(f,{cache:'reload'}),r=await fetch(q);if(!r.ok)throw Error(f);return[q,r]}));
 for(const[,r]of R.slice(0,2))if(!(await r.clone().text()).includes(V))throw Error('old page');const c=await caches.open(V);for(const[q,r]of R)await c.put(q,r);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('game-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.match('index.html'):Response.error())))});
