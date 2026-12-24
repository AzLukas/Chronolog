// Chronolog – Logik der Seite (vorher direkt in index.html)
{
// Reihen: für eine neue Reihe (z. B. Star Wars) data/<id>.json + data/<id>.<sprache>.json anlegen und hier eintragen.
// live:1 = für alle sichtbar, live:'admin' = für alle „Kommt bald“, Admins, Moderatoren und Tester können sie öffnen (Testphase)
const FRANCHISES=[{id:'mcu',live:1,c:'#b3121e'},{id:'sw',live:1,c:'#1b2340'},{id:'lotr',live:1,c:'#4a6a2a'},{id:'hp',live:1,c:'#5a3e8c'}];
const ADMINS=['admin'];
const IDEAS=[['dc','#1f4fa8'],['xmen','#c9a000'],['trek','#0f6e7a'],['bond','#2b2b2b'],['mv','#2f6b4f'],['ff','#c4501a']];
// Gepflegte Sprachen: de/en/es/zh/ru. LANGS_SOON = im Menü ausgegraut als „bald verfügbar“
const LANGS=['de','en','es','zh','ru'],LANGS_SOON=[];
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const $=id=>document.getElementById(id);
/* Beim Öffnen eines Dialogs nicht den ×-Knopf fokussieren (sonst roter Ring), sondern den Dialog selbst */
(()=>{const P=window.HTMLDialogElement&&HTMLDialogElement.prototype,o=P&&P.showModal;if(!o)return;P.showModal=function(){o.call(this);const a=document.activeElement;if(a&&a.classList&&a.classList.contains('dx')&&this.contains(a)){if(!this.hasAttribute('tabindex'))this.tabIndex=-1;this.focus({preventScroll:true})}}})();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
const cache={};
// Alle Dateien liegen im selben Ordner (ohne Unterordner)
const load=p=>cache[p]||(cache[p]=fetch(p.replace(/^data\//,'')).then(r=>{if(!r.ok)throw new Error(p);return r.json()}));
const loadOpt=p=>load(p).catch(()=>({items:{}}));

// Sprache: zuerst die im Menü gewählte, sonst die Browsersprache (de/en/es/zh/ru), sonst Englisch
const browserLang=()=>{for(const l of (navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']))
  {const c=String(l||'').toLowerCase().split('-')[0];if(LANGS.includes(c))return c}return 'en'};
let lang=LS.get('chrono-lang',null);if(!LANGS.includes(lang))lang=browserLang();
let frId=LS.get('mcu-fr','mcu');
let U,UDE,D,DL,DEN,DDE,ALL,ERAS,KEY,S=new Set();
const F={k:'all',opt:true,hide:false,q:''};
let order='chrono',page='home',eraSel='all',scope='official',pending=null,planShow=0;
const PN=()=>matchMedia('(max-width:600px)').matches?3:7;
let META={},DAYS=[];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const todayStr=()=>today(); // für Funktionen, in denen „today“ lokal überdeckt ist
const fmtDay=ds=>{const [y,m,d]=ds.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString(U.locale,{day:'numeric',month:'long',year:'numeric'})};
let writeFail=false,DB=null,dbState='pending',PROF=LS.get('mcu-prof',null),flash='';const pushT={};
const isAdmin=()=>!!(PROF&&ADMINS.includes(PROF.lower));
// Firebase-Modus (GitHub Pages): aktiv, wenn firebase-config.js und die Firebase-Skripte geladen sind und kein claude.ai-Speicher da ist
const FBM=!!(window.FIREBASE_CONFIG&&window.FIREBASE_CONFIG.apiKey&&window.firebase);
let FA=null;
const fbMail=l=>l+'@users.chronolog.app';
// E-Mail des Passwort-Zugangs: Ersatz-Adresse oder (nach Bestätigung) die echte E-Mail
const pwMail=()=>{const u=FA&&FA.currentUser,p=u&&(u.providerData||[]).find(x=>x.providerId==='password');return (p&&p.email)||fbMail(PROF.lower)};
const gLinkedOnly=()=>{const u=FA&&FA.currentUser;return !!u&&!(u.providerData||[]).some(x=>x.providerId==='password')};
const realMail=m=>!!m&&!/@users\.chronolog\.app$/i.test(m);
const mailBack=()=>({url:location.origin+location.pathname+'#profil'});
const G_ICON='<svg class="gic" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
const gProv=()=>new firebase.auth.GoogleAuthProvider();
const gProvs=()=>((FA&&FA.currentUser&&FA.currentUser.providerData)||[]).map(x=>x.providerId);
const gLinked=()=>gProvs().includes('google.com'),gHasPw=()=>!FA||!FA.currentUser||gProvs().includes('password');
const fbErr=e=>{const c=(e&&e.code)||'';if(c==='auth/email-already-in-use')return t('prof.errTaken');if(/wrong-password|user-not-found|invalid-credential|invalid-login/.test(c))return t('prof.errLogin');if(c==='auth/weak-password')return t('prof.errPw');if(c==='auth/too-many-requests')return t('prof.errMany');return t('prof.errNet')};
let ROLES=LS.get('chrono-roles',null)||{mods:[]},BANNER=null,FB=null;
const saveRoles=()=>{const m=ROLES.modMap||{};ROLES.modMap=Object.fromEntries((ROLES.mods||[]).filter(n=>m[n]).map(n=>[n,m[n]]));ROLES.modUids=Object.values(ROLES.modMap);return DB.collection('config').doc('roles').set(ROLES)};
const isMod=()=>isAdmin()||!!(PROF&&(ROLES.mods||[]).includes(PROF.lower));
// Early Access (live:'admin'): Admins, Moderatoren und Tester können es schon öffnen
const isTester=()=>!!(PROF&&(ROLES.testers||[]).includes(PROF.lower));
const isEarly=()=>isMod()||isTester();
// Rang als Abzeichen neben dem Namen (nicht im Text): Admin > Mod > Tester
const roleOf=n=>{n=String(n||'').toLowerCase();return ADMINS.includes(n)?'admin':(ROLES.mods||[]).includes(n)?'mod':(ROLES.testers||[]).includes(n)?'tester':null};
const RANK_IC={admin:'👑',mod:'🛡️',tester:'🧪'};
const roleBadge=n=>{const r=roleOf(n);return r?` <span class="rank rank-${r}" title="${esc(t('role.'+r+'P'))}"><i aria-hidden="true">${RANK_IC[r]}</i>${esc(t('role.'+r))}</span>`:''};
const isLive=f=>f.live===1||(f.live==='admin'&&isEarly());
const liveFr=()=>FRANCHISES.filter(isLive);
const actKey=()=>'chrono-active'+(PROF?'@'+PROF.lower:'');
const getActive=()=>{const a=LS.get(actKey(),null);return a&&liveFr().some(f=>f.id===a)?a:null};
if(getActive())frId=getActive();
if(!liveFr().some(f=>f.id===frId))frId='mcu';

const pick=(o,path)=>path.split('.').reduce((x,k)=>x==null?x:x[k],o);
const t=(path,vars)=>{let v=pick(U,path);if(v==null)v=pick(UDE,path);if(typeof v==='string'&&vars)v=v.replace(/\{(\w+)\}/g,(_,k)=>vars[k]??'');return v??''};
if(window.FX)FX.t=(k,v)=>t(k,v); // Texte für fx.js (z. B. „Gedrückt halten“)
// Ersatz, falls der Browser noch eine ältere fx.js im Speicher hat
const fxRoll=(el,x,k)=>{if(window.FX&&FX.roll)FX.roll(el,x,k);else el.textContent=x},fxIcon=(el,h,k)=>{if(window.FX&&FX.icon)FX.icon(el,h,k);else el.innerHTML=h};
const LV=()=>[DL,DEN,DDE];
const fld=(it,f)=>{for(const L of LV()){const x=L.items[it.id];if(x&&x[f]!=null)return x[f];if(it.g){const g=L.items['_'+it.g];if(g&&g[f]!=null)return g[f]}}return ''};
const dl=path=>{for(const L of LV()){const v=pick(L,path);if(v!=null)return v}return ''};
// JustWatch gibt es nicht für China/Russland: dort die US-Suche mit dem englischen Titel
const JW={de:'de/Suche',en:'us/search',es:'es/buscar'};
const jwUrl=it=>`https://www.justwatch.com/${JW[lang]||JW.en}?q=${encodeURIComponent(it.jw||(JW[lang]?title(it):(DEN.items[it.id]?.t||it.t.en||it.t.de)))}`;
const jwLink=(it,cls)=>`<a class="${cls}" href="${esc(jwUrl(it))}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">📺</span> ${esc(t('plat.jw'))} ↗</a>`;
const title=it=>DL.items[it.id]?.t||(lang==='de'?it.t.de:(it.t.en||DEN.items[it.id]?.t||it.t.de));
// Serien in mehreren Teilen: Name der Serie + „Staffel 2 · Folge 16“ statt „Folge 2x16“
const gTitle=it=>{if(!it.g)return '';for(const L of LV()){const x=L.items['_'+it.g];if(x&&x.t)return x.t}return ''};
const segNum=it=>!!(it.s&&it.s.every(([s])=>!isNaN(s)));
const segDesc=it=>{const g={};it.s.forEach(([s,a,b])=>(g[s]=g[s]||[]).push(a===b?String(a):a+'–'+b));
  return Object.entries(g).map(([s,r])=>t('it.season',{n:s})+' · '+t(r.length===1&&!r[0].includes('–')?'it.epOne':'it.epMany',{e:r.join(', ')})).join(' · ')};
const head=it=>it.g&&segNum(it)&&gTitle(it)?{t:gTitle(it),s:segDesc(it)}:{t:title(it),s:''};
const hTitle=it=>{const h=head(it);return h.s?h.t+' · '+h.s:h.t};
const fmt=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60,H=(U&&U.hu)||'h',M=(U&&U.mu)||'min';return h?`${h} ${H}${r?' '+r+' '+M:''}`:`${r} ${M}`};
const fmtH=m=>{const h=m/60;return h.toLocaleString(U.locale,{maximumFractionDigits:h<10?1:0})+' '+(U.hu||'h')};
const kMin=(it,k)=>{if(!it.s)return it.rt||0;const ep=+k.split('|')[2];return it.ex?it.ex[ep-1]:it.em};
const frac=it=>it.keys.filter(k=>S.has(k)).length/it.keys.length;
const left=it=>it.keys.filter(k=>!S.has(k)).reduce((a,k)=>a+kMin(it,k),0);
const inV=(Dx,it,v)=>{const r=(Dx.variants.find(x=>x.id===v)||Dx.variants[0]);return r.rule==='all'?true:r.rule==='core'?!it.o:r.rule==='films'?!it.o&&it.k==='Film':!it.o&&(it.k==='Film'||(r.ids||[]).includes(it.id))};
let GAMES=false;
// Videospiele haben einen eigenen Haken, unabhängig vom Umfang
const inScope=it=>it.k==='Spiel'?GAMES:inV(D,it,scope);
const REL=()=>{if(!D._rel){D._rel=[...ALL].sort((a,b)=>(a.rd||'9').localeCompare(b.rd||'9')||ALL.indexOf(a)-ALL.indexOf(b));let n=0;D._rel.forEach(it=>it.rnum=it.o?'opt.':++n)}return D._rel};
const ORD=()=>order==='release'?REL():ALL;
let NUMS=new Map();
const numOf=it=>NUMS.get(it.id)||'';
const setNums=()=>{NUMS=new Map(pool().map((it,i)=>[it.id,i+1]))};
const defScope=d=>d.recommended&&d.variants.some(v=>v.id===d.recommended)?d.recommended:'official';
const pool=()=>ORD().filter(inScope);
// Titel zählen: Teile einer Serie (gleiches g) zählen zusammen als ein Titel
const cnt=(list,fr=frac)=>{const g={};list.forEach(it=>{const k=it.g||it.id;(g[k]=g[k]||[]).push(it)});const v=Object.values(g);return {a:v.filter(x=>x.every(it=>fr(it)===1)).length,b:v.length}};
// Jahresangabe als Zahl (VSY negativ); nur echte Jahreszahlen oder VSY/NSY
const yDe=it=>{const x=DDE.items[it.id];if(x&&x.y!=null)return x.y;const g=it.g&&DDE.items['_'+it.g];return g&&g.y!=null?g.y:''};
const yr=it=>{const y=String(yDe(it)||''),sw=/VSY|NSY|BBY|ABY/.test(y),m=y.match(sw?/\d+/g:/\b\d{4}\b/g);if(!m)return null;const v=m.map(Number).map(n=>/VSY|BBY/.test(y)?-n:n);return {lo:Math.min(...v),hi:Math.max(...v)}};
const jumpBack=it=>{if(order==='release')return false;const p=pool(),i=p.indexOf(it);if(i<1)return false;const c=yr(it);if(!c)return false;for(let j=i-1;j>=0;j--){const q=yr(p[j]);if(q)return c.hi<q.lo}return false};
const grpOf=it=>it.g?ALL.filter(x=>x.g===it.g):[it];
const crKey=it=>it.cr==='?'?'q':String(it.cr);
const spTag=it=>it.cr==='-'?'':it.sp&&order!=='release'?`<span class="tag spw" title="${esc(t('it.spw'))}"><span aria-hidden="true">⚠️</span> ${esc(t('it.csw'))}</span>`:it.cr==='?'?`<span class="tag spq" title="${esc(t('it.spq'))}"><span aria-hidden="true">🎬</span> ${esc(t('it.csq'))}</span>`:`<span class="tag spok" title="${esc(t('it.sp'+it.cr))}"><span aria-hidden="true">🎬</span> ${esc(t('it.cs'+it.cr))}</span>`;
const spInfo=it=>it.sp?['s',t('sp.yes'),dl('sp.'+it.id)]:(it.cr===1||it.cr===2)?['o',t('sp.no'),t('sp.noD')]:it.cr===0?['n','–',t('sp.noneD')]:['q',t('sp.q'),t('sp.qD')];
const visible=it=>(F.k==='all'||(F.k==='Serie'?it.k!=='Film':it.k==='Film'))&&inScope(it)&&(!F.hide||frac(it)<1)&&(!F.q||title(it).toLowerCase().includes(F.q)||gTitle(it).toLowerCase().includes(F.q));
const check='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const PAGES=['start','liste','infos'];
const NAVK={start:'start',liste:'list',infos:'infos'};
const inVariant=(it,v)=>inV(D,it,v);
function prep(d){if(d._p)return d;let n=0;d._all=d.eras.flatMap(e=>e.items.map(it=>{it.era=e.id;it.num=it.o?'opt.':++n;it.keys=it.s?it.s.flatMap(([s,a,b])=>{const r=[];for(let i=a;i<=b;i++)r.push(it.id+'|'+s+'|'+i);return r}):[it.id];it.min=it.keys.reduce((a,k)=>a+kMin(it,k),0);it.est=(it.s&&!it.ex)||!!it.approx;return it}));d._p=1;return d}
const skey=(d,id)=>(d.storageKey||id+'-check')+(PROF?'@'+PROF.lower:'');

async function loadAll(){
  const [u,ude,d,dlx,den,dde]=await Promise.all([load(`data/ui.${lang}.json`),load('data/ui.de.json'),load(`data/${frId}.json`),loadOpt(`data/${frId}.${lang}.json`),loadOpt(`data/${frId}.en.json`),load(`data/${frId}.de.json`)]);
  U=u;UDE=ude;DL=dlx;DEN=den;DDE=dde;
  if(D!==d){D=prep(d);ERAS=D.eras;ALL=D._all;KEY=skey(D,frId);loadLocal()}
}
function applyStatic(){
  document.documentElement.lang=lang;
  document.title='Chronolog – '+(page==='home'||page==='profil'||page==='freunde'?t('tagline'):dl('title'));
  {const v=$('verT');if(v)v.textContent=t(VERSION_PRE?'ver.pre':'ver.v',{v:verText()})}
  $('asOf').textContent=D.updated?t('foot.asOf',{date:new Date(D.updated+'T12:00:00').toLocaleDateString(U.locale,{day:'numeric',month:'long',year:'numeric'})}):'';
  document.querySelectorAll('[data-i]').forEach(el=>el.textContent=t(el.dataset.i));
  {const w=$('whereBtn');if(w)w.setAttribute('aria-label',t('list.where'))}$('q').placeholder=t('f.search');$('q').setAttribute('aria-label',t('f.search'));
  $('segKind').setAttribute('aria-label',t('f.kind'));$('eraChips').setAttribute('aria-label',t('list.chooseEra'));
  $('strip').setAttribute('aria-label',t('st.strip'));$('dCode').setAttribute('aria-label',t('dlg.bT'));
  applyTheme();
  $('langCur').textContent=NAMES[lang];$('langBtn').setAttribute('aria-label',t('langLabel')+': '+NAMES[lang]);$('langMenu').setAttribute('aria-label',t('langLabel'));
  $('langMenu').innerHTML=LANGS.map(l=>`<li role="option" id="lo-${l}" data-lang="${l}" aria-selected="${l===lang}" lang="${l}"><span class="lc">${l.toUpperCase()}</span><span class="ln">${esc(NAMES[l])}</span><svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></li>`).join('')+LANGS_SOON.map(l=>`<li role="option" aria-disabled="true" class="soon${l===LANGS_SOON[0]?' sep':''}" lang="${l}"><span class="lc">${l.toUpperCase()}</span><span class="ln">${esc(NAMES[l])}<small>${esc(t('langSoon'))}</small></span></li>`).join('');
  $('hTitle').textContent=dl('title');$('hIntro').textContent=dl('intro');
  $('howto').innerHTML=(t('start.howto')||[]).map(([h,p])=>`<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('');
  $('faq').innerHTML=(dl('faq')||[]).map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
  if(FBM){$('lName').maxLength=120;$('lName').setAttribute('autocomplete','username email');$('lName').previousElementSibling.textContent=t('mail.userOrMail');document.querySelectorAll('[data-i="prof.loginP"]').forEach(el=>el.textContent=t('mail.loginP'));document.querySelectorAll('[data-i="prof.pwNote"]').forEach(el=>el.textContent=t('mail.pwNote'));document.querySelectorAll('[data-i="foot.priv"]').forEach(el=>el.textContent=t('mail.priv'));document.querySelectorAll('.fgwrap').forEach(x=>x.hidden=false)}
  document.querySelectorAll('[data-i-ph]').forEach(el=>{el.placeholder=t(el.dataset.iPh);el.setAttribute('aria-label',t(el.dataset.iPh))});renderLegal();
  // Kopfzeilen-Links haben auf dem Handy nur ein Symbol – Namen für Bildschirmleser
  for(const id of ['frLink','profLink']){const el=$(id),sp=el&&el.querySelector('[data-i]');if(sp)el.setAttribute('aria-label',t(sp.dataset.i))}
}
const CLOCK_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10M7 20.5h10M8 3.5c0 4 8 4.5 8 8.5s-8 4.5-8 8.5M16 3.5c0 4-8 4.5-8 8.5s8 4.5 8 8.5"/></svg>';
const GEAR_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>';
const TODAY_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
const SHARE_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>';
const TH_ICON={system:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor" stroke="none"/></svg>',dark:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',light:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>'};
let theme=LS.get('chrono-theme','system');
function applyTheme(){document.documentElement.style.colorScheme=theme==='system'?'':theme;const b=$('thBtn');fxIcon(b,TH_ICON[theme],theme);const l=t('theme.label')+': '+t('theme.'+theme);b.setAttribute('aria-label',l);b.title=l}
const PERSON='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20c1.2-3.8 4.2-5.6 7.5-5.6s6.3 1.8 7.5 5.6"/></svg>';
const NAMES={de:'Deutsch',en:'English',es:'Español',zh:'中文',ru:'Русский'};

function epsHtml(it){
  const g={};it.s.forEach(([s,a,b])=>{(g[s]=g[s]||[]).push([a,b])});
  return Object.entries(g).map(([s,rs])=>{
    const lab=isNaN(s)?s:t('it.season',{n:s});
    let chips='';rs.forEach(([a,b])=>{for(let i=a;i<=b;i++){const k=it.id+'|'+s+'|'+i;chips+=`<button class="ep${S.has(k)?' on':''}" data-k="${esc(k)}" aria-pressed="${S.has(k)}" aria-label="${esc(lab+' '+t('it.ep')+' '+i)}">${i}</button>`}});
    return `<div class="ss"><b>${esc(lab)} · ${esc(t('it.ep'))} ${rs.map(([a,b])=>a+'–'+b).join(', ')} <button class="ssall" data-season="${esc(it.id+'|'+s)}">${esc(t('it.toggle'))}</button></b>${chips}</div>`;
  }).join('');
}
// Spoiler-Schutz (1.1): bei ungesehenen Titeln Beschreibung, „Wichtig für“ und Figuren verwischen, Antippen zeigt sie
const spzOn=()=>!!LS.get('chrono-spz',false);
const spz=(html,it)=>html&&spzOn()&&frac(it)<1?`<span class="spz" role="button" tabindex="0" aria-label="${esc(t('spz.show'))}" title="${esc(t('spz.show'))}"><span class="spzc">${html}</span></span>`:html;
function infoHtml(it){
  const umf=it.s?t('i.nEps',{n:it.keys.length})+(it.s.length>1?t('i.parts',{n:it.s.length}):''):it.k==='Special'?t('i.special'):it.k==='Spiel'?t('i.game'):t('i.film');
  const lz=it.k==='Spiel'?t('i.play',{t:fmtH(it.min)}):!it.s?(it.est?t('it.approx')+' ':'')+t('i.min',{m:it.min})+` (${fmt(it.min)})`:it.ex?t('i.range',{a:Math.min(...it.ex),b:Math.max(...it.ex),t:fmt(it.min)}):t('i.avg',{m:it.em,t:fmt(it.min)});
  const l=left(it),lr=l&&l<it.min?' · '+t('i.left',{t:fmt(l)}):'';
  const sp=spInfo(it);
  // Reihenfolge: Abspann → Wichtig für → Figuren/Jahre → (bei Serien) Umfang → Wo streamen; Laufzeit von Filmen steht schon auf der Karte
  const showSp=it.sp&&order!=='release'||it.cr==='?';
  const cred=it.cr==='-'?[]:[['i.credits',`<strong>${esc(t('cr.'+crKey(it)))}:</strong> ${esc(fld(it,'c'))}${showSp?`<br><strong>${esc(t('i.spoil'))} ${esc(sp[1])}.</strong> ${esc(sp[2])}`:''}`]];
  const rows=[['i.before',esc(fld(it,'b'))],...cred,['i.imp',spz(esc(fld(it,'w')),it)],['i.cast',spz(esc(fld(it,'m')),it)],['i.released',esc(it.r||'')],['i.set',esc(fld(it,'y'))],...(it.s?[['i.size',esc(umf)],['i.runtime',esc(lz+lr)]]:it.k==='Spiel'?[['i.runtime',esc(lz)]]:[]),['i.comm',commRow(it)],['i.friends',friendsRow(it)]];
  return `<dl class="info">${rows.filter(r=>r[1]).map(([a,b])=>`<dt>${esc(t(a))}</dt><dd>${b}</dd>`).join('')}${it.k==='Spiel'?'':`<dt>${esc(t('plat.label'))}</dt><dd>${it.pl==='cin'?esc(t('plat.cin'))+' · ':''}${svRow(it)}${jwLink(it,'jwl')}<br><small>${esc(t('plat.jwNote'))}</small></dd>`}<dt>${esc(t('i.trailer'))}</dt><dd><a class="jwl" href="https://www.youtube.com/results?search_query=${encodeURIComponent((it.jw||title(it))+' trailer'+({de:' deutsch',es:' español'}[lang]||''))}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">▶</span> ${esc(t('i.trailerL'))} ↗</a></dd></dl>`;
}
function itemHtml(it){
  const sn=(D.soon||[]).find(x=>x.id===it.id),f=frac(it),cls=f===1?' done':f>0?' part':'',y=fld(it,'y'),nt=fld(it,'n')||(sn?soonText(sn):''),tt=hTitle(it);
  const gr=grpOf(it),gi=gr.indexOf(it),dup=gi>0&&order!=='release',g0=gr[0];
  const TG=[`<span class="tag k">${esc(t('k.'+it.k))}</span>`,gr.length>1?`<span class="tag part">${esc(t('it.part',{a:gi+1,b:gr.length}))}</span>`:'',it.o?`<span class="tag o">${esc(t('it.optional'))}</span>`:'',`<span class="tag">${it.est?esc(t('it.approx'))+' ':''}${fmt(it.min)}</span>`,y?`<span class="tag">${esc(t('it.set',{y}))}</span>`:'',it.pl==='cin'?`<span class="tag pl pl-cin"><span aria-hidden="true">🍿</span> ${esc(t('plat.cin'))}</span>`:it.k==='Spiel'?'':jwLink(it,'tag pl jw'),dup&&it.cr===g0.cr&&!it.sp?'':spTag(it),it.imp&&!dup?`<span class="tag imp imp-${it.imp}">${it.imp==='must'?'<span aria-hidden="true">⭐</span> ':''}${esc(t('imp.t'+it.imp))}</span>`:'',it.s&&it.keys.length>1?`<span class="tag" data-c="${it.id}">${esc(t('it.eps',{a:it.keys.filter(k=>S.has(k)).length,b:it.keys.length}))}</span>`:''];
  // sichtbar: Art, Teil n/N, Laufzeit, Folgen, „Im Kino“, Pflicht-Schild; alles andere unter „Infos“
  const TGs=TG.map((x,i)=>[0,1,3,8].includes(i)||(i===5&&it.pl==='cin')||(i===7&&it.imp==='must')||(i===6&&it.sp&&order!=='release')?x:'');
  // unter „Infos“ nur noch Schilder, die nicht schon als Zeile vorkommen (optional, Wichtigkeit)
  const tags=TGs.join(''),tagsMore=[TG[2],it.imp!=='must'&&!dup?TG[7]:''].filter(Boolean).join('');
  const hd=head(it);
  const ca=(order==='release'?[]:(D.catch||{})[it.id]||[]).filter(id=>{const x=ALL.find(y=>y.id===id);return x&&frac(x)>0&&!(META[x.id]||{}).cu});
  const catchHtml=ca.length?`<p class="catch"><strong>${esc(t('it.catch'))}</strong> ${ca.map(id=>{const x=ALL.find(y=>y.id===id);return esc(t('it.catchItem',{t:'\u0001'+id+'\u0002'})).replace('\u0001'+id+'\u0002',`<a href="#${x.era}" data-go="${x.id}">${esc(title(x))}</a>`)}).join(esc(t('it.and')))}. ${esc(t(ca.length>1?'it.catchMany':'it.catchOne'))}</p>`:'';
  return `<article class="it${it.o?' op':''}${cls}" id="i-${it.id}">
    <div class="no">${numOf(it)}</div>
    <button class="ck" data-all="${it.id}" aria-label="${esc(t('it.mark',{t:tt}))}" aria-pressed="${f===1}">${check}</button>
    <div><h3>${esc(hd.t)}${hd.s?`<small class="hsub">${esc(hd.s)}</small>`:''}</h3><div class="meta">${tags}${svTag(it)}${(META[it.id]||{}).n?`<span class="tag nt" title="${esc(t('note.l'))}">📝</span>`:''}${wlOn(it.id)&&f<1?`<span class="tag wlt" title="${esc(t('wl.h'))}">🔖</span>`:''}</div>${nt?`<p class="n">${esc(nt)}</p>`:''}${jumpBack(it)?`<p class="n jump">${esc(t('it.jump'))}</p>`:''}${catchHtml}
    <details class="inf"><summary title="${esc(t('it.info'))}"><span class="sr-only">${esc(t('it.info'))}: ${esc(tt)}</span></summary>${rateHtml(it,f)}${f<1?`<div class="row wlrow">${wlBtn(it)}</div>`:''}${noteHtml(it)}${tagsMore?`<div class="meta mm">${tagsMore}</div>`:''}<p class="dd">${spz(esc(fld(it,'d')),it)}</p>${infoHtml(it)}<div class="row lnkrow"><button type="button" class="lnk cplink" data-link="${esc(it.id)}">🔗 ${esc(t('link.btn'))}</button><button type="button" class="lnk cplink" data-report="${esc(it.id)}">⚠️ ${esc(t('rep.btn'))}</button></div></details>
    ${it.s&&it.keys.length>1?`<details class="epd"><summary>${esc(t('it.epsSum'))}</summary>${epsHtml(it)}</details>`:''}</div></article>`;
}
function rateHtml(it,f){const m=META[it.id]||{},r=m.r||0;
  return `<div class="rate"${f===1?'':' hidden'}><label class="seen"><span>${esc(t('rate.seenL'))}</span><input type="date" data-seen="${it.id}" value="${esc(m.d||'')}" max="${today()}" aria-label="${esc(t('rate.seenL'))}"></label><span class="stars" role="group" aria-label="${esc(t('rate.label'))}">${[1,2,3,4,5].map(n=>`<button class="st${r>=n?' on':''}" data-rate="${it.id}|${n}" aria-pressed="${r===n}" aria-label="${esc(t('rate.star',{n}))}">★</button>`).join('')}</span></div>`}
const eraT=e=>dl('eras.'+e.id+'.t'),eraP=e=>dl('eras.'+e.id+'.p');
const selEras=()=>eraSel==='all'?ERAS:ERAS.filter(e=>e.id===eraSel);

// Übersprungene Titel (1.1): vor dem letzten abgehakten Titel liegen noch offene Titel im eigenen Umfang
const skipKey=()=>'chrono-skipx@'+frId;
function skipped(){if(order==='release')return [];const p=pool();let last=-1;p.forEach((it,i)=>{if(frac(it)===1)last=i});return last<1?[]:p.slice(0,last).filter(it=>frac(it)<1)}
function renderSkip(){const el=$('skipBox');if(!el)return;const sk=F.q?[]:skipped(),dis=new Set(LS.get(skipKey(),[])||[]);
  if(!sk.length||sk.every(it=>dis.has(it.id))){el.innerHTML='';return}
  const names=sk.slice(0,3).map(it=>esc(title(it))).join(', ')+(sk.length>3?' '+esc(t('skip.more',{n:sk.length-3})):'');
  el.innerHTML=`<div class="skipc" role="status"><p><b>⏭ ${esc(t(sk.length===1?'skip.one':'skip.n',{n:sk.length}))}</b> ${names}</p><div class="row"><button type="button" class="btn sm" data-go="${sk[0].id}">${esc(t('skip.go'))}</button><button type="button" class="btn sm ghost" data-skipx>${esc(t('skip.x'))}</button></div></div>`}
document.addEventListener('click',e=>{if(!e.target.closest('[data-skipx]'))return;LS.set(skipKey(),skipped().map(it=>it.id));renderSkip()});
function renderList(){
  setNums();renderRecent();renderSkip();renderLegend();if(!COMM&&DB)loadComm();
  if(order==='release'){$('eT').textContent=t('order.relH');$('eP').textContent=t('order.relP');$('eraChips').innerHTML='';$('eraChips').hidden=true;
    let yr='',html='';ORD().filter(visible).forEach(it=>{const y=(it.rd||'').slice(0,4);if(y!==yr){yr=y;html+=`<h2 class="eh">${esc(y)}</h2>`}html+=itemHtml(it)});
    $('list').innerHTML=html||`<p class="empty">${esc(t('list.empty'))}</p>`;$('pager').innerHTML='';listStat();return}
  $('eraChips').hidden=false;
  const sel=selEras(),one=eraSel!=='all'?sel[0]:null;
  $('eT').textContent=one?eraT(one):t('list.h');$('eP').textContent=one?eraP(one):t('list.p');
  $('eraChips').innerHTML=[['liste',t('list.all')],...ERAS.filter(e=>e.items.some(inScope)).map(e=>[e.id,eraT(e)])].map(([id,x])=>`<a href="#${id}"${(id==='liste'?'all':id)===eraSel?' aria-current="true"':''}>${esc(x)}</a>`).join('');
  $('list').innerHTML=sel.filter(e=>one||e.items.some(inScope)).map(e=>{const rows=e.items.filter(visible).map(itemHtml).join('');
    const its=e.items.filter(inScope),done=!one&&!F.q&&its.length&&its.every(it=>frac(it)===1);
    if(done)return `<details class="edone"><summary><span class="eh">${esc(eraT(e))}</span><span class="edn">✓ ${esc(t('list.eraDone',{n:cnt(its).b}))}</span></summary>${rows}</details>`;
    return `${one?'':`<h2 class="eh">${esc(eraT(e))}</h2>`}${rows||`<p class="empty">${esc(t('list.empty'))}</p>`}`}).join('');
  if(one){const i=ERAS.indexOf(one),pv=ERAS[i-1],nx=ERAS[i+1];$('pager').innerHTML=`${pv?`<a href="#${pv.id}">← ${esc(eraT(pv))}</a>`:`<a href="#liste">← ${esc(t('list.allEras'))}</a>`}${nx?`<a href="#${nx.id}">${esc(eraT(nx))} →</a>`:''}`}else $('pager').innerHTML='';
  listStat();
}
// „Zuletzt abgehakt“: die letzten drei Haken oben in der Liste, zum schnellen Korrigieren
function renderRecent(){const el=$('recentL');if(!el)return;if(F.q){el.innerHTML='';return}
  const r=Object.entries(META).filter(([id,m])=>m&&m.ts).map(([id,m])=>[ALL.find(x=>x.id===id),m.ts]).filter(([it])=>it&&frac(it)===1).sort((a,b)=>b[1]-a[1]).slice(0,3);
  el.innerHTML=r.length?`<span>${esc(t('recent.h'))}</span>${r.map(([it])=>`<span class="rc"><a href="#${it.era}" data-go="${it.id}">${esc(head(it).t)}</a><button type="button" data-unck="${it.id}" aria-label="${esc(t('recent.undo',{t:hTitle(it)}))}" title="${esc(t('recent.undo',{t:hTitle(it)}))}">×</button></span>`).join('')}`:''}
function renderLegend(){const el=$('legend');if(!el)return;el.hidden=!!LS.get('chrono-legend',false);$('legendT').textContent=t('list.legend')}
function listStat(){
  if(page!=='liste')return;
  const its=(order==='release'?ALL:selEras().flatMap(e=>e.items)).filter(inScope),k=its.flatMap(it=>it.keys),d=k.filter(x=>S.has(x)).length;
  $('eM').style.width=(k.length?d/k.length*100:0)+'%';
  const c=cnt(its);fxRoll($('eS'),t(d?'list.stat':'list.stat0',{...c,t:fmtH(its.reduce((a,it)=>a+it.min,0)),l:fmtH(its.reduce((a,it)=>a+left(it),0))}),frId);
}
function updItem(id){
  const it=ALL.find(x=>x.id===id),el=$('i-'+id);if(!el)return;
  const f=frac(it);el.classList.toggle('done',f===1);el.classList.toggle('part',f>0&&f<1);
  el.querySelector('.ck').setAttribute('aria-pressed',f===1);
  el.querySelectorAll('.ep').forEach(b=>{const on=S.has(b.dataset.k);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  const c=el.querySelector('[data-c]');if(c)c.textContent=t('it.eps',{a:it.keys.filter(k=>S.has(k)).length,b:it.keys.length});
  const rt=el.querySelector('.rate');if(rt)rt.outerHTML=rateHtml(it,f);
  el.querySelectorAll('.spz').forEach(z=>{if(f===1){z.classList.add('show');z.removeAttribute('role');z.removeAttribute('tabindex');z.removeAttribute('aria-label')}});
  listStat();renderProg();tabs();renderSkip();
}
// Fortschritt oben: auch beim Abhaken in der Liste sofort aktuell
function renderProg(){
  const p=pool(),allK=p.flatMap(it=>it.keys),c=cnt(p),pc=allK.length?Math.round(allK.filter(k=>S.has(k)).length/allK.length*100):0,lm=p.reduce((a,it)=>a+left(it),0);
  $('pbar').style.width=pc+'%';fxRoll($('pline'),t(c.a>=c.b?'start.plineDone':'start.pline',{p:pc,a:c.a,b:c.b,h:fmtH(lm)}),frId);
  const sk=streak(DAYS||[]);$('pstreak').textContent=sk>=2?t('start.streak',{n:sk}):'';$('pstreak').hidden=sk<2}
function renderStart(){
  const p=pool(),films=p.filter(it=>it.k==='Film'),epK=p.filter(it=>it.s).flatMap(it=>it.keys),allK=p.flatMap(it=>it.keys);
  renderProg();
  // Zeitstrahl: eine Station pro Epoche, Breite nach Laufzeit; ein Tipp zeigt Restzeit und nächsten Titel
  $('strip').innerHTML=ERAS.map(e=>{const its=e.items.filter(inScope);if(!its.length)return '';const k=its.flatMap(it=>it.keys),d=k.filter(x=>S.has(x)).length,m=its.reduce((a,it)=>a+it.min,0),y=dl('eras.'+e.id+'.y');
    return `<button type="button" data-era="${e.id}" aria-expanded="${ERA_OPEN===e.id}" class="tst${d===k.length?' done':''}${ERA_OPEN===e.id?' on':''}" style="flex-grow:${Math.max(1,Math.round(m/60))}"><b>${esc(eraT(e))}</b>${y?`<span>${esc(y)}</span>`:''}<i style="--p:${k.length?Math.round(d/k.length*100):0}%"></i></button>`}).join('');
  renderEraPanel();renderCatch();renderWl();
  const nx=p.find(it=>frac(it)<1);
  $('next').innerHTML=contHtml(true);
  // Übersicht: nur Einstellungen, „Was schaue ich heute?“ und – erst nach dem ersten Haken – Teilen
  $('acts').innerHTML=`<button class="obtn" data-set>${GEAR_ICON}<span>${esc(t('set.btn'))}</span><small>${esc(dl('variants.'+scope+'.t'))} · ${esc(t(order==='release'?'order.release':'order.chrono'))}</small></button><button class="obtn" data-plan>${TODAY_ICON}${esc(t('plan2.h'))}</button><a class="obtn" href="#infos"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>${esc(t('nav.infos'))}</a>${S.size?`<button class="obtn" data-share>${SHARE_ICON}${esc(t('share.btn'))}</button>`:''}`;
  $('planQuick').innerHTML=nx?`<button class="btn" data-mins>${esc(t('today.btn'))}</button>`:'';
  renderWd();
  $('vopts').innerHTML=D.variants.map(v=>{const its=ALL.filter(it=>inVariant(it,v.id)),n=cnt(its).b;
    return `<label class="vopt"><input type="radio" name="variant" value="${v.id}"${v.id===scope?' checked':''}><b>${esc(dl('variants.'+v.id+'.t'))}</b><em>${esc(t('it.approx'))} ${fmtH(its.reduce((a,it)=>a+it.min,0))}</em><small>${esc(dl('variants.'+v.id+'.d').replace('{n}',n))}</small></label>`}).join('');
  {const gi=$('goalIn');if(gi&&gi.dataset.fr!==frId){gi.dataset.fr=frId;gi.min=todayStr();gi.value=LS.get(goalKey(),'')||''}}
  calc();renderSv();
  const today=new Date();today.setHours(0,0,0,0);
  $('soon').innerHTML=(D.soon||[]).map(s=>{const [y,m,d]=s.date.split('-').map(Number),n=Math.round((new Date(y,m-1,d)-today)/864e5);s.dText=soonText(s);
    const w=n>1?t('soon.in',{n}):n===1?t('soon.tomorrow'):n===0?t('soon.today'):t('soon.out');
    return `<div><span><strong>${esc(dl('soon.'+s.id+'.t'))}</strong><br><span class="small">${esc(soonText(s))}</span></span><em>${esc(w)}</em>${n>=0?`<button class="obtn ics" data-ics="${esc(s.id)}">${CAL_ICON}${esc(t('ics.btn'))}</button>`:''}</div>`}).join('');
}
let ERA_OPEN=null;
function renderEraPanel(){const el=$('eraPanel');if(!el)return;const e=ERA_OPEN&&ERAS.find(x=>x.id===ERA_OPEN);if(!e||!e.items.some(inScope)){el.hidden=true;el.innerHTML='';return}
  const its=e.items.filter(inScope),k=its.flatMap(it=>it.keys),d=k.filter(x=>S.has(x)).length,lm=its.reduce((a,it)=>a+left(it),0),nx=its.find(it=>frac(it)<1);
  el.innerHTML=`<h3>${esc(eraT(e))}</h3><p>${esc(eraP(e))}</p><p class="enl"><b>${esc(t('start.eraDone',cnt(its)))}</b> · ${esc(nx?t('ov.left',{h:fmtH(lm)}):t('ov.done'))}${nx?`<br>${esc(t('ov.next',{t:head(nx).t}))}`:''}</p><a class="btn" href="#${e.id}">${esc(t('era.open'))} →</a>`;el.hidden=false}
// Abspann-Szenen nachholen: erst nach dem Film, den sie sonst spoilern würden
function catchups(){if(order==='release')return [];const out=[];for(const it of pool()){if(frac(it)<1)continue;for(const id of ((D.catch||{})[it.id]||[])){const x=ALL.find(y=>y.id===id);if(x&&frac(x)===1&&!(META[x.id]||{}).cu&&!out.some(o=>o.x===x))out.push({x,after:it})}}return out}
function renderCatch(){const el=$('catchBox');if(!el)return;const c=catchups();
  el.innerHTML=c.map(({x,after})=>`<div class="catchc"><b>🎬 ${esc(t('cu.h'))}</b><p>${esc(t('cu.p',{t:title(x),a:title(after)}))} ${esc(fld(x,'c'))}</p><button type="button" class="btn sm" data-cu="${x.id}">${esc(t('cu.done'))}</button></div>`).join('')}
function buildPlan(pdIn){
  const pd=pdIn||Math.min(1440,Math.max(10,+$('perDay').value||0)),units=[];
  pool().forEach(it=>it.keys.forEach(k=>{if(!S.has(k)){const pr=k.split('|');units.push({it,k,s:it.s?pr[1]:null,e:it.s?+pr[2]:null,m:kMin(it,k)})}}));
  const days=[];let cur=[],tot=0;
  for(const u of units){if(cur.length&&tot+u.m>pd*1.15){days.push({u:cur,m:tot});cur=[];tot=0}cur.push(u);tot+=u.m}
  if(cur.length)days.push({u:cur,m:tot});
  return {pd,days};
}
function dayRows(d){
  const rows=[];
  for(const u of d.u){const last=rows[rows.length-1];if(last&&u.s!==null&&last.it===u.it&&last.s===u.s&&last.b===u.e-1){last.b=u.e;last.m+=u.m;last.k.push(u.k)}else rows.push({it:u.it,s:u.s,a:u.e,b:u.e,m:u.m,k:[u.k]})}
  return rows.map(r=>{let sub='';if(r.s!==null){const lab=isNaN(r.s)?r.s:t('it.season',{n:r.s});sub=lab+' · '+(r.a===r.b?t('plan.ep',{a:r.a}):t('plan.eps',{a:r.a,b:r.b}))}
    return `<li><a href="#${r.it.era}" data-go="${r.it.id}">${esc(r.s!==null&&r.it.g&&segNum(r.it)&&gTitle(r.it)?gTitle(r.it):title(r.it))}</a>${sub?`<small>${esc(sub)}</small>`:''}<em>${fmt(r.m)}</em></li>`}).join('');
}
let PLAN=null;
function calc(){calcIn();renderGoal()}
// Ziel-Datum (1.1): „bis … fertig“ → nötige Minuten pro Schautag (kleinster Wert in 5er-Schritten, der reicht)
const goalKey=()=>'chrono-goal@'+frId;
function watchDaysUntil(ds){const end=new Date(ds+'T12:00:00'),wd=getWd(),x=new Date();x.setHours(12,0,0,0);let n=0,g=0;while(x<=end&&g<4000){if(wd.includes(x.getDay()))n++;x.setDate(x.getDate()+1);g++}return n}
function goalNeed(ds){const n=watchDaysUntil(ds);if(!n)return {n,pd:null};if(buildPlan(1440).days.length>n)return {n,pd:null};
  let lo=2,hi=288;while(lo<hi){const m=(lo+hi)>>1;if(buildPlan(m*5).days.length<=n)hi=m;else lo=m+1}return {n,pd:lo*5}}
function renderGoal(){const inp=$('goalIn'),res=$('goalRes'),ok=$('goalOk');if(!inp||!res)return;
  const ds=inp.value||'';LS.set(goalKey(),ds);ok.hidden=true;if(!ds){res.textContent='';return}
  if(ds<today()){res.textContent=t('goal.past');return}
  if(!buildPlan().days.length){res.textContent=t('calc.done');return}
  const {n,pd}=goalNeed(ds),cur=+$('perDay').value||0;
  if(!n){res.textContent=t('goal.noDay');return}
  if(pd===null){res.textContent=t('goal.no',{n});return}
  if(pd<=cur){res.innerHTML=`✓ ${esc(t('goal.ok',{pd:cur}))}`;return}
  res.innerHTML=`🎯 ${esc(t('goal.need',{pd,n}))}`;ok.hidden=false;ok.textContent=t('goal.take',{pd});ok.dataset.pd=pd}
// Schautage: Wochentage (0 = Sonntag … 6 = Samstag), an denen geschaut wird; Standard: jeden Tag
const WD_ALL=[0,1,2,3,4,5,6];
const getWd=()=>{const w=LS.get('chrono-wd',null);return Array.isArray(w)&&w.length?WD_ALL.filter(d=>w.includes(d)):WD_ALL};
// Datum des i-ten Schautags ab heute
function planDates(n){const wd=getWd(),out=[],x=new Date();x.setHours(12,0,0,0);let guard=0;while(out.length<n&&guard<4000){if(wd.includes(x.getDay()))out.push(new Date(x));x.setDate(x.getDate()+1);guard++}return out}
const wdName=(d,long)=>{const x=new Date(2024,0,7+d);return x.toLocaleDateString(U.locale,{weekday:long?'long':'short'})};
function renderWd(){const el=$('wdays');if(!el)return;const wd=getWd(),ord=[1,2,3,4,5,6,0];
  el.setAttribute('aria-label',t('wd.h'));
  el.innerHTML=ord.map(d=>`<button type="button" class="chipb" data-wd="${d}" aria-pressed="${wd.includes(d)}" aria-label="${esc(wdName(d,true))}">${esc(wdName(d).replace('.',''))}</button>`).join('')}
function calcIn(){
  LS.set('mcu-pd2',+$('perDay').value||120);
  PLAN=buildPlan();const {pd,days}=PLAN;
  const vt=dl('variants.'+scope+'.t'),wd=getWd();
  const wdTxt=wd.length===7?'':' '+t('wd.only',{w:[1,2,3,4,5,6,0].filter(d=>wd.includes(d)).map(d=>wdName(d).replace('.','')).join(', ')});
  $('planP').textContent=t('plan.p',{pd,v:vt})+wdTxt;
  {const pe=$('pend');if(pe)pe.hidden=true}
  if(!days.length){$('planSumS').textContent=t('calc.done');$('planSum').textContent=t('calc.done');$('plan').innerHTML=`<p class="small">${esc(t('plan.empty'))}</p>`;$('planMore').hidden=true;return}
  const dates=planDates(days.length);
  const endS=dates[dates.length-1].toLocaleDateString(U.locale,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const endShort=dates[dates.length-1].toLocaleDateString(U.locale,{day:'numeric',month:'short',year:'numeric'});
  const nd=wd.length<7?t('wd.days',{n:days.length}):days.length===1?t('calc.day'):t('calc.days',{n:days.length});
  $('planSumS').textContent=t('plan.sumS',{d:nd,date:endShort});
  {const pe=$('pend');if(pe&&S.size){pe.hidden=false;pe.textContent=t('end.at',{date:endShort,pd})}}
  $('planSum').innerHTML=`<b>${esc(wd.length<7?t('wd.sum',{d:nd,date:endS}):t('plan.sum',{n:days.length,date:endS}))}</b>`;
  $('plan').innerHTML=days.slice(0,planShow).map((d,i)=>{const over=d.m>pd+30;
    return `<div class="pday${over?' over':''}"><header><h3>${esc(t('plan.day',{n:i+1}))}</h3><span>${esc(dates[i].toLocaleDateString(U.locale,{weekday:'short',day:'numeric',month:'short'}))} · ${fmt(d.m)}</span></header>${over?`<span class="tag">${esc(t('plan.over'))}</span>`:''}<ul>${dayRows(d)}</ul><button data-day="${i}">${esc(t('plan.mark'))}</button></div>`}).join('');
  const rest=days.length-planShow;$('planMore').hidden=rest<=0;$('planMore').textContent=t('plan.more',{n:Math.min(PN(),rest)});
}
const FRS={};
async function frStats(){
  for(const f of liveFr()){try{
    const d=prep(await load(`data/${f.id}.json`)),k=skey(d,f.id),st=new Set(LS.get(k,[]));
    let sc=LS.get(k+'-scope',null)||defScope(d);if(!d.variants.some(v=>v.id===sc))sc=defScope(d);
    const [lx,lde]=await Promise.all([loadOpt(`data/${f.id}.${lang}.json`),load(`data/${f.id}.de.json`)]);
    const gm=!!LS.get(k+'-games',false),its=d._all.filter(it=>it.k==='Spiel'?gm:inV(d,it,sc)),fr=it=>it.keys.filter(x=>st.has(x)).length/it.keys.length;
    const keys=its.flatMap(it=>it.keys),dn=keys.filter(x=>st.has(x)).length,lm=its.reduce((a,it)=>a+it.keys.filter(x=>!st.has(x)).reduce((m,x)=>m+kMin(it,x),0),0);
    const all=d._all;
    const so=(d.soon||[]).find(s=>((s.dates||{}).de||s.date)<=today());
    FRS[f.id]={lx,lde,stale:!!so,staleT:so?(lx.soon?.[so.id]?.t||lde.soon?.[so.id]?.t||''):'',runs:LS.get(k+'-runs',null)||{n:1,min:0},meta:LS.get(k+'-meta',{})||{},days:LS.get(k+'-days',[])||[],d,st,sc,its,scName:(lx.variants?.[sc]?.t)||(lde.variants?.[sc]?.t)||sc,...cnt(its,fr),p:keys.length?Math.round(dn/keys.length*100):0,lm,
      films:[its.filter(it=>it.k==='Film'&&st.has(it.id)).length,its.filter(it=>it.k==='Film').length],
      eps:[its.filter(it=>it.s).flatMap(it=>it.keys).filter(x=>st.has(x)).length,its.filter(it=>it.s).reduce((a,it)=>a+it.keys.length,0)],
      wm:all.reduce((a,it)=>a+it.keys.filter(x=>st.has(x)).reduce((m,x)=>m+kMin(it,x),0),0),fr};
  }catch(e){}}
}
function renderHome(){
  // Übersicht: verfügbare Reihen und „Kommt bald“ getrennt; „Kommt bald“ lässt sich nur als Admin öffnen
  const tile=f=>{const tt=t('home.fr.'+f.id+'.t'),d=t('home.fr.'+f.id+'.d'),st=FRS[f.id],soon=f.live!==1;
    if(!isLive(f))return `<div class="frt soon" style="--c:${f.c}"><span class="frt-top"><b>${esc(tt)}</b><span class="pill">${esc(t('home.soon'))}</span></span><small>${esc(d)}</small></div>`;
    const prog=st&&st.st.size?`<span class="frt-pg"><i style="width:${st.p}%"></i></span><span class="frt-m">${esc(st.a>=st.b?t('home.done'):t('home.todo',{a:st.a,b:st.b}))}</span>`:st?`<span class="frt-m">${esc(t('home.size',{n:st.b,h:fmtH(st.lm)}))}</span>`:'';
    const pill=soon?`<span class="pill adm">${esc(t('home.soon'))} · ${esc(t('home.admPrev'))}</span>`:st&&st.stale?`<span class="pill ${isAdmin()?'stale':'new'}">${esc(t(isAdmin()?'home.stale':'home.new',{t:st.staleT}))}</span>`:getActive()===f.id?`<span class="pill act">${esc(t('act.label'))}</span>`:'';
    return `<button class="frt${soon?' soon adm':''}" data-fr="${f.id}" style="--c:${f.c}"><span class="frt-top"><b>${esc(tt)}</b>${pill}</span><small>${esc(d)}</small>${prog}<span class="frt-go" aria-hidden="true">→</span></button>`};
  {const av=FRANCHISES.filter(f=>f.live===1),sn=FRANCHISES.filter(f=>f.live!==1),grp=(h,a)=>a.length?`<div class="frg"><h3 class="frgh">${esc(h)} <small>${a.length}</small></h3><div class="frts">${a.map(tile).join('')}</div></div>`:'';
   $('frCards').innerHTML=(av.length?`<div class="frg"><div class="frts">${av.map(tile).join('')}</div></div>`:'')+grp(t('home.soon'),sn)}
  const mine=LS.get('chrono-votes',[]);
  // Abstimmung als kompakte Liste: die beliebtesten zuerst, ab Platz 4 aufklappbar
  const idl=[...IDEAS].sort((a,b)=>((VOTES||{})[b[0]]||0)-((VOTES||{})[a[0]]||0));
  const irow=([id,c])=>{const n=(VOTES||{})[id]||0,on=mine.includes(id);return `<li class="idea1" style="--c:${c}"><span class="it1"><b>${esc(t('home.fr.'+id+'.t'))}</b><small>${esc(t('home.fr.'+id+'.d'))}</small></span>${VOTES&&n?`<em>${esc(n===1?t('vote.count1'):t('vote.count',{n}))}</em>`:''}<button class="vbtn${on?' on':''}" data-vote="${id}" aria-pressed="${on}" aria-label="${esc(t(on?'vote.voted':'vote.btn')+': '+t('home.fr.'+id+'.t'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg><span>${esc(t(on?'vote.voted':'vote.btn'))}</span></button></li>`};
  const wasOpen=!!document.querySelector('#ideas details[open]');
  $('ideas').innerHTML=`<ul class="ideal">${idl.slice(0,3).map(irow).join('')}</ul><details class="more"${wasOpen?' open':''}><summary>${esc(t('vote.all',{n:idl.length-3}))}</summary><ul class="ideal">${idl.slice(3).map(irow).join('')}</ul></details>`;
  $('contBox').innerHTML=contHtml();$('cdBox').innerHTML=cdHtml();renderIntro();$('allBox').innerHTML=allHtml();renderWrapBox();renderInstall();{const w=document.querySelector('#v-home .wel');if(w)w.classList.toggle('started',!!$('contBox').innerHTML)}
  {const act=getActive();let want=null;
   if(act){if(act!==frId)want=act}
   else if(!S.size){const other=liveFr().find(f=>f.id!==frId&&LS.get(f.id+'-check-v1'+(PROF?'@'+PROF.lower:''),[]).length);if(other)want=other.id}
   if(want&&!renderHome.sw){renderHome.sw=1;useFr(want).then(()=>{renderHome.sw=0;if(page==='home')renderHome()})}}
  if(!VOTES&&!loadVotes.busy)loadVotes();
}
function soonText(s){const reg=s.dates||{xx:s.date};return t(s.kind==='stream'?'soon.relS':'soon.rel')+': '+Object.entries(reg).map(([r,d])=>fmtDay(d)+(r==='xx'?'':' ('+t('soon.'+r)+')')).join(' · ')}
function nextUnit(){
  for(const it of pool()){const k=it.keys.find(x=>!S.has(x));if(k)return {it,k}}return null;
}
function contHtml(force){
  if(!D||!ALL||(!S.size&&!force))return '';const nu=nextUnit(),started=S.size>0;
  if(!nu){const o=liveFr().find(f=>f.id!==frId&&!(FRS[f.id]&&FRS[f.id].b&&FRS[f.id].a>=FRS[f.id].b));
    return `<div class="cont"><div class="cl"><span class="ch">${esc(t('cont.h'))}</span><b>${esc(t('cont.done'))}</b>${o?`<small>${esc(t('cont.nextQ',{t:t('home.fr.'+o.id+'.t')}))}</small>`:''}</div>${o?`<div class="cb"><button class="btn p" data-fr="${o.id}">${esc(t('cont.nextFr',{t:t('home.fr.'+o.id+'.t')}))}</button></div>`:''}</div>`}
  const {it,k}=nu,pr=k.split('|'),last=it.keys.filter(x=>!S.has(x)).length===1;
  const sub=[it.s?(isNaN(pr[1])?pr[1]:t('it.season',{n:pr[1]}))+' · '+t('plan.ep',{a:pr[2]}):'',fmt(kMin(it,k)),it.pl==='cin'?t('plat.cin'):''].filter(Boolean).join(' · ');
  // Abspann-Hinweis: bei spoilernden Szenen (nur chronologisch) genau ein Hinweis statt zwei widersprüchlicher
  const spl=it.sp&&order!=='release'&&(!it.s||last),spAfter=spl?ALL.find(x=>x.id===it.sp):null;
  const hint=spl?t('cont.sp2',{t:spAfter?title(spAfter):''}):it.cr!=='-'&&(!it.s||last)?t('cont.c'+crKey(it)):'';
  return `<div class="cont"><div class="cl"><span class="ch">${esc(t(started?'cont.h':'cont.hStart'))} · ${esc(t('home.fr.'+frId+'.t'))}</span><small>${esc(t(started?'cont.next':'cont.start'))}</small><b>${esc(it.s&&it.g&&segNum(it)&&gTitle(it)?gTitle(it):title(it))}</b><small>${esc(sub)}</small>${hint?`<p class="chint ${spl?'sp':'c'+crKey(it)}">${esc(hint)}</p>`:''}</div><div class="cb"><button class="btn p" data-cont="${esc(k)}">${esc(t('cont.mark'))}</button><button class="btn" data-go="${it.id}">${esc(t('cont.open'))}</button></div></div>`;
}
let VOTES=null;
const voterId=()=>{if(PROF&&PROF.vid)return 'v_'+PROF.vid;let v=LS.get('chrono-vid',null);if(!v){v='g_'+rnd();LS.set('chrono-vid',v)}return v};
const okIdeas=a=>(Array.isArray(a)?a:[]).filter(id=>IDEAS.some(i=>i[0]===id));
// Eigene Stimmen vom Server holen (anderes Gerät) und alte Kennungen (Gast, altes Passwort) zusammenführen
async function syncVotes(extra){if(!DB)return;try{const col=DB.collection('votes'),me=voterId();
  const own=await col.doc(me).get();let mine=okIdeas(own.exists?own.data().ideas:[]),changed=false;
  for(const id of (extra||[]).filter(x=>x&&x!==me)){try{const o=await col.doc(id).get();if(o.exists){const add=okIdeas(o.data().ideas);mine=[...new Set([...mine,...add])];changed=true;await col.doc(id).delete()}}catch(e){}}
  if(changed)await col.doc(me).set({ideas:mine,ts:Date.now()});
  LS.set('chrono-votes',mine);VOTES=null;if(page==='home')renderHome()}catch(e){}}
async function loadVotes(){if(!DB)return;loadVotes.busy=1;try{const q=await DB.collection('votes').get();const c={};(q.docs||[]).forEach(d=>{const x=d.data()||{};(Array.isArray(x.ideas)?x.ideas:[]).forEach(id=>{if(IDEAS.some(i=>i[0]===id))c[id]=(c[id]||0)+1})});VOTES=c;if(page==='home')renderHome()}catch(e){}loadVotes.busy=0}
async function vote(id){
  if(FBM&&!PROF){toast2(t('vote.needLogin'));return}
  if(PROF&&!PROF.vid){toast2(t('vote.fail'));return}
  const mine=LS.get('chrono-votes',[]),on=!mine.includes(id),nx=on?[...mine,id]:mine.filter(x=>x!==id);
  if(!DB){toast2(t('vote.fail'));return}
  try{await DB.collection('votes').doc(voterId()).set({ideas:nx,ts:Date.now()});LS.set('chrono-votes',nx);if(VOTES)VOTES[id]=Math.max(0,(VOTES[id]||0)+(on?1:-1));renderHome()}catch(e){toast2(t('vote.fail'))}
}
function toast2(m){const el=$('toast');el.innerHTML=`<span>${esc(m)}</span>`;el.hidden=false;clearTimeout(tT);tT=setTimeout(()=>el.hidden=true,3500)}
let PTAB='series';const PSTAT={};
document.addEventListener('click',e=>{const b=e.target.closest('[data-ptab]');if(!b)return;PTAB=b.dataset.ptab;renderProfile();if(PTAB==='chat')renderFb()});
function profTabs(){const T=PROF?[['series',t('ptab.series')],['acc',t('ptab.acc')],...(DB?[['chat',t('ptab.chat'),fbUnread()]]:[]),...(DB&&isMod()?[['admin',t(isAdmin()?'ptab.admin':'ptab.mod')]]:[])]:[];
  if(!T.some(x=>x[0]===PTAB))PTAB='series';const el=$('pTabs');el.hidden=!T.length;
  el.innerHTML=T.map(([id,l,dot])=>`<button type="button" role="tab" data-ptab="${id}" aria-selected="${id===PTAB}">${esc(l)}${dot?'<i class="tdot" aria-hidden="true"></i>':''}</button>`).join('');
  document.querySelectorAll('#v-profil .ppan').forEach(p=>p.hidden=p.dataset.pp!==PTAB)}
function renderProfile(){
  profTabs();
  setTimeout(()=>{renderFb();loadFb().then(renderFb);renderAdmin();renderMail();renderRen();renderPubBox();renderSoc();renderNotif();if(PROF&&DB&&!renderProfile.soc){renderProfile.soc=1;refreshSoc().then(()=>setTimeout(()=>{renderProfile.soc=0},20000))}},0);
  $('pName').innerHTML=PROF?esc(t('prof.hi',{name:PROF.name}))+roleBadge(PROF.lower):esc(t('prof.h'));
  $('pSync').className='sync'+(PROF?' on':'');
  $('pSync').querySelector('span').textContent=(writeFail&&PROF?t('prof.noWrite'):PROF?t('prof.loggedIn',{name:PROF.name}):dbState==='off'?t('prof.noDb'):t('prof.guest'))+(flash?' '+flash:'');
  if(writeFail&&PROF)$('pSync').className='sync';
  {const hp=!FBM||gHasPw(),gl=FBM&&gLinked();
  $('pActs').innerHTML=PROF?`${hp?`<button class="btn" id="bChPw">${esc(t('prof.changePw'))}</button>`:''}${FBM?(gl?`<span class="gok">${G_ICON}${esc(t('g.linked'))}</span>`:`<button class="btn gbtn" id="bGLink">${G_ICON}${esc(t('g.link'))}</button>`):''}<button class="btn" id="bLogout">${esc(t('prof.logout'))}</button><button class="btn r" id="bDelProf">${esc(t('prof.del'))}</button>`:''}
  $('pAuth').hidden=!!PROF||dbState==='off';
  if(PROF&&PROF.legacy){$('pwLegacy').hidden=false;$('pwLegacy').textContent=t('prof.legacy');if(!$('pwDlg').open&&!renderProfile.legacyShown){renderProfile.legacyShown=1;openPw()}}else $('pwLegacy').hidden=true;
  $('pFrs').innerHTML=(liveFr().some(f=>FRS[f.id]&&FRS[f.id].st.size)?'':`<p class="small" style="margin:0">${esc(t('prof.noSeries'))} <a href="#willkommen">${esc(t('prof.noSeriesL'))}</a></p>`)+liveFr().map(f=>{const st=FRS[f.id];if(!st||(!st.st.size&&!((st.runs||{}).hist||[]).length))return '';
    const cur=f.id===frId,ttl=it=>cur?title(it):(it.t[lang]||it.t.en||it.t.de);
    const meta=st.meta||{},rated=Object.values(meta).filter(m=>m&&m.r>0),avg=rated.length?(rated.reduce((a,m)=>a+m.r,0)/rated.length).toLocaleString(U.locale,{maximumFractionDigits:1}):'–';
    const recent=Object.entries(meta).filter(([id,m])=>m&&m.d&&st.d._all.some(it=>it.id===id)).sort((a,b)=>b[1].d.localeCompare(a[1].d)).slice(0,3).map(([id,m])=>{const it=st.d._all.find(x=>x.id===id);return `<li><a href="#${it.era}" data-go="${cur?it.id:''}">${esc(ttl(it))}</a><span>${esc(fmtDay(m.d))}</span><em aria-label="${esc(m.r?t('rate.star',{n:m.r}):'')}">${m.r?'★'.repeat(m.r)+'<i>'+'★'.repeat(5-m.r)+'</i>':''}</em></li>`}).join('');
    // Serien in mehreren Teilen (gleiches g) als ein Eintrag; Name aus der Gruppe
    const gName=(it)=>{const g=it.g;const n=g&&((st.lx.items||{})['_'+g]?.t||(st.lde.items||{})['_'+g]?.t);return n||String(ttl(it)).split(' – ')[0].split(' (')[0]};
    const units=[];const um={};st.d._all.forEach(it=>{const k=it.g||it.id;if(!um[k]){um[k]={k,items:[],first:it};units.push(um[k])}um[k].items.push(it)});
    units.forEach(u=>{const keys=u.items.flatMap(it=>it.keys);u.a=keys.filter(x=>st.st.has(x)).length;u.b=keys.length;u.done=u.a===u.b;u.part=u.a>0&&!u.done;u.name=u.items.length>1?gName(u.first):ttl(u.first)});
    const full=units.filter(u=>u.done),started=units.filter(u=>u.part);
    const chip=(u,part)=>`<a href="#${u.first.era}" data-go="${cur?u.first.id:''}"${part?'':' class="full"'}>${esc(u.name)}${part?` <small>${u.a}/${u.b}</small>`:''}</a>`;
    const chips=(arr,part)=>{if(!arr.length)return `<p class="small" style="margin:0">${esc(t('prof.none'))}</p>`;const N=8,head=arr.slice(0,N).map(u=>chip(u,part)).join(''),rest=arr.slice(N);
      return `<div class="chipl">${head}</div>${rest.length?`<details class="more"><summary>${esc(t('prof.more',{n:rest.length}))}</summary><div class="chipl">${rest.map(u=>chip(u,part)).join('')}</div></details>`:''}`};
    return `<div class="pfr"><header><h2>${esc(t('home.fr.'+f.id+'.t'))}</h2><span>${esc(t('prof.scope',{v:st.scName}))}${st.runs.n>1?' · '+esc(t('run.n',{n:st.runs.n})):''}${((st.runs.hist||[]).filter(x=>x.full).length+(st.p>=100?1:0))>1?' · 🏆 '+esc(t('run.fullN',{n:(st.runs.hist||[]).filter(x=>x.full).length+(st.p>=100?1:0)})):''}</span></header>
      <div class="meter"><i style="width:${st.p}%"></i></div>
      <p class="pline2">${esc(t('start.pline',{p:st.p,a:st.a,b:st.b,h:fmtH(st.lm)}))}</p>
      ${(PSTAT[f.id]=`
      <div class="pstats"><div><b>${st.p} %</b><span>${esc(t('home.todo',{a:st.a,b:st.b}))}</span></div><div><b>${st.films[0]} / ${st.films[1]}</b><span>${esc(t('prof.films'))}</span></div><div><b>${st.eps[0]} / ${st.eps[1]}</b><span>${esc(t('prof.eps'))}</span></div><div><b>${fmtH(st.wm+(st.runs.min||0))}</b><span>${esc(t('prof.hours'))}</span></div><div><b>${fmtH(st.lm)}</b><span>${esc(t('prof.left'))}</span></div><div><b>${streak(st.days||[])}</b><span>${esc(t('stats.streakL'))}</span></div><div><b>${avg}${rated.length?' ★':''}</b><span>${esc(t('stats.avgL'))}</span></div></div>
      <h3>${esc(t('stats.recentH'))}</h3>${recent?`<ul class="recent">${recent}</ul>`:`<p class="small" style="margin:0">${esc(t('prof.none'))}</p>`}
      ${rateStats(st,ttl,cur)}
      ${runsHtml(st)}
      <h3>${esc(t('prof.watchedH'))}</h3>${chips(full,false)}
      <h3>${esc(t('prof.startedH'))}</h3>${chips(started,true)}
      <h3>${esc(t('act.more'))}</h3><p class="small">${esc(t('act.moreP'))}</p><div class="row" style="margin:0"><button class="btn" data-pact="run" data-pfr="${f.id}">${esc(t('run.btn'))}</button><button class="btn r" data-pact="reset" data-pfr="${f.id}">${esc(t('foot.reset'))}</button></div>`,'')}
      <div class="row" style="margin:0"><button class="btn p" data-fr="${f.id}">${esc(t('prof.open'))} →</button><button class="btn${getActive()===f.id?' on':''}" data-pact="active" data-pfr="${f.id}" aria-pressed="${getActive()===f.id}">${esc(t(getActive()===f.id?'act.on':'act.set'))}</button><button class="btn" data-pstat="${f.id}">${esc(t('prof.statBtn'))}</button><button class="btn" data-pact="share" data-pfr="${f.id}">${esc(t('share.btn'))}</button></div></div>`}).join('');
  renderBadges();renderRecapPub();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pstat]');if(b){const id=b.dataset.pstat,d=$('stDlg');if(!PSTAT[id])return;
    d.innerHTML=`<div class="dhead"><h3>${esc(frTitle(id))}</h3><button type="button" class="dx" data-stx aria-label="${esc(t('dlg.close'))}">×</button></div><div class="pdet">${PSTAT[id]}</div>`;try{d.showModal()}catch(x){d.setAttribute('open','')}return}
  if(e.target.closest('[data-stx]')||e.target.closest('#stDlg [data-pact],#stDlg [data-go]'))dlgClose($('stDlg'))},true);
// ---- Bewertungen auswerten: deine Top 5 und der Schnitt pro Epoche ----
function rateStats(st,ttl,cur){const meta=st.meta||{},its=st.d._all,rated=its.filter(it=>meta[it.id]&&meta[it.id].r>0);if(!rated.length)return '';
  const top=[...rated].sort((a,b)=>meta[b.id].r-meta[a.id].r||String(meta[b.id].d||'').localeCompare(String(meta[a.id].d||''))).slice(0,5);
  const stars=r=>'★'.repeat(r)+'<i>'+'★'.repeat(5-r)+'</i>';
  const eraName=id=>(st.lx.eras||{})[id]?.t||(st.lde.eras||{})[id]?.t||id;
  const er=st.d.eras.map(e=>{const r=e.items.filter(it=>meta[it.id]&&meta[it.id].r>0);return r.length?{n:eraName(e.id),a:r.reduce((x,it)=>x+meta[it.id].r,0)/r.length,c:r.length}:null}).filter(Boolean).sort((a,b)=>b.a-a.a);
  return `<h3>${esc(t('rstat.top'))}</h3><ol class="top5">${top.map(it=>`<li><a href="#${it.era}" data-go="${cur?it.id:''}">${esc(ttl(it))}</a><em aria-label="${esc(t('rate.star',{n:meta[it.id].r}))}">${stars(meta[it.id].r)}</em></li>`).join('')}</ol>
    <h3>${esc(t('rstat.era'))}</h3><ul class="erat">${er.map(x=>`<li><span>${esc(x.n)}</span><b>${x.a.toLocaleString(U.locale,{maximumFractionDigits:1})} ★</b><small>${esc(t('rstat.n',{n:x.c}))}</small></li>`).join('')}</ul>`}
// ---- Abzeichen: werden aus dem Fortschritt berechnet, nichts extra gespeichert ----
function badgeList(f,st,units){
  const eraName=id=>(st.lx.eras||{})[id]?.t||(st.lde.eras||{})[id]?.t||id,frName=t('home.fr.'+f.id+'.t'),B=[];
  B.push({ic:'✓',n:t('badge.first'),ok:st.st.size>0});
  for(const n of [10,25,50,100])if(n<st.b)B.push({ic:String(n),n:t('badge.n',{n}),ok:st.a>=n});
  for(const e of st.d.eras){const its=e.items.filter(it=>st.its.includes(it));if(cnt(its).b<5)continue;B.push({ic:'◆',n:t('badge.era',{t:eraName(e.id)}),ok:its.every(it=>it.keys.every(k=>st.st.has(k)))})}
  for(const u of units)if(u.items.length>1&&u.items.some(it=>st.its.includes(it)))B.push({ic:'▣',n:t('badge.grp',{t:u.name}),ok:u.done});
  B.push({ic:'★',n:t('badge.all',{t:frName}),ok:st.b>0&&st.a>=st.b});
  return B}
function badgeHtml(f,st,units){const B=badgeList(f,st,units),ok=B.filter(b=>b.ok),no=B.filter(b=>!b.ok);
  const one=b=>`<li class="${b.ok?'ok':''}" title="${esc(b.n)}"><i aria-hidden="true">${esc(b.ic)}</i><span>${esc(b.n)}</span></li>`;
  return `<h3>${esc(t('badge.h'))} <small class="bcnt">${ok.length} / ${B.length}</small></h3>${ok.length?`<ul class="badges">${ok.map(one).join('')}</ul>`:`<p class="small" style="margin:0">${esc(t('badge.none'))}</p>`}${no.length?`<details class="more"><summary>${esc(t('badge.open',{n:no.length}))}</summary><ul class="badges">${no.map(one).join('')}</ul></details>`:''}`}
// ---- Abzeichen fürs ganze Profil (alle Reihen zusammen); bis zu 3 lassen sich oben im Profil anzeigen ----
const pinKey=()=>'chrono-pins'+(PROF?'@'+PROF.lower:'');
// Längste Schau-Serie (Tage am Stück) über alle Reihen
function bestStreak(){const set=new Set();for(const f of liveFr()){const st=FRS[f.id];if(st)(st.days||[]).forEach(d=>set.add(d))}
  const ds=[...set].sort();let best=0,cur=0,prev=null;for(const x of ds){const dt=new Date(x+'T12:00:00');cur=prev&&Math.round((dt-prev)/864e5)===1?cur+1:1;best=Math.max(best,cur);prev=dt}return best}
const STREAK_TIERS=[3,7,14,30,60,100];
function allBadges(){const B=[];let tot=0,any=false;
  for(const f of liveFr()){const st=FRS[f.id];if(!st)continue;tot+=st.a;any=any||st.st.size>0}
  B.push({id:'first',ic:'✓',n:t('badge.first'),ok:any});
  for(const n of [10,25,50,100,250])B.push({id:'n'+n,ic:String(n),n:t('badge.n',{n}),ok:tot>=n});
  {const bs=bestStreak();for(const n of STREAK_TIERS)B.push({id:'s'+n,ic:'🔥',n:t('badge.streak',{n}),ok:bs>=n,st:1})}
  {const fc=SOC.list.length;for(const n of [1,5,10])B.push({id:'f'+n,ic:'👥',n:t(n===1?'badge.fr1':'badge.frN',{n}),ok:fc>=n})}
  for(const f of liveFr()){const st=FRS[f.id];if(!st)continue;const ex=(o,k)=>(o[k]||{}).t;
    for(const e of st.d.eras){const its=e.items.filter(it=>st.its.includes(it));if(cnt(its).b<5)continue;
      B.push({id:f.id+':e:'+e.id,ic:'◆',n:t('badge.era',{t:ex(st.lx.eras||{},e.id)||ex(st.lde.eras||{},e.id)||e.id}),ok:its.every(it=>it.keys.every(k=>st.st.has(k)))})}
    const gm={};st.d._all.forEach(it=>{if(it.g)(gm[it.g]=gm[it.g]||[]).push(it)});
    for(const [g,its] of Object.entries(gm)){if(its.length<2||!its.some(it=>st.its.includes(it)))continue;const nm=ex(st.lx.items||{},'_'+g)||ex(st.lde.items||{},'_'+g)||g;
      B.push({id:f.id+':g:'+g,ic:'▣',n:t('badge.grp',{t:nm}),ok:its.every(it=>it.keys.every(k=>st.st.has(k)))})}
    B.push({id:f.id+':all',ic:'★',n:t('badge.all',{t:t('home.fr.'+f.id+'.t')}),ok:st.b>0&&st.a>=st.b})}
  return B}
let BDG_OPEN=false;const BDG_N=6;
function renderBadges(){const el=$('pBdg');if(!el)return;if(!PROF){el.innerHTML='';$('pPins').innerHTML='';return}const B=allBadges(),no=B.filter(b=>!b.ok),pins=(LS.get(pinKey(),[])||[]).filter(id=>B.some(b=>b.ok&&b.id===id)).slice(0,3),ok=B.filter(b=>b.ok).sort((x,y)=>pins.includes(y.id)-pins.includes(x.id));
  const one=(b,pick)=>`<li class="${b.ok?'ok':''}${pins.includes(b.id)?' pin':''}">${pick?`<button type="button" data-pin="${esc(b.id)}" aria-pressed="${pins.includes(b.id)}">`:'<span>'}<i aria-hidden="true">${esc(b.ic)}</i><span>${esc(b.n)}</span>${pick?'</button>':'</span>'}</li>`;
  el.innerHTML=`<div class="box bdgbox"><h3 class="ph">${esc(t('badge.h'))} <small class="bcnt">${ok.length} / ${B.length}</small></h3>
    ${ok.length?`<p class="small" style="margin:6px 0 8px">${esc(t(PROF?'badge.pickHint':'badge.h'))}</p><ul class="badges">${ok.slice(0,BDG_N).map(b=>one(b,!!PROF)).join('')}</ul>${ok.length>BDG_N?`<div class="bmore"${BDG_OPEN?'':' hidden'} id="bdgMore"><ul class="badges">${ok.slice(BDG_N).map(b=>one(b,!!PROF)).join('')}</ul></div><button type="button" class="lnk bmorebtn" data-bmore aria-expanded="${BDG_OPEN}" aria-controls="bdgMore">${esc(t(BDG_OPEN?'badge.less':'badge.more',{n:ok.length-BDG_N}))}</button>`:''}`:`<p class="small" style="margin:6px 0 0">${esc(t('badge.none'))}</p>`}
    ${no.length?`<p class="vlab bnext">${esc(t('badge.next'))}</p><ul class="badges">${no.slice(0,3).map(b=>one(b,false)).join('')}</ul>`:''}</div>`;
  $('pPins').innerHTML=pins.map(id=>{const b=ok.find(x=>x.id===id);return `<span class="pinc"><i aria-hidden="true">${esc(b.ic)}</i>${esc(b.n)}</span>`}).join('')}
document.addEventListener('click',e=>{if(e.target.closest('[data-bmore]')){BDG_OPEN=!BDG_OPEN;renderBadges();return}const b=e.target.closest('[data-pin]');if(!b)return;const id=b.dataset.pin;let pins=LS.get(pinKey(),[])||[];
  if(pins.includes(id))pins=pins.filter(x=>x!==id);else{if(pins.length>=3){toast2(t('badge.max'));return}pins=[...pins,id]}
  LS.set(pinKey(),pins);push();renderBadges()});
function streak(days){const set=new Set(days);let d=new Date(),n=0;const key=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
  if(!set.has(key(d)))d.setDate(d.getDate()-1);while(set.has(key(d))){n++;d.setDate(d.getDate()-1)}return n}
function renderInfos(){
  const core=ALL.filter(it=>!it.o),sum=a=>a.reduce((x,it)=>x+it.min,0),fl=ALL.filter(it=>it.k==='Film'&&!it.approx).sort((a,b)=>b.min-a.min),eps=ALL.filter(it=>it.s);
  const off=ALL.some(it=>it.o&&it.k!=='Spiel');
  const facts=[[core.filter(it=>it.k==='Film').length,t('inf.fFilms')],[new Set(core.filter(it=>it.k==='Serie').map(it=>it.g||it.id)).size,t(off?'inf.fSeries':'inf.fSeriesN')],[eps.filter(it=>!it.o).reduce((a,it)=>a+it.keys.length,0),t(off?'inf.fEps':'inf.fEpsN')],...(eps.some(it=>it.o)?[[eps.reduce((a,it)=>a+it.keys.length,0),t('inf.fEpsAll')]]:[]),[fmt(fl[0].min),t('inf.fLong',{t:title(fl[0])})],[fmt(fl[fl.length-1].min),t('inf.fShort',{t:title(fl[fl.length-1])})],[t('inf.fDays',{n:Math.round(sum(ALL)/1440)}),t('inf.fDaysD')]];
  $('later').innerHTML=(t('later.items')||[]).map(([h,p])=>`<li><b>${esc(h)}</b><span>${esc(p)}</span></li>`).join('');{const b=$('later').closest('.band');if(b)b.hidden=!(t('later.items')||[]).length}
  $('facts').innerHTML=facts.map(([a,b])=>`<div class="fact"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('');
}
const ICONS={start:'<svg class="ti" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
 liste:'<svg class="ti" viewBox="0 0 24 24"><path d="M4 6.5l1.8 1.8L9 5M4 12.5l1.8 1.8L9 11M4 18.5l1.8 1.8L9 17M12 7h8M12 13h8M12 19h8"/></svg>',
 infos:'<svg class="ti" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.2"/></svg>'};
function tabs(){
  $('tabs').innerHTML=PAGES.map(p=>{let sub='';if(p==='liste'){const its=pool();{const c=cnt(its);sub=`<small>${c.a}/${c.b}</small>`}}
    return `<a href="#${p}"${p===page?' aria-current="page"':''}>${ICONS[p]}<span class="tl">${esc(t('nav.'+NAVK[p]))}</span><span class="ts">${esc(t('navS.'+NAVK[p]))}</span>${sub}</a>`}).join('');
  $('tabsNav').setAttribute('aria-label',dl('name'));
}
function syncCtl(){
  document.querySelectorAll('[data-ordseg] button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.order===order));
  document.querySelectorAll('#segKind button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===F.k));
  $('hideDone').checked=F.hide;$('q').value=F.q;
  const hasG=!!(ALL&&ALL.some(it=>it.k==='Spiel'));document.querySelectorAll('.gtog').forEach(l=>{l.hidden=!hasG;l.querySelector('input').checked=GAMES});
}
function render(){
  for(const v of ['home','start','list','infos','profil','freunde','pub'])$('v-'+v).hidden=v!==({home:'home',start:'start',liste:'list',infos:'infos',profil:'profil',freunde:'freunde',pub:'pub'})[page];
  $('frLink').toggleAttribute('aria-current',page==='freunde');
  const OUT=['home','profil','freunde','pub'].includes(page);
  document.title='Chronolog – '+(OUT?t('tagline'):dl('title'));
  document.body.classList.toggle('home',page==='home');document.body.classList.toggle('out',OUT);
  if(page==='home'){renderHome();frStats().then(renderHome);return}
  if(page==='profil'){tabs();renderProfile();frStats().then(renderProfile);return}
  if(page==='freunde'){tabs();renderFriends();return}
  if(page==='pub'){tabs();renderPub();return}
  if(page==='infos')renderInfos();else{$('fT').textContent=dl('name');renderStart();renderList()}
  tabs();
}
function show(){
  let h=location.hash.slice(1);if(h==='abspann'||h==='start')h='liste';/* 1.1: Übersicht und Liste sind eine Seite */let np='home',ns='all';
  {const m=h.match(/^t-([a-z]+)-([A-Za-z0-9]+)$/);if(m){openLink(m[1],m[2]);return}}
  {const m=h.match(/^f-([a-z0-9_-]{3,20})$/);if(m){LS.set('chrono-invite',m[1]);history.replaceState(null,'','#freunde');h='freunde'}}
  {const m=h.match(/^u-([a-z0-9_-]{3,20})$/);if(m){PUBN=m[1];h='pub'}}
  if(h==='liste'||ERAS.some(e=>e.id===h)){np='liste';ns=h==='liste'?'all':h}else if(PAGES.includes(h)||h==='profil'||h==='freunde'||h==='pub')np=h;
  if(np!==page)planShow=PN();
  if(np!==page||ns!==eraSel){F.q='';F.hide=false;F.k='all'}
  page=np;eraSel=ns;syncCtl();render();
  // 1.1: kein Startfenster mehr – es gilt der empfohlene Umfang, änderbar unter Einstellungen
}
function askScope(){
  const rec=D.recommended||'official';
  $('onbOpts').innerHTML=D.variants.map(v=>{const its=ALL.filter(it=>inVariant(it,v.id));return `<label class="vopt"><input type="radio" name="onbv" value="${v.id}"${v.id===rec?' checked':''}><b>${esc(dl('variants.'+v.id+'.t'))}${v.id===rec?` <span class="rec">${esc(t('onb.rec'))}</span>`:''}</b><em>${esc(t('it.approx'))} ${fmtH(its.reduce((a,it)=>a+it.min,0))}</em><small>${esc(dl('variants.'+v.id+'.d').replace('{n}',cnt(its).b))}</small></label>`}).join('');
  const pd=LS.get('mcu-pd2',null)||60;$('onbPd').value=pd;
  $('onbMin').innerHTML=[30,60,90,120,180].map(n=>`<button type="button" class="chipb" data-onbpd="${n}" aria-pressed="${n===+pd}">${n}</button>`).join('');
  try{$('onb').showModal()}catch(e){$('onb').setAttribute('open','')}
}
// Zeit pro Tag gleich beim ersten Öffnen wählen
$('onbMin').addEventListener('click',e=>{const b=e.target.closest('[data-onbpd]');if(!b)return;$('onbPd').value=b.dataset.onbpd;$('onbMin').querySelectorAll('[data-onbpd]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
$('onbPd').addEventListener('input',()=>$('onbMin').querySelectorAll('[data-onbpd]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.onbpd===+$('onbPd').value)));
$('onbF').addEventListener('submit',()=>{const v=$('onbF').querySelector('input[name=onbv]:checked');LS.set(KEY+'-asked',true);if(v)setScope(v.value);
  const pd=Math.min(1440,Math.max(10,Math.round(+$('onbPd').value||60)));LS.set('mcu-pd2',pd);$('perDay').value=pd;planShow=PN();
  // danach zur Übersicht; „Planen“ bleibt zu, die Zusammenfassung steht schon darauf
  if(page!=='start')location.hash='start';else{render();window.scrollTo(0,0)}});
$('onb').addEventListener('cancel',()=>LS.set(KEY+'-asked',true));
function go(id){
  const it=ALL.find(x=>x.id===id);if(!it)return;
  if(!inScope(it)){if(it.k==='Spiel')setGames(true);else setScope(D.variants[D.variants.length-1].id,true)}
  if(!(page==='liste'&&(eraSel==='all'||eraSel===it.era))){if(location.hash.slice(1)===it.era){show();reveal(id)}else{pending=id;location.hash=it.era}return}
  reveal(id);
}
function reveal(id){
  const it=ALL.find(x=>x.id===id);
  if(!visible(it)){F.k='all';F.hide=false;F.q='';syncCtl();renderList()}
  const el=$('i-'+id);if(el){const dd=el.closest('details.edone');if(dd)dd.open=true;el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});el.querySelector('.ck').focus({preventScroll:true})}
}
function loadLocal(){order=LS.get(KEY+'-order','chrono')==='release'?'release':'chrono';META=LS.get(KEY+'-meta',{})||{};DAYS=LS.get(KEY+'-days',[])||[];S=new Set(LS.get(KEY,[]));GAMES=!!LS.get(KEY+'-games',false);scope=LS.get(KEY+'-scope',null)||LS.get('mcu-variant',null)||defScope(D);if(!D.variants.some(v=>v.id===scope))scope=defScope(D)}
const save=()=>{LS.set(KEY,[...S]);LS.set(KEY+'-meta',META);LS.set(KEY+'-days',DAYS);LS.set(KEY+'-ts',Date.now());push(frId)};
function touch(ids){const d=today(),ts=Date.now();ids.forEach(id=>{META[id]={...(META[id]||{}),d,ts}});if(!DAYS.includes(d)){DAYS.push(d);DAYS=DAYS.slice(-400)}}
// Epochen-Feier erst ab 5 Titeln im Umfang (Gruppen zählen als ein Titel)
const doneEras=()=>ERAS.filter(e=>{const its=e.items.filter(inScope);return cnt(its).b>=5&&its.every(it=>frac(it)===1)}).map(e=>e.id);
const allDone=()=>{const p=pool();return p.length&&p.every(it=>frac(it)===1)};
function change(fn,msg){const be=doneEras(),ba=allDone();snap();fn();save();if(msg)toast(msg);
  const ne=doneEras().filter(x=>!be.includes(x));
  if(allDone()&&!ba)celebrate(t('cele.all',{t:dl('name')}));else if(ne.length)celebrate(t('cele.era',{t:eraT(ERAS.find(e=>e.id===ne[0]))}))}
function celebrate(txt){if(window.FX&&FX.tap)FX.tap('ok');const c=$('cele');$('celeT').textContent=txt;c.querySelectorAll('i').forEach(x=>x.remove());
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){const cols=['#e3262f','#ffd23f','#3bc4f2','#4fc483','#fff','#ff8a3d'];for(let i=0;i<46;i++){const x=document.createElement('i');x.style.left=Math.random()*100+'%';x.style.background=cols[i%cols.length];x.style.animationDelay=(Math.random()*.6)+'s';x.style.animationDuration=(1.8+Math.random()*1.4)+'s';x.style.setProperty('--r',(Math.random()*720-360)+'deg');c.append(x)}}
  c.hidden=false;clearTimeout(celebrate.t);celebrate.t=setTimeout(()=>c.hidden=true,3600)}
function setOrder(v){order=v==='release'?'release':'chrono';LS.set(KEY+'-order',order);LS.set(KEY+'-ts',Date.now());push(frId);planShow=PN();syncCtl();render()}
function setGames(v){GAMES=!!v;LS.set(KEY+'-games',GAMES);LS.set(KEY+'-ts',Date.now());push(frId);planShow=PN()}
function setScope(v,quiet){scope=v;LS.set(KEY+'-scope',v);LS.set(KEY+'-ts',Date.now());push(frId);if(!quiet)planShow=PN()}
function push(){if(!DB||!PROF)return;clearTimeout(pushT.p);syncSt('wait');pushT.p=setTimeout(async()=>{try{const fr={};for(const f of liveFr()){const d=prep(await load(`data/${f.id}.json`)),k=skey(d,f.id);fr[f.id]={keys:LS.get(k,[]),scope:LS.get(k+'-scope',null),ts:LS.get(k+'-ts',0),order:LS.get(k+'-order','chrono'),meta:LS.get(k+'-meta',{}),days:LS.get(k+'-days',[]),runs:LS.get(k+'-runs',null),games:!!LS.get(k+'-games',false)}}const rc=await recapSave().catch(()=>null);await DB.collection('progress').doc(PROF.pid).set({fr,ts:Date.now(),vid:PROF.vid||null,name:PROF.name,active:LS.get(actKey(),null),pins:LS.get(pinKey(),[]),sv:mySv(),recap:rc||LS.get(recapKey(),{})||{}});syncSt('ok');pushRatings();if(pubOn())frStats().then(pushPublic);if(getShare())pushShared();if(writeFail){writeFail=false;refreshProfileBits()}}catch(e){syncSt(navigator.onLine?'fail':'off');if(!writeFail){writeFail=true;refreshProfileBits()}}},1000)}
async function pullProfile(takeGuest){
  if(!DB||!PROF)return;
  const snap=await Promise.race([DB.collection('progress').doc(PROF.pid).get(),new Promise((_,r)=>setTimeout(()=>r('timeout'),10000))]);
  const rem=snap.exists?(snap.data().fr||{}):{};let pushNeeded=false;
  for(const f of liveFr()){
    const d=prep(await load(`data/${f.id}.json`)),k=skey(d,f.id),g=(d.storageKey||f.id+'-check'),r=rem[f.id],lts=LS.get(k+'-ts',0);
    if(r&&(r.ts||0)>=lts){LS.set(k,Array.isArray(r.keys)?r.keys.map(String):[]);LS.set(k+'-ts',r.ts||0);if(r.scope)LS.set(k+'-scope',String(r.scope));if(r.order)LS.set(k+'-order',r.order==='release'?'release':'chrono');LS.set(k+'-meta',r.meta&&typeof r.meta==='object'?r.meta:{});LS.set(k+'-days',Array.isArray(r.days)?r.days.map(String):[]);LS.set(k+'-runs',r.runs&&typeof r.runs==='object'?{n:+r.runs.n||1,min:+r.runs.min||0}:null);LS.set(k+'-games',!!r.games)}
    else if(!r&&takeGuest&&LS.get(g,[]).length&&!LS.get(k,[]).length&&(snap.exists||snap.metadata?.fromCache===false)){LS.set(k,LS.get(g,[]));{const gs=LS.get(g+'-scope',null);if(gs)LS.set(k+'-scope',gs)}LS.set(k+'-runs',LS.get(g+'-runs',null));LS.set(k+'-meta',LS.get(g+'-meta',{}));LS.set(k+'-days',LS.get(g+'-days',[]));LS.set(k+'-ts',Date.now());pushNeeded=true;flash=t('prof.took')}
    else if(lts>(r?.ts||0)&&LS.get(k,[]).length)pushNeeded=true;
  }
  if(snap.exists){const x=snap.data();    if(x.recap&&typeof x.recap==='object'){const r=LS.get(recapKey(),{})||{};for(const [y,v] of Object.entries(x.recap))if(!r[y])r[y]=v;LS.set(recapKey(),r)}}
  {const rs=snap.exists?snap.data().sv:undefined;if(Array.isArray(rs)&&!LS.get(uKey('chrono-sv'),null))LS.set(uKey('chrono-sv'),rs.map(String))}
  {const rp=snap.exists?snap.data().pins:undefined;if(Array.isArray(rp)&&!(LS.get(pinKey(),[])||[]).length)LS.set(pinKey(),rp.map(String).slice(0,3))}
  const ra=snap.exists?snap.data().active:undefined;if(typeof ra==='string'||ra===null){if(ra!==undefined&&!LS.get(actKey(),null))LS.set(actKey(),ra)}
  const rv=snap.exists?snap.data().vid:null;
  if(FBM){if(PROF.vid!==PROF.pid){PROF.vid=PROF.pid;LS.set('mcu-prof',PROF)}if(rv!==PROF.pid)pushNeeded=true}
  if(pushNeeded)push();
}
function switchNS(){if(D){KEY=skey(D,frId);loadLocal()}}
let DLNS=null;
async function initCloud(){
  if(FBM){try{if(!firebase.apps.length){firebase.initializeApp(window.FIREBASE_CONFIG);if(window.APPCHECK_KEY&&firebase.appCheck){try{firebase.appCheck().activate(window.APPCHECK_KEY,true)}catch(x){}}}FA=firebase.auth();DB=firebase.firestore()}catch(e){DB=null}
    dbState=DB?'on':'off';
    if(DB&&PROF){const user=await new Promise(r=>{const un=FA.onAuthStateChanged(u=>{un();r(u)})});if(!user||user.uid!==PROF.pid){logout();refreshProfileBits()}}}
  else{dbState='off';refreshProfileBits();return}
  if(DB&&PROF){try{const u=await DB.collection('users').doc(PROF.lower).get();if(!u.exists&&u.metadata?.fromCache!==true){logout();return}}catch(e){}
    try{await pullProfile(false);switchNS();render()}catch(e){}}
  if(DB){loadConfig();if(PROF){loadFb().then(()=>refreshProfileBits());loadFriends().then(()=>{refreshProfileBits();if(page==='liste'&&SOC.list.length)renderList()});avLoad()}}
  if(DB&&PROF&&PROF.vid)syncVotes([]);
  refreshProfileBits();
}
const rnd=()=>{const r=new Uint8Array(16);crypto.getRandomValues(r);return [...r].map(v=>v.toString(16).padStart(2,'0')).join('')};
async function createProfile(name,pw,pw2){
  const nm=name.trim(),lower=nm.toLowerCase();
  if(!/^[A-Za-z0-9_\-]{3,20}$/.test(nm))throw t('prof.errName');
  if(pw.length<8)throw t('prof.errPw');if(pw!==pw2)throw t('prof.errPw2');
  if(!DB)throw t('prof.noDb');
  if(FBM){const ref=DB.collection('users').doc(lower);let ex=null;try{ex=await ref.get()}catch(e){}if(ex&&ex.exists)throw t('prof.errTaken');
    let cred;try{cred=await FA.createUserWithEmailAndPassword(fbMail(lower),pw)}catch(e){throw fbErr(e)}
    const uid=cred.user.uid;try{await ref.set({name:nm,uid,vid:uid,created:Date.now()})}catch(e){try{await cred.user.delete()}catch(_){}throw t('prof.errTaken')}
    PROF={name:nm,lower,pid:uid,vid:uid};LS.set('mcu-prof',PROF);avRandom();
    await pullProfile(true);switchNS();if(LS.get('chrono-votes',[]).length)syncVotes([]);await loadFb();return}
  throw t('prof.noDb');
}
// ---- Google: anmelden, beim ersten Mal Benutzernamen wählen; bestehendes Konto verbinden ----
async function gLogin(){if(!FBM||!DB)return;let cred;try{cred=await FA.signInWithPopup(gProv())}catch(e){if(!/popup-closed|cancelled-popup/.test((e&&e.code)||''))toast2(t('g.fail'));return}
  const uid=cred.user.uid;let q=null;try{q=await DB.collection('users').where('uid','==',uid).limit(1).get()}catch(e){}
  const d=q&&q.docs&&q.docs[0];
  if(d){PROF={name:String(d.data().name||d.id),lower:d.id,pid:uid,vid:uid};LS.set('mcu-prof',PROF);await pullProfile(true);switchNS();syncVotes([]);await loadFb();render();refreshProfileBits();return}
  $('gnName').value='';$('gnErr').textContent='';try{$('gnDlg').showModal()}catch(e){$('gnDlg').setAttribute('open','')}}
document.addEventListener('click',e=>{if(e.target.closest('[data-glogin]'))gLogin()});
$('gnCancel').addEventListener('click',()=>{dlgClose($('gnDlg'));FA.signOut().catch(()=>{})});
$('fGn').addEventListener('submit',async e=>{e.preventDefault();const nm=$('gnName').value.trim(),lower=nm.toLowerCase(),u=FA.currentUser;
  if(!/^[A-Za-z0-9_\-]{3,20}$/.test(nm)){$('gnErr').textContent=t('prof.errName');return}if(!u){$('gnErr').textContent=t('prof.errNet');return}
  try{const ex=await DB.collection('users').doc(lower).get();if(ex.exists){$('gnErr').textContent=t('prof.errTaken');return}
    const b=DB.batch();b.set(DB.collection('uids').doc(u.uid),{name:lower});b.set(DB.collection('users').doc(lower),{name:nm,uid:u.uid,vid:u.uid,created:Date.now()});await b.commit()}
  catch(x){$('gnErr').textContent=t('prof.errTaken');return}
  PROF={name:nm,lower,pid:u.uid,vid:u.uid};LS.set('mcu-prof',PROF);avRandom();dlgClose($('gnDlg'));await pullProfile(true);switchNS();syncVotes([]);await loadFb();render();refreshProfileBits();toast2(t('g.welcome',{name:nm}))});
async function gLink(){const u=FA&&FA.currentUser;if(!u){toast2(t('prof.errNet'));return}
  try{await u.linkWithPopup(gProv());toast2(t('g.linkedT'));refreshProfileBits()}
  catch(e){const c=(e&&e.code)||'';if(/popup-closed|cancelled-popup/.test(c))return;toast2(t(/credential-already-in-use|email-already-in-use/.test(c)?'g.inUse':c==='auth/provider-already-linked'?'g.linkedT':'g.fail'))}}
async function login(name,pw){
  const lower=name.trim().toLowerCase();
  if(!DB)throw t('prof.noDb');
  if(FBM){const byMail=lower.includes('@');let cred;
    let am=lower;if(!byMail){try{const ud=await DB.collection('users').doc(lower).get();if(ud.exists&&ud.data().am)am=String(ud.data().am)}catch(e){}}
    try{cred=await FA.signInWithEmailAndPassword(byMail?lower:fbMail(am),pw)}
    catch(e){if(!byMail&&/wrong-password|user-not-found|invalid-credential|invalid-login/.test((e&&e.code)||'')){let ux=null;try{ux=await DB.collection('users').doc(lower).get()}catch(_){}if(ux&&ux.exists&&ux.data().mail)throw t('mail.useMail')}throw fbErr(e)}
    const uid=cred.user.uid;let ex=null;
    if(byMail){try{const q=await DB.collection('users').where('uid','==',uid).limit(1).get();ex=q.docs&&q.docs[0]}catch(e){}}
    else{try{ex=await DB.collection('users').doc(lower).get()}catch(e){}}
    if(!ex||!ex.exists){FA.signOut().catch(()=>{});throw t('prof.errLogin')}
    const lw=ex.id;PROF={name:String(ex.data().name||lw),lower:lw,pid:uid,vid:uid};LS.set('mcu-prof',PROF);
    if(byMail){try{localStorage.removeItem('chrono-mailpend@'+lw)}catch(e){}if(!ex.data().mail)DB.collection('users').doc(lw).update({mail:true}).catch(()=>{})}
    await pullProfile(true);switchNS();syncVotes([]);await loadFb();return}
  throw t('prof.noDb');
}
async function changePw(cur,nw,nw2){
  if(nw.length<8)throw t('prof.errPw');if(nw!==nw2)throw t('prof.errPw2');
  if(FBM){const u=FA&&FA.currentUser;if(!u)throw t('prof.errNet');try{await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(pwMail(),cur))}catch(e){throw fbErr(e)}try{await u.updatePassword(nw)}catch(e){throw fbErr(e)}return}
  throw t('prof.noDb');
}
function logout(){if(FBM&&FA&&FA.currentUser)FA.signOut().catch(()=>{});PROF=null;FB=null;SOC={open:false,list:[],inc:[],out:[],data:{},av:{},loaded:false};try{localStorage.removeItem('mcu-prof')}catch(e){}LS.set('chrono-votes',[]);if(!liveFr().some(f=>f.id===frId)){frId='mcu';LS.set('mcu-fr',frId);D=null;flash='';loadAll().then(()=>{applyStatic();location.hash='willkommen';render();refreshProfileBits()});return}switchNS();flash='';render();refreshProfileBits();if(LS.get('chrono-vid',null))syncVotes([])}
function setDots(){$('profLink').classList.toggle('dot',!!(PROF&&(fbUnread()||SOC.inc.length)));$('frLink').classList.toggle('dot',!!(PROF&&SOC.inc.length))}
function refreshProfileBits(){
  document.querySelectorAll('.gwrap').forEach(x=>x.hidden=!FBM);
  const ini=PROF?(PROF.name[0]||'?').toUpperCase():'';
  const av=myAv();for(const id of ['avSmall','avBig']){const el=$(id);if(PROF)el.innerHTML=avInner(PROF.lower,av);else el.innerHTML=PERSON;el.classList.toggle('anon',!PROF);el.classList.toggle('img',!!PROF)}
  {const ab=$('avBtns');if(ab)ab.innerHTML=PROF&&DB?`<button type="button" class="btn sm avb" id="avOpen">${esc(t('av.change'))}</button>`:''}
  setDots();
  if(page==='profil')renderProfile();else if(page==='home')renderHome();else if(page==='freunde')renderSoc();
}

document.addEventListener('click',ev=>{
  const g=ev.target.closest('[data-go]');if(g){ev.preventDefault();go(g.dataset.go);return}
  const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.all){const it=ALL.find(x=>x.id===b.dataset.all),on=frac(it)<1;change(()=>{it.keys.forEach(k=>on?S.add(k):S.delete(k));if(on)touch([it.id])},t(on?'toast.marked':'toast.unmarked',{t:head(it).t}));if(on){toastNext();toastCatch(it);toastRate(it)}if(F.hide&&on)renderList();else updItem(it.id);tabs()}
  else if(b.dataset.k){const k=b.dataset.k,id=k.split('|')[0],on=!S.has(k);change(()=>{on?S.add(k):S.delete(k);if(on)touch([id])},null);updItem(id)}
  else if(b.dataset.rate){const [id,n]=b.dataset.rate.split('|');const m=META[id]||{};const inT=!!b.closest('.trate');META[id]={...m,r:m.r===+n&&!inT?0:+n};save();updItem(id);if(inT){b.closest('.trate').innerHTML=`<small>${'★'.repeat(+n)} ${esc(t('rate.thx'))}</small>`;clearTimeout(tT);tT=setTimeout(()=>{$('toast').hidden=true;UNDO=null},2500)}}
  else if(b.dataset.cont){const k=b.dataset.cont,id=k.split('|')[0],it=ALL.find(x=>x.id===id);change(()=>{S.add(k);touch([id])},t('toast.marked',{t:head(it).t}));toastNext();toastCatch(it);toastRate(it);if(page==='start'){renderStart();tabs()}else{renderHome();frStats().then(renderHome)}}
  else if(b.dataset.vote){vote(b.dataset.vote)}
  else if(b.dataset.era){ERA_OPEN=ERA_OPEN===b.dataset.era?null:b.dataset.era;document.querySelectorAll('#strip [data-era]').forEach(x=>{const on=x.dataset.era===ERA_OPEN;x.classList.toggle('on',on);x.setAttribute('aria-expanded',on)});renderEraPanel()}
  else if(b.dataset.cu){const id=b.dataset.cu;META[id]={...(META[id]||{}),cu:1};save();renderCatch();toast2(t('cu.ok'))}
  else if(b.dataset.unck){const it=ALL.find(x=>x.id===b.dataset.unck);if(it){change(()=>it.keys.forEach(k=>S.delete(k)),t('toast.unmarked',{t:head(it).t}));renderList();tabs()}}
  else if(b.dataset.link){copyLink(b.dataset.link)}
  else if(b.dataset.order){if(b.dataset.order!==order)setOrder(b.dataset.order)}
  else if(b.dataset.share!==undefined){shareImg()}
  else if(b.dataset.mins!==undefined){openMins()}
  else if(b.dataset.plan!==undefined){planShow=PN();calc();try{$('planDlg').showModal()}catch(e){$('planDlg').setAttribute('open','')}}
  else if(b.dataset.set!==undefined){{const z=document.querySelector('[data-spz]');if(z)z.checked=spzOn()}try{$('setDlg').showModal()}catch(e){$('setDlg').setAttribute('open','')}}
  else if(b.dataset.season){const i=b.dataset.season.lastIndexOf('|'),id=b.dataset.season.slice(0,i).split('|')[0],pre=b.dataset.season+'|',ks=ALL.find(x=>x.id===id).keys.filter(k=>k.startsWith(pre)),on=ks.some(k=>!S.has(k));const msg=(t(on?'toast.marked':'toast.unmarked',{t:title(ALL.find(x=>x.id===id))+' · '+(isNaN(pre.split('|')[1])?pre.split('|')[1]:t('it.season',{n:pre.split('|')[1]}))}));change(()=>{ks.forEach(k=>on?S.add(k):S.delete(k));if(on)touch([id])},msg);updItem(id)}
  else if(b.dataset.f){F.k=b.dataset.f;syncCtl();renderList()}
  else if(b.dataset.pd){$('perDay').value=b.dataset.pd;planShow=PN();calc()}
  else if(b.dataset.wd){const d=+b.dataset.wd;let w=getWd();w=w.includes(d)?w.filter(x=>x!==d):[...w,d];if(!w.length){toast2(t('wd.min'));return}LS.set('chrono-wd',w.length===7?null:w);planShow=PN();renderWd();calc()}
  else if(b.dataset.day){const d=PLAN&&PLAN.days[+b.dataset.day];if(d){change(()=>{d.u.forEach(u=>S.add(u.k));touch([...new Set(d.u.map(u=>u.it.id))])},t('toast.day'));renderStart();tabs()}}
  else if(b.dataset.fr){openFr(b.dataset.fr)}
  else if(b.id==='planMore'){planShow+=PN();calc()}
  else if(b.id==='bLogout'){logout()}
  else if(b.dataset.pact){profAct(b.dataset.pfr,b.dataset.pact)}
  else if(b.dataset.ics){openCal(b.dataset.ics)}
  else if(b.id==='bDelProf'&&PROF){open(t('prof.delT'),t('prof.delP'),[[t('prof.delYes'),async()=>{let fbu=null;if(FBM){fbu=FA&&FA.currentUser;if(!fbu){msg.textContent=t('prof.errNet');return}try{if(gHasPw())await fbu.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(pwMail(),$('dPw').value));else await fbu.reauthenticateWithPopup(gProv())}catch(e){msg.textContent=fbErr(e);return}try{await DB.collection('uids').doc(fbu.uid).delete()}catch(e){}}try{await DB.collection('shared').doc(PROF.lower).delete()}catch(e){}await frCleanup();try{await DB.collection('progress').doc(PROF.pid).delete();await DB.collection('ratings').doc(PROF.pid).delete().catch(()=>{});await DB.collection('public').doc(PROF.lower).delete().catch(()=>{});await DB.collection('users').doc(PROF.lower).delete()}catch(e){msg.textContent=t('prof.errNet');return}for(const v of [PROF.vid?'v_'+PROF.vid:null,'p_'+PROF.pid.slice(0,32)].filter(Boolean)){try{await DB.collection('votes').doc(v).delete()}catch(e){}}if(PROF.vid){try{await DB.collection('feedback').doc('f_'+PROF.vid).delete()}catch(e){}}if(fbu){try{await fbu.delete()}catch(e){}}try{for(const k of Object.keys(localStorage))if(k.endsWith('@'+PROF.lower)||k.includes('@'+PROF.lower+'-'))localStorage.removeItem(k)}catch(e){}close();logout();setTimeout(()=>open(t('prof.delDoneT'),t('prof.delDoneP'),[[t('dlg.ok'),close]],null),50)},1],[t('dlg.cancel'),close]],null);if(FBM&&gHasPw()){const p=$('dPw');p.placeholder=t('prof.pw');p.setAttribute('aria-label',t('prof.pw'));p.hidden=false}}
  else if(b.id==='bChPw'&&PROF){openPw()}
  else if(b.id==='bGLink'&&PROF){gLink()}
});
function authTab(m){const c=m==='create';$('fLogin').hidden=c;$('fCreate').hidden=!c;document.querySelectorAll('.authseg [data-auth]').forEach(b=>{b.setAttribute('aria-selected',b.dataset.auth===m);b.setAttribute('aria-pressed',b.dataset.auth===m)})}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-auth]');if(b){authTab(b.dataset.auth);const f=$(b.dataset.auth==='create'?'cName':'lName');if(f&&matchMedia('(min-width:601px)').matches)f.focus()}});
authTab('login');
// Datum "gesehen am" nachträglich ändern (z. B. für früher Gesehenes)
document.addEventListener('change',ev=>{const i=ev.target.closest('[data-seen]');if(!i)return;const id=i.dataset.seen,v=/^\d{4}-\d{2}-\d{2}$/.test(i.value)&&i.value<=today()?i.value:'';
  const old=(META[id]||{}).d;META[id]={...(META[id]||{})};if(v)META[id].d=v;else delete META[id].d;
  if(old&&old!==v&&!Object.values(META).some(m=>m&&m.d===old))DAYS=DAYS.filter(x=>x!==old);
  save();toast2(t('rate.saved'))});
document.addEventListener('change',ev=>{if(ev.target.matches('[data-games]')){setGames(ev.target.checked);syncCtl();if(page==='liste')renderList();else renderStart();tabs()}});
document.addEventListener('change',ev=>{if(ev.target.name==='variant'){setScope(ev.target.value);renderStart();tabs()}});
const busy=(f,on)=>{f.querySelector('button[type=submit]').disabled=on;if(on)f.querySelector('.err').textContent=t('prof.busy')};
$('fCreate').addEventListener('submit',async e=>{e.preventDefault();const f=e.target;busy(f,true);try{await createProfile($('cName').value,$('cPw').value,$('cPw2').value);f.querySelector('.err').textContent='';$('cPw').value=$('cPw2').value='';render();refreshProfileBits()}catch(x){f.querySelector('.err').textContent=typeof x==='string'?x:t('prof.errNet')}busy(f,false)});
$('fLogin').addEventListener('submit',async e=>{e.preventDefault();const f=e.target;busy(f,true);try{await login($('lName').value,$('lKey').value);f.querySelector('.err').textContent='';$('lKey').value='';render();refreshProfileBits()}catch(x){f.querySelector('.err').textContent=typeof x==='string'?x:t('prof.errNet')}busy(f,false)});
// Passwort ändern: eigenes Fenster, schließt sich nach dem Speichern
function openPw(){$('pwX').setAttribute('aria-label',t('dlg.close'));['pCur','pNew','pNew2'].forEach(i=>$(i).value='');$('pwErr').textContent='';try{$('pwDlg').showModal()}catch(e){$('pwDlg').setAttribute('open','')}}
$('pwX').addEventListener('click',()=>dlgClose($('pwDlg')));
$('pwDlg').addEventListener('click',e=>{if(e.target===$('pwDlg'))dlgClose($('pwDlg'))});
$('fPw').addEventListener('submit',async e=>{e.preventDefault();const f=e.target;busy(f,true);try{await changePw($('pCur').value,$('pNew').value,$('pNew2').value);['pCur','pNew','pNew2'].forEach(i=>$(i).value='');f.querySelector('.err').textContent='';dlgClose($('pwDlg'));render();toast2(t('prof.pwSaved'))}catch(x){f.querySelector('.err').textContent=typeof x==='string'?x:t('prof.errNet')}f.querySelector('button[type=submit]').disabled=false});
document.addEventListener('change',ev=>{const l=ev.target.closest('.showpw');if(l)l.closest('form').querySelectorAll('input[autocomplete$=password]').forEach(i=>i.type=ev.target.checked?'text':'password')});
$('perDay').value=Math.min(1440,+LS.get('mcu-pd2',120)||120);
$('perDay').addEventListener('input',calc);
$('goalIn').addEventListener('change',renderGoal);$('goalIn').addEventListener('input',renderGoal);
$('goalOk').addEventListener('click',()=>{const v=+$('goalOk').dataset.pd;if(v){$('perDay').value=v;planShow=PN();calc()}});
// Höchstens 1440 Minuten (= 24 Stunden) pro Tag: Eingaben darüber werden auf 1440 gesetzt
function capMins(el,min){const v=+el.value;if(v>1440){el.value=1440;toast2(t('mins.max'))}else if(el.value!==''&&v<min)el.value=min}
$('perDay').addEventListener('change',()=>{capMins($('perDay'),10);calc()});
$('hideDone').addEventListener('change',e=>{F.hide=e.target.checked;renderList()});
$('q').addEventListener('input',e=>{F.q=e.target.value.trim().toLowerCase();renderList()});

// Seitenwechsel mit weichem Übergang (fx.js, View Transitions); ohne fx.js direkt
window.addEventListener('hashchange',()=>{const go=()=>{$('toast').hidden=true;UNDO=null;show();if(pending){const id=pending;pending=null;reveal(id)}else window.scrollTo(0,0)};window.FX&&FX.vt?FX.vt(go):go()});
async function setLang(l){lang=l;LS.set('chrono-lang',lang);await start()}
// Aktion im Profil für eine bestimmte Reihe: die Reihe zuerst laden, ohne die Seite zu wechseln
async function useFr(id){if(id!==frId&&liveFr().some(f=>f.id===id)){frId=id;LS.set('mcu-fr',frId);D=null;await loadAll();applyStatic()}}
async function profAct(id,a){if(a==='active'){LS.set(actKey(),getActive()===id?null:id);push();await useFr(id);renderProfile();toast2(t(getActive()?'act.done':'act.off',{t:t('home.fr.'+id+'.t')}));return}await useFr(id);if(a==='share')shareImg();else if(a==='run')newRun();else doReset()}
async function openFr(id){const f=liveFr().find(x=>x.id===id);if(!f)return;if(id!==frId){frId=id;LS.set('mcu-fr',frId);D=null;await loadAll();applyStatic()}location.hash='start'}
// Menü oben rechts (1.1): Profil, Freunde, Sprache, Design
{const b=$('profLink'),m=$('uMenu');const setM=on=>{m.hidden=!on;b.setAttribute('aria-expanded',on);if(!on){const l=$('langMenu');if(l&&!l.hidden)l.hidden=true}};
 b.addEventListener('click',e=>{e.stopPropagation();setM(m.hidden)});
 document.addEventListener('click',e=>{if(!m.hidden&&!e.target.closest('#uMenu'))setM(false)});
 m.addEventListener('click',e=>{if(e.target.closest('a'))setM(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden){setM(false);b.focus()}});
 addEventListener('hashchange',()=>setM(false))}
$('thBtn').addEventListener('click',()=>{theme={system:'dark',dark:'light',light:'system'}[theme];LS.set('chrono-theme',theme);applyTheme()});
async function shareImg(){
  const W=1200,H=630,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const p=pool(),keys=p.flatMap(it=>it.keys),dn=keys.filter(k=>S.has(k)).length,pct=keys.length?Math.round(dn/keys.length*100):0;
  const wm=ALL.reduce((a,it)=>a+it.keys.filter(k=>S.has(k)).reduce((m,k)=>m+kMin(it,k),0),0),tcc=cnt(p),tc=tcc.a;
  const F1='600 {s}px Oswald, Impact, "Arial Narrow", sans-serif',F2='{s}px "Source Sans 3", system-ui, sans-serif';
  x.fillStyle='#141416';x.fillRect(0,0,W,H);
  const red='#e3262f';x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.roundRect(80,70,64,46,8);x.fill();
  [[88,red],[106,red],[124,'rgba(255,255,255,.35)']].forEach(([px,col])=>{x.fillStyle=col;x.beginPath();x.roundRect(px,78,13,30,2);x.fill()});
  x.fillStyle='#f4f4f5';x.font=F1.replace('{s}',44);x.textBaseline='middle';x.fillText('Chronolog',160,94);
  x.fillStyle='#bdbdc3';x.font=F2.replace('{s}',30);x.fillText(t('home.fr.'+frId+'.t'),82,176);
  x.fillStyle=red;x.font=F1.replace('{s}',170);x.textBaseline='alphabetic';x.fillText(pct+' %',76,366);
  x.fillStyle='#bdbdc3';x.font=F2.replace('{s}',26);x.fillText(t('share.watched')+' · '+dl('variants.'+scope+'.t'),82,404);
  x.fillStyle='#f4f4f5';x.font=F1.replace('{s}',52);x.fillText(tc+' / '+tcc.b,700,300);x.fillText(fmtH(wm),700,396);
  x.fillStyle='#bdbdc3';x.font=F2.replace('{s}',24);x.fillText(t('share.titles'),700,330);x.fillText(t('share.hours'),700,426);
  const n=p.length,gap=4,cw=(W-160-gap*(n-1))/n;p.forEach((it,i)=>{const f=frac(it);x.fillStyle='rgba(255,255,255,.14)';x.beginPath();x.roundRect(80+i*(cw+gap),470,cw,90,3);x.fill();if(f>0){x.fillStyle=red;const h=90*f;x.beginPath();x.roundRect(80+i*(cw+gap),470+90-h,cw,h,3);x.fill()}});
  const url=c.toDataURL('image/png');$('shareDlg').querySelector('h3').textContent=t('share.h');$('shareImg').src=url;$('shareImg').alt=t('share.h');$('shareMsg').textContent='';
  $('shareSave').hidden=false;shareImg.name='chronolog-'+frId+'.png';
  try{$('shareDlg').showModal()}catch(e){$('shareDlg').setAttribute('open','')}
  shareImg.blob=await new Promise(r=>c.toBlob(r,'image/png'));
}
$('shareSave').addEventListener('click',async()=>{if(!DLNS){await saveShareBlob();return}try{if(!shareImg.blob)return;await DLNS.save({filename:'chronolog-'+frId+'.png',data:shareImg.blob});$('shareMsg').textContent=t('share.saved')}catch(e){$('shareMsg').textContent=e&&e.code==='declined'?'':t('share.fail')}});
$('shareClose').addEventListener('click',()=>{try{$('shareDlg').close()}catch(e){$('shareDlg').removeAttribute('open')}});
$('cele').addEventListener('click',()=>$('cele').hidden=true);
const menu=$('langMenu'),lbtn=$('langBtn');let act=0;
function hl(i){const o=[...menu.querySelectorAll('[data-lang]')];act=(i+o.length)%o.length;o.forEach((x,j)=>x.classList.toggle('act',j===act));menu.setAttribute('aria-activedescendant',o[act].id);o[act].scrollIntoView({block:'nearest'})}
function openMenu(){menu.classList.remove('l');menu.hidden=false;if(menu.getBoundingClientRect().left<8)menu.classList.add('l');lbtn.setAttribute('aria-expanded','true');hl(LANGS.indexOf(lang));menu.focus()}
function closeMenu(f){menu.hidden=true;lbtn.setAttribute('aria-expanded','false');if(f)lbtn.focus()}
lbtn.addEventListener('click',()=>menu.hidden?openMenu():closeMenu());
lbtn.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();openMenu()}});
menu.addEventListener('click',e=>{const o=e.target.closest('[data-lang]');if(o){closeMenu(true);if(o.dataset.lang!==lang)setLang(o.dataset.lang)}});
menu.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();hl(act+1)}else if(e.key==='ArrowUp'){e.preventDefault();hl(act-1)}else if(e.key==='Home'){e.preventDefault();hl(0)}else if(e.key==='End'){e.preventDefault();hl(LANGS.length-1)}else if(e.key==='Enter'||e.key===' '){e.preventDefault();const l=LANGS[act];closeMenu(true);if(l!==lang)setLang(l)}else if(e.key==='Escape'||e.key==='Tab'){closeMenu(e.key==='Escape')}});
document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!e.target.closest('#langDd'))closeMenu()});

const dlg=$('dlg'),code=$('dCode'),msg=$('msg'),row=$('dRow');
const open=(ti,p,btns,val)=>{$('dPw').hidden=true;$('dPw').value='';$('dT').textContent=ti;$('dP').textContent=p;code.value=val||'';code.style.display=val===null?'none':'';row.innerHTML='';msg.textContent='';btns.forEach(([l,fn,c])=>{const x=document.createElement('button');x.className='btn'+(c?' r':'');x.textContent=l;x.onclick=fn;row.append(x)});try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}};
const close=()=>{try{dlg.close()}catch(e){dlg.removeAttribute('open')}};
const doReset=()=>open(t('dlg.rT')+' ('+dl('name')+')',t('dlg.rP'),[[t('dlg.rYes'),()=>{snap();S=new Set();META={};DAYS=[];LS.set(KEY+'-runs',null);save();render();close();toast(t('toast.reset'))},1],[t('dlg.cancel'),close]],null);
let UNDO=null,tT=0;
function snap(){UNDO={S:new Set(S),M:JSON.parse(JSON.stringify(META)),D:[...DAYS]}}
function toast(m){const el=$('toast');el.innerHTML=`<span>${esc(m)}</span><button id="bUndo">${esc(t('toast.undo'))}</button>`;el.hidden=false;el.classList.remove('go');void el.offsetWidth;el.classList.add('go');clearTimeout(tT);tT=setTimeout(()=>{el.hidden=true;UNDO=null},6000)}
$('toast').addEventListener('click',e=>{if(e.target.id!=='bUndo'||!UNDO)return;S=UNDO.S;META=UNDO.M;DAYS=UNDO.D;UNDO=null;save();render();const el=$('toast');el.innerHTML=`<span>${esc(t('toast.undone'))}</span>`;clearTimeout(tT);tT=setTimeout(()=>el.hidden=true,1800)});

// ---- Kalender-Datei für Kinostarts ----
const SITE_URL='https://azlukas.github.io/Chronolog/';
const CAL_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
// lange Zeilen nach RFC 5545 umbrechen (höchstens 75 Bytes pro Zeile)
const icsFold=l=>{const enc=new TextEncoder(),out=[];let cur='',n=0;for(const ch of l){const b=enc.encode(ch).length;if(n+b>(out.length?74:75)){out.push(cur);cur='';n=0}cur+=ch;n+=b}out.push(cur);return out.join('\r\n ')};
const icsEsc=x=>String(x).replace(/\\/g,'\\\\').replace(/[,;]/g,m=>'\\'+m).replace(/\n/g,'\\n');
// Kalender-Auswahl: Google und Outlook direkt per Link, Apple & andere per Datei
function calInfo(id){const s=(D.soon||[]).find(x=>x.id===id);if(!s)return null;
  const ds=((s.dates||{})[lang==='de'?'de':'us']||s.date),nm=dl('soon.'+id+'.t'),[y,m,d]=ds.split('-').map(Number);
  const nx=new Date(Date.UTC(y,m-1,d+1)).toISOString().slice(0,10);
  return {s,ds,nx,nm,title:t(s.kind==='stream'?'ics.sumS':'ics.sum',{t:nm})+' · Chronolog',body:soonText(s)+'\n\n'+t('ics.from')+'\n'+SITE_URL}}
function openCal(id){const c=calInfo(id);if(!c)return;const e=encodeURIComponent;
  const g=`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${e(c.title)}&dates=${c.ds.replace(/-/g,'')}/${c.nx.replace(/-/g,'')}&details=${e(c.body)}`;
  const o=(host)=>`https://${host}/calendar/0/action/compose?rru=addevent&allday=true&startdt=${c.ds}&enddt=${c.nx}&subject=${e(c.title)}&body=${e(c.body)}`;
  $('calP').textContent=c.title.replace(' · Chronolog','')+' · '+fmtDay(c.ds);
  $('calOpts').innerHTML=`<a class="btn calb" href="${esc(g)}" target="_blank" rel="noopener noreferrer">${esc(t('cal.google'))} ↗</a><a class="btn calb" href="${esc(o('outlook.live.com'))}" target="_blank" rel="noopener noreferrer">${esc(t('cal.outlook'))} ↗</a><a class="btn calb" href="${esc(o('outlook.office.com'))}" target="_blank" rel="noopener noreferrer">${esc(t('cal.office'))} ↗</a><button class="btn calb" data-icsfile="${esc(id)}">${esc(t('cal.file'))}</button>`;
  try{$('calDlg').showModal()}catch(x){$('calDlg').setAttribute('open','')}}
$('calClose').addEventListener('click',()=>dlgClose($('calDlg')));
$('calDlg').addEventListener('click',e=>{const f=e.target.closest('[data-icsfile]');if(f){dlgClose($('calDlg'));saveIcs(f.dataset.icsfile)}else if(e.target.closest('a.calb'))setTimeout(()=>dlgClose($('calDlg')),300)});
async function saveIcs(id){const s=(D.soon||[]).find(x=>x.id===id);if(!s)return;
  const ds=((s.dates||{})[lang==='de'?'de':'us']||s.date).replace(/-/g,'');
  const nx=new Date(Date.UTC(+ds.slice(0,4),+ds.slice(4,6)-1,+ds.slice(6,8)+1)).toISOString().slice(0,10).replace(/-/g,'');
  const nm=dl('soon.'+id+'.t'),stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Chronolog//'+lang.toUpperCase(),'CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:chronolog-'+id+'-'+ds,'DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+ds,'DTEND;VALUE=DATE:'+nx,'SUMMARY:'+icsEsc(t(s.kind==='stream'?'ics.sumS':'ics.sum',{t:nm})+' · Chronolog'),'DESCRIPTION:'+icsEsc(soonText(s)+'\n\n'+t('ics.from')+'\n'+SITE_URL),'URL:'+SITE_URL,'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(t(s.kind==='stream'?'ics.alarmS':'ics.alarm',{t:nm})),'TRIGGER:-P1D','END:VALARM','END:VEVENT','END:VCALENDAR'].map(icsFold).join('\r\n')+'\r\n';
  if(DLNS){try{await DLNS.save({filename:'chronolog-'+id+'.ics',data:ics});toast2(t('ics.saved'));return}catch(e){if(e&&e.code==='declined')return}}
  if(!(await saveFile('chronolog-'+id+'.ics',ics,'text/calendar')))return;toast2(t('ics.saved'))}
// ---- Neuer Durchgang: Häkchen weg, Bewertungen und Statistik bleiben ----
function newRun(){open(t('run.T')+' ('+dl('name')+')',t('run.P'),[[t('run.yes'),()=>{
  const r=LS.get(KEY+'-runs',null)||{n:1,min:0},wm=ALL.reduce((a,it)=>a+it.keys.filter(k=>S.has(k)).reduce((m,k)=>m+kMin(it,k),0),0);
  const hist=[...(r.hist||[]),{n:r.n||1,...runEntry()}].slice(-20);const nr={n:(r.n||1)+1,min:(r.min||0)+wm,hist};LS.set(KEY+'-runs',nr);S=new Set();UNDO=null;save();close();render();toast2(t('run.done',{n:nr.n}))},1],[t('dlg.cancel'),close]],null)}
// ---- Tour beim ersten Besuch ----
const TOUR={on:false,i:0,steps:[
  {p:'willkommen',el:'#frCards'},
  {p:'start',el:'#next',alt:'.prog'},
  {p:'liste',el:'#list .it'},
  {p:'willkommen'}]};
const dlgClose=d=>{try{d.close()}catch(e){d.removeAttribute('open')}};
function tourStart(){dlgClose($('tourAsk'));TOUR.on=true;TOUR.i=0;$('tour').hidden=false;tourShow()}
function tourEnd(){TOUR.on=false;$('tour').hidden=true;LS.set('chrono-tour','done');if(location.hash.slice(1)!=='willkommen')location.hash='willkommen'}
async function tourShow(){
  const st=TOUR.steps[TOUR.i],n=TOUR.steps.length,txt=(t('tour.steps')||[])[TOUR.i]||['',''];
  if((location.hash.slice(1)||'willkommen')!==st.p){location.hash=st.p;await new Promise(r=>setTimeout(r,350))}
  const vis=e=>!!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
  let el=st.el?document.querySelector(st.el):null;if(!vis(el)&&st.alt)el=document.querySelector(st.alt);if(!vis(el))el=null;
  $('tStep').textContent=t('tour.count',{a:TOUR.i+1,b:n});$('tH').textContent=txt[0];$('tP').textContent=txt[1];
  $('tBack').hidden=TOUR.i===0;$('tNext').textContent=t(TOUR.i===n-1?'tour.done':'tour.next');$('tSkip').hidden=TOUR.i===n-1;
  TOUR.el=el;
  if(el&&getComputedStyle(el).position!=='fixed'){const mob=innerWidth<=600,r=el.getBoundingClientRect(),fit=r.height<innerHeight*.55;window.scrollBy(0,r.top-(mob?topH()+12:fit?Math.max(topH()+12,(innerHeight-r.height)/2):topH()+12));await new Promise(r=>setTimeout(r,60))}
  tourPlace();$('tNext').focus({preventScroll:true});
}
function tourPlace(){
  if(!TOUR.on)return;const sp=$('tSpot'),bx=$('tBox'),el=TOUR.el,vw=innerWidth,vh=innerHeight,mob=vw<=600;
  bx.classList.toggle('mid',!el);sp.classList.toggle('none',!el);
  if(!el){sp.style.cssText='';bx.style.cssText='';return}
  const r=el.getBoundingClientRect(),pad=6,top=Math.max(4,r.top-pad),bot=Math.min(vh-4,r.bottom+pad);
  sp.style.cssText=`left:${Math.max(4,r.left-pad)}px;top:${top}px;width:${Math.min(vw-8,r.width+pad*2)}px;height:${Math.max(24,bot-top)}px`;
  if(mob){bx.style.cssText='';return}
  const bw=Math.min(380,vw-32),bh=bx.offsetHeight||190;if(r.height>vh*.55){bx.style.cssText=`right:24px;bottom:24px;width:${bw}px`;return}let y=bot+12;if(y+bh>vh-12)y=Math.max(topH()+8,top-bh-12);
  let x=Math.min(Math.max(16,r.left),vw-bw-16);bx.style.cssText=`left:${x}px;top:${y}px;width:${bw}px`;
}
$('tourYes').addEventListener('click',tourStart);
$('tourNo').addEventListener('click',()=>{LS.set('chrono-tour','no');dlgClose($('tourAsk'))});
$('tourAsk').addEventListener('cancel',()=>LS.set('chrono-tour','no'));
$('tourAgain').addEventListener('click',tourStart);
$('tNext').addEventListener('click',()=>{if(TOUR.i>=TOUR.steps.length-1)tourEnd();else{TOUR.i++;tourShow()}});
$('tBack').addEventListener('click',()=>{if(TOUR.i>0){TOUR.i--;tourShow()}});
$('tSkip').addEventListener('click',tourEnd);
addEventListener('resize',tourPlace);addEventListener('scroll',tourPlace,{passive:true});
document.addEventListener('keydown',e=>{if(TOUR.on&&e.key==='Escape')tourEnd()});
// ---- Was schaue ich heute? Startet mit den Minuten pro Tag; die Zeit lässt sich für heute ändern ----
let MINSEL=[];
function minsPick(x){const out=[];let tot=0;for(const it of pool())for(const k of it.keys){if(S.has(k))continue;const m=kMin(it,k);if(out.length&&tot+m>x*1.15)return {out,tot,next:null};const pr=k.split('|');out.push({it,k,s:it.s?pr[1]:null,e:it.s?+pr[2]:null,m});tot+=m}return {out,tot,next:null}}
function renderMins(){const x=Math.max(5,Math.min(1440,+$('mnIn').value||0)),r=minsPick(x);MINSEL=r.out;
  document.querySelectorAll('#mnChips [data-mn]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mn===x));
  $('mnRes').textContent=r.out.length?t(r.tot>x*1.15?'mins.resOver':'mins.res',{t:fmt(r.tot),x}):t('calc.done');
  const wd=getWd(),td=new Date().getDay();if(!wd.includes(td)&&r.out.length){const nd=planDates(1)[0];$('mnWd').textContent=t('wd.free',{d:nd.toLocaleDateString(U.locale,{weekday:'long'})});$('mnWd').hidden=false}else $('mnWd').hidden=true;
  $('mnList').innerHTML=r.out.length?dayRows({u:r.out}):'';$('mnMark').hidden=!r.out.length}
function openMins(){$('mnIn').value=Math.max(5,+$('perDay').value||120);renderMins();try{$('minsDlg').showModal()}catch(e){$('minsDlg').setAttribute('open','')}}
$('mnChips').innerHTML=[30,45,60,90,120,180].map(n=>`<button type="button" class="chipb" data-mn="${n}">${n}</button>`).join('');
$('mnChips').addEventListener('click',e=>{const b=e.target.closest('[data-mn]');if(b){$('mnIn').value=b.dataset.mn;renderMins()}});
$('mnIn').addEventListener('input',renderMins);
$('mnIn').addEventListener('change',()=>{capMins($('mnIn'),5);renderMins()});
$('onbPd').addEventListener('change',()=>capMins($('onbPd'),10));
$('mnClose').addEventListener('click',()=>dlgClose($('minsDlg')));
$('minsDlg').addEventListener('click',e=>{if(e.target.closest('[data-go]'))dlgClose($('minsDlg'))});
$('mnMark').addEventListener('click',()=>{const u=MINSEL;dlgClose($('minsDlg'));if(u.length){change(()=>{u.forEach(x=>S.add(x.k));touch([...new Set(u.map(x=>x.it.id))])},t('toast.day'));toastNext();renderStart();tabs()}});
// ---- Checkliste: zum nächsten offenen Titel springen; am Handy nach rechts wischen zum Abhaken ----
$('legendX').addEventListener('click',()=>{LS.set('chrono-legend',true);$('legend').hidden=true});
// ---- Link zu einem Titel: #t-<reihe>-<id> öffnet die Reihe und springt zum Titel ----
const baseUrl=()=>location.href.split('#')[0];
async function copyLink(id){const url=baseUrl()+'#t-'+frId+'-'+id;try{await navigator.clipboard.writeText(url);toast2(t('link.copied'))}catch(e){open(t('link.h'),t('link.p'),[[t('dlg.close'),close]],url)}}
async function openLink(fr,id){if(fr!==frId&&liveFr().some(f=>f.id===fr))await useFr(fr);const it=ALL&&ALL.find(x=>x.id===id);if(!it){location.hash='start';return}if(!inScope(it)){if(it.k==='Spiel')setGames(true);else setScope(D.variants[D.variants.length-1].id,true)}pending=id;LS.set(KEY+'-asked',true);if(location.hash.slice(1)===it.era){show();reveal(id);pending=null}else location.hash=it.era}
$('whereBtn').addEventListener('click',()=>{const nu=nextUnit();if(nu)go(nu.it.id);else toast2(t('cont.done'))});
(()=>{let sx=0,sy=0,cur=null,lx=0,lt=0,rot=0;const L=$('list');const calm=matchMedia('(prefers-reduced-motion: reduce)');if(LS.get('chrono-swiped',false))$('swHint').hidden=true;
  L.addEventListener('touchstart',e=>{const a=e.target.closest('.it');if(!a||e.target.closest('details,button,a,input,.rate'))return;cur=a;sx=lx=e.touches[0].clientX;sy=e.touches[0].clientY;lt=e.timeStamp;rot=0},{passive:true});
  L.addEventListener('touchmove',e=>{if(!cur)return;const dx=e.touches[0].clientX-sx,dy=e.touches[0].clientY-sy;
    if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>10){cur.style.transform='';cur.classList.remove('swok');cur=null;return}
    // Velocity tilt: Karte kippt je nach Wisch-Tempo (geglättet, höchstens 4°)
    const x=e.touches[0].clientX,dt=Math.max(1,e.timeStamp-lt),v=(x-lx)/dt;lx=x;lt=e.timeStamp;rot+=(Math.max(-4,Math.min(4,v*3))-rot)*.35;
    if(dx>0){cur.style.transform=`translateX(${Math.min(dx,110)}px)`+(calm.matches?'':` rotate(${rot.toFixed(2)}deg)`);cur.classList.toggle('swok',dx>80)}},{passive:true});
  const end=()=>{if(!cur)return;const a=cur;cur=null;const ok=a.classList.contains('swok');a.style.transform='';a.classList.remove('swok');
    if(ok&&!a.classList.contains('done')){a.querySelector('.ck').click();if(!LS.get('chrono-swiped',false)){LS.set('chrono-swiped',true);$('swHint').hidden=true}}};
  L.addEventListener('touchend',end);L.addEventListener('touchcancel',end)})();
// ---- Einstellungen-Fenster ----
$('setX').addEventListener('click',()=>dlgClose($('setDlg')));$('planX').addEventListener('click',()=>dlgClose($('planDlg')));$('planDlg').addEventListener('click',e=>{if(e.target.closest('[data-go],[data-mins]'))dlgClose($('planDlg'))});
document.addEventListener('click',e=>{const z=e.target.closest('.spz:not(.show)');if(z){e.preventDefault();z.classList.add('show');z.removeAttribute('role');z.removeAttribute('tabindex');z.removeAttribute('aria-label')}});
document.addEventListener('keydown',e=>{const z=e.target.closest&&e.target.closest('.spz:not(.show)');if(z&&(e.key==='Enter'||e.key===' ')){e.preventDefault();z.click()}});
document.addEventListener('change',e=>{if(e.target.matches('[data-spz]')){LS.set('chrono-spz',e.target.checked);if(page==='liste')renderList()}});$('setOk').addEventListener('click',()=>dlgClose($('setDlg')));
$('setDlg').addEventListener('close',()=>{if(page==='start')renderStart()});
// ---- Nach dem Abhaken: gleich bewerten ----
function toastRate(it){const el=$('toast');if(!it||frac(it)<1||el.hidden)return;
  el.insertAdjacentHTML('beforeend',`<span class="trate"><small>${esc(t('rate.ask'))}</small>${[1,2,3,4,5].map(n=>`<button class="tst2" data-rate="${it.id}|${n}" aria-label="${esc(t('rate.star',{n}))}">★</button>`).join('')}</span>`);
  clearTimeout(tT);tT=setTimeout(()=>{el.hidden=true;UNDO=null},12000)}
// ---- Nach dem Abhaken: Abspann-Szene nachholen, die jetzt nichts mehr verrät ----
function toastCatch(it){const el=$('toast');if(!it||el.hidden||order==='release')return;const xs=((D.catch||{})[it.id]||[]).map(id=>ALL.find(y=>y.id===id)).filter(x=>x&&frac(x)===1&&!(META[x.id]||{}).cu);
  if(xs.length)el.insertAdjacentHTML('beforeend',`<small class="tnext">🎬 ${esc(t('cu.toast',{t:xs.map(x=>title(x)).join(t('it.and'))}))}</small>`)}
// ---- Nach dem Abhaken: was als Nächstes kommt ----
function toastNext(){const nu=nextUnit(),el=$('toast');if(!nu||el.hidden)return;
  el.insertAdjacentHTML('beforeend',`<small class="tnext">${esc(t('next.label'))} <b>${esc(hTitle(nu.it))}</b></small>`);clearTimeout(tT);tT=setTimeout(()=>{el.hidden=true;UNDO=null},9000)}
// Höhe der festen Kopfzeile merken (für Abstände beim Springen)
const topH=()=>{const u=$('util').offsetHeight,tn=$('tabsNav');return u+(innerWidth>600&&getComputedStyle(tn).display!=='none'?tn.offsetHeight:0)};
if(window.ResizeObserver)new ResizeObserver(()=>document.documentElement.style.setProperty('--uh',$('util').offsetHeight+'px')).observe($('util'));
// ---- Einstellungen vom Server: Moderatoren, Ankündigung ----
async function loadConfig(){if(!DB)return;try{const r=await DB.collection('config').doc('roles').get();ROLES=r.exists?{mods:(r.data().mods||[]).map(String),modMap:r.data().modMap||{},testers:(r.data().testers||[]).map(String)}:{mods:[],testers:[]};LS.set('chrono-roles',{mods:ROLES.mods,testers:ROLES.testers})}catch(e){}
  try{const b=await DB.collection('config').doc('banner').get();BANNER=b.exists?b.data():null}catch(e){}showBanner();if(page==='profil')renderProfile();if(page==='home')frStats().then(renderHome)}
// Status eines Vorschlags: new | review | done | rejected (alte Einträge: open:false = done)
const STS=['new','review','done','rejected'],stOf=x=>STS.includes(x&&x.st)?x.st:(x&&x.open===false?'done':'new');
const stChip=x=>{const k=stOf(x);return `<span class="stc st-${k}">${esc(t('fbst.'+k))}</span>`};
function showBanner(){const b=BANNER,el=$('banner');if(!b||!b.on||!b.text||LS.get('chrono-banner-x',0)===b.ts||(b.until&&today()>b.until)){el.hidden=true;return}$('bannerT').textContent=b.text;
  const a=$('bannerL');if(typeof b.link==='string'&&/^https:\/\//.test(b.link)){a.href=b.link;a.textContent=t('adm.bannerMore');a.hidden=false}else a.hidden=true;el.hidden=false}
$('bannerX').addEventListener('click',()=>{if(BANNER)LS.set('chrono-banner-x',BANNER.ts);$('banner').hidden=true});
// ---- Vorschläge-Chat: ein Verlauf pro Konto in feedback/f_<vid> ----
// alle 30 s neue Nachrichten holen, solange das Profil offen ist und nichts getippt wird
const typing=()=>[...document.querySelectorAll('#pFb textarea,#pAdmin textarea,#pAdmin input')].some(x=>x.value.trim()||x===document.activeElement);
setInterval(()=>{if(page!=='profil'||!PROF||!DB||document.hidden||typing())return;loadFb().then(()=>{renderFb();refreshProfileBits()});if(isMod())renderAdmin()},30000);
const fbId=()=>PROF&&PROF.vid?'f_'+PROF.vid:null;
const fbUnread=()=>!!(FB&&FB.msgs&&FB.msgs.length&&FB.msgs[FB.msgs.length-1].by==='a'&&(FB.msgs[FB.msgs.length-1].ts>(FB.seenU||0)));
async function loadFb(){if(!DB||!fbId())return;try{const d=await DB.collection('feedback').doc(fbId()).get();FB=d.exists?{...d.data(),msgs:[...(d.data().msgs||[])]}:null}catch(e){}}
const fbTime=ts=>new Date(ts).toLocaleString(U.locale,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const bubbles=(msgs,me)=>(msgs||[]).map(m=>`<div class="msg ${m.by===me?'me':'them'}"><b>${esc(m.by==='a'?(m.n||t('fb.team')):(m.n||''))}</b><p>${esc(m.t)}</p><small>${esc(fbTime(m.ts))}</small></div>`).join('');
function renderFb(){const el=$('pFb');if(!el)return;if(!PROF||!DB){el.innerHTML='';return}
  if(renderFb.open===undefined)renderFb.open=fbUnread();
  el.innerHTML=`<div class="box fbbox"><h3 class="ph">${esc(t('fb.h'))}${FB&&FB.msgs&&FB.msgs.length?' '+stChip(FB):''}${fbUnread()?` <span class="new">${esc(t('adm.new'))}</span>`:''}</h3>${FB&&FB.msgs&&FB.msgs.length?`<p class="small" style="margin:0 0 6px">${esc(t('fbst.'+stOf(FB)+'P'))}</p>`:''}<p class="small" style="margin:0 0 10px">${esc(t('fb.p'))}</p>
   <div class="chat" id="fbChat">${FB&&FB.msgs&&FB.msgs.length?bubbles(FB.msgs,'u'):`<p class="small">${esc(t('fb.empty'))}</p>`}</div>
   <form id="fbForm" class="fbform"><textarea id="fbText" maxlength="1000" rows="3" placeholder="${esc(t('fb.ph'))}" aria-label="${esc(t('fb.h'))}"></textarea><button class="btn p" type="submit">${esc(t('fb.send'))}</button></form><p class="small err" id="fbErr"></p></div>`;
  const c=$('fbChat');c.scrollTop=c.scrollHeight;
  if(fbUnread()&&PTAB==='chat'&&page==='profil'){FB.seenU=Date.now();DB.collection('feedback').doc(fbId()).update({seenU:FB.seenU}).catch(()=>{});refreshProfileBits()}}
document.addEventListener('submit',async e=>{if(e.target.id!=='fbForm')return;e.preventDefault();const tx=$('fbText').value.trim().slice(0,1000);if(!tx)return;
  const btn=e.target.querySelector('button');btn.disabled=true;
  try{await loadFb();const now=Date.now(),d={...(FB||{}),msgs:[...((FB&&FB.msgs)||[])]};d.msgs=[...d.msgs,{by:'u',n:PROF.name,t:tx,ts:now}].slice(-200);delete d.id;
    Object.assign(d,{name:PROF.name,lower:PROF.lower,ts:now,open:true,seenU:now});if(['done','rejected'].includes(stOf(d))||!d.st)d.st=stOf(d)==='review'?'review':'new';await DB.collection('feedback').doc(fbId()).set(d);FB=d;renderFb();toast2(t('fb.sent'))}
  catch(x){$('fbErr').textContent=t('fb.fail')}btn.disabled=false});
// ---- Admin- und Moderationsbereich ----
let ADM={open:{}};
async function renderAdmin(){const el=$('pAdmin');if(!el)return;if(!PROF||!DB||!isMod()){el.innerHTML='';return}
  let th=[];try{th=(await DB.collection('feedback').get()).docs.map(d=>({id:d.id,...d.data()}))}catch(e){}
  const fin=x=>['done','rejected'].includes(stOf(x))?0:1;th.sort((a,b)=>fin(b)-fin(a)||(b.ts||0)-(a.ts||0));
  const unread=x=>x.msgs&&x.msgs.length&&x.msgs[x.msgs.length-1].by==='u'&&(x.msgs[x.msgs.length-1].ts>(x.seenA||0));
  const inbox=th.length?th.map(x=>{const last=(x.msgs||[])[x.msgs.length-1]||{};return `<details class="thr${['done','rejected'].includes(stOf(x))?' closed':''}" data-thr="${esc(x.id)}"${ADM.open[x.id]?' open':''}><summary><b>${esc(x.name||'?')}</b>${unread(x)?`<span class="new">${esc(t('adm.new'))}</span>`:''}${stChip(x)}<small>${esc(String(last.t||'').slice(0,80))}</small><em>${x.ts?esc(fbTime(x.ts)):''}</em></summary>
    <div class="chat">${bubbles(x.msgs,'a')}</div><form class="fbform" data-reply="${esc(x.id)}"><textarea maxlength="1000" rows="2" placeholder="${esc(t('adm.replyPh'))}" aria-label="${esc(t('adm.reply'))}"></textarea><button class="btn p" type="submit">${esc(t('adm.reply'))}</button></form>
    <div class="row" style="margin:6px 0 0"><label class="stsel"><span>${esc(t('fbst.label'))}</span><select data-st="${esc(x.id)}">${STS.map(k=>`<option value="${k}"${stOf(x)===k?' selected':''}>${esc(t('fbst.'+k))}</option>`).join('')}</select></label>${isAdmin()?`<button class="btn r" data-adm="delthr" data-id="${esc(x.id)}">${esc(t('adm.del'))}</button>`:''}</div></details>`}).join(''):`<p class="small">${esc(t('adm.none'))}</p>`;
  let html=`<div class="box adm"><h3 class="ph">${esc(t(isAdmin()?'adm.h':'adm.hMod'))}${th.filter(unread).length?` <span class="new">${th.filter(unread).length}</span>`:''}</h3><h4>${esc(t('adm.inbox'))} <span class="cnt">${th.filter(unread).length}</span></h4>${inbox}`;
  if(isAdmin()){
    let users=[],votes={},prog=0;try{users=(await DB.collection('users').get()).docs.map(d=>({id:d.id,...d.data()}))}catch(e){}
    let progDocs=[];try{progDocs=(await DB.collection('progress').get()).docs.map(d=>d.data()||{});prog=progDocs.length}catch(e){}
    try{(await DB.collection('votes').get()).docs.forEach(d=>(d.data().ideas||[]).forEach(i=>votes[i]=(votes[i]||0)+1))}catch(e){}
    const vt=Object.entries(votes).sort((a,b)=>b[1]-a[1]).map(([i,n])=>`<li>${esc(t('home.fr.'+i+'.t'))}<em>${n}</em></li>`).join('')||`<li>${esc(t('adm.none'))}</li>`;
    html+=`<h4>${esc(t('adm.stats'))}</h4><div class="pstats"><div><b>${users.length}</b><span>${esc(t('adm.sUsers'))}</span></div><div><b>${prog}</b><span>${esc(t('adm.sProg'))}</span></div><div><b>${th.length}</b><span>${esc(t('adm.sThreads'))}</span></div><div><b>${th.filter(x=>!['done','rejected'].includes(stOf(x))).length}</b><span>${esc(t('adm.sOpen'))}</span></div></div>
      ${await adminStats(progDocs)}
      ${await errHtml()}
      <h4>${esc(t('adm.votes'))}</h4><ul class="vlist">${vt}</ul>
      <h4>${esc(t('adm.banner'))}</h4><p class="small" style="margin:0 0 6px">${esc(t('adm.bannerP'))}</p><form class="fbform bnform" id="bnForm"><textarea id="bnText" maxlength="300" rows="2" aria-label="${esc(t('adm.banner'))}">${esc(BANNER&&BANNER.on?BANNER.text:'')}</textarea>
        <label><span>${esc(t('adm.bannerLink'))}</span><input id="bnLink" type="url" placeholder="https://…" value="${esc(BANNER&&BANNER.on&&BANNER.link||'')}"></label>
        <label><span>${esc(t('adm.bannerUntil'))}</span><input id="bnUntil" type="date" min="${today()}" value="${esc(BANNER&&BANNER.on&&BANNER.until||'')}"></label>
        <button class="btn p" type="submit">${esc(t('adm.bannerOn'))}</button></form>${BANNER&&BANNER.on&&BANNER.until?`<p class="small" style="margin:4px 0 0">${esc(t(today()>BANNER.until?'adm.bannerOver':'adm.bannerTill',{d:fmtDay(BANNER.until)}))}</p>`:''}${BANNER&&BANNER.on?`<div class="row" style="margin:6px 0 0"><button class="btn" data-adm="bannerOff">${esc(t('adm.bannerOff'))}</button></div>`:''}
      <h4>${esc(t('bak.h'))}</h4><p class="small" style="margin:0 0 6px">${esc(t('bak.p'))}</p><div class="row" style="margin:0 0 6px"><button class="btn" data-adm="backup">💾 ${esc(t('bak.btn'))}</button></div>
      ${await recapAdminHtml()}
      <h4>${esc(t('adm.mods'))}</h4><p class="small" style="margin:0 0 6px">${esc(t('adm.modsP'))}</p><div class="chipl">${(ROLES.mods||[]).map(m=>`<span class="modc">${esc(m)} <button data-adm="modDel" data-id="${esc(m)}" aria-label="${esc(t('adm.del'))}">×</button></span>`).join('')||`<span class="small">${esc(t('adm.none'))}</span>`}</div>
      <form class="fbform row1" id="modForm"><input id="modName" maxlength="20" placeholder="${esc(t('prof.user'))}" aria-label="${esc(t('prof.user'))}"><button class="btn" type="submit">${esc(t('adm.modAdd'))}</button></form>
      <h4>${esc(t('adm.testers'))}</h4><p class="small" style="margin:0 0 6px">${esc(t('adm.testersP'))}</p><div class="chipl">${(ROLES.testers||[]).map(m=>`<span class="modc">${esc(m)} <button data-adm="testDel" data-id="${esc(m)}" aria-label="${esc(t('adm.del'))}">×</button></span>`).join('')||`<span class="small">${esc(t('adm.none'))}</span>`}</div>
      <form class="fbform row1" id="testForm"><input id="testName" maxlength="20" placeholder="${esc(t('prof.user'))}" aria-label="${esc(t('prof.user'))}"><button class="btn" type="submit">${esc(t('adm.modAdd'))}</button></form>
      <h4>${esc(t('adm.users'))}</h4><ul class="ulist">${users.sort((a,b)=>(b.created||0)-(a.created||0)).map(u=>`<li><b>${esc(u.name||u.id)}</b>${roleBadge(u.id)}<em>${u.created?esc(fmtDay(new Date(u.created).toISOString().slice(0,10))):''}</em>${ADMINS.includes(u.id)?'':`<button class="btn r sm" data-adm="userDel" data-id="${esc(u.id)}">${esc(t('adm.del'))}</button>`}</li>`).join('')}</ul>`}
  el.innerHTML=html+'</div>';
  el.querySelectorAll('details.thr').forEach(d=>d.addEventListener('toggle',async()=>{ADM.open[d.dataset.thr]=d.open;if(d.open){const x=th.find(y=>y.id===d.dataset.thr);if(x&&unread(x)){x.seenA=Date.now();try{await DB.collection('feedback').doc(x.id).update({seenA:x.seenA})}catch(e){}const n=d.querySelector('.new');if(n)n.remove()}const c=d.querySelector('.chat');c.scrollTop=c.scrollHeight}}));
}
document.addEventListener('submit',async e=>{const f=e.target;if(!isMod())return;
  if(f.dataset.reply){e.preventDefault();const tx=f.querySelector('textarea').value.trim().slice(0,1000);if(!tx)return;try{const ref=DB.collection('feedback').doc(f.dataset.reply),snap=await ref.get(),old=snap.data()||{};const now=Date.now();const d={...old,msgs:[...(old.msgs||[]),{by:'a',n:PROF.name,t:tx,ts:now}],ts:now,seenA:now};delete d.id;await ref.set(d);f.querySelector('textarea').value='';ADM.open[f.dataset.reply]=true;renderAdmin();toast2(t('fb.sent'))}catch(x){toast2(t('fb.fail'))}}
  else if(f.id==='bnForm'&&isAdmin()){e.preventDefault();const tx=$('bnText').value.trim().slice(0,300);if(!tx)return;const ln=$('bnLink').value.trim(),un=$('bnUntil').value;if(ln&&!/^https:\/\/\S+$/.test(ln)){toast2(t('adm.bannerBad'));return}try{BANNER={text:tx,on:true,ts:Date.now()};if(ln)BANNER.link=ln.slice(0,300);if(/^\d{4}-\d{2}-\d{2}$/.test(un))BANNER.until=un;await DB.collection('config').doc('banner').set(BANNER);showBanner();renderAdmin();toast2(t('adm.saved'))}catch(x){toast2(t('fb.fail'))}}
  else if(f.id==='testForm'&&isAdmin()){e.preventDefault();const n=$('testName').value.trim().toLowerCase();if(!n)return;try{const u=await DB.collection('users').doc(n).get();if(!u.exists){toast2(t('adm.noUser'));return}ROLES.testers=[...new Set([...(ROLES.testers||[]),n])];await saveRoles();renderAdmin();toast2(t('adm.saved'))}catch(x){toast2(t('fb.fail'))}}
  else if(f.id==='modForm'&&isAdmin()){e.preventDefault();const n=$('modName').value.trim().toLowerCase();if(!n)return;try{const u=await DB.collection('users').doc(n).get();if(!u.exists){toast2(t('adm.noUser'));return}if(u.data().uid)ROLES.modMap={...(ROLES.modMap||{}),[n]:u.data().uid};ROLES.mods=[...new Set([...(ROLES.mods||[]),n])];await saveRoles();renderAdmin();toast2(t('adm.saved'))}catch(x){toast2(t('fb.fail'))}}});
document.addEventListener('change',async e=>{const sel=e.target.closest('select[data-st]');if(!sel||!isMod())return;const k=sel.value;if(!STS.includes(k))return;
  try{await DB.collection('feedback').doc(sel.dataset.st).update({st:k,open:k==='new'||k==='review'});ADM.open[sel.dataset.st]=true;renderAdmin();toast2(t('adm.saved'))}catch(x){toast2(t('fb.fail'))}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-adm]');if(!b||!isMod())return;const id=b.dataset.id,a=b.dataset.adm;
  try{if(a==='toggle'){const ref=DB.collection('feedback').doc(id),d=(await ref.get()).data()||{};await ref.update({open:d.open===false});renderAdmin()}
  else if(!isAdmin())return;
  else if(a==='delthr'){open(t('adm.delT'),t('adm.delThrP'),[[t('adm.del'),async()=>{await DB.collection('feedback').doc(id).delete();close();renderAdmin()},1],[t('dlg.cancel'),close]],null)}
  else if(a==='bannerOff'){BANNER={...(BANNER||{}),on:false};await DB.collection('config').doc('banner').set(BANNER);showBanner();renderAdmin()}
  else if(a==='modDel'){ROLES.mods=(ROLES.mods||[]).filter(m=>m!==id);await saveRoles();renderAdmin()}
  else if(a==='backup'&&isAdmin()){b.disabled=true;await dbExport();b.disabled=false}
  else if(a==='errClear'&&isAdmin()){try{for(const d of (await DB.collection('errors').get()).docs)await d.ref.delete()}catch(x){}renderAdmin()}
  else if(a==='testDel'&&isAdmin()){ROLES.testers=(ROLES.testers||[]).filter(m=>m!==id);await saveRoles();renderAdmin()}
  else if(a==='userDel'){open(t('adm.delT'),t('adm.delUserP',{n:id}),[[t('adm.del'),async()=>{try{const u=await DB.collection('users').doc(id).get(),vid=u.exists?u.data().vid:null;const fb=(await DB.collection('feedback').get()).docs.filter(d=>d.data().lower===id||(vid&&d.id==='f_'+vid));for(const d of fb)await DB.collection('feedback').doc(d.id).delete();if(vid){await DB.collection('votes').doc('v_'+vid).delete().catch(()=>{});for(const d of (await DB.collection('progress').get()).docs)if(d.data().vid===vid)await DB.collection('progress').doc(d.id).delete();await DB.collection('ratings').doc(vid).delete().catch(()=>{})}}catch(x){}await DB.collection('shared').doc(id).delete().catch(()=>{});await DB.collection('users').doc(id).delete();ROLES.mods=(ROLES.mods||[]).filter(m=>m!==id);await saveRoles();close();renderAdmin()},1],[t('dlg.cancel'),close]],null)}}
  catch(x){toast2(t('fb.fail'))}});
// =====================================================================
// ---- Freunde vergleichen, Jahresrückblick, Benachrichtigungen ----
// =====================================================================
const uKey=k=>k+(PROF?'@'+PROF.lower:'');
// Freunde: Anfrage (freq/<anVid>_<vonVid>) → angenommen (friend/<vidA>_<vidB>, a<b). Nur Freunde sehen shared/<name>.
// eigene Kennung: in Firebase immer die uid des angemeldeten Kontos
const errCode=x=>x&&(x.code||x.message)?` (${String(x.code||x.message).replace(/^firestore\//,'').slice(0,60)})`:'';
const myVid=()=>PROF?((typeof FBM!=='undefined'&&FBM&&FA&&FA.currentUser&&FA.currentUser.uid)||PROF.vid||null):null;
const pairId=(a,b)=>a<b?a+'_'+b:b+'_'+a;
let SOC={open:false,list:[],inc:[],out:[],data:{},av:{},loaded:false};
const getFriends=()=>SOC.list.map(x=>x.lower);
const getShare=()=>!!(PROF&&SOC.list.length);
const frTitle=(f)=>t('home.fr.'+f+'.t');
const itName=(d,it,fid)=>{if(fid===frId&&ALL&&ALL.includes(it))return head(it).t;const g=it.g;return it.t[lang]||it.t.en||it.t.de||g||it.id};
// Fortschritt aller Reihen aus dem Browser, wie er auch ins Profil geht
async function myFr(){const out={};for(const f of liveFr()){const d=prep(await load(`data/${f.id}.json`)),k=skey(d,f.id);out[f.id]={keys:LS.get(k,[])||[],scope:LS.get(k+'-scope',null),games:!!LS.get(k+'-games',false),meta:LS.get(k+'-meta',{})||{},days:LS.get(k+'-days',[])||[]}}return out}
// Was Freunde sehen: Fortschritt, zuletzt gesehen, Lieblingstitel, angeheftete Abzeichen
async function pushShared(){if(!DB||!PROF)return;const ref=DB.collection('shared').doc(PROF.lower);
  try{if(!getShare()){if(SOC.loaded)await ref.delete().catch(()=>{});return}const m=await myFr(),fr={};
    for(const [id,x] of Object.entries(m)){const me=Object.entries(x.meta||{}).filter(([,v])=>v&&typeof v==='object');
      const recent=me.filter(([,v])=>v.d).sort((a,b)=>(b[1].ts||Date.parse(b[1].d)||0)-(a[1].ts||Date.parse(a[1].d)||0)).slice(0,5).map(([k])=>k);
      const top=me.filter(([,v])=>v.r>=4).sort((a,b)=>b[1].r-a[1].r).slice(0,5).map(([k,v])=>({id:k,r:v.r})); // Objekte: Firestore kann keine Listen in Listen speichern
      const act=me.filter(([,v])=>v.ts||v.d).map(([k,v])=>({id:k,ts:v.ts||Date.parse(v.d+'T12:00:00')||0,r:v.r||0})).sort((a,b)=>b.ts-a.ts).slice(0,10);
      const rt={};me.filter(([,v])=>v.r>0).slice(0,300).forEach(([k,v])=>{rt[k]=v.r});
      fr[id]={keys:x.keys,scope:x.scope,games:x.games,recent,top,act,rt}}
    await ref.set({name:PROF.name,lower:PROF.lower,uid:myVid(),fr,strk:streak(allDaysOf(m)),pins:(LS.get(pinKey(),[])||[]).slice(0,3),ts:Date.now()})}catch(e){}}
async function loadFriends(){if(!DB||!PROF||!myVid())return;const me=myVid();
  const q=async(c,f)=>{try{return (await DB.collection(c).where(f,'==',me).get()).docs.map(d=>({id:d.id,...d.data()}))}catch(e){return []}};
  const [fa,fb,inc,out]=await Promise.all([q('friend','a'),q('friend','b'),q('freq','toVid'),q('freq','fromVid')]);
  const lst=[...fa,...fb].map(x=>{const iA=x.a===me;return {id:x.id,lower:iA?x.lb:x.la,name:(iA?x.nb:x.na)||(iA?x.lb:x.la),vid:iA?x.b:x.a}}).filter(x=>x.lower);
  // aktueller Name über die uid (falls jemand seinen Benutzernamen geändert hat)
  await Promise.all(lst.map(async f=>{try{const q2=await DB.collection('users').where('uid','==',f.vid).limit(1).get();const d=q2.docs&&q2.docs[0];if(d){f.lower=d.id;f.name=String(d.data().name||d.id)}}catch(e){}}));
  SOC.list=lst.sort((a,b)=>a.name.localeCompare(b.name));
  SOC.inc=inc;SOC.out=out;SOC.loaded=true;loadFriends.at=Date.now();notifFreq();if(page==='profil')renderBadges();
  await Promise.all([...SOC.list.map(async f=>{try{const d=await DB.collection('shared').doc(f.lower).get();SOC.data[f.lower]=d.exists?d.data():null}catch(e){SOC.data[f.lower]=undefined}}),
    ...[...SOC.list.map(f=>f.lower),...inc.map(r=>r.from)].map(async n=>{try{const u=await DB.collection('users').doc(n).get();SOC.av[n]=u.exists?okAv(u.data().av):''}catch(e){}})]);
  pushShared();setDots()}
// Vergleich für eine Reihe: beide mit DEINEM Umfang gezählt, damit es fair ist
async function cmpFr(fid,mine,their){const d=prep(await load(`data/${fid}.json`));const sc=mine.scope&&d.variants.some(v=>v.id===mine.scope)?mine.scope:defScope(d);
  const its=d._all.filter(it=>it.k==='Spiel'?mine.games:inV(d,it,sc)),A=new Set(mine.keys||[]),B=new Set((their&&their.keys)||[]);
  const fa=it=>it.keys.filter(k=>A.has(k)).length/it.keys.length,fb=it=>it.keys.filter(k=>B.has(k)).length/it.keys.length;
  const ca=cnt(its,fa),cb=cnt(its,fb),keys=its.flatMap(it=>it.keys),pa=keys.length?Math.round(keys.filter(k=>A.has(k)).length/keys.length*100):0,pb=keys.length?Math.round(keys.filter(k=>B.has(k)).length/keys.length*100):0;
  const both=cnt(its,it=>Math.min(fa(it),fb(it))).a;
  const seen=new Set(),onlyB=[];for(const it of its){if(fb(it)===1&&fa(it)<1){const nm=it.g&&it.s&&it.s.every(([s])=>!isNaN(s))?(await groupName(fid,it.g))||itName(d,it,fid):itName(d,it,fid);if(!seen.has(nm)){seen.add(nm);onlyB.push(nm)}}}
  return {pa,pb,a:ca.a,b:cb.a,n:ca.b,both,onlyB}}
async function groupName(fid,g){try{const L=await loadOpt(`data/${fid}.${lang}.json`);const x=(L.items||{})['_'+g];if(x&&x.t)return x.t;const de=await load(`data/${fid}.de.json`);return ((de.items||{})['_'+g]||{}).t||''}catch(e){return ''}}
// ---- Profilbild: auf 160×160 verkleinert, als Bild-Text im Konto gespeichert ----
const okAv=v=>typeof v==='string'&&v.length<40000&&(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)||/^preset:[a-z0-9-]{2,20}$/.test(v))?v:'';
const myAv=()=>PROF?okAv(LS.get(uKey('chrono-av'),'')):'';
const avHtml=(name,av,cls)=>`<span class="av img ${cls||''}">${avInner(name,av)}</span>`;
async function avResize(file){const url=URL.createObjectURL(file);try{const img=await new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=url});
  const S=160,c=document.createElement('canvas');c.width=c.height=S;const w=img.naturalWidth,h=img.naturalHeight,m=Math.min(w,h);
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,S,S);x.drawImage(img,(w-m)/2,(h-m)/2,m,m,0,0,S,S);
  let qy=.85,d=c.toDataURL('image/jpeg',qy);while(d.length>30000&&qy>.4){qy-=.15;d=c.toDataURL('image/jpeg',qy)}return d}finally{URL.revokeObjectURL(url)}}
async function avSave(d){if(!DB||!PROF)return;try{await DB.collection('users').doc(PROF.lower).update({av:d});LS.set(uKey('chrono-av'),d);refreshProfileBits();toast2(t(d?'av.saved':'av.removed'))}catch(e){toast2(t('av.fail'))}}
async function avLoad(){if(!DB||!PROF)return;try{const u=await DB.collection('users').doc(PROF.lower).get();if(u.exists){const v=okAv(u.data().av);if(v!==myAv()){LS.set(uKey('chrono-av'),v);refreshProfileBits()}}}catch(e){}}
document.addEventListener('change',async e=>{if(e.target.id!=='avFile'||!PROF)return;const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
  if(!/^image\//.test(f.type)){toast2(t('av.type'));return}try{await avSave(await avResize(f))}catch(x){toast2(t('av.fail'))}});
// ---- Freunde-Kasten ----
const frRow=(f)=>{const x=SOC.data[f.lower];let sum='';
  if(x&&x.fr){const parts=liveFr().map(fr=>{const th=x.fr[fr.id];return th&&(th.keys||[]).length?`${frTitle(fr.id)}: ${(th.keys||[]).length}`:''}).filter(Boolean);sum=parts.length?parts.join(' · '):t('soc.nothingYet')}
  else sum=x===undefined?t('soc.loading'):t('soc.nothingYet');
  return `<div class="frd frrow"><button type="button" class="frbtn" data-fprof="${esc(f.lower)}">${avHtml(f.name,SOC.av[f.lower],'sm')}<span><b>${esc(f.name)}${roleBadge(f.lower)}</b><small>${esc(sum)}</small></span><span class="go" aria-hidden="true">›</span></button></div>`};
async function renderSoc(){const el=$('pSoc');if(!el)return;
  if(!PROF){el.innerHTML=inviteHtml()+`<div class="box socbox"><p class="small" style="margin:0 0 12px">${esc(t(dbState==='off'?'prof.noDb':'soc.login'))}</p>${dbState==='off'?'':`<a class="btn p" href="#profil">${esc(t('soc.toLogin'))}</a>`}</div>`;return}
  if(!DB){el.innerHTML=`<div class="box socbox"><p class="small" style="margin:0">${esc(t(dbState==='off'?'prof.noDb':'soc.loading'))}</p></div>`;return}
  if(el.contains(document.activeElement)&&document.activeElement.id==='frName'&&$('frName').value)return;
  const inc=SOC.inc.map(r=>`<div class="frd frq">${avHtml(r.fromName||r.from,SOC.av[r.from],'sm')}<p><b>${esc(r.fromName||r.from)}</b> ${esc(t('soc.reqIn'))}</p><div class="row"><button class="btn p sm" data-facc="${esc(r.id)}">${esc(t('soc.accept'))}</button><button class="btn sm" data-fdec="${esc(r.id)}">${esc(t('soc.decline'))}</button></div></div>`).join('');
  const out=SOC.out.map(r=>`<div class="frd frq out"><p>${esc(t('soc.pending',{n:r.toName||r.to}))}</p><button class="btn sm" data-fdec="${esc(r.id)}">${esc(t('soc.cancel'))}</button></div>`).join('');
  const [act,rank]=SOC.list.length?await Promise.all([actHtml(),rankHtml()]):['',''];
  if(el.contains(document.activeElement)&&document.activeElement.id==='frName'&&$('frName').value)return;
  el.innerHTML=`<div class="frpage">
    ${inviteHtml()}
    ${inc?`<div class="box socbox"><h3 class="ph">${esc(t('soc.reqH'))} <span class="new">${SOC.inc.length}</span></h3>${inc}</div>`:''}
    <div class="box socbox"><h3 class="ph">${esc(t('soc.listH'))}${SOC.list.length?` <small class="bcnt">${SOC.list.length}</small>`:''}</h3>
      ${SOC.list.length?SOC.list.map(frRow).join(''):SOC.loaded||!window.FX?`<p class="small" style="margin:6px 0 0">${esc(t(SOC.loaded?'soc.none':'soc.loading'))}</p>`:FX.sk(3)}</div>
    ${SOC.list.length?`<div class="box socbox"><h3 class="ph">${esc(t('act2.h'))}</h3>${act}</div><div class="box socbox"><h3 class="ph">${esc(t('rank.h'))}</h3>${rank}</div>`:''}
    <div class="box socbox"><h3 class="ph">${esc(t('soc.addH'))}</h3>
      <form class="fbform row1" id="frForm"><input id="frName" maxlength="20" autocapitalize="none" autocomplete="off" placeholder="${esc(t('soc.addPh'))}" aria-label="${esc(t('soc.add'))}"><button class="btn p" type="submit">${esc(t('soc.add'))}</button></form>
      <p class="small" style="margin:12px 0 8px">${esc(t('inv.p2'))}</p><button type="button" class="btn" data-inv>🔗 ${esc(t('inv.btn'))}</button>
      ${out}</div>
  </div>`}
async function refreshSoc(){await loadFriends();if(page==='freunde')renderSoc()}
function renderFriends(){renderSoc();if(PROF&&DB&&!renderFriends.busy){renderFriends.busy=1;refreshSoc().then(()=>setTimeout(()=>{renderFriends.busy=0},15000))}}
// Anfrage schicken
async function sendReq(raw){const n=String(raw||'').trim().toLowerCase();if(!n||!PROF||!DB)return false;
  if(n===PROF.lower){toast2(t('soc.self'));return}if(SOC.list.some(x=>x.lower===n)){toast2(t('soc.already'));return}if(SOC.out.some(r=>r.to===n)){toast2(t('soc.pending',{n}));return}
  let u;try{u=await DB.collection('users').doc(n).get();if(!u.exists){toast2(t('soc.noUser',{n}));return}}catch(x){toast2(t('fb.fail')+errCode(x));return}
  const ud=u.data(),vid=ud.uid||ud.vid||null,me=myVid();if(!me){toast2(t('soc.reLogin'));return}if(!vid){toast2(t('soc.noVid',{n:ud.name||n}));return}
  const back=SOC.inc.find(r=>r.fromVid===vid);if(back){await frAccept(back.id);return true}
  try{await DB.collection('freq').doc(vid+'_'+me).set({from:PROF.lower,fromName:PROF.name,fromVid:me,to:n,toName:String(ud.name||n),toVid:vid,ts:Date.now()})}catch(x){toast2(t('fb.fail')+errCode(x));return}
  toast2(t('soc.sent',{n:ud.name||n}));SOC.open=true;await refreshSoc();return true}
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='frForm')return;e.preventDefault();if(await sendReq($('frName').value)){const i=$('frName');if(i)i.value=''}});
async function frAccept(id){const r=SOC.inc.find(x=>x.id===id),me=myVid();if(!r||!me)return;const a=me<r.fromVid?me:r.fromVid,b=me<r.fromVid?r.fromVid:me,iA=a===me;
  try{await DB.collection('friend').doc(a+'_'+b).set({a,b,la:iA?PROF.lower:r.from,lb:iA?r.from:PROF.lower,na:iA?PROF.name:(r.fromName||r.from),nb:iA?(r.fromName||r.from):PROF.name,ts:Date.now()});
    await DB.collection('freq').doc(id).delete().catch(()=>{});await DB.collection('freq').doc(r.fromVid+'_'+me).delete().catch(()=>{})}catch(x){toast2(t('fb.fail')+errCode(x));return}
  toast2(t('soc.accepted',{n:r.fromName||r.from}));await refreshSoc();pushShared()}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-facc],[data-fdec],[data-fprof],[data-funf],#avPick,#avDel');if(!b)return;
  if(b.dataset.facc)await frAccept(b.dataset.facc);
  else if(b.dataset.fdec){try{await DB.collection('freq').doc(b.dataset.fdec).delete()}catch(x){}await refreshSoc()}
  else if(b.dataset.fprof)openFp(b.dataset.fprof);
  else if(b.dataset.funf){const f=SOC.list.find(x=>x.lower===b.dataset.funf);if(!f)return;open(t('soc.rmT',{n:f.name}),t('soc.rmP',{n:f.name}),[[t('soc.rm'),async()=>{try{await DB.collection('friend').doc(f.id).delete()}catch(x){}close();dlgClose($('fpDlg'));delete SOC.data[f.lower];await refreshSoc()},1],[t('dlg.cancel'),close]],null)}
  else if(b.id==='avPick')$('avFile').click();
  else if(b.id==='avDel')avSave('')});
