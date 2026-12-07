// v2026-12-07i — gyms recognised automatically, phase 1 (asked by Invictus: "en fonction de là où je suis c'est facile";
// him at Fitness Park, her with Gymlib in many gyms). Each profile's own gyms only, no list of all gyms in France.
// "Je suis ici" saves a gym's position on the phone; when Today opens the position is read once (never in the background,
// never sent): one gym within about 200 m → chosen; two close gyms or a poor signal → the app asks; an unknown place →
// "Nouvelle salle ?" once per place. Refused, off or unsupported: as before. Positions are fictional (open sea off Antibes).
// The phone's location is simulated by a stub, so the checks run the same in Chromium and WebKit.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const R=[];let fails=0;const ok=(n,c,x='')=>{const l=(c?'PASS ':'FAIL ')+n+(x?' — '+String(x).slice(0,300):'');R.push(l);console.log(l);if(!c)fails++};
// the stub: window.__geo = {lat,lon,acc} or {err:code}; __geoN counts the reads
// the stub: localStorage.__geo = {lat,lon,acc} or {err:code} (kept across reloads); __geoN() counts the reads
const GEO=`(()=>{const ls=localStorage;window.__geoN=()=>+(ls.getItem('__geoN')||0);try{Object.defineProperty(navigator,'geolocation',{configurable:true,value:{getCurrentPosition(ok,ko){ls.setItem('__geoN',window.__geoN()+1);const g=JSON.parse(ls.getItem('__geo')||'null');
  setTimeout(()=>{if(!g||g.err)ko({code:g?g.err:2});else ok({coords:{latitude:g.lat,longitude:g.lon,accuracy:g.acc??15}})},20)},watchPosition(){window.__watch=1;return 0},clearWatch(){}}})}catch(e){}})()`;
