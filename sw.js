const C='ai-radar-v43';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['/','/models','/tools','/apps','/offers','/alternatives','/preferences','/benchmarks','/prompts','/releases','/config.js','/data-loader.js','/data-fallback.js','/logos.js','/site.js','/site.css','/x-polish.css','/x-polish.js','/hark.css','/hark-hero.css','/hark-charts.css','/hark.js','/hark-charts.js','/chart.js','/datalabels.js','/hero-ai.webp'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  var u=e.request.url;
  /* Sheet data (gviz): stale-while-revalidate — serve the cached copy instantly
     on repeat visits, refresh it in the background so the next visit is fresh. */
  if(u.indexOf('docs.google.com/spreadsheets')!==-1&&u.indexOf('/gviz/')!==-1){
    e.respondWith(caches.open(C).then(function(c){return c.match(e.request).then(function(hit){
      var net=fetch(e.request,{cache:'reload'}).then(function(r){if(r&&r.ok)c.put(e.request,r.clone());return r;}).catch(function(){return hit;});
      return hit||net;
    });}));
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