// beim Löschen des eigenen Profils: Freundschaften und Anfragen entfernen
async function frCleanup(){if(!DB||!myVid())return;const me=myVid();for(const [c,f] of [['friend','a'],['friend','b'],['freq','toVid'],['freq','fromVid']]){try{for(const d of (await DB.collection(c).where(f,'==',me).get()).docs)await DB.collection(c).doc(d.id).delete().catch(()=>{})}catch(e){}}}
// ---- Profil eines Freundes ----
// Sterne aus fremden Daten: immer eine ganze Zahl von 0 bis 5
const stars5=v=>Math.max(0,Math.min(5,Math.round(+v)||0));
async function openFp(n){const f=SOC.list.find(x=>x.lower===n);if(!f)return;const x=SOC.data[n],dl2=$('fpDlg');
  let body='';
  if(!x||!x.fr)body=`<p class="small">${esc(t('soc.nothingYet'))}</p>`;
  else{const mine=await myFr(),B=allBadges();const pins=(x.pins||[]).map(id=>B.find(b=>b.id===id)).filter(Boolean);
    if(pins.length)body+=`<div class="pins">${pins.map(b=>`<span class="pinc"><i aria-hidden="true">${esc(b.ic)}</i>${esc(b.n)}</span>`).join('')}</div>`;
    for(const fr of liveFr()){const th=x.fr[fr.id];if(!th||!(th.keys||[]).length)continue;const d=prep(await load(`data/${fr.id}.json`)),c=await cmpFr(fr.id,mine[fr.id]||{keys:[]},th);
      const nm=id=>{const it=d._all.find(z=>z.id===id);return it?itName(d,it,fr.id):''};
      const rec=(th.recent||[]).map(nm).filter(Boolean),top=(th.top||[]).map(z=>[nm(z&&z.id),stars5(z&&z.r)]).filter(z=>z[0]);
      const diff=c.b-c.a,lead=diff>0?t('soc.ahead',{n:f.name,k:diff}):diff<0?t('soc.youAhead',{k:-diff}):t('soc.even');
      body+=`<section class="fpfr"><h4>${esc(frTitle(fr.id))}</h4>
        <div class="cbar them"><span>${esc(f.name)}</span><div class="meter"><i style="width:${c.pb}%"></i></div><b>${c.pb} %</b></div>
        <div class="cbar"><span>${esc(t('soc.you'))}</span><div class="meter"><i style="width:${c.pa}%"></i></div><b>${c.pa} %</b></div>
        <p class="small">${esc(lead)} · ${esc(t('soc.both',{n:c.both}))}</p>
        ${rec.length?`<h5>${esc(t('soc.fpRecent'))}</h5><ul class="fpl">${rec.map(z=>`<li>${esc(z)}</li>`).join('')}</ul>`:''}
        ${top.length?`<h5>${esc(t('soc.fpTop'))}</h5><ul class="fpl">${top.map(([z,r])=>`<li>${esc(z)} <span class="stars" aria-label="${r}/5">${'★'.repeat(r)}</span></li>`).join('')}</ul>`:''}
        ${c.onlyB.length?`<p class="small">${esc(t('soc.only',{n:f.name}))} ${esc(c.onlyB.slice(0,3).join(', '))}${c.onlyB.length>3?' '+esc(t('soc.more',{n:c.onlyB.length-3})):''}</p>`:''}</section>`}
    if(!body.includes('fpfr'))body+=`<p class="small">${esc(t('soc.nothingYet'))}</p>`}
  dl2.innerHTML=`<div class="dhead"><div class="fph">${avHtml(f.name,SOC.av[n],'')}<h3>${esc(f.name)}${roleBadge(n)}</h3></div><button type="button" class="dx" id="fpX" aria-label="${esc(t('dlg.close'))}">×</button></div>${body}
    <div class="row" style="margin:14px 0 0"><button class="btn r sm" data-funf="${esc(n)}">${esc(t('soc.rm'))}</button></div>`;
  $('fpX').addEventListener('click',()=>dlgClose(dl2));try{dl2.showModal()}catch(e){dl2.setAttribute('open','')}}
