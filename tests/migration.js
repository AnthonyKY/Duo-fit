// Migration: the data of the version in use (main, DUOFIT 2026-11-25a) opened by this version — Astra's checks before any merge.
// The data is tests/fixtures/main-2026-11-25a.json, written by that version itself (tests/fixtures/make-main-fixture.js): Lui and
// Elle, three weeks of workouts, weigh-ins, tape measurements, Tanita readings, a hermit reference, a note, a pinned exercise and
// a workout still in progress (two sets validated, rest timer running). Every value is made up.
// A. Update in place (GitHub Pages serves the new version, the phone keeps its storage): nothing changes, nothing is lost, the
//    workout in progress carries on and is saved; then the version in use, opened again on the same storage, still reads it all.
// B. The same data as a backup file restored on a fresh install.  C. Export from this version → restore: the same data.
// D. Machine data: the version in use opens and saves it (rollback / second device), this version gets every machine back.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{execFileSync}=require('node:child_process');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const MAIN='04b871fcfa143a8b6e7ecbe2c294d590073f223c'; // main at DUOFIT 2026-11-25a (the version in use)
const R=[];let fails=0;const ok=(n,c,x='')=>{const l=(c?'PASS ':'FAIL ')+n+(x?' — '+String(x).replace(/\s+/g,' ').slice(0,400):'');R.push(l);console.log(l);if(!c)fails++};
(async()=>{
const raw=fs.readFileSync(path.join(__dirname,'fixtures','main-2026-11-25a.json'),'utf8'),F0=JSON.parse(raw);
let oldHtml='';try{oldHtml=execFileSync('git',['show',MAIN+':index.html'],{cwd:root,encoding:'utf8',maxBuffer:1<<26})}catch(e){}
{const there=/const VER="2026-11-25a"/.test(oldHtml);ok('Setup: the version in use (main '+MAIN.slice(0,7)+') is available to open the data again',there,there?'':'git show failed (CI needs fetch-depth: 0)')}
// the version in use is served at /Duo-fit-old/ on the same address, so it shares the phone's storage with the new one
const server=http.createServer((req,res)=>{const route=new URL(req.url,'http://x').pathname;
  if(route==='/Duo-fit-old/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(oldHtml)}
  const name=route===base?'index.html':route.slice(base.length);
  if(!route.startsWith(base)||!FILES.includes(name)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',name.endsWith('html')?'text/html; charset=utf-8':name.endsWith('js')?'application/javascript':name.endsWith('png')?'image/png':'application/manifest+json');
  res.end(fs.readFileSync(path.join(root,name)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port,url=origin+base,oldUrl=origin+'/Duo-fit-old/';
const b=await BR.launch();const T=Date.UTC(2026,10,18,17,1);
const fresh=async()=>{const ctx=await b.newContext({...BR.dev('iPhone SE'),locale:'fr-FR',timezoneId:'Europe/Paris'});await ctx.addInitScript(IOS);
  const p=await ctx.newPage();p.setDefaultTimeout(8000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.clock.install({time:T});await p.clock.pauseAt(T+1000);return{ctx,p}};
const E=(p,f,a)=>p.evaluate(f,a),txt=async p=>(await p.textContent('#v')).replace(/[  ]/g,' ');
const tap=loc=>loc.evaluate(el=>el.click());
// what the version in use wrote, field by field, must still be there with the same values
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const diff=(got,want,where)=>{const out=[];const walk=(g,w,k)=>{if(same(g,w)||(w===undefined&&g&&typeof g==='object'&&!Object.keys(g).length))return;if(w&&typeof w==='object'&&g&&typeof g==='object'&&!Array.isArray(w)){for(const x of Object.keys(w))walk(g[x],w[x],k+'.'+x)}
  else if(Array.isArray(w)&&Array.isArray(g)&&g.length===w.length)w.forEach((x,i)=>walk(g[i],x,k+'['+i+']'));else out.push(k+': '+JSON.stringify(w)?.slice(0,80)+' → '+JSON.stringify(g)?.slice(0,80))};walk(got,want,where);return out};
const kept=(st,label,{cur=true}={})=>{const d=[];for(const k of ['M','F']){const a=st.d[k],o=F0.d[k];
    for(const f of ['logs','hd','ms','body','rq','notes','sub','sched'])d.push(...diff(a[f],o[f],k+'.'+f));
    for(const f of Object.keys(o.pf))d.push(...diff(a.pf[f],o.pf[f],k+'.pf.'+f));
    if(cur)d.push(...diff(a.cur,o.cur,k+'.cur'))}
  d.push(...diff(st.p,F0.p,'p'),...diff(st.lg,F0.lg,'lg'));
  ok(label,!d.length,d.slice(0,6).join(' | '))};
const n=k=>({logs:F0.d[k].logs.length,hd:F0.d[k].hd.length,ms:F0.d[k].ms.length,body:F0.d[k].body.length});

// ======================================================================= A. update in place
let {ctx,p}=await fresh();
// first, the version in use on that data: what it shows is what the new version must show
const p0=await ctx.newPage();p0.errs=[];p0.on('pageerror',e=>p0.errs.push(e.message));await p0.clock.install({time:T});await p0.clock.pauseAt(T+1000);
await p0.goto(oldUrl);await E(p0,r=>{localStorage.setItem('duofit',r)},raw);await p0.reload();
const was=await E(p0,()=>{U.tab='today';go();const c=cur();return{id:sid(0),ids:cx().map((e,i)=>sid(i)),s:c.ex[0].map(s=>[s.w,s.r,s.ok])}});
ok('A. Before: the version in use opens the data and shows the workout in progress',!p0.errs.length&&same(was.s,[[20,9,1],[20,8,1],[20,'',0]]),JSON.stringify(was)+p0.errs.join(' | '));
await p0.close();
await p.goto(url);await E(p,r=>{localStorage.setItem('duofit',r)},raw);await p.reload();
ok('A. Opened by the new version: no "invalid data" warning, Lui shown',await E(p,()=>$('storage-warning').hidden&&S.p==='M'));
kept(await E(p,()=>S),'A. Everything the version in use wrote is there unchanged — Lui and Elle: '+JSON.stringify(n('M'))+' / '+JSON.stringify(n('F'))+', hermit reference, note, pin, days, workout in progress');
await E(p,()=>{U.tab='today';go()});
const c0=await E(p,()=>{const c=cur();return{wk:c.wk,s:c.ex[0].map(s=>[s.w,s.r,s.ok]),note:c.note,rest:c.rest?.end,id:sid(0),ids:cx().map((e,i)=>sid(i))}});
ok('A. Workout in progress shown where it stopped (hermit screen, as before): sets 1–2 validated (20 kg × 9, × 8), set 3 to do, note kept, rest timer still running',
  same(c0.s,[[20,9,1],[20,8,1],[20,'',0]])&&c0.note==='séance coupée par la mise à jour'&&c0.rest===F0.d.M.cur.rest.end&&await E(p,()=>!!$('session-clock')),JSON.stringify(c0));
ok('A. Same exercises, in the same order, as the version in use showed for that workout',same(c0.ids,was.ids),JSON.stringify({now:c0.ids,was:was.ids}));
// carry on: last set of the first exercise, then finish
await E(p,()=>{const s=cur().ex[0][2];s.r='8';s.touchedR=true;done(0,2);go()});
await E(p,()=>{fin()});if(await E(p,()=>$('action-dialog').open))await tap(p.locator('#action-accept'));
let st=await E(p,()=>JSON.parse(localStorage.getItem('duofit')));
const L=st.d.M.logs.at(-1);
ok('A. Workout finished and saved: 8th workout for Lui, the 3 sets of the first exercise (20 × 9, 8, 8), the note, the "no pain" answer',
  st.d.M.logs.length===8&&!st.d.M.cur&&same(L.ex[was.id]?.map(s=>[s.w,s.r]),[[20,9],[20,8],[20,8]])&&L.note==='séance coupée par la mise à jour'&&L.back===0,JSON.stringify({n:st.d.M.logs.length,ex:L.ex[was.id],note:L.note,back:L.back}));
ok('A. No machine recorded for it ("non précisée"): none was set up',L.mc===undefined&&L.ms===undefined,JSON.stringify(L.mc));
{const d=[];for(const k of ['M','F'])d.push(...diff(st.d[k].logs.slice(0,F0.d[k].logs.length),F0.d[k].logs,k+'.logs'),...diff(st.d[k].body,F0.d[k].body,k+'.body'),...diff(st.d[k].hd,F0.d[k].hd,k+'.hd'));
 ok('A. After the new version saved, the 11 earlier workouts, weigh-ins and Tanita readings are stored unchanged',!d.length,d.slice(0,5).join(' | '))}
await E(p,()=>{U.sum=null;navigate('set')});
ok('A. Profil: the 2 Tanita readings of Lui listed',(await p.locator('#bdc details.bdr').count())===2);
await E(p,()=>{U.ex=Object.keys(S.d.M.logs[0].ex)[0];U.exm=null;navigate('prg')});
ok('A. Progrès: the exercise\'s history from the version in use is drawn',(await txt(p)).length>0&&(await p.locator('#v svg').count())>=1);
await E(p,()=>{switchProfile('F');U.tab='hist';go()});
ok('A. Elle: her 4 workouts, 2 weigh-ins and Tanita reading, unchanged; her history shown',await E(p,()=>D().logs.length===4&&D().hd.length===2&&D().body.length===1)&&(await txt(p)).includes('Historique'));
await E(p,()=>{switchProfile('M')});
ok('A. No error in the new version',!p.errs.length,p.errs.join(' | '));
// the version in use, opened again on the same storage (going back, or a second device restoring the same backup)
const po=await ctx.newPage();po.errs=[];po.on('pageerror',e=>po.errs.push(e.message));await po.clock.install({time:T+3600e3});await po.clock.pauseAt(T+3601e3);
await po.goto(oldUrl);
const ov=await E(po,()=>({warn:!$('storage-warning').hidden&&$('storage-warning').textContent,M:S.d.M.logs.length,F:S.d.F.logs.length,body:S.d.M.body.length+S.d.F.body.length,hd:S.d.M.hd.length+S.d.F.hd.length,rq:Object.keys(S.d.M.rq).length,ver:VER}));
ok('A. The version in use reads the data the new version saved: 8 + 4 workouts, Tanita and weigh-ins, no warning',ov.ver==='2026-11-25a'&&!ov.warn&&ov.M===8&&ov.F===4&&ov.body===3&&ov.hd===5&&ov.rq===1,JSON.stringify(ov));
ok('A. No error in the version in use',!po.errs.length,po.errs.join(' | '));
await ctx.close();

// ======================================================================= B. backup file of the version in use → fresh install
({ctx,p}=await fresh());await p.goto(url);
await E(p,j=>{navigate('set');document.getElementById('bkc')?.setAttribute('open','');$('jx').value=j;restoreBackup()},raw);
if(await E(p,()=>$('action-dialog').open))await tap(p.locator('#action-accept'));
kept(await E(p,()=>S),'B. Backup of the version in use restored on a fresh install: everything there unchanged, workout in progress included');
kept(await E(p,()=>JSON.parse(localStorage.getItem('duofit'))),'B. …and stored on the phone, not only on screen');
const exp=await E(p,()=>backupText());
ok('B. No error',!p.errs.length,p.errs.join(' | '));await ctx.close();

// ======================================================================= C. export of the new version → restore
({ctx,p}=await fresh());await p.goto(url);
await E(p,j=>{navigate('set');document.getElementById('bkc')?.setAttribute('open','');$('jx').value=j;restoreBackup()},exp);
if(await E(p,()=>$('action-dialog').open))await tap(p.locator('#action-accept'));
const back=await E(p,()=>JSON.stringify(S));const d=diff(JSON.parse(back),JSON.parse(exp),'S');
ok('C. Export → restore: identical data, field for field',!d.length,d.slice(0,5).join(' | '));
kept(JSON.parse(back),'C. …and still everything the version in use wrote');
ok('C. No error',!p.errs.length,p.errs.join(' | '));await ctx.close();
// ======================================================================= D. machines: going back to the version in use and forth again
// (a rollback, or the version in use still open on a second device): what it keeps of the machine data, and what comes back
({ctx,p}=await fresh());await p.goto(url);await E(p,r=>{localStorage.setItem('duofit',r)},raw);await p.reload();
const mix=await E(p,()=>{const d=D();d.cur=null;d.gyms=[{id:'g1',n:'Salle test'}];d.gym='g1';
  d.mach={m1:{ex:'ms',n:'Rouge',g:'g1',set:'siège 3',inc:2.5,as:0},m2:{ex:'ms',n:'Bleue',g:'g1',set:'',inc:5,as:0}};d.lm={'g1|ms':'m1'};save();
  start('A',0);const i=cx().findIndex((e,k)=>sid(k)==='ms'),a=cur().ex[i];a[0].w=30;a[0].r='10';a[0].touchedR=true;done(i,0);mPick(i,'m2');
  for(const j of [1,2]){a[j].w=35;a[j].r='9';a[j].touchedR=true;done(i,j)}cx().forEach((e,k)=>{if(k!==i)cur().ex[k].forEach((q,j)=>{q.w=q.w||10;q.r='10';q.touchedR=true;done(k,j)})});fin();return i});
if(await E(p,()=>$('action-dialog').open))await tap(p.locator('#action-accept'));
const mine=await E(p,()=>{const l=D().logs.at(-1);return{ms:l.ms?.ms,mc:l.mc?.ms,n:D().logs.length}});
ok('D. This version: a workout on two machines saved set by set (Rouge, then Bleue × 2)',JSON.stringify(mine.ms)==='["m1","m2","m2"]'&&mine.mc==='m2'&&mine.n===8,JSON.stringify(mine));
const po2=await ctx.newPage();po2.errs=[];po2.on('pageerror',e=>po2.errs.push(e.message));await po2.clock.install({time:T+7200e3});await po2.clock.pauseAt(T+7201e3);await po2.goto(oldUrl);
const ov2=await E(po2,()=>{const w=!$('storage-warning').hidden;mergeH([{d:'2026-11-18',w:81.2,st:null,hr:null,sl:null}]);save();return{w,n:S.d.M.logs.length,last:S.d.M.logs.at(-1).ex.ms.map(q=>q.w)}});
ok('D. The version in use opens it (no warning, the workout with its loads 30, 35, 35) and saves a weigh-in',!ov2.w&&ov2.n===8&&JSON.stringify(ov2.last)==='[30,35,35]'&&!po2.errs.length,JSON.stringify(ov2)+po2.errs.join(' | '));
await po2.close();await p.reload();
const again=await E(p,()=>{const d=D(),l=d.logs.at(-1);return{ms:l.ms?.ms,m1:setsOn(l,'ms','m1').map(q=>q.w),m2:setsOn(l,'ms','m2').map(q=>q.w),mach:Object.keys(d.mach||{}).length,set:d.mach?.m1?.set,hd:d.hd.length,warn:!$('storage-warning').hidden}});
ok('D. Back in this version: both machines, their settings and the machine of every set are still there; the weigh-in made meanwhile too',
  JSON.stringify(again.ms)==='["m1","m2","m2"]'&&JSON.stringify(again.m1)==='[30]'&&JSON.stringify(again.m2)==='[35,35]'&&again.mach===2&&again.set==='siège 3'&&again.hd===4&&!again.warn,JSON.stringify(again));
ok('D. No error',!p.errs.length,p.errs.join(' | '));await ctx.close();
console.log(`\n${R.length-fails}/${R.length} passed`);
await b.close();server.close();process.exit(fails?1:0);
})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
