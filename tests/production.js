// Production check — the real site, as phones get it. Runs on GitHub after every publication of main
// (.github/workflows/production.yml): GitHub's machines can open https://anthonyky.github.io/Duo-fit/, Claude's workspace cannot.
// Made-up data only (tests/fixtures); nothing is written anywhere but in the test browser.
// 1. what phones download is exactly the commit: index.html, sw.js, manifest and icons byte-identical, straight from GitHub
//    (?check=, no cache) and through GitHub's cache (what a phone gets; it keeps a file up to 10 min)
// 2. the real site opens without a page error, VER = the commit's, "v <VER>" at the bottom of Profil & réglages
// 3. offline (Chromium): the service worker installs, keeps the 6 files, and the app reopens with no network
// 4. update, the way a phone on the previous production version gets it (made-up data):
//    no workout in progress → reloads by itself on the live version, data identical;
//    workout in progress → no reload, the update banner shows; tapping it → live version, workout still there, data identical
// Env: SITE (default the real site), SHA (commit that should be online; default origin/main), WAIT_MIN (default 15).
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const SITE=(process.env.SITE||'https://anthonyky.github.io/Duo-fit/').replace(/\/?$/,'/'),WAIT=Number(process.env.WAIT_MIN||15)*60e3;
const git=(...a)=>execFileSync('git',a,{cwd:root,maxBuffer:64<<20});
const SHA=process.env.SHA||(()=>{try{return git('rev-parse','origin/main').toString().trim()}catch{return git('rev-parse','HEAD').toString().trim()}})();
const verOf=h=>(/const VER="([^"]+)"/.exec(h)||[])[1];
const R=[];let fails=0;const ok=(n,c,x='')=>{const l=(c?'PASS ':'FAIL ')+n+(x?' — '+String(x).slice(0,500):'');R.push(l);console.log(l);if(!c)fails++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),hash=b=>crypto.createHash('sha256').update(b).digest('hex').slice(0,12);
// the previous production version: the nearest earlier commit of main whose app has another VER
function previous(){for(const c of git('rev-list','--first-parent','--max-count=400',SHA).toString().split('\n').filter(Boolean).slice(1)){
  let h;try{h=git('show',`${c}:index.html`).toString()}catch{continue}if(verOf(h)&&verOf(h)!==VER)return{c,h,v:verOf(h)}}return null}
const want=Object.fromEntries(FILES.map(f=>[f,git('show',`${SHA}:${f}`)])),VER=verOf(want['index.html'].toString());
const get=async u=>{const r=await fetch(u,{cache:'no-store',redirect:'follow'});return{u,status:r.status,body:Buffer.from(await r.arrayBuffer()),h:r.headers}};
// polls until the file at u is byte-identical to the commit (or WAIT runs out); returns the last answer
async function same(f,u){const end=Date.now()+WAIT;let last;for(;;){try{last=await get(u)}catch(e){last={u,status:'error '+e.message,body:Buffer.alloc(0),h:new Headers()}}
  if(last.status===200&&last.body.equals(want[f])||Date.now()>end)return last;await sleep(20e3)}}
const why=(f,r)=>r.status===200&&r.body.equals(want[f])?`${want[f].length} octets, sha ${hash(want[f])}`+(f==='index.html'?`, VER ${VER}`:'')
  :`${r.u} → HTTP ${r.status}, ${r.body.length} octets (sha ${hash(r.body)}) au lieu de ${want[f].length} (sha ${hash(want[f])})`+(f==='index.html'&&r.status===200?`, VER en ligne ${verOf(r.body.toString())||'?'} au lieu de ${VER}`:'');