// ---- Jahresrückblick: wird berechnet und im Profil gespeichert; sichtbar vorerst nur für Admins ----
async function recapCalc(y){const out={y,titles:0,min:0,days:0,streak:0,top:[],fr:{},months:{}};const rated=[];let allDays=new Set();
  for(const f of liveFr()){const d=prep(await load(`data/${f.id}.json`)),k=skey(d,f.id),keys=new Set(LS.get(k,[])||[]),meta=LS.get(k+'-meta',{})||{},days=LS.get(k+'-days',[])||[];
    let n=0,m=0;for(const it of d._all){const x=meta[it.id];if(!x||!String(x.d||'').startsWith(y+'-'))continue;if(!it.keys.every(kk=>keys.has(kk)))continue;n++;m+=it.min;const mo=String(x.d).slice(5,7);out.months[mo]=(out.months[mo]||0)+1;if(x.r>0)rated.push({t:it.t[lang]||it.t.en||it.t.de,r:x.r,f:f.id})}
    days.filter(x=>String(x).startsWith(y+'-')).forEach(x=>allDays.add(x));if(n){out.fr[f.id]={n,min:Math.round(m)};out.titles+=n;out.min+=m}}
  out.min=Math.round(out.min);out.days=allDays.size;
  {const s=[...allDays].sort();let best=0,cur=0,prev=null;for(const x of s){const dt=new Date(x+'T12:00:00');cur=prev&&(dt-prev)/864e5<1.5?cur+1:1;best=Math.max(best,cur);prev=dt}out.streak=best}
  out.top=rated.sort((a,b)=>b.r-a.r).slice(0,3);const mm=Object.entries(out.months).sort((a,b)=>b[1]-a[1])[0];out.month=mm?mm[0]:null;return out}
