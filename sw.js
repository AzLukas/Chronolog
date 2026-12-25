// Chronolog – Service Worker (nur GitHub-Version): macht die Seite als App installierbar,
// zeigt die zuletzt geladene Fassung auch ohne Internet und erinnert an Kinostarts/Serienstarts.
// Immer zuerst das Netz, der Speicher ist nur Ersatz.
const CACHE='chronolog-v19',META='chronolog-meta';
const CORE=['./','index.html','app.js','fx.js','style.css','firebase-config.js','impressum.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','fonts/oswald-latin-wght-normal.woff2','fonts/source-sans-3-latin-wght-normal.woff2',
  'ui.de.json','ui.en.json','ui.es.json','ui.zh.json','ui.ru.json','mcu.json','mcu.de.json','mcu.en.json','mcu.es.json','mcu.zh.json','mcu.ru.json','sw.json','sw.de.json','sw.en.json','sw.es.json','sw.zh.json','sw.ru.json','lotr.json','lotr.de.json','lotr.en.json','lotr.es.json','lotr.zh.json','lotr.ru.json','hp.json','hp.de.json','hp.en.json','hp.es.json','hp.zh.json','hp.ru.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==META).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return; // Firebase, Schriften usw. nicht anfassen
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})
    .catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
});

// ---- Erinnerungen: die Seite schickt die Termine (schon übersetzt), der Service Worker merkt sie sich ----
const getJ=async k=>{try{const c=await caches.open(META),m=await c.match(k);return m?await m.json():null}catch(e){return null}};
const putJ=async(k,v)=>{try{const c=await caches.open(META);await c.put(k,new Response(JSON.stringify(v),{headers:{'Content-Type':'application/json'}}))}catch(e){}};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
async function checkEvents(){const ev=(await getJ('chrono-events'))||[],sent=(await getJ('chrono-sent'))||[];
  const now=new Date(),td=ymd(now),tm=ymd(new Date(now.getFullYear(),now.getMonth(),now.getDate()+1));
  for(const e of ev){const w=e.date===td?'today':e.date===tm?'tomorrow':null;if(!w)continue;const key=e.id+'|'+w;if(sent.includes(key))continue;
    await self.registration.showNotification(e[w],{body:e.body,icon:'icon-192.png',badge:'icon-192.png',tag:key});sent.push(key)}
  await putJ('chrono-sent',sent.slice(-60))}
self.addEventListener('message',e=>{const d=e.data||{};if(d.type==='chrono-events'&&Array.isArray(d.events))e.waitUntil(putJ('chrono-events',d.events).then(()=>d.check?checkEvents():null))});
self.addEventListener('periodicsync',e=>{if(e.tag==='chrono-soon')e.waitUntil(checkEvents())});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'./#start';e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c){if(url!=='./#start'&&'navigate' in c)c.navigate(url).catch(()=>{});return c.focus()}}return self.clients.openWindow(url)}))});