(async()=>{
const server=http.createServer((req,res)=>{const route=new URL(req.url,'http://x').pathname,name=route===base?'index.html':route.slice(base.length);
  if(!route.startsWith(base)||!FILES.includes(name)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',name.endsWith('html')?'text/html; charset=utf-8':name.endsWith('js')?'application/javascript':name.endsWith('png')?'image/png':'application/manifest+json');
  res.end(fs.readFileSync(path.join(root,name)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+base;
const b=await BR.launch();
for(const dev of BR.device?[BR.device]:['iPhone SE','iPhone 16 Plus']){
const ctx=await b.newContext({...BR.dev(dev),locale:'fr-FR',timezoneId:'Europe/Paris'});await ctx.addInitScript(IOS);await ctx.addInitScript(GEO);
const p=await ctx.newPage();p.setDefaultTimeout(8000);const errs=[],out=[];p.on('pageerror',e=>errs.push(e.message));
p.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1'))out.push(r.url())});
await p.goto(url);await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
const E=(f,a)=>p.evaluate(f,a),txt=async()=>(await p.textContent('#v')).replace(/[  ]/g,' ');
const tap=loc=>loc.evaluate(el=>el.click()),tag=`[${dev}] `,fits=()=>E(()=>document.documentElement.scrollWidth<=innerWidth);
const FP={lat:43.55,lon:7.2},here=(g,acc=15,dLat=0)=>E(([g,acc,dLat])=>{localStorage.setItem('__geo',JSON.stringify({lat:g.lat+dLat,lon:g.lon,acc}))},[g,acc,dLat]);
const settle=async()=>{await p.waitForTimeout(120);await E(()=>new Promise(r=>setTimeout(r,60)))};
const reopen=async()=>{await p.reload();await E(()=>{U.tab='today';go()});await settle()};
// fictional data
await E(()=>{for(const k of['M','F']){const d=S.d[k];d.logs=[];d.cur=null;d.gyms=[];delete d.gym;delete d.pf.geo;delete d.pf.geoNo}
  S.d.M.gyms=[{id:'gfp001',n:'Fitness Park'}];S.d.M.gym='gfp001';S.p='M';S.lg='fr';U.tab='today';save();go()});

// ===================================================================== 1. nothing happens until asked
await here(FP);await reopen();
ok(tag+'1. Never asked: the position is not read',await E(()=>window.__geoN())===0&&!(await p.locator('.geoc').count()));
// ===================================================================== 2. "Je suis ici"
await tap(p.locator('.gyb'));
ok(tag+'2. The gym panel offers "Je suis ici" for the gym chosen',(await p.textContent('.gyp')).includes('Je suis ici : enregistrer la position de Fitness Park'));
await tap(p.locator('.gyp button',{hasText:'Je suis ici'}));await settle();
let st=await E(()=>({g:S.d.M.gyms[0],geo:S.d.M.pf.geo,n:document.querySelector('#nt')?.textContent||''}));
ok(tag+'2. Saved on the phone (5 decimals), recognition on',st.g.lat===43.55&&st.g.lon===7.2&&st.geo===1,JSON.stringify(st));
// ===================================================================== 3. recognised when the app opens
await E(()=>{delete S.d.M.gym;save()});await reopen();
st=await E(()=>({gym:S.d.M.gym,n:window.__geoN}));
ok(tag+'3. Opening the app at the gym: Fitness Park chosen by itself',st.gym==='gfp001',JSON.stringify(st));
ok(tag+'3. Told on screen, and the pill shows it',(await txt()).includes('Fitness Park'));
const n1=await E(()=>window.__geoN());await E(()=>{go();go()});await settle();
ok(tag+'3. Read once, not at every screen refresh',await E(()=>window.__geoN())===n1);
// ===================================================================== 4. two gyms close together: asks
await E(()=>{S.d.M.gyms.push({id:'gfp002',n:'Fitness Park Nord',lat:43.5508,lon:7.2});delete S.d.M.gym;save()});await reopen();
ok(tag+'4. Two gyms 90 m apart: the app asks instead of guessing',await p.locator('.geoc').count()===1&&(await p.textContent('.geoc')).includes('Dans quelle salle es-tu ?')&&await E(()=>S.d.M.gym===undefined));
await tap(p.locator('.geoc button',{hasText:'Fitness Park Nord'}));
ok(tag+'4. One tap: that gym, card gone',await E(()=>S.d.M.gym)==='gfp002'&&!(await p.locator('.geoc').count()));
await E(()=>{S.d.M.gyms.pop();S.d.M.gym='gfp001';save()});
// ===================================================================== 5. poor signal (basement): asks
await here(FP,400,0.001);await E(()=>{delete S.d.M.gym;save()});await reopen();
ok(tag+'5. ± 400 m: asks, does not choose',await p.locator('.geoc').count()===1&&await E(()=>S.d.M.gym===undefined));
await tap(p.locator('.geoc button',{hasText:'Aucune de celles-ci'}));
// ===================================================================== 6. unknown place: "Nouvelle salle ?", once
await here(FP,20,0.05);await reopen(); // about 5.5 km away
ok(tag+'6. Unknown place: "Nouvelle salle ici ?"',(await p.textContent('.geoc')).includes('Nouvelle salle ici ?'));
ok(tag+'6. Fits the screen',await fits());
await p.fill('#geo-n','Salle Gymlib Juan');await tap(p.locator('.geoc button',{hasText:'Créer'}));
st=await E(()=>({gs:S.d.M.gyms.map(g=>g.n+'@'+g.lat),gym:S.d.M.gym}));
ok(tag+'6. Created with its position and chosen',st.gs.length===2&&st.gs[1]==='Salle Gymlib Juan@43.6'&&st.gym===S_last(st),JSON.stringify(st));
function S_last(x){return x.gym&&x.gym!=='gfp001'?x.gym:'?'}
await E(()=>{delete S.d.M.gym;save()});await reopen();
ok(tag+'6. Next time there: recognised',await E(()=>S.d.M.gyms.find(g=>g.id===S.d.M.gym)?.n)==='Salle Gymlib Juan');
// "Pas de salle ici": remembered (rounded), never asked again there
await here(FP,20,-0.08);await reopen();
const gBefore=await E(()=>S.d.M.gym??null);
const lab=await p.locator('.geoc label').evaluate(l=>{const i=l.querySelector('input').getBoundingClientRect(),t=document.createRange();t.selectNodeContents(l.firstChild);const r=t.getBoundingClientRect();return{below:i.top>=r.bottom-1,w:Math.round(i.width),lw:Math.round(l.getBoundingClientRect().width)}});
ok(tag+'6. The name field sits under its label, full width (it was glued to it on iPhone)',lab.below&&lab.w>=lab.lw-2,JSON.stringify(lab));
await tap(p.locator('.geoc button',{hasText:'Pas de salle ici'}));
st=await E(()=>({no:S.d.M.pf.geoNo,gym:S.d.M.gym??null,n:$('notice').textContent}));
// v2026-12-07k (asked by Invictus, at home after a workout): it only remembers the place, the gym chosen stays
ok(tag+'6. "Pas de salle ici": place kept rounded to ~100 m, the gym chosen unchanged, said so',JSON.stringify(st.no)==='[{"lat":43.47,"lon":7.2}]'&&st.gym===gBefore&&st.n.includes('Ta salle choisie ne change pas'),JSON.stringify(st)+' before '+gBefore);
await reopen();
ok(tag+'6. Same place later: not asked again',!(await p.locator('.geoc').count()));
// ===================================================================== 7. refused / off / during a workout
await E(()=>{localStorage.setItem('__geo',JSON.stringify({err:1}))});await reopen();
st=await E(()=>({geo:S.d.M.pf.geo,n:document.querySelector('#nt')?.textContent||''}));
ok(tag+'7. Location refused: recognition switched off, said once, nothing else changes',st.geo===0&&!(await p.locator('.geoc').count()),JSON.stringify(st));
await here(FP);const n2=await E(()=>window.__geoN());await reopen();
ok(tag+'7. Switched off: never read again',await E(()=>window.__geoN())===n2);
await E(()=>{navigate('set')});
const prof=await p.textContent('#machc');
ok(tag+'7. Profile: positions shown, switch to turn it back on',prof.includes('Position enregistrée')&&prof.includes('Reconnaître ma salle'));
await tap(p.locator('#machc .geot input'));
ok(tag+'7. Turned back on from Profile',await E(()=>S.d.M.pf.geo)===1);
await E(()=>{start(wkd()||'A');go()});const n3=await E(()=>window.__geoN());await E(()=>{U.geoAt=0;go()});await settle();
ok(tag+'7. During a workout: never read',await E(()=>window.__geoN())===n3);
await E(()=>{D().cur=null;save();U.tab='today';go()});
// ===================================================================== 8. load cleaning, backups, profiles, privacy
await E(()=>{const x=JSON.parse(localStorage.getItem('duofit'));x.d.M.gyms.push({id:'gbad01',n:'Bad',lat:999,lon:7},{id:'gbad02',n:'Txt',lat:'43',lon:7});x.d.M.pf.geo='yes';x.d.M.pf.geoNo=[{lat:43.47,lon:7.2},{lat:'x'}];localStorage.setItem('duofit',JSON.stringify(x))});
await p.reload();
st=await E(()=>({g:S.d.M.gyms.map(g=>g.n+':'+('lat' in g)),geo:S.d.M.pf.geo??null,no:S.d.M.pf.geoNo.length}));
ok(tag+'8. Reopened: bad positions removed (gyms kept), bad switch and places removed',JSON.stringify(st.g)==='["Fitness Park:true","Salle Gymlib Juan:true","Bad:false","Txt:false"]'&&st.geo===null&&st.no===1,JSON.stringify(st));
const bk=await E(()=>backupText());
ok(tag+'8. In the backup with the gyms',/"lat":43\.55/.test(bk));
await E(()=>{S.d.M.pf.geo=1;S.p='F';save();U.tab='today';go()});await settle();
ok(tag+'8. Elle: his gyms and positions are not hers; nothing read for her',await E(()=>!S.d.F.gyms.length&&S.d.F.pf.geo===undefined&&!document.querySelector('.geoc')));
ok(tag+'8. Nothing sent anywhere (only this app\'s own files requested)',out.length===0,out.join(' '));
const dec=await E(()=>{const g=[{id:'a',lat:43.55,lon:7.2},{id:'b',lat:43.56,lon:7.2}];return[geoDecide({lat:43.5517,lon:7.2,acc:20},g).k,geoDecide({lat:43.5535,lon:7.2,acc:20},g).k,geoDecide({lat:43.55,lon:7.2,acc:20},g).id,geoDecide({lat:43.6,lon:7.2,acc:150},g).k,geoDecide({err:1},g).k].join(',')});
ok(tag+'8. Rules: 190 m → that gym; 390 m from both, ±20 m → new place; at the door → it; ±150 m far away → nothing; error → nothing',dec==='set,new,a,none,none',dec);
ok(tag+'No errors, no native dialogs, no background tracking',!errs.length&&await E(()=>window.__nd.length===0&&!window.__watch),errs.join(' | '));
await ctx.close();
}
console.log(`\n${R.length-fails}/${R.length} passed`);
await b.close();server.close();process.exit(fails?1:0);
})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