const recapKey=()=>uKey('chrono-recap');
async function recapSave(){if(!PROF)return;const y=String(new Date().getFullYear()),all=LS.get(recapKey(),{})||{};all[y]=await recapCalc(y);LS.set(recapKey(),all);return all}
function recapCard(r,name){if(!r)return '';const mName=r.month?new Date(2024,+r.month-1,15).toLocaleDateString(U.locale,{month:'long'}):'–';const favFr=Object.entries(r.fr||{}).sort((a,b)=>b[1].min-a[1].min)[0];
  return `<div class="recap"><span class="ch">${esc(t('recap.h',{y:r.y}))}${name?' · '+esc(name):''}</span><div class="pstats"><div><b>${r.titles}</b><span>${esc(t('recap.titles'))}</span></div><div><b>${fmtH(r.min)}</b><span>${esc(t('recap.hours'))}</span></div><div><b>${r.days}</b><span>${esc(t('recap.days'))}</span></div><div><b>${r.streak}</b><span>${esc(t('recap.streak'))}</span></div></div>
    <p class="small">${esc(t('recap.month',{m:mName}))}${favFr?' · '+esc(t('recap.fav',{t:frTitle(favFr[0])})):''}</p>${(r.top||[]).length?`<p class="small">${esc(t('recap.top'))} ${r.top.map(x=>esc(x.t)+' '+'★'.repeat(x.r)).join(' · ')}</p>`:''}</div>`}
