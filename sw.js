const C='ai-radar-v64';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['/','/models','/tools','/apps','/offers','/alternatives','/preferences','/benchmarks','/prompts','/releases','/config.js','/data-loader.js','/data-fallback.js','/logos.js','/site.js','/one-tap.js','/site.css','/x-polish.css','/x-polish.js','/hark.css','/hark-hero.css','/hark-charts.css','/hark.js','/hark-charts.js','/chart.js','/datalabels.js','/hero-ai.webp','/manifest.json','/icon-192.webp','/icon-512.webp'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  var u=e.request.url;
  /* Sheet data (gviz): network-first — the first load must show the live
     Sheet. Stale-while-revalidate served 29 models / 82 offers on first
     load (43 / 92 after reload). The cache is only an offline fallback. */
  if(u.indexOf('docs.google.com/spreadsheets')!==-1&&u.indexOf('/gviz/')!==-1){
    e.respondWith(fetch(e.request,{cache:'reload'}).then(function(r){if(r&&r.ok){var cp=r.clone();caches.open(C).then(function(c){c.put(e.request,cp);});}return r;}).catch(function(){return caches.match(e.request);}));
    return;
  }
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)));
});

/* Web Push (user, 2026-11-28): show the notification and open the item on tap. */
self.addEventListener('push', e => {
  var data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) {}
  var opts = { body: data.body || '', icon: '/icon-192.webp', badge: '/icon-192.webp', data: { url: data.url || '/' } };
  e.waitUntil(self.registration.showNotification(data.title || 'AI Radar', opts));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/';
  var target = new URL(url, self.location.origin).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if (list[i].url === target) return list[i].focus(); }
    return clients.openWindow(target);
  }));
});
