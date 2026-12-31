// Giữ cả game trên máy để mở được khi không có mạng. Mã V đổi theo nội dung game nên có bản mới thì máy tự tải lúc có mạng, lần mở sau sẽ thấy.
const V='game-8c37d28b0f14',FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
// Kho từ và câu là các tệp riêng, tên kèm mã nội dung (?v=). Cất riêng ở KHO, không đi theo từng bản game: bản mới chỉ tải tệp nào đổi, đứt mạng giữa chừng thì lần sau tải tiếp.
const KHO='kho-tu-game-tu-vung',DATA=["levels.json?v=b2d4458250","sentences-A1.json?v=f30fbeb461","sentences-A2.json?v=6f56a478a2","sentences-B1.json?v=10f35e009e","sentences-B2.json?v=cfd13d0162","sentences-C1.json?v=23364f5bf6","sentences-C2.json?v=d84fcdb5bf","wordcheck.json?v=d831d26bb4"];
const ma=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,10);
// Tải một tệp từ, nội dung phải đúng mã trong tên. Lần đầu dùng bản trình duyệt vừa tải cho trang, sai mã thì hỏi lại máy chủ
const lay=async u=>{for(const cache of['default','reload']){const q=new Request(u,{cache}),r=await fetch(q);if(r.ok&&await ma(await r.clone().arrayBuffer())===u.split('?v=')[1])return[q,r]}throw Error(u)};
// Tải đủ mọi tệp rồi mới cất. Trang tải về phải đúng bản V, nếu máy chủ còn trả trang cũ thì bỏ, lần sau thử lại.
self.addEventListener('install',e=>e.waitUntil((async()=>{const R=await Promise.all(FILES.map(async f=>{const q=new Request(f,{cache:'reload'}),r=await fetch(q);if(!r.ok)throw Error(f);return[q,r]}));
 for(const[,r]of R.slice(0,2))if(!(await r.clone().text()).includes(V))throw Error('old page');const k=await caches.open(KHO);await Promise.all(DATA.map(async u=>{if(await k.match(u))return;const[q,r]=await lay(u);await k.put(q,r)}));const c=await caches.open(V);for(const[q,r]of R)await c.put(q,r);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('game-')&&x!==V).map(x=>caches.delete(x)))).then(don).catch(()=>{}).then(()=>self.clients.claim())));
// Mỗi tệp từ giữ bản đang dùng và bản liền trước, vì một trang cũ có thể còn đang mở
const don=async()=>{const k=await caches.open(KHO),now=new Set(DATA.map(u=>new URL(u,location.href).href)),old=new Map();for(const q of await k.keys())if(!now.has(q.url)){const p=q.url.split('?')[0];if(old.has(p))await k.delete(old.get(p));old.set(p,q)}};
// Tệp từ: lấy trong KHO, không có thì tải, tải không được thì dùng bản khác còn trong KHO, để không lúc nào thiếu từ
const tu=async q=>{const k=await caches.open(KHO),h=await k.match(q);if(h)return h;try{const r=await fetch(q);if(r.ok){if(await ma(await r.clone().arrayBuffer())===q.url.split('?v=')[1])await k.put(q,r.clone());return r}}catch(e){}return await k.match(q,{ignoreSearch:true})||Response.error()};
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;if(/\.json\?v=/.test(e.request.url))return e.respondWith(tu(e.request));e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.match('index.html'):Response.error())))});