// Admin: eigene Vorschau + alle Konten (aus den gespeicherten Profilen)
async function recapAdminHtml(){const y=String(new Date().getFullYear());const mine=(await recapSave()||{})[y];let list=[];
  try{list=(await DB.collection('progress').get()).docs.map(d=>d.data()).filter(x=>x&&x.recap&&x.recap[y]).map(x=>({n:x.name||'?',r:x.recap[y]})).sort((a,b)=>(b.r.titles||0)-(a.r.titles||0))}catch(e){}
  return `<h4>${esc(t('recap.admH'))}</h4><p class="small" style="margin:0 0 8px">${esc(t('recap.admP'))}</p>${recapCard(mine,PROF.name)}
    <details class="more"><summary>${esc(t('recap.all',{n:list.length}))}</summary><ul class="ulist">${list.map(x=>`<li><b>${esc(x.n)}</b><em>${esc(t('recap.line',{n:x.r.titles||0,h:fmtH(x.r.min||0),d:x.r.days||0}))}</em></li>`).join('')||`<li>${esc(t('adm.none'))}</li>`}</ul></details>`}

// ---- Benachrichtigungen (nur in der installierten Seite außerhalb von claude.ai): Kinostarts und Serienstarts ----
const NOTIF_OK=()=>'Notification' in window&&'serviceWorker' in navigator&&location.protocol==='https:';
async function notifEvents(){const ev=[];for(const f of liveFr()){try{const d=prep(await load(`data/${f.id}.json`)),L=await loadOpt(`data/${f.id}.${lang}.json`),de=await load(`data/${f.id}.de.json`);
  for(const s of (d.soon||[])){const ds=(s.dates||{})[lang==='de'?'de':'us']||s.date,nm=((L.soon||{})[s.id]||{}).t||((de.soon||{})[s.id]||{}).t||s.id,st=s.kind==='stream';
    ev.push({id:f.id+'-'+s.id+'-'+ds,date:ds,today:t(st?'notif.todayS':'notif.today',{t:nm}),tomorrow:t(st?'notif.tomorrowS':'notif.tomorrow',{t:nm}),body:t('notif.body',{t:frTitle(f.id)})})}}catch(e){}}return ev}
