// v14：有網路時先抓最新版，沒網路才用存起來的版本
const C='kidsgame-v14';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
const put=(req,res)=>{if(res.ok&&(res.type==='basic'||res.type==='cors')){const cp=res.clone();caches.open(C).then(c=>c.put(req,cp))}return res};
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const own=new URL(req.url).origin===location.origin;
  if(own){
    // 自己的檔案：先上網拿最新，失敗才用快取
    e.respondWith(fetch(req,{cache:'no-cache'}).then(res=>put(req,res)).catch(()=>caches.match(req,{ignoreSearch:true}).then(h=>h||caches.match('index.html'))));
  }else{
    // 字型、筆順資料：先用快取，沒有才上網
    e.respondWith(caches.match(req).then(h=>h||fetch(req).then(res=>put(req,res))));
  }
});