(async()=>{
console.log(`NOTE site ${SITE} · commit attendu ${SHA.slice(0,7)} · VER ${VER} · navigateur ${BR.engine}${BR.device?' '+BR.device:''}`);
if(!VER)throw Error('VER not found in '+SHA);
// ===== 1. files
const checks=[];for(const f of FILES){const p=f==='index.html'?'':f;
  checks.push(same(f,SITE+(f==='index.html'?'index.html':f)+'?check='+Date.now()).then(r=>({f,kind:'direct',r})));
  checks.push(same(f,SITE+p).then(r=>({f,kind:'cache',r})))}
const t0=Date.now(),got=await Promise.all(checks);
for(const {f,kind,r} of got)ok(`1. ${f} ${kind==='direct'?'servi par GitHub (sans cache)':'reçu par un téléphone (via le cache GitHub)'} = commit ${SHA.slice(0,7)}`,r.status===200&&r.body.equals(want[f]),why(f,r));
const home=got.find(x=>x.f==='index.html'&&x.kind==='cache').r;
console.log(`NOTE cache GitHub sur ${SITE}: cache-control=${home.h.get('cache-control')} age=${home.h.get('age')} x-cache=${home.h.get('x-cache')} last-modified=${home.h.get('last-modified')} · attente ${Math.round((Date.now()-t0)/1000)} s`);
if(fails){console.log('NOTE the site does not serve the commit: browser checks skipped');return done()}

const b=await BR.launch(),dev=BR.dev(BR.device||'iPhone 16 Plus'),opts={...dev,locale:'fr-FR',timezoneId:'Europe/Paris'};
const fixture=fs.readdirSync(path.join(__dirname,'fixtures')).filter(f=>/^v.*\.json$/.test(f)).sort().at(-1);
const withWorkout=JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures',fixture),'utf8')));
const noWorkout=(()=>{const x=JSON.parse(withWorkout);for(const k of ['M','F'])if(x.d&&x.d[k])x.d[k].cur=null;return JSON.stringify(x)})();
const ready=p=>p.waitForFunction(()=>typeof go==='function'&&typeof VER==='string',null,{timeout:30e3});
const page=async ctx=>{const p=await ctx.newPage();p.setDefaultTimeout(30e3);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));return p};
// data compared as stored, without the "written by version X" mark (_w), which each version sets on its own
// both versions go through the same routine before their data is read: a few seconds, a visit to every tab, then the app sent
// to the background and back (what triggers pending saves). What the app does on its own on any day (e.g. drawing the
// exercises of a new week) is then done by the old version too, and a loss that happens after opening is still caught.
async function settle(p){await p.waitForTimeout(3000);
  for(const t of ['plan','lib','prg','hist','set','today'])await p.evaluate(x=>{try{navigate(x)}catch{}},t);
  await p.evaluate(()=>{for(const v of ['hidden','visible']){Object.defineProperty(document,'visibilityState',{value:v,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}delete document.visibilityState});
  await p.waitForTimeout(1500)}
const strip=raw=>{const o=JSON.parse(raw);delete o._w;return o};
const diff=(a,b,at='')=>{if(JSON.stringify(a)===JSON.stringify(b))return[];if(!a||!b||typeof a!=='object'||typeof b!=='object')return[at||'/'];
  return [...new Set([...Object.keys(a),...Object.keys(b)])].flatMap(k=>diff(a[k],b[k],at+'/'+k))};

// ===== 2. the real site
{const ctx=await b.newContext({...opts,serviceWorkers:'block'});await ctx.addInitScript(IOS);const p=await page(ctx);
 await p.goto(SITE);await ready(p);await p.evaluate(r=>localStorage.setItem('duofit',r),noWorkout);await p.reload();await ready(p);
 ok('2. Le vrai site s\'ouvre avec la version du commit',await p.evaluate(()=>VER)===VER,await p.evaluate(()=>VER));
 const tab=p.locator(`button[onclick="navigate('set')"]`).first();if(await tab.count())await tab.click();else await p.evaluate(()=>navigate('set'));
 const line=p.locator('p.mu',{hasText:new RegExp('^v '+VER.replace(/[.-]/g,'\\$&')+'$')});
 ok(`2. « v ${VER} » s'affiche en bas de Profil & réglages`,await line.count()===1&&await line.isVisible(),await p.locator('p.mu').allTextContents().then(t=>t.filter(x=>/^v /.test(x)).join(' | ')||'absent'));
 ok('2. Aucune erreur de page sur le vrai site',!p.errs.length,p.errs.join(' | '));await ctx.close()}

// ===== 3. offline support (Chromium only: WebKit's test driver cannot load through a service worker offline, see browser.js)
if(BR.engine==='chromium'){const ctx=await b.newContext({...opts,serviceWorkers:'allow'});await ctx.addInitScript(IOS);const p=await page(ctx);
 await p.goto(SITE);await ready(p);await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>null));
 if(!await p.evaluate(()=>!!navigator.serviceWorker.controller)){await p.reload();await ready(p)}
 const kept=await p.evaluate(async()=>{for(let i=0;i<50;i++){const c=await caches.open('duofit-v1'),k=(await c.keys()).map(r=>new URL(r.url).pathname.split('/').pop()||'./');if(k.length>=6)return k;await new Promise(r=>setTimeout(r,200))}
   return (await (await caches.open('duofit-v1')).keys()).map(r=>new URL(r.url).pathname.split('/').pop()||'./')});
 ok('3. Mode hors ligne : le service worker garde les 6 fichiers de l\'appli',['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].every(f=>kept.includes(f)),kept.join(', '));
 await ctx.setOffline(true);let off;try{await p.reload();await ready(p);off=await p.evaluate(()=>VER)}catch(e){off='échec: '+e.message.split('\n')[0]}await ctx.setOffline(false);
 ok('3. Sans réseau (salle de sport), l\'appli se rouvre sur la même version',off===VER,off);
 ok('3. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await ctx.close()}
else console.log('NOTE WebKit: offline reopening is checked in the Chromium job (driver limit, see browser.js)');

// ===== 4. update from the previous production version
const prev=previous();
if(!prev)ok('4. Version de production précédente trouvée dans l\'historique de main',false,'aucune');
else{console.log(`NOTE version précédente : ${prev.v} (commit ${prev.c.slice(0,7)}) · données fictives : tests/fixtures/${fixture}`);
 const origin=new URL(SITE).origin,home=new URL(SITE).pathname;
 for(const inProgress of [false,true]){const tag=inProgress?'séance en cours':'sans séance en cours';
  const ctx=await b.newContext({...opts,serviceWorkers:'block'});await ctx.addInitScript(IOS);const p=await page(ctx);let published=false;
  // the phone still has the previous version; its update check (?nocache=) reaches the real site once "published";
  // the reload it then asks for (?v=) is the real site
  await p.route(u=>u.origin===origin&&(u.pathname===home||u.pathname===home+'index.html'),r=>{const q=new URL(r.request().url()).searchParams;
    if(q.has('v')||(q.has('nocache')&&published))return r.continue();return r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:prev.h})});
  await p.goto(SITE);await ready(p);await p.evaluate(r=>localStorage.setItem('duofit',r),inProgress?withWorkout:noWorkout);await p.reload();await ready(p);
  await settle(p);const before=await p.evaluate(()=>({VER,raw:localStorage.getItem('duofit'),cur:!!(S.d.M.cur||S.d.F.cur)}));
  ok(`4. [${tag}] Le téléphone part bien de ${prev.v}`,before.VER===prev.v&&before.cur===inProgress,JSON.stringify({VER:before.VER,cur:before.cur}));
  published=true;const wake=()=>p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange'))); // = the app comes back to the screen
  const onLive=u=>new URL(u).searchParams.get('v')===VER;
  let after,reloaded=false;
  if(!inProgress){try{await Promise.all([p.waitForURL(onLive,{timeout:30e3}),wake()]);reloaded=true}catch{}
    ok(`4. [${tag}] Mise à jour automatique ${prev.v} → ${VER}`,reloaded,p.url())}
  else{await wake();await p.waitForTimeout(6000);
    const st=await p.evaluate(()=>({VER,banner:getComputedStyle(document.getElementById('upb')).display!=='none'}));
    ok(`4. [${tag}] Pas de rechargement pendant la séance, le bandeau de mise à jour s'affiche`,st.VER===prev.v&&st.banner&&!onLive(p.url()),JSON.stringify(st));
    try{await Promise.all([p.waitForURL(onLive,{timeout:30e3}),p.click('#upb')]);reloaded=true}catch{}
    ok(`4. [${tag}] Un appui sur le bandeau ouvre ${VER}`,reloaded,p.url())}
  if(reloaded){await ready(p);await settle(p);after=await p.evaluate(()=>({VER,raw:localStorage.getItem('duofit'),cur:!!(S.d.M.cur||S.d.F.cur)}));
    ok(`4. [${tag}] Après la mise à jour : version ${VER}`,after.VER===VER,after.VER);
    const d=diff(strip(before.raw),strip(after.raw));
    ok(`4. [${tag}] Données identiques avant / après la mise à jour`+(inProgress?' (séance en cours conservée)':''),!d.length&&after.cur===inProgress,d.length?'différences : '+d.slice(0,12).join(', '):after.cur===inProgress?`${Object.keys(strip(after.raw).d||{}).length} profils, ${['M','F'].reduce((n,k)=>n+(strip(after.raw).d?.[k]?.logs?.length||0),0)} séances terminées identiques`:'séance en cours perdue')}
  ok(`4. [${tag}] Aucune erreur de page`,!p.errs.length,p.errs.join(' | '));await ctx.close()}}
await b.close();done()})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});
function done(){console.log(`${R.length-fails}/${R.length} passed`);process.exit(fails?1:0)}