async function notifSync(){if(!NOTIF_OK()||!LS.get('chrono-notify',false)||Notification.permission!=='granted')return;try{const ev=await notifEvents(),reg=await navigator.serviceWorker.ready;
  // Termine an den Service Worker; er prüft sofort (und später im Hintergrund, wo möglich) und merkt sich, was schon gemeldet wurde
  if(reg.active)reg.active.postMessage({type:'chrono-events',events:ev,check:true})}catch(e){}}
function renderNotif(){const el=$('pNotif');if(!el)return;if(!NOTIF_OK()){el.innerHTML='';return}const on=!!LS.get('chrono-notify',false)&&Notification.permission==='granted',den=Notification.permission==='denied';
  el.innerHTML=`<div class="box socbox"><h3 class="ph">${esc(t('notif.h'))}</h3><p class="small" style="margin:6px 0 10px">${esc(t('notif.p'))}</p>${den?`<p class="small">${esc(t('notif.denied'))}</p>`:`<label class="tog"><input type="checkbox" data-notif${on?' checked':''}> <span>${esc(t('notif.l'))}</span></label>`}<p class="small" style="margin:8px 0 0">${esc(t('notif.note'))} ${esc(t('notif.freqNote'))}</p></div>`}
document.addEventListener('change',async e=>{if(!e.target.matches('[data-notif]'))return;if(e.target.checked){let p='denied';try{p=await Notification.requestPermission()}catch(x){}
    if(p!=='granted'){LS.set('chrono-notify',false);renderNotif();toast2(t('notif.no'));return}LS.set('chrono-notify',true);
    try{const reg=await navigator.serviceWorker.ready;if(reg.periodicSync){try{const st=await navigator.permissions.query({name:'periodic-background-sync'});if(st.state==='granted')await reg.periodicSync.register('chrono-soon',{minInterval:12*3600*1000})}catch(x){}}}catch(x){}
    await notifSync();toast2(t('notif.onT'))}
  else{LS.set('chrono-notify',false);try{const reg=await navigator.serviceWorker.ready;if(reg.periodicSync)await reg.periodicSync.unregister('chrono-soon')}catch(x){}toast2(t('notif.offT'))}renderNotif()});
// ---- E-Mail hinterlegen + Passwort vergessen (nur Firebase-Version) ----
const maskMail=m=>{const [a,b]=String(m).split('@');return (a.length<=2?a[0]+'•':a.slice(0,2)+'•••')+'@'+b};
let MAIL_EDIT=false,MAIL_OPEN=false;
function renderMail(){const el=$('pMail');if(!el)return;const u=FBM&&PROF&&FA&&FA.currentUser;
  if(!u||gLinkedOnly()){el.innerHTML='';return}
  if(!renderMail.busy&&Date.now()-(renderMail.at||0)>15000){renderMail.busy=1;renderMail.at=Date.now();
    u.reload().then(()=>{renderMail.busy=0;if(!PROF)return;const m=pwMail();if(realMail(m)){try{localStorage.removeItem('chrono-mailpend@'+PROF.lower)}catch(e){}if(DB)DB.collection('users').doc(PROF.lower).get().then(d=>{if(d.exists&&!d.data().mail)d.ref.update({mail:true}).catch(()=>{})}).catch(()=>{})}if(page==='profil')drawMail()})
    .catch(e=>{renderMail.busy=0;const c=(e&&e.code)||'';if(PROF&&/user-token-expired|user-disabled|user-not-found|invalid-user-token/.test(c)){try{localStorage.removeItem('chrono-mailpend@'+PROF.lower)}catch(x){}logout();setTimeout(()=>{location.hash='profil';toast2(t('mail.relogin'))},50)}})}
  drawMail()}
function drawMail(){const el=$('pMail');const u=FBM&&PROF&&FA&&FA.currentUser;if(!el)return;if(!u||gLinkedOnly()){el.innerHTML='';return}
  if(el.contains(document.activeElement)&&el.querySelector('form'))return;
  const m=pwMail(),has=realMail(m),pend=LS.get('chrono-mailpend@'+PROF.lower,null);
  const form=`<form class="auth mailf" id="fMail"><label><span>${esc(t('mail.addr'))}</span><input id="mlAddr" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" required></label><label><span>${esc(t('prof.pw'))}</span><input id="mlPw" type="password" autocomplete="current-password" required></label><button class="btn p" type="submit">${esc(t('mail.send'))}</button><p class="err"></p></form>`;
  let body;
  if(pend&&pend!==m)body=`<p class="small mlst">${esc(t('mail.pending',{mail:pend}))}</p>${MAIL_EDIT?form:`<button type="button" class="btn sm" data-mailedit>${esc(t('mail.again'))}</button>`}`;
  else if(has)body=`<p class="small mlst ok">${esc(t('mail.has',{mail:maskMail(m)}))}</p>${MAIL_EDIT?form:`<button type="button" class="btn sm" data-mailedit>${esc(t('mail.change'))}</button>`}`;
  else body=`<p class="small" style="margin:6px 18px 10px">${esc(t('mail.p'))}</p>${form}`;
  el.innerHTML=`<div class="box fbbox socbox"><h3 class="ph">${esc(t('mail.h'))}${has?`<small class="mlok">✓</small>`:''}</h3>${body}</div>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-mailedit]')){MAIL_EDIT=true;drawMail();const a=$('mlAddr');if(a)a.focus()}});
async function setMail(mail,pw){mail=mail.trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)||!realMail(mail))throw t('mail.errAddr');
  const u=FA&&FA.currentUser;if(!u)throw t('prof.errNet');if(mail===pwMail())throw t('mail.errSame');
  try{await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(pwMail(),pw))}catch(e){throw fbErr(e)}
  FA.languageCode=lang;
  try{await u.verifyBeforeUpdateEmail(mail,mailBack())}catch(e){const c=(e&&e.code)||'';if(c==='auth/email-already-in-use')throw t('mail.errUsed');if(c==='auth/invalid-email')throw t('mail.errAddr');if(/operation-not-allowed|unauthorized-continue-uri|invalid-continue-uri/.test(c))throw t('mail.errCfg');throw fbErr(e)}
  LS.set('chrono-mailpend@'+PROF.lower,mail);if(DB)DB.collection('users').doc(PROF.lower).update({mail:true}).catch(()=>{})}
document.addEventListener('submit',async e=>{if(e.target.id!=='fMail')return;e.preventDefault();const f=e.target;busy(f,true);
  try{await setMail($('mlAddr').value,$('mlPw').value);MAIL_EDIT=false;if(document.activeElement)document.activeElement.blur();drawMail();toast2(t('mail.sentT'))}
  catch(x){f.querySelector('.err').textContent=typeof x==='string'?x:t('prof.errNet');f.querySelector('button[type=submit]').disabled=false}});
$('bForgot').addEventListener('click',()=>{const v=$('lName').value.trim();$('fgMail').value=v.includes('@')?v:'';$('fgErr').textContent='';$('fgOk').hidden=true;$('fFg').querySelector('button[type=submit]').disabled=false;try{$('fgDlg').showModal()}catch(e){$('fgDlg').setAttribute('open','')}setTimeout(()=>$('fgMail').focus(),50)});
$('fgX').addEventListener('click',()=>dlgClose($('fgDlg')));
$('fFg').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,b=f.querySelector('button[type=submit]'),m=$('fgMail').value.trim().toLowerCase();$('fgOk').hidden=true;
  if(!m.includes('@')||!realMail(m)){$('fgErr').textContent=t('mail.fgNoAt');return}
  busy(f,true);FA.languageCode=lang;
  try{await FA.sendPasswordResetEmail(m,mailBack())}catch(x){const c=(x&&x.code)||'';if(c!=='auth/user-not-found'){$('fgErr').textContent=c==='auth/invalid-email'?t('mail.errAddr'):c==='auth/too-many-requests'?t('prof.errMany'):t('prof.errNet');b.disabled=false;return}}
  $('fgErr').textContent='';$('fgOk').textContent=t('mail.fgOk',{mail:m});$('fgOk').hidden=false;b.disabled=false});
// ======== 11.12.2026: Neuerungen ========
// ---- Speichern-Anzeige: kurz „Gespeichert ✓“, sonst Offline-/Fehler-Hinweis ----
function syncSt(s){const el=$('syncSt');if(!el)return;clearTimeout(syncSt.t);if(!PROF||!DB){el.hidden=true;return}
  if(s==='wait'){syncSt.t=setTimeout(()=>syncSt(navigator.onLine?'slow':'off'),2500);return}
  el.className='syncst '+s;el.textContent=t('sync.'+s);el.hidden=false;if(s==='ok')syncSt.t=setTimeout(()=>{el.hidden=true},1800)}
addEventListener('offline',()=>{if(PROF&&DB)syncSt('off')});
// ---- Suche über alle Reihen (Startseite) ----
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
let SIDX=null;
async function searchIdx(){if(SIDX&&SIDX.lang===lang)return SIDX.list;const list=[];
  for(const f of liveFr()){try{const d=prep(await load(`data/${f.id}.json`)),L=await loadOpt(`data/${f.id}.${lang}.json`),de=await load(`data/${f.id}.de.json`);const seen=new Set();
    for(const it of d._all){const g=it.g;if(g&&seen.has(g))continue;if(g)seen.add(g);
      const gn=g?(((L.items||{})['_'+g]||{}).t||((de.items||{})['_'+g]||{}).t||''):'';
      const nm=gn||it.t[lang]||it.t.en||it.t.de||it.id,all=[nm,...Object.values(it.t||{}),it.jw||''].map(norm).join(' | ');
      const cast=String(((L.items||{})[it.id]||{}).m||((de.items||{})[it.id]||{}).m||'');
      list.push({fr:f.id,id:it.id,nm,k:it.k,all,cast,castN:norm(cast)})}}catch(e){}}
  SIDX={lang,list};return list}
async function doSearch(){const q=norm($('hSearch').value),el=$('hRes');if(q.length<2){el.hidden=true;el.innerHTML='';return}
  const list=await searchIdx();if(norm($('hSearch').value)!==q)return;
  const hits=list.filter(x=>x.all.includes(q)).sort((a,b)=>(norm(a.nm).startsWith(q)?0:1)-(norm(b.nm).startsWith(q)?0:1)).slice(0,8);
  const ch=list.filter(x=>!hits.includes(x)&&x.castN.includes(q)).slice(0,12),who=x=>(x.cast.split(/,\s*/).find(c=>norm(c).includes(q))||'').trim();
  const row=(x,sub)=>`<li><a href="#t-${x.fr}-${esc(x.id)}" data-sres><b>${esc(x.nm)}</b><small>${esc(frTitle(x.fr))} · ${esc(t('k.'+x.k))}${sub?' · '+esc(sub):''}</small></a></li>`;
  el.innerHTML=hits.length||ch.length?hits.map(x=>row(x)).join('')+(ch.length?`<li class="hsec">${esc(t('search.cast'))}</li>`+ch.map(x=>row(x,t('search.with',{n:who(x)}))).join(''):''):`<li class="none">${esc(t('search.none'))}</li>`;el.hidden=false}
document.addEventListener('input',e=>{if(e.target.id==='hSearch'){clearTimeout(doSearch.t);doSearch.t=setTimeout(doSearch,150)}});
document.addEventListener('click',e=>{if(e.target.closest('[data-sres]')){setTimeout(()=>{const i=$('hSearch');if(i){i.value='';$('hRes').hidden=true}},50)}});
// ---- Streamingdienste: welcher Dienst einen Titel normalerweise hat (Stand siehe data/<reihe>.json → pv) ----
const SV=[['dplus','Disney+'],['prime','Prime Video'],['netflix','Netflix'],['apple','Apple TV'],['wow','WOW'],['paramount','Paramount+']];
const svName=id=>(SV.find(x=>x[0]===id)||[,id])[1];
const mySv=()=>{const v=LS.get(uKey('chrono-sv'),null);return Array.isArray(v)?v.filter(x=>SV.some(s=>s[0]===x)):[]};
function pvOf(it,d){d=d||D;const p=d&&d.pv;if(!p||it.k==='Spiel'||it.pl==='cin')return null;if(p.m&&p.m[it.id])return p.m[it.id];if((p.x||[]).includes(it.id))return null;return p.d||null}
function svTag(it){const p=pvOf(it),my=mySv();if(!p||!my.length)return '';const ok=my.includes(p);return `<span class="tag sv ${ok?'ok':'no'}">${ok?'✓ '+esc(svName(p)):esc(t('sv.notMine'))}</span>`}
function svRow(it){const p=pvOf(it);if(!p)return '';const my=mySv(),ok=my.includes(p);
  return `<b>${esc(t('sv.usually',{s:svName(p)}))}</b>${my.length?` · <span class="svm ${ok?'ok':'no'}">${esc(t(ok?'sv.mine':'sv.notMineL'))}</span>`:''}<br>`}
function renderSv(){const el=$('svChips');if(!el)return;const my=mySv();el.innerHTML=SV.map(([id,n])=>`<button type="button" class="chipb" data-sv="${id}" aria-pressed="${my.includes(id)}">${esc(n)}</button>`).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sv]');if(!b)return;const my=mySv(),id=b.dataset.sv;const nx=my.includes(id)?my.filter(x=>x!==id):[...my,id];LS.set(uKey('chrono-sv'),nx);renderSv();push();if(page==='liste')renderList()});
// ---- Freunde: Einladungslink #f-<name> ----
const invUrl=()=>PROF?baseUrl()+'#f-'+PROF.lower:'';
async function shareInvite(){const url=invUrl();if(!url)return;const txt=t('inv.shareT',{n:PROF.name});
  if(navigator.share){try{await navigator.share({title:'Chronolog',text:txt,url});return}catch(e){if(e&&e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(url);toast2(t('inv.copied'))}catch(e){open(t('inv.h'),t('inv.p'),[[t('dlg.close'),close]],url)}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-inv],[data-invsend],[data-invno]');if(!b)return;
  if(b.dataset.inv!==undefined)shareInvite();
  else if(b.dataset.invno!==undefined){try{localStorage.removeItem('chrono-invite')}catch(x){}renderSoc()}
  else if(b.dataset.invsend){const ok=await sendReq(b.dataset.invsend);if(ok){try{localStorage.removeItem('chrono-invite')}catch(x){}}renderSoc()}});
function inviteHtml(){const n=LS.get('chrono-invite',null);if(!n)return '';
  if(PROF&&(n===PROF.lower||SOC.list.some(x=>x.lower===n)||SOC.out.some(r=>r.to===n))){try{localStorage.removeItem('chrono-invite')}catch(e){}return ''}
  if(!PROF)return `<div class="box socbox invc"><h3 class="ph">${esc(t('inv.inH'))}</h3><p class="small" style="margin:6px 0 12px">${esc(t('inv.inLogin',{n}))}</p><a class="btn p" href="#profil">${esc(t('soc.toLogin'))}</a></div>`;
  return `<div class="box socbox invc"><h3 class="ph">${esc(t('inv.inH'))}</h3><p class="small" style="margin:6px 0 12px">${esc(t('inv.inP',{n}))}</p><div class="row" style="margin:0"><button class="btn p" data-invsend="${esc(n)}">${esc(t('inv.send',{n}))}</button><button class="btn" data-invno>${esc(t('inv.no'))}</button></div></div>`}
// ---- Freunde-Aktivität und Rangliste (aus shared/<name> der Freunde) ----
async function nameOf(fid,id){try{const d=prep(await load(`data/${fid}.json`)),it=d._all.find(z=>z.id===id);if(!it)return '';return it.g&&it.s?((await groupName(fid,it.g))||itName(d,it,fid)):itName(d,it,fid)}catch(e){return ''}}
const ago=ts=>{const d=Math.floor((Date.now()-ts)/864e5);return d<=0?t('ago.today'):d===1?t('ago.y'):d<7?t('ago.d',{n:d}):new Date(ts).toLocaleDateString(U.locale,{day:'numeric',month:'short'})};
async function actHtml(){const ev=[];for(const f of SOC.list){const x=SOC.data[f.lower];if(!x||!x.fr)continue;
    for(const fr of liveFr()){const th=x.fr[fr.id];for(const a of ((th&&th.act)||[]))if(a&&+a.ts)ev.push({f,fid:fr.id,id:String(a.id),ts:+a.ts,r:stars5(a.r)})}}
  const cut=Date.now()-30*864e5,top=ev.filter(e=>e.ts>cut).sort((a,b)=>b.ts-a.ts).slice(0,12);if(!top.length)return `<p class="small" style="margin:6px 0 0">${esc(t('act2.none'))}</p>`;
  const rows=await Promise.all(top.map(async e=>{const nm=await nameOf(e.fid,e.id);if(!nm)return '';return `<li>${avHtml(e.f.name,SOC.av[e.f.lower],'xs')}<span class="actt">${esc(t('act2.line',{n:'\u0001',t:'\u0002'})).replace('\u0001',`<b>${esc(e.f.name)}</b>`).replace('\u0002',`<a href="#t-${e.fid}-${esc(e.id)}">${esc(nm)}</a>`)}${e.r?` <span class="stars" aria-label="${e.r}/5">${'★'.repeat(e.r)}</span>`:''}<small>${esc(frTitle(e.fid))} · ${esc(ago(e.ts))}</small></span></li>`}));
  return `<ul class="frnews">${rows.join('')}</ul>`}
let RANK_FR=null;
const allDaysOf=fr=>{const s=new Set();Object.values(fr||{}).forEach(x=>(x.days||[]).forEach(d=>s.add(d)));return [...s]};
async function rankHtml(){const mine=await myFr(),frs=liveFr().filter(f=>(mine[f.id]&&mine[f.id].keys.length)||SOC.list.some(p=>{const x=SOC.data[p.lower];return x&&x.fr&&x.fr[f.id]&&(x.fr[f.id].keys||[]).length}));
  if(!frs.length)return `<p class="small" style="margin:6px 0 0">${esc(t('rank.none'))}</p>`;if(!frs.some(f=>f.id===RANK_FR))RANK_FR=frs.some(f=>f.id===getActive())?getActive():frs[0].id;
  const rows=[{name:t('soc.you'),me:true,av:myAv(),p:0,strk:streak(allDaysOf(mine))}];
  for(const p of SOC.list){const x=SOC.data[p.lower];rows.push({name:p.name,av:SOC.av[p.lower],p:0,strk:x&&+x.strk||0,th:x&&x.fr&&x.fr[RANK_FR]})}
  for(const r of rows){const c=await cmpFr(RANK_FR,mine[RANK_FR]||{keys:[]},r.me?mine[RANK_FR]:(r.th||{keys:[]}));r.p=r.me?c.pa:c.pb;r.n=r.me?c.a:c.b;r.of=c.n}
  rows.sort((a,b)=>b.p-a.p||b.strk-a.strk);const med=['🥇','🥈','🥉'];
  return `${frs.length>1?`<div class="seg rkseg" role="group">${frs.map(f=>`<button type="button" data-rank="${f.id}" aria-pressed="${f.id===RANK_FR}">${esc(frTitle(f.id))}</button>`).join('')}</div>`:''}
    <ol class="rankl">${rows.map((r,i)=>`<li class="${r.me?'me':''}"><span class="rk">${med[i]||(i+1)+'.'}</span>${avHtml(r.name,r.av,'xs')}<b>${esc(r.name)}</b><div class="meter"><i style="width:${r.p}%"></i></div><em>${r.p} %</em>${r.strk>=2?`<small title="${esc(t('rank.strk'))}">🔥${r.strk}</small>`:''}</li>`).join('')}</ol>
    <p class="small" style="margin:8px 0 0">${esc(t('rank.note'))}</p>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rank]');if(!b)return;RANK_FR=b.dataset.rank;renderSoc()});
// ---- Was deine Freunde zu einem Titel sagen (Infos) ----
function friendsRow(it){if(!SOC.list.length||!frId)return '';const rs=[],seen=[];
  for(const p of SOC.list){const th=((SOC.data[p.lower]||{}).fr||{})[frId];if(!th)continue;const r=+((th.rt||{})[it.id]||0),ks=new Set(th.keys||[]);
    if(r>0)rs.push([p.name,r]);if(it.keys.every(k=>ks.has(k)))seen.push(p.name)}
  if(!rs.length&&!seen.length)return '';const avg=rs.length?(rs.reduce((a,x)=>a+x[1],0)/rs.length).toLocaleString(U.locale,{maximumFractionDigits:1}):'';
  const lst=a=>a.slice(0,4).join(', ')+(a.length>4?' '+t('soc.more',{n:a.length-4}):'');
  return [avg?`<b>★ ${esc(avg)}</b> (${esc(rs.slice(0,4).map(([n,r])=>n+' '+r).join(', '))})`:'',seen.length?esc(t('frr.seen',{n:lst(seen)})):''].filter(Boolean).join('<br>')}
// ---- Eigene Notiz pro Titel (nur für dich, wird im Profil gespeichert) ----
function noteHtml(it){const m=META[it.id]||{};return `<label class="note"><span>📝 ${esc(t('note.l'))}</span><textarea data-note="${it.id}" maxlength="300" rows="2" placeholder="${esc(t('note.ph'))}">${esc(m.n||'')}</textarea></label>`}
document.addEventListener('input',e=>{const a=e.target.closest('[data-note]');if(!a)return;clearTimeout(a._t);a._t=setTimeout(()=>{const id=a.dataset.note,v=a.value.trim().slice(0,300),m={...(META[id]||{})};if(v)m.n=v;else delete m.n;META[id]=m;save();
  const card=$('i-'+id),tg=card&&card.querySelector('.meta .nt');if(card){if(v&&!tg){const s=document.createElement('span');s.className='tag nt';s.title=t('note.l');s.textContent='📝';card.querySelector('.meta').append(s)}else if(!v&&tg)tg.remove()}},600)});
// ---- Jahresrückblick: vom 20.12. bis Ende Januar für alle sichtbar ----
const recapYear=()=>{const n=new Date(),m=n.getMonth(),d=n.getDate();return m===11&&d>=20?n.getFullYear():m===0?n.getFullYear()-1:null};
async function renderRecapPub(){const el=$('pRecap');if(!el)return;const y=recapYear();if(!PROF||!y){el.innerHTML='';return}
  let all=LS.get(recapKey(),{})||{};if(y===new Date().getFullYear())all=(await recapSave())||all;const r=all[String(y)];
  el.innerHTML=r&&r.titles?`<div class="box recapbox">${recapCard(r)}<button type="button" class="btn p" data-recapimg>📸 ${esc(t('recap.share'))}</button></div>`:''}
// ---- Impressum und Datenschutz (Angaben in impressum.js) ----
function renderLegal(){const I=window.IMPRESSUM,ok=I&&I.name&&I.addr;const d=$('impD');if(d){d.hidden=!ok;if(ok)$('impB').innerHTML=`<p>${esc(t('imp.p'))}</p><p><b>${esc(I.name)}</b><br>${esc(I.addr).replace(/\n/g,'<br>')}${I.mail?`<br>${esc(t('imp.mail'))}: <a href="mailto:${esc(I.mail)}">${esc(I.mail)}</a>`:''}</p>`}
  const pb=$('privB');if(!pb||!FBM)return;const resp=ok?`${I.name}, ${String(I.addr).replace(/\n/g,', ')}${I.mail?', '+I.mail:''}`:t('priv.respNone');
  pb.innerHTML=['p1','p2','p3','p4','p5','p6'].map(k=>`<p>${esc(t('priv.'+k,{resp}))}</p>`).join('')}
// ======== 11.12.2026 (2): Profilbilder, Merkliste, Countdown, Rückblick-Bild, Anfragen-Hinweis, Namen ändern ========
// ---- Profilbilder: Chronolog-Logo in Farben (Standard nach Name) und Specials ----
const AV_COL=[['red','#e3262f'],['orange','#f26b1d'],['amber','#e8a317'],['green','#2e9e5b'],['teal','#14a3a3'],['blue','#2f6fd3'],['indigo','#4b47c9'],['purple','#8a3fd1'],['pink','#e0428f'],['graphite','#3b3b42']];
const AV_SP=[['pride',['#e40303','#ff8c00','#ffed00','#008026','#004dff','#750787']],['trans',['#5bcefa','#f5a9b8','#ffffff','#f5a9b8','#5bcefa']]];
// Profilbilder, die man erst mit einer Schau-Serie freischaltet: [id, Tage, Farbverlauf, Zeichen]
const AV_ST=[];
// Profilbilder für komplett geschaute Reihen: [id, Reihe, Farbverlauf, Zeichen]
const AV_FR=[];
const frDone=f=>{const st=FRS[f];return !!(st&&st.b>0&&st.a>=st.b)};
const avUnlocked=id=>{const x=AV_ST.find(a=>a[0]===id);if(x)return bestStreak()>=x[1];const y=AV_FR.find(a=>a[0]===id);if(y)return frDone(y[1]);return true};
const avLockText=id=>{const x=AV_ST.find(a=>a[0]===id);if(x)return t('av.lockedT',{n:x[1],t:t('av.st.'+id)});const y=AV_FR.find(a=>a[0]===id);return y?t('av.lockedF',{t:t('av.fr.'+id),f:frTitle(y[1])}):''};
const avHash=s=>{let h=0;for(const c of String(s||''))h=(h*31+c.charCodeAt(0))>>>0;return h};
let AVN=0;
function avSvg(id){const col=AV_COL.find(x=>x[0]===id),stx=AV_ST.find(x=>x[0]===id)||AV_FR.find(x=>x[0]===id),sp=stx?[id,'g:'+stx[2]]:AV_SP.find(x=>x[0]===id);let bg='',defs='';const u='g'+(++AVN);
  if(col)bg=`<rect width="64" height="64" fill="${col[1]}"/>`;
  else if(sp&&typeof sp[1]==='string'){const c=sp[1].slice(2).split(',');defs=`<defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1">${c.map((x,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${x}"/>`).join('')}</linearGradient></defs>`;bg=`<rect width="64" height="64" fill="url(#${u})"/>`}
  else if(sp){const h=64/sp[1].length;bg=sp[1].map((x,i)=>`<rect y="${(i*h).toFixed(2)}" width="64" height="${(h+.5).toFixed(2)}" fill="${x}"/>`).join('')}
  else bg=`<rect width="64" height="64" fill="#e3262f"/>`;
  return `<svg class="avs" viewBox="0 0 64 64" aria-hidden="true">${defs}${bg}<g transform="translate(4.8 4.8) scale(1.7)"><rect x="2" y="7" width="28" height="18" rx="3" fill="rgba(0,0,0,.34)"/><rect x="5" y="10" width="5" height="12" rx="1" fill="#fff"/><rect x="12" y="10" width="5" height="12" rx="1" fill="#fff"/><rect x="19" y="10" width="5" height="12" rx="1" fill="#fff" opacity=".45"/><path d="M19.5 16.5l2.3 2.3 4.6-5.3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>${stx?`<text x="32" y="60" font-size="15" text-anchor="middle">${stx[3]}</text>`:''}</svg>`}
// Neues Konto: zufällige Logo-Farbe als Profilbild
function avRandom(){if(!DB||!PROF)return;const id=AV_COL[Math.floor(Math.random()*AV_COL.length)][0],v='preset:'+id;LS.set(uKey('chrono-av'),v);DB.collection('users').doc(PROF.lower).update({av:v}).catch(()=>{});refreshProfileBits()}
const avDefault=name=>AV_COL[avHash(String(name||'').toLowerCase())%AV_COL.length][0];
function avInner(name,av){if(av&&av.startsWith('data:'))return `<img src="${av}" alt="">`;if(av&&av.startsWith('preset:'))return avSvg(av.slice(7));return avSvg(avDefault(name))}
function openAvDlg(step){const d=$('avDlg'),cur=myAv();
  const head=h=>`<div class="dhead"><h3>${esc(h)}</h3><button type="button" class="dx" data-avx aria-label="${esc(t('dlg.close'))}">×</button></div>`;
  if(step!=='presets'){
    d.innerHTML=`${head(t('av.pickH'))}<div class="avchoice"><button type="button" class="avch" id="avPick"><span aria-hidden="true">📷</span><b>${esc(t('av.own'))}</b><small>${esc(t('av.ownP'))}</small></button><button type="button" class="avch" data-avstep="presets"><span class="av">${avSvg('red')}</span><b>${esc(t('av.preset'))}</b><small>${esc(t('av.presetP'))}</small></button></div>`}
  else{const all=[...AV_COL.map(x=>x[0]),...AV_SP.map(x=>x[0]),...AV_ST.map(x=>x[0]),...AV_FR.filter(x=>liveFr().some(f=>f.id===x[1])).map(x=>x[0])];
    const lab=id=>AV_FR.some(x=>x[0]===id)?t('av.fr.'+id):AV_ST.some(x=>x[0]===id)?t('av.st.'+id):AV_SP.some(x=>x[0]===id)?t('av.s.'+id):t('av.c.'+id);
    d.innerHTML=`${head(t('av.preset'))}<div class="avgrid">${all.map(id=>{const ok=avUnlocked(id);return `<button type="button" class="avopt${cur==='preset:'+id?' on':''}${ok?'':' locked'}" data-avp="${id}" aria-label="${esc(ok?lab(id):t('av.locked'))}" title="${esc(ok?lab(id):t('av.locked'))}"><span class="av">${avSvg(id)}${ok?'':'<i class="lk" aria-hidden="true">🔒</i>'}</span></button>`}).join('')}</div>
      <p class="avinfo" id="avInfo" role="status" aria-live="polite" hidden></p>
      <div class="row" style="margin:14px 0 0"><button type="button" class="btn" data-avstep="start">← ${esc(t('av.back'))}</button></div>`}
  if(!d.open){try{d.showModal()}catch(e){d.setAttribute('open','')}}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-avstep]');if(b)openAvDlg(b.dataset.avstep)});
document.addEventListener('click',async e=>{if(e.target.closest('[data-avx]')){dlgClose($('avDlg'));return}
  const p=e.target.closest('[data-avp]');if(p){if(!avUnlocked(p.dataset.avp)){const i=$('avInfo');if(i){i.textContent=avLockText(p.dataset.avp);i.hidden=false}return}dlgClose($('avDlg'));await avSave('preset:'+p.dataset.avp);return}
  if(e.target.closest('#avOpen'))openAvDlg();
  if(e.target.closest('#avDlg #avPick,#avDlg #avDel'))dlgClose($('avDlg'))},true);
// ---- Countdown zum nächsten Start (Startseite) ----
function cdHtml(){const td=new Date();td.setHours(0,0,0,0);let best=null;
  for(const f of liveFr()){const st=FRS[f.id];if(!st)continue;for(const s of (st.d.soon||[])){const ds=(s.dates||{})[lang==='de'?'de':'us']||(s.dates||{}).de||s.date;if(!ds)continue;const [y,m,d]=ds.split('-').map(Number),n=Math.round((new Date(y,m-1,d)-td)/864e5);if(n<0)continue;
    if(!best||n<best.n)best={n,f:f.id,s,nm:(st.lx.soon||{})[s.id]?.t||(st.lde.soon||{})[s.id]?.t||s.id}}}
  if(!best)return '';const w=best.n===0?t('cd.today'):best.n===1?t('cd.tomorrow'):t('cd.in',{n:best.n});
  return `<button type="button" class="cdown" data-fr="${best.f}"><span class="cdi" aria-hidden="true">${best.s.kind==='stream'?'📺':'🍿'}</span><span class="cdt"><small>${esc(t(best.s.kind==='stream'?'cd.stream':'cd.cin'))} · ${esc(frTitle(best.f))}</small><b>${esc(best.nm)}</b></span><em>${esc(w)}</em></button>`}
// ---- Merkliste „Später schauen“ ----
const wlOn=id=>!!(META[id]||{}).w;
function wlBtn(it){const on=wlOn(it.id);return `<button type="button" class="btn sm wlb${on?' on':''}" data-wl="${it.id}" aria-pressed="${on}">🔖 ${esc(t(on?'wl.on':'wl.add'))}</button>`}
function renderWl(){const el=$('wlBox');if(!el||!ALL)return;const its=ALL.filter(it=>wlOn(it.id)&&frac(it)<1);if(!its.length){el.innerHTML='';return}
  el.innerHTML=`<div class="box wlbox"><h3 class="ph">🔖 ${esc(t('wl.h'))} <small class="bcnt">${its.length}</small></h3><ul class="wll">${its.map(it=>`<li><button type="button" class="lnk" data-wlgo="${it.id}">${esc(head(it).t)}</button><small>${esc(t('k.'+it.k))} · ${fmt(left(it)||it.min)}${inScope(it)?'':' · '+esc(t('wl.out'))}</small><span class="row" style="margin:0"><button type="button" class="btn sm" data-wldone="${it.id}">${esc(t('wl.done'))}</button><button type="button" class="dx sm" data-wl="${it.id}" aria-label="${esc(t('wl.rm'))}">×</button></span></li>`).join('')}</ul></div>`}
document.addEventListener('click',e=>{const a=e.target.closest('[data-wl],[data-wldone],[data-wlgo]');if(!a)return;
  if(a.dataset.wl){const id=a.dataset.wl,m={...(META[id]||{})};if(m.w)delete m.w;else m.w=1;META[id]=m;save();toast2(t(m.w?'wl.addedT':'wl.rmT'));updItem(id);if(page==='start')renderWl();return}
  if(a.dataset.wldone){const it=ALL.find(x=>x.id===a.dataset.wldone);if(!it)return;change(()=>{it.keys.forEach(k=>S.add(k));touch([it.id])},t('toast.marked',{t:head(it).t}));renderWl();renderStart();return}
  if(a.dataset.wlgo){const it=ALL.find(x=>x.id===a.dataset.wlgo);if(!it)return;if(inScope(it))go(it.id);else toast2(t('wl.outT'))}});
// ---- Jahresrückblick als Bild (Hochformat für Storys) ----
async function recapImg(r){const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const F1='600 {s}px Oswald, Impact, "Arial Narrow", sans-serif',F2='{s}px "Source Sans 3", system-ui, sans-serif',red='#e3262f';
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#1a0b10');g.addColorStop(.55,'#141416');g.addColorStop(1,'#2a0c12');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='rgba(227,38,47,.18)';x.beginPath();x.arc(W-120,260,320,0,7);x.fill();
  x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.roundRect(90,120,96,68,12);x.fill();[[102,red],[129,red],[156,'rgba(255,255,255,.35)']].forEach(([px,col])=>{x.fillStyle=col;x.beginPath();x.roundRect(px,132,20,44,3);x.fill()});
  x.fillStyle='#f4f4f5';x.font=F1.replace('{s}',56);x.textBaseline='middle';x.fillText('Chronolog',210,155);
  x.textBaseline='alphabetic';x.fillStyle='#bdbdc3';x.font=F2.replace('{s}',44);x.fillText(PROF?PROF.name:'',96,330);
  x.fillStyle='#f4f4f5';x.font=F1.replace('{s}',120);x.fillText(t('recap.h',{y:r.y}),90,470);
  const box=(y,big,lab,col)=>{x.fillStyle='rgba(255,255,255,.07)';x.beginPath();x.roundRect(90,y,W-180,210,28);x.fill();x.fillStyle=col||'#f4f4f5';x.font=F1.replace('{s}',120);x.fillText(big,130,y+140);x.fillStyle='#bdbdc3';x.font=F2.replace('{s}',40);x.fillText(lab,130,y+188)};
  x.font=F1.replace('{s}',120);
  box(560,String(r.titles),t('recap.titles'),red);box(800,fmtH(r.min),t('recap.hours'));
  x.fillStyle='rgba(255,255,255,.07)';x.beginPath();x.roundRect(90,1040,(W-200)/2,210,28);x.fill();x.beginPath();x.roundRect(110+(W-200)/2,1040,(W-200)/2,210,28);x.fill();
  x.fillStyle='#f4f4f5';x.font=F1.replace('{s}',100);x.fillText(String(r.days),130,1170);x.fillText(String(r.streak),150+(W-200)/2,1170);
  x.fillStyle='#bdbdc3';x.font=F2.replace('{s}',36);x.fillText(t('recap.days'),130,1220);x.fillText(t('recap.streakS'),150+(W-200)/2,1220);
  let y=1340;const mName=r.month?new Date(2024,+r.month-1,15).toLocaleDateString(U.locale,{month:'long'}):'';
  if(mName){x.fillStyle='#bdbdc3';x.font=F2.replace('{s}',40);x.fillText(t('recap.month',{m:mName}),96,y);y+=70}
  if((r.top||[]).length){x.fillStyle='#f4f4f5';x.font=F1.replace('{s}',52);x.fillText(t('recap.top'),96,y+20);y+=90;
    x.font=F2.replace('{s}',40);for(const it of r.top.slice(0,3)){let s=it.t;while(x.measureText(s).width>W-360&&s.length>4)s=s.slice(0,-2);if(s!==it.t)s+='…';x.fillStyle='#f4f4f5';x.fillText(s,96,y);x.fillStyle='#f1b31c';x.fillText('★'.repeat(it.r),W-96-x.measureText('★★★★★').width,y);y+=64}}
  x.fillStyle='#8a8a92';x.font=F2.replace('{s}',32);x.fillText('azlukas.github.io/Chronolog',96,H-110);
  const url=c.toDataURL('image/png');$('shareDlg').querySelector('h3').textContent=t('recap.shareH');$('shareImg').src=url;$('shareImg').alt=t('recap.h',{y:r.y});$('shareMsg').textContent='';shareImg.name='chronolog-'+r.y+'.png';
  shareImg.blob=await new Promise(res=>c.toBlob(res,'image/png'));$('shareSave').hidden=false;try{$('shareDlg').showModal()}catch(e){$('shareDlg').setAttribute('open','')}}
// ---- Jahresrückblick als Story (1.1): Karte auf der Startseite, Fenster zum Durchtippen ----
async function wrapData(){if(!PROF)return null;const y=recapYear();if(!y)return null;let all=LS.get(recapKey(),{})||{};
  if(y===new Date().getFullYear())all=(await recapSave())||all;const r=all[String(y)];return r&&r.titles?r:null}
async function renderWrapBox(){const el=$('wrapBox');if(!el)return;const r=await wrapData();
  el.innerHTML=r?`<button type="button" class="wrapcard" data-wrap><span class="wc-y">${esc(r.y)}</span><span class="wc-t"><b>${esc(t('wrap.home',{y:r.y}))}</b><small>${esc(t('wrap.sub'))}</small></span><span class="wc-go" aria-hidden="true">▶</span></button>`:''}
let WRAP=null;
function wrapSlides(r){const mName=r.month?new Date(2024,+r.month-1,15).toLocaleDateString(U.locale,{month:'long'}):null;
  const favFr=Object.entries(r.fr||{}).sort((a,b)=>b[1].min-a[1].min)[0];const S=[];
  S.push(`<p class="wk">Chronolog</p><h2 class="wbig">${esc(t('recap.h',{y:r.y}))}</h2><p class="wsub">${esc(t('wrap.tap'))}</p>`);
  S.push(`<p class="wk">${esc(t('wrap.k1'))}</p><div class="wnum">${r.titles}</div><p class="wsub">${esc(t('recap.titles'))}</p>`);
  S.push(`<p class="wk">${esc(t('wrap.k2'))}</p><div class="wnum">${esc(fmtH(r.min))}</div><p class="wsub">${esc(t('wrap.days',{n:r.days}))}</p>`);
  if(favFr)S.push(`<p class="wk">${esc(t('wrap.k3'))}</p><h2 class="wbig">${esc(frTitle(favFr[0]))}</h2><p class="wsub">${esc(t('wrap.fav',{n:favFr[1].n,h:fmtH(favFr[1].min)}))}</p>`);
  if(mName||r.streak>1)S.push(`<p class="wk">${esc(t('wrap.k4'))}</p>${mName?`<h2 class="wbig">${esc(mName)}</h2>`:''}${r.streak>1?`<p class="wsub">🔥 ${esc(t('wrap.streak',{n:r.streak}))}</p>`:''}`);
  if((r.top||[]).length)S.push(`<p class="wk">${esc(t('recap.top'))}</p><ol class="wtop">${r.top.map(x=>`<li><b>${esc(x.t)}</b><span>${'★'.repeat(x.r)}</span></li>`).join('')}</ol>`);
  S.push(`<p class="wk">${esc(t('wrap.k5'))}</p><h2 class="wbig">${esc(t('wrap.end',{y:+r.y+1}))}</h2><button type="button" class="btn p" data-recapimg>📸 ${esc(t('recap.share'))}</button>`);
  return S}
function wrapShow(i){if(!WRAP)return;const d=$('wrapDlg'),n=WRAP.s.length;WRAP.i=Math.max(0,Math.min(n-1,i));
  d.querySelector('.wbars').innerHTML=WRAP.s.map((_,k)=>`<i class="${k<WRAP.i?'on':k===WRAP.i?'cur':''}"></i>`).join('');
  const b=d.querySelector('.wbody');b.innerHTML=`<div class="wslide">${WRAP.s[WRAP.i]}</div>`;
  clearTimeout(WRAP.tm);if(WRAP.i<n-1&&!matchMedia('(prefers-reduced-motion: reduce)').matches)WRAP.tm=setTimeout(()=>wrapShow(WRAP.i+1),5200)}
async function openWrap(){const r=await wrapData();if(!r)return;WRAP={s:wrapSlides(r),i:0,tm:0};const d=$('wrapDlg');
  d.innerHTML=`<div class="wbars"></div><button type="button" class="dx wx" aria-label="${esc(t('dlg.close'))}">×</button><div class="wbody" aria-live="polite"></div><button type="button" class="wnav wprev" aria-label="←"></button><button type="button" class="wnav wnext" aria-label="→"></button>`;
  try{d.showModal()}catch(e){d.setAttribute('open','')}wrapShow(0)}
document.addEventListener('click',e=>{if(e.target.closest('[data-wrap]')){openWrap();return}
  const d=e.target.closest('#wrapDlg');if(!d||!WRAP)return;
  if(e.target.closest('.wx')){clearTimeout(WRAP.tm);dlgClose(d);return}
  if(e.target.closest('[data-recapimg]')){clearTimeout(WRAP.tm);return}
  if(e.target.closest('.wprev'))wrapShow(WRAP.i-1);else if(e.target.closest('.wnext'))wrapShow(WRAP.i+1)});
document.addEventListener('keydown',e=>{if(!WRAP||!$('wrapDlg').open)return;if(e.key==='ArrowRight')wrapShow(WRAP.i+1);else if(e.key==='ArrowLeft')wrapShow(WRAP.i-1)});
$('wrapDlg').addEventListener('close',()=>{if(WRAP)clearTimeout(WRAP.tm)});

// ---- Als App installieren (1.1) ----
let INST=null;
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();INST=e;renderInstall()});
addEventListener('appinstalled',()=>{INST=null;renderInstall()});
function renderInstall(){const el=$('instBox');if(!el)return;
  if(isStandalone()||LS.get('chrono-inst-x',false)||!(INST||isIOS())){el.innerHTML='';return}
  el.innerHTML=`<div class="instc"><span class="ic" aria-hidden="true">📲</span><div><b>${esc(t('inst.h'))}</b><small>${esc(t('inst.p'))}</small></div><button type="button" class="btn sm p" data-inst>${esc(t('inst.btn'))}</button><button type="button" class="lx" data-instx aria-label="${esc(t('dlg.close'))}">×</button></div>`}
document.addEventListener('click',async e=>{
  if(e.target.closest('[data-instx]')){LS.set('chrono-inst-x',true);renderInstall();return}
  if(!e.target.closest('[data-inst]'))return;
  if(INST){INST.prompt();try{await INST.userChoice}catch(x){}INST=null;renderInstall();return}
  open(t('inst.iosT'),t('inst.iosP'),[t('dlg.ok'),()=>{},0])});

document.addEventListener('click',e=>{if(!e.target.closest('[data-recapimg]'))return;const y=recapYear(),r=(LS.get(recapKey(),{})||{})[String(y)];if(r)recapImg(r)});
// Bild speichern/teilen außerhalb von claude.ai: Teilen-Menü (Handy) oder Download
async function saveShareBlob(){const b=shareImg.blob;if(!b)return;const name=shareImg.name||('chronolog-'+frId+'.png');
  try{const f=new File([b],name,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Chronolog'});return}}catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);$('shareMsg').textContent=t('share.saved')}
// ---- Hinweis bei neuen Freundschaftsanfragen (installierte App, solange sie offen ist oder im Hintergrund läuft) ----
async function notifFreq(){if(!PROF)return;const k=uKey('chrono-freqseen'),seen=LS.get(k,null),ids=SOC.inc.map(r=>r.id);LS.set(k,ids);
  if(seen===null||!NOTIF_OK()||!LS.get('chrono-notify',false)||Notification.permission!=='granted')return;const nw=SOC.inc.filter(r=>!seen.includes(r.id));if(!nw.length)return;
  try{const reg=await navigator.serviceWorker.ready;for(const r of nw)await reg.showNotification(t('notif.freq',{n:r.fromName||r.from}),{body:t('notif.freqB'),icon:'icon-192.png',badge:'icon-192.png',tag:'freq-'+r.id,data:{url:'./#freunde'}})}catch(e){}}
setInterval(()=>{if(PROF&&DB&&LS.get('chrono-notify',false))loadFriends()},180000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&PROF&&DB&&Date.now()-(loadFriends.at||0)>60000)loadFriends()});
// ---- Benutzernamen ändern ----
function renderRen(){const el=$('pRen');if(!el)return;if(!FBM||!PROF||!DB){el.innerHTML='';return}
  if(el.contains(document.activeElement))return;
  el.innerHTML=`<details class="box fbbox socbox"><summary><span class="ph">${esc(t('ren.h'))}</span></summary>${isAdmin()?`<p class="small">${esc(t('ren.noAdmin'))}</p>`:`<p class="small" style="margin:6px 18px 10px">${esc(t('ren.p'))}</p><form class="auth renf" id="fRen"><label><span>${esc(t('ren.new'))}</span><input id="renName" maxlength="20" autocapitalize="none" autocomplete="off" required value="${esc(PROF.name)}"></label><button class="btn p" type="submit">${esc(t('ren.btn'))}</button><p class="err"></p></form>`}</details>`}
async function renameMe(nm){nm=String(nm||'').trim();const nl=nm.toLowerCase(),old=PROF.lower;
  if(!/^[A-Za-z0-9_\-]{3,20}$/.test(nm))throw t('prof.errName');if(isAdmin())throw t('ren.noAdmin');
  const cur=DB.collection('users').doc(old),od=(await cur.get()).data()||{};
  if(nl===old){if(nm!==od.name){await cur.update({name:nm});PROF.name=nm;LS.set('mcu-prof',PROF)}return}
  const nref=DB.collection('users').doc(nl);let ex=null;try{ex=await nref.get()}catch(e){}if(ex&&ex.exists)throw t('prof.errTaken');
  const nd={name:nm,uid:od.uid,vid:od.vid||od.uid,created:od.created||Date.now(),prev:old};if(od.mail)nd.mail=true;if(od.av)nd.av=od.av;
  const pe=((FA.currentUser&&(FA.currentUser.providerData||[]).find(p=>p.providerId==='password'))||{}).email||'',am=/@users\.chronolog\.app$/i.test(pe)?pe.split('@')[0].toLowerCase():null;if(am&&am!==nl)nd.am=am;
  const b=DB.batch();b.set(nref,nd);b.delete(cur);try{await b.commit()}catch(e){throw t('prof.errTaken')}
  try{await DB.collection('shared').doc(old).delete()}catch(e){}
  if(LS.get('chrono-pub@'+old,false)){try{await DB.collection('public').doc(old).delete()}catch(e){}}
  try{const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.endsWith('@'+old))ks.push(k)}for(const k of ks){localStorage.setItem(k.slice(0,-old.length)+nl,localStorage.getItem(k));localStorage.removeItem(k)}}catch(e){}
  PROF.name=nm;PROF.lower=nl;LS.set('mcu-prof',PROF);push();pushShared()}
document.addEventListener('submit',async e=>{if(e.target.id!=='fRen')return;e.preventDefault();const f=e.target;busy(f,true);
  try{await renameMe($('renName').value);f.querySelector('.err').textContent='';document.activeElement&&document.activeElement.blur();refreshProfileBits();renderProfile();toast2(t('ren.done',{n:PROF.name}))}
  catch(x){f.querySelector('.err').textContent=typeof x==='string'?x:t('prof.errNet')}f.querySelector('button[type=submit]').disabled=false});
// ======== 11.12.2026 (3): Fehler-Protokoll, Fehler melden, Community-Bewertung, Kalender-Plan ========
// Datei speichern: auf dem Handy über das Teilen-Menü, sonst als Download
async function saveFile(name,data,type){const b=data instanceof Blob?data:new Blob([data],{type});
  try{const f=new File([b],name,{type});if(navigator.canShare&&navigator.canShare({files:[f]})&&/Android|iPhone|iPad/i.test(navigator.userAgent)){await navigator.share({files:[f],title:'Chronolog'});return true}}catch(e){if(e&&e.name==='AbortError')return false}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);return true}
// ---- Fehler-Protokoll: Abstürze landen bei den Admins (höchstens 5 pro Besuch) ----
const ERRQ={n:0,seen:{}};
function logErr(msg,src,line){try{if(!FBM||!DB||ERRQ.n>=5)return;const m=String(msg||'').slice(0,300);if(!m||/ResizeObserver|^Script error/.test(m))return;const k=m+'|'+line;if(ERRQ.seen[k])return;ERRQ.seen[k]=1;ERRQ.n++;
  DB.collection('errors').add({m,src:String(src||'').replace(location.origin,'').slice(0,120),line:+line||0,page:location.hash.slice(0,40),ua:navigator.userAgent.slice(0,160),u:PROF?PROF.lower:'',ts:Date.now()}).catch(()=>{})}catch(e){}}
addEventListener('error',e=>logErr(e.message,e.filename,e.lineno));
addEventListener('unhandledrejection',e=>{const r=e.reason;logErr('Promise: '+((r&&(r.message||r.code))||r),'',0)});
async function errHtml(){let list=[];try{list=(await DB.collection('errors').get()).docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.ts||0)-(a.ts||0))}catch(e){}
  const dev=ua=>/iPhone|iPad/.test(ua)?'iPhone/iPad':/Android/.test(ua)?'Android':/Mac/.test(ua)?'Mac':/Windows/.test(ua)?'Windows':'?';
  const br=ua=>/Edg\//.test(ua)?'Edge':/CriOS|Chrome\//.test(ua)?'Chrome':/FxiOS|Firefox\//.test(ua)?'Firefox':/Safari\//.test(ua)?'Safari':'';
  return `<h4>${esc(t('err.h'))} <span class="cnt">${list.length}</span></h4><p class="small" style="margin:0 0 6px">${esc(t('err.p'))}</p>${list.length?`<ul class="errl">${list.slice(0,30).map(x=>`<li><b>${esc(x.m)}</b><small>${esc(fbTime(x.ts||0))} · ${esc(dev(x.ua||''))} ${esc(br(x.ua||''))}${x.page?' · '+esc(x.page):''}${x.u?' · '+esc(x.u):''}${x.line?' · '+esc(t('err.line',{n:x.line})):''}</small></li>`).join('')}</ul><div class="row" style="margin:6px 0 0"><button class="btn r" data-adm="errClear">${esc(t('err.clear'))}</button></div>`:`<p class="small">${esc(t('err.none'))}</p>`}`}
// ---- „Fehler melden“ bei einem Titel: öffnet den Vorschläge-Chat mit vorbereitetem Text ----
document.addEventListener('click',e=>{const b=e.target.closest('[data-report]');if(!b)return;const it=ALL&&ALL.find(x=>x.id===b.dataset.report);if(!it)return;
  if(!PROF){toast2(t('rep.login'));location.hash='profil';return}
  const txt=t('rep.pre',{t:head(it).t,f:frTitle(frId)});PTAB='chat';location.hash='profil';let n=0;
  const fill=()=>{const a=$('fbText');if(a){if(!a.value)a.value=txt;a.focus();a.setSelectionRange(a.value.length,a.value.length);a.scrollIntoView({block:'center'})}else if(n++<30)setTimeout(fill,100)};setTimeout(fill,150)});
// ---- Community-Bewertung: alle Bewertungen anonym in ratings/<uid> ----
let COMM=null;
async function myRatings(){const out={};for(const f of liveFr()){let d;try{d=prep(await load(`data/${f.id}.json`))}catch(e){continue}const k=skey(d,f.id);const m=LS.get(k+'-meta',{})||{},r={};for(const [id,v] of Object.entries(m))if(v&&v.r>0)r[id]=v.r;if(Object.keys(r).length)out[f.id]=r}return out}
async function pushRatings(){if(!DB||!PROF)return;const fr=await myRatings();DB.collection('ratings').doc(PROF.pid).set({fr,ts:Date.now()}).catch(()=>{})}
async function loadComm(){if(!DB||COMM||loadComm.busy)return;loadComm.busy=1;const c={};
  try{(await DB.collection('ratings').get()).docs.forEach(d=>{const fr=(d.data()||{}).fr||{};for(const [f,m] of Object.entries(fr))for(const [id,r] of Object.entries(m||{})){const v=+r;if(!(v>=1&&v<=5))continue;const x=((c[f]=c[f]||{})[id]=c[f][id]||{s:0,n:0});x.s+=v;x.n++}})}catch(e){}
  COMM=c;loadComm.busy=0;if(page==='liste'&&!document.querySelector('#list details[open]'))renderList()}
function commRow(it){const x=COMM&&COMM[frId]&&COMM[frId][it.id];if(!x||!x.n)return '';const avg=(x.s/x.n).toLocaleString(U.locale,{maximumFractionDigits:1});
  return `<b>★ ${esc(avg)}</b> · ${esc(x.n===1?t('comm.one'):t('comm.n',{n:x.n}))}`}
// ---- Admin-Statistik ----
async function adminStats(progDocs){const now=Date.now(),wk=progDocs.filter(d=>(d.ts||0)>now-7*864e5).length,mo=progDocs.filter(d=>(d.ts||0)>now-30*864e5).length;
  const frU={},watched={};
  for(const f of liveFr()){let d;try{d=prep(await load(`data/${f.id}.json`))}catch(e){continue}
    for(const p of progDocs){const ks=new Set(((p.fr||{})[f.id]||{}).keys||[]);if(!ks.size)continue;frU[f.id]=(frU[f.id]||0)+1;
      const seenG=new Set();for(const it of d._all){if(!it.keys.every(k=>ks.has(k)))continue;const key=f.id+':'+(it.g||it.id);if(seenG.has(key))continue;seenG.add(key);watched[key]=watched[key]||{n:0,f:f.id,it,d};watched[key].n++}}}
  const nm=async x=>x.it.g&&x.it.s?((await groupName(x.f,x.it.g))||itName(x.d,x.it,x.f)):itName(x.d,x.it,x.f);
  const topW=Object.values(watched).sort((a,b)=>b.n-a.n).slice(0,5);
  await loadComm();const rated=[];for(const [f,m] of Object.entries(COMM||{}))for(const [id,x] of Object.entries(m))if(x.n>=2)rated.push({f,id,avg:x.s/x.n,n:x.n});rated.sort((a,b)=>b.avg-a.avg||b.n-a.n);
  const rTop=await Promise.all(rated.slice(0,5).map(async r=>`<li>${esc(await nameOf(r.f,r.id))} <small>${esc(frTitle(r.f))}</small><em>★ ${r.avg.toLocaleString(U.locale,{maximumFractionDigits:1})} (${r.n})</em></li>`));
  const wTop=await Promise.all(topW.map(async x=>`<li>${esc(await nm(x))} <small>${esc(frTitle(x.f))}</small><em>${x.n}</em></li>`));
  return `<h4>${esc(t('ast.h'))}</h4><div class="pstats"><div><b>${wk}</b><span>${esc(t('ast.wk'))}</span></div><div><b>${mo}</b><span>${esc(t('ast.mo'))}</span></div>${liveFr().map(f=>`<div><b>${frU[f.id]||0}</b><span>${esc(frTitle(f.id))}</span></div>`).join('')}</div>
    <h4>${esc(t('ast.watched'))}</h4><ul class="vlist">${wTop.join('')||`<li>${esc(t('adm.none'))}</li>`}</ul>
    <h4>${esc(t('ast.rated'))}</h4><ul class="vlist">${rTop.join('')||`<li>${esc(t('adm.none'))}</li>`}</ul>`}
// ---- Schauplan in den Kalender (.ics) ----
function openPlanCal(){const d=$('pcDlg');d.innerHTML=`<div class="dhead"><h3>${esc(t('pcal.h'))}</h3><button type="button" class="dx" data-pcx aria-label="${esc(t('dlg.close'))}">×</button></div><p class="small" style="margin:0 0 12px">${esc(t('pcal.p'))}</p>
  <form class="auth" id="fPc"><label><span>${esc(t('pcal.time'))}</span><input type="time" id="pcTime" value="${esc(LS.get('chrono-pctime','20:00'))}" required></label>
  <label><span>${esc(t('pcal.days'))}</span><select id="pcDays">${[7,14,30].map(n=>`<option value="${n}"${n===14?' selected':''}>${esc(t('pcal.nDays',{n}))}</option>`).join('')}</select></label>
  <button class="btn p" type="submit">📅 ${esc(t('pcal.btn'))}</button><p class="small">${esc(t('pcal.note'))}</p></form>`;try{d.showModal()}catch(e){d.setAttribute('open','')}}
async function savePlanIcs(time,nDays){if(!PLAN||!PLAN.days.length){toast2(t('plan.empty'));return}const days=PLAN.days.slice(0,nDays),dates=planDates(days.length),[hh,mm]=time.split(':').map(Number);
  const p2=n=>String(n).padStart(2,'0'),stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Chronolog//'+lang.toUpperCase(),'CALSCALE:GREGORIAN'];
  days.forEach((d,i)=>{const dt=dates[i],st=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate(),hh,mm),en=new Date(st.getTime()+Math.max(30,d.m)*60000);
    const f=x=>x.getFullYear()+p2(x.getMonth()+1)+p2(x.getDate())+'T'+p2(x.getHours())+p2(x.getMinutes())+'00';
    const rows=[];for(const u of d.u){const nm=u.it.s&&u.it.g&&segNum(u.it)&&gTitle(u.it)?gTitle(u.it):title(u.it);const lab=u.s!==null?nm+' – '+(isNaN(u.s)?u.s:t('it.season',{n:u.s}))+' · '+t('plan.ep',{a:u.e}):nm;if(rows[rows.length-1]!==lab)rows.push(lab)}
    const sum=rows.length>1?rows[0]+' '+t('pcal.more',{n:rows.length-1}):rows[0];
    L.push('BEGIN:VEVENT','UID:chronolog-plan-'+frId+'-'+f(st)+'@chronolog','DTSTAMP:'+stamp,'DTSTART:'+f(st),'DTEND:'+f(en),icsFold('SUMMARY:'+icsEsc('🎬 '+sum)),icsFold('DESCRIPTION:'+icsEsc(rows.join('\n')+'\n\n'+SITE_URL)),'END:VEVENT')});
  L.push('END:VCALENDAR');await saveFile('chronolog-plan-'+frId+'.ics',L.join('\r\n'),'text/calendar');toast2(t('pcal.done',{n:days.length}))}
document.addEventListener('click',e=>{if(e.target.closest('[data-pcal]'))openPlanCal();if(e.target.closest('[data-pcx]'))dlgClose($('pcDlg'))});
document.addEventListener('submit',async e=>{if(e.target.id!=='fPc')return;e.preventDefault();const tm=$('pcTime').value||'20:00';LS.set('chrono-pctime',tm);dlgClose($('pcDlg'));await savePlanIcs(tm,+$('pcDays').value||14)});
// ======== Version 1.0 ========
// Versionen (siehe README → „Versionen“):
// VERSION = große Version (1.0, 1.1 …). PATCH = Korrektur danach – bei jeder Änderung an main um 1 erhöhen (1.0.1, 1.0.2 …).
// VERSION_PRE=true nur im Entwicklungs-Branch der nächsten Version (zeigt „Vorschau“, kein „Neu in …“-Fenster).
const VERSION='1.1',PATCH=2,VERSION_PRE=false;
const verText=()=>VERSION+(PATCH?'.'+PATCH:'');
function whatsNew(){if(VERSION_PRE)return;const seen=LS.get('chrono-ver',null);if(seen===VERSION)return;
  // nur bisherige Nutzer: haben schon die Tour gesehen/abgelehnt oder etwas abgehakt
  const old=LS.get('chrono-tour',null)!==null||liveFr().some(f=>{try{return Object.keys(localStorage).some(k=>k.startsWith(f.id+'-check')&&(LS.get(k,[])||[]).length)}catch(e){return false}});
  LS.set('chrono-ver',VERSION);if(!old)return;
  const d=$('newDlg'),items=t('new.items')||[];
  d.innerHTML=`<div class="dhead"><h3>${esc(t('new.h',{v:VERSION}))}</h3><button type="button" class="dx" data-newx aria-label="${esc(t('dlg.close'))}">×</button></div><p class="small" style="margin:0 0 12px">${esc(t('new.p'))}</p><ul class="newl">${items.map(([ic,h,p])=>`<li><span aria-hidden="true">${esc(ic)}</span><div><b>${esc(h)}</b><small>${esc(p)}</small></div></li>`).join('')}</ul><div class="row" style="margin:14px 0 0"><button type="button" class="btn p" data-newx>${esc(t('new.ok'))}</button></div>`;
  try{d.showModal()}catch(e){d.setAttribute('open','')}}
document.addEventListener('click',e=>{if(e.target.closest('[data-newx]'))dlgClose($('newDlg'))});
// ---- Startseite: kurze Erklärung für neue Besucher (ohne Profil und ohne Häkchen) ----
function renderIntro(){const el=$('introBox');if(!el)return;const fresh=!PROF&&!liveFr().some(f=>FRS[f.id]&&FRS[f.id].st.size)&&!LS.get('chrono-intro-x',false);
  if(!fresh){el.innerHTML='';return}
  el.innerHTML=`<div class="intro"><button type="button" class="dx sm" data-introx aria-label="${esc(t('dlg.close'))}">×</button><ul>${(t('intro.items')||[]).map(([ic,h,p])=>`<li><span aria-hidden="true">${esc(ic)}</span><div><b>${esc(h)}</b><small>${esc(p)}</small></div></li>`).join('')}</ul></div>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-introx]')){LS.set('chrono-intro-x',true);renderIntro()}});
// ---- Admin: Sicherung der Datenbank als JSON-Datei ----
async function dbExport(){const out={app:'Chronolog',version:VERSION,date:new Date().toISOString(),collections:{}};let n=0;
  for(const c of ['users','progress','votes','feedback','ratings','config','errors']){try{const docs=(await DB.collection(c).get()).docs;out.collections[c]=Object.fromEntries(docs.map(d=>[d.id,d.data()]));n+=docs.length}catch(e){out.collections[c]={_error:String(e&&e.code||e)}}}
  await saveFile('chronolog-sicherung-'+today()+'.json',JSON.stringify(out,null,1),'application/json');toast2(t('bak.done',{n}))}
// ======== 1.0.2: Statistik-Seite, Gesamtfortschritt, öffentliches Profil, Durchgänge ========
const isoDay=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
// ---- Gesamtfortschritt (Startseite) ----
function allHtml(){const fs=liveFr().filter(f=>FRS[f.id]);if(!fs.some(f=>FRS[f.id].st.size))return '';
  const a=fs.reduce((s,f)=>s+FRS[f.id].a,0),b=fs.reduce((s,f)=>s+FRS[f.id].b,0);
  return `<div class="allbox"><p class="allh"><b>${esc(t('all.h',{n:fs.length,a,b}))}</b></p><ul>${fs.map(f=>{const st=FRS[f.id];return `<li><button type="button" class="lnk" data-fr="${f.id}">${esc(frTitle(f.id))}</button><div class="meter" role="img" aria-label="${esc(t('all.aria',{p:st.p}))}"><i style="width:${st.p}%;background:${f.c||'var(--red)'}"></i></div><em>${st.p} %</em></li>`}).join('')}</ul></div>`}
// ---- Durchgänge: beim neuen Durchgang den alten mit Zeitraum speichern ----
function runEntry(){const ds=Object.values(META).map(m=>m&&(m.d||(m.ts?isoDay(m.ts):null))).filter(Boolean).sort(),sc=ALL.filter(inScope),a=sc.filter(it=>frac(it)===1).length;
  return {from:ds[0]||null,to:ds[ds.length-1]||today(),a,b:sc.length,full:sc.length>0&&a>=sc.length}}
function runsHtml(st){const h=(st.runs&&st.runs.hist)||[];if(!h.length)return '';const fd=d=>d?new Date(d+'T12:00:00').toLocaleDateString(U.locale,{day:'numeric',month:'short',year:'numeric'}):'?';
  const full=h.filter(x=>x.full).length;
  return `<h3>${esc(t('run.histH'))}</h3>${full?`<p class="small" style="margin:0 0 6px">🏆 ${esc(t('run.fullN',{n:full}))}</p>`:''}<ul class="runl">${h.map(x=>`<li><b>${esc(t('run.n',{n:x.n}))}</b><span>${esc(fd(x.from))} – ${esc(fd(x.to))}</span><em>${x.full?'✓ '+esc(t('run.full')):esc(x.a+' / '+x.b)}</em></li>`).join('')}</ul>`}
// ---- Öffentliches Profil (freiwillig): public/<name>, Link #u-<name> ----
const pubOn=()=>!!LS.get(uKey('chrono-pub'),false);
const pubUrl=n=>baseUrl()+'#u-'+n;
async function pushPublic(){if(!DB||!PROF||!pubOn())return;const fr={};let tot=0;
  for(const f of liveFr()){const st=FRS[f.id];if(!st||!st.st.size)continue;const recent=Object.entries(st.meta||{}).filter(([,v])=>v&&v.ts).sort((a,b)=>b[1].ts-a[1].ts).slice(0,5).map(([k])=>k);
    const runs=((st.runs||{}).hist||[]).filter(x=>x.full).length;fr[f.id]={a:st.a,b:st.b,p:st.p,recent,full:runs+(st.a>=st.b&&st.b>0?1:0)};tot+=st.a}
  try{await DB.collection('public').doc(PROF.lower).set({name:PROF.name,uid:myVid(),av:myAv()||'',pins:(LS.get(pinKey(),[])||[]).slice(0,3),fr,total:tot,strk:bestStreak(),ts:Date.now()})}catch(e){}}
async function setPub(on){LS.set(uKey('chrono-pub'),!!on);if(on){await frStats();await pushPublic()}else{try{await DB.collection('public').doc(PROF.lower).delete()}catch(e){}}renderPubBox()}
function renderPubBox(){const el=$('pPub');if(!el)return;if(!PROF||!DB){el.innerHTML='';return}const on=pubOn(),url=pubUrl(PROF.lower);
  el.innerHTML=`<div class="box socbox"><h3 class="ph">${esc(t('pub.h'))}</h3><p class="small" style="margin:6px 0 10px">${esc(t('pub.p'))}</p><label class="tog"><input type="checkbox" data-pubtog${on?' checked':''}> <span>${esc(t('pub.tog'))}</span></label>${on?`<div class="row" style="margin:10px 0 0"><button type="button" class="btn" data-pubshare>🔗 ${esc(t('pub.share'))}</button><a class="btn" href="#u-${esc(PROF.lower)}">${esc(t('pub.view'))}</a></div><p class="small mono" style="margin:8px 0 0">${esc(url)}</p>`:''}</div>`}
document.addEventListener('change',e=>{if(e.target.matches('[data-pubtog]'))setPub(e.target.checked)});
document.addEventListener('click',async e=>{if(!e.target.closest('[data-pubshare]'))return;const url=pubUrl(PROF.lower),txt=t('pub.shareT',{n:PROF.name});
  if(navigator.share){try{await navigator.share({title:'Chronolog',text:txt,url});return}catch(x){if(x&&x.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(url);toast2(t('inv.copied'))}catch(x){}});
let PUBN=null;
async function renderPub(){const el=$('pubBody');if(!el)return;el.innerHTML=window.FX?FX.sk(1)+FX.sk(4,'line'):`<p class="small">${esc(t('soc.loading'))}</p>`;let x=null;
  try{const s=await DB.collection('public').doc(PUBN).get();x=s.exists?s.data():null}catch(e){}
  if(!x){$('pubH').textContent=t('pub.noneH');el.innerHTML=`<div class="box"><p style="margin:0">${esc(t('pub.none'))}</p></div>`;return}
  $('pubH').innerHTML=esc(x.name)+roleBadge(PUBN);const B=allBadges(),pins=(x.pins||[]).map(id=>B.find(b=>b.id===id)).filter(Boolean);
  let h=`<div class="pubhead"><span class="av img lg">${avInner(PUBN,okAv(x.av))}</span><div><p style="margin:0">${esc(t('pub.sum',{n:x.total||0}))}${x.strk>=2?' · 🔥 '+esc(t('pub.strk',{n:x.strk})):''}</p>${pins.length?`<div class="pins">${pins.map(b=>`<span class="pinc"><i aria-hidden="true">${esc(b.ic)}</i>${esc(b.n)}</span>`).join('')}</div>`:''}</div></div>`;
  for(const f of liveFr()){const p=(x.fr||{})[f.id];if(!p)continue;const names=(await Promise.all((p.recent||[]).map(id=>nameOf(f.id,id)))).filter(Boolean);
    h+=`<div class="box"><h3 class="ph">${esc(frTitle(f.id))}${p.full?` <small class="bcnt">${esc(t('run.fullN',{n:p.full}))}</small>`:''}</h3><div class="meter"><i style="width:${Math.max(0,Math.min(100,+p.p||0))}%;background:${f.c||'var(--red)'}"></i></div><p class="small" style="margin:6px 0 0">${esc(t('pub.fr',{a:p.a,b:p.b,p:p.p}))}</p>${names.length?`<p class="small" style="margin:6px 0 0">${esc(t('pub.recent'))}: ${esc(names.join(', '))}</p>`:''}</div>`}
  h+=`<p class="small" style="margin:16px 0 0">${esc(t('pub.foot'))} <a href="#willkommen">${esc(t('pub.try'))}</a></p>`;el.innerHTML=h}
async function start(){
  try{await loadAll()}catch(e){$('boot').hidden=false;$('boot').textContent='Daten konnten nicht geladen werden / Could not load data.';return}
  $('boot').hidden=true;applyStatic();show();
  whatsNew();
  if(!LS.get('chrono-tour',null)&&!start.asked){start.asked=1;setTimeout(()=>{try{$('tourAsk').showModal()}catch(e){$('tourAsk').setAttribute('open','')}},500)}
  if(!start.cloud){start.cloud=1;initCloud();setTimeout(notifSync,1500)}
}
start();
}
// Als App installierbar: Service Worker nur auf der eigenen https-Seite (nicht auf claude.ai)
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
