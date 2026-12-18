// v2026-12-04c — Migration (Astra, priority): backups and phone data of EVERY earlier version opened by this one.
// Fixtures: tests/fixtures/v<version>.json, one per data format DUOFIT has had (2026-11-13g → 2026-11-25a) and the version on
// main since PRs #12–#14 (2026-12-04e: same format as this one, but it is what the phone holds today), each written by
// that version itself (tests/fixtures/make-old-fixture.js; all values made up). A backup file of those versions is the same
// text as what they store on the phone, so each fixture is both.
// For each version: A. update in place — that version first shows the data, then this one: everything kept field by field
// (workouts with loads, reps and dates, Lui and Elle, weigh-ins, measurements, Tanita, notes, pins, days, settings, hermit
// reference), a copy kept before anything is written, the workout in progress carries on and is saved, closing/reopening
// changes nothing, old loads stay "Machine non précisée" even once a machine exists; B. its backup restored on a phone that
// already has data: replaced, with a copy of the replaced data to go back to; C. export → restore → reopen: identical.
// Then: D. linking old history to a machine (preview, confirmation, only what was ticked, undo); E. invalid files refused,
// nothing overwritten; F. 2026-11-25a (on main before PRs #12–#14) reads what this one writes and gives it back intact;
// G. the oldest body-weight list format still read; H. no room for the copy; I. small iPhone; J. the earlier version
// (2026-12-04e), data as it stores it on the phone (internal mark), both ways, with his new B (trunk block).
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{execFileSync}=require('node:child_process');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
// the commit of each earlier version on main (to open its data with the version itself)
const COMMIT={'2026-11-13g':'a5d2a33','2026-11-13h':'7b42182','2026-11-14a':'f85503e','2026-11-14d':'1d6114c','2026-11-14q':'31ed95d','2026-11-16b':'d2846ec','2026-11-25a':'d457fb3','2026-12-04e':'ff60a60'};
const R=[];let fails=0;const ok=(n,c,x='')=>{const l=(c?'PASS ':'FAIL ')+n+(x&&!c?' — '+String(x).replace(/\s+/g,' ').slice(0,400):'');R.push(l);console.log(l);if(!c)fails++};
(async()=>{
const fx=Object.keys(COMMIT).map(v=>{const raw=fs.readFileSync(path.join(__dirname,'fixtures',`v${v}.json`),'utf8');return{v,raw:JSON.stringify(JSON.parse(raw)),F0:JSON.parse(raw)}});
// Use the last release before the gym migration as a real writer too.
COMMIT['2026-12-07m']='ee3b0bd';
const old={};for(const v of Object.keys(COMMIT))try{old[v]=execFileSync('git',['show',COMMIT[v]+':index.html'],{cwd:root,encoding:'utf8',maxBuffer:1<<26})}catch{}
ok(`Setup: the ${Object.keys(COMMIT).length} earlier versions are available to open their own data (CI needs fetch-depth: 0)`,Object.keys(COMMIT).every(v=>(old[v]||'').includes(`const VER="${v}"`)),Object.keys(COMMIT).filter(v=>!old[v]).join(' '));
// earlier versions are served on the same address (so they share the phone's storage) at /Duo-fit-old/<version>/
const server=http.createServer((req,res)=>{const route=new URL(req.url,'http://x').pathname,mo=/^\/Duo-fit-old\/([0-9a-z-]+)\/$/.exec(route);
  if(mo&&old[mo[1]]){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(old[mo[1]])}
  const name=route===base?'index.html':route.slice(base.length);
  if(!route.startsWith(base)||!FILES.includes(name)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',name.endsWith('html')?'text/html; charset=utf-8':name.endsWith('js')?'application/javascript':name.endsWith('png')?'image/png':'application/manifest+json');
  res.end(fs.readFileSync(path.join(root,name)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port,url=origin+base,oldUrl=v=>origin+'/Duo-fit-old/'+v+'/';
const b=await BR.launch();const T=Date.UTC(2026,10,18,17,1);
const fresh=async()=>{const ctx=await b.newContext({...BR.dev('iPhone SE'),locale:'fr-FR',timezoneId:'Europe/Paris'});await ctx.addInitScript(IOS);return ctx};
const page=async(ctx,at=T)=>{const p=await ctx.newPage();p.setDefaultTimeout(8000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('dialog',d=>d.accept());await p.clock.install({time:at});await p.clock.pauseAt(at+1000);return p};
const E=(p,f,a)=>p.evaluate(f,a),txt=async p=>(await p.textContent('#v')).replace(/[\u00a0\u202f]/g,' ');
const tap=loc=>loc.evaluate(el=>el.click());const accept=async p=>{if(await E(p,()=>$('action-dialog').open))await tap(p.locator('#action-accept'))};
const restore=async(p,raw)=>{await E(p,j=>{navigate('set');document.getElementById('bkc')?.setAttribute('open','');$('jx').value=j;restoreBackup()},raw);await accept(p)};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// field by field: everything the earlier version wrote must be there with the same value (this version may only add fields)
const diff=(got,want,where)=>{const out=[];const walk=(g,w,k)=>{if(same(g,w)||(w===undefined&&g&&typeof g==='object'&&!Object.keys(g).length))return;
  if(w&&typeof w==='object'&&g&&typeof g==='object'&&!Array.isArray(w)){for(const x of Object.keys(w))walk(g[x],w[x],k+'.'+x)}
  else if(Array.isArray(w)&&Array.isArray(g)&&g.length===w.length)w.forEach((x,i)=>walk(g[i],x,k+'['+i+']'));else out.push(k+': '+JSON.stringify(w)?.slice(0,80)+' → '+JSON.stringify(g)?.slice(0,80))};walk(got,want,where);return out};
const kept=(st,F0,{cur=true,skipLogs=0}={})=>{const d=[];for(const k of ['M','F']){const a=st.d[k],o=F0.d[k];
    d.push(...diff(a.logs.slice(0,o.logs.length),o.logs,k+'.logs'));
    for(const f of ['hd','ms','body','rq','notes','sub','sched'])d.push(...diff(a[f],o[f],k+'.'+f));
    for(const f of Object.keys(o.pf))d.push(...diff(a.pf[f],o.pf[f],k+'.pf.'+f));
    if(cur)d.push(...diff(a.cur,o.cur,k+'.cur'))}
  d.push(...diff(st.p,F0.p,'p'),...diff(st.lg,F0.lg,'lg'));return d};
const what=F0=>['M','F'].map(k=>`${k==='M'?'Lui':'Elle'} ${F0.d[k].logs.length} séances, ${F0.d[k].hd.length} pesées${F0.d[k].ms?.length?', '+F0.d[k].ms.length+' mensurations':''}${F0.d[k].body?.length?', '+F0.d[k].body.length+' Tanita':''}`).join(' · ');

for(const {v,raw,F0} of fx){const tag=`[${v}] `;
  // ======================================================================= A. update in place
  let ctx=await fresh();const p0=await page(ctx);await p0.goto(oldUrl(v));await E(p0,r=>{localStorage.setItem('duofit',r)},raw);await p0.reload();
  const was=await E(p0,()=>{U.tab='today';go();const c=cur();return{ids:cx().map((e,i)=>sid(i)),s:c.ex[0].map(s=>[s.w,s.r,s.ok]),p:S.p}});
  ok(tag+'A. Before: that version opens its data and shows the workout in progress (2 sets validated)',!p0.errs.length&&was.s.filter(x=>x[2]).length===2,JSON.stringify(was)+p0.errs.join(' | '));
  await p0.close();
  let p=await page(ctx);await p.goto(url);
  ok(tag+'A. Opened by the new version: no "invalid data" warning, same profile on screen',await E(p,(pp)=>$('storage-warning').hidden&&S.p===pp,was.p));
  let d=kept(await E(p,()=>S),F0);ok(tag+'A. Everything kept, field by field — '+what(F0),!d.length,d.slice(0,6).join(' | '));
  const cp=await E(p,()=>({...copyOf('maj'),ver:VER}));
  ok(tag+'A. A copy of the data as that version left it is kept before anything is written over it',!!cp.raw&&cp.raw===raw&&cp.from===''&&cp.to===cp.ver,cp&&JSON.stringify({len:cp.raw.length,from:cp.from,to:cp.to}));
  await E(p,()=>{navigate('set')});
  ok(tag+'A. Profil → Sauvegarde lists it ("Avant la mise à jour · version précédente"), to download or go back to',/Avant la mise à jour · \d+ \S+ \d\d:\d\d · version précédente/.test(await txt(p)));
  // the workout in progress carries on
  await E(p,()=>{U.tab='today';go()});
  const c0=await E(p,()=>({ids:cx().map((e,i)=>sid(i)),s:cur().ex[0].map(s=>[s.w,s.r,s.ok])}));
  ok(tag+'A. Workout in progress: same exercises in the same order, same sets, as that version showed',same(c0,{ids:was.ids,s:was.s}),JSON.stringify({now:c0,was}));
  await E(p,()=>{const s=cur().ex[0][2];s.r='8';s.touchedR=true;done(0,2);go()});await E(p,()=>{fin()});await accept(p);
  let st=await E(p,()=>JSON.parse(localStorage.getItem('duofit')));const L=st.d.M.logs.at(-1),w0=was.s[0][0];
  ok(tag+`A. Finished and saved: the 3 sets of the first exercise (${w0} × 9, 8, 8), the note`,st.d.M.logs.length===F0.d.M.logs.length+1&&!st.d.M.cur&&same(L.ex[was.ids[0]]?.map(s=>[s.w,s.r]),[[w0,9],[w0,8],[w0,8]])&&L.note==='séance coupée par la mise à jour',JSON.stringify({n:st.d.M.logs.length,ex:L.ex[was.ids[0]],note:L.note}));
  d=kept(st,F0,{cur:false});ok(tag+'A. After the new version wrote, every earlier record is stored unchanged',!d.length,d.slice(0,5).join(' | '));
  ok(tag+'A. The workouts of before have no machine: "Machine non précisée"',st.d.M.logs.every(l=>!l.mc&&!l.ms));
  // closing and reopening
  const before=await E(p,()=>localStorage.getItem('duofit'));await p.close();p=await page(ctx);await p.goto(url);
  ok(tag+'A. Closed and reopened: the same data, the copy unchanged (not replaced by later data)',await E(p,(b)=>localStorage.getItem('duofit')===b&&$('storage-warning').hidden,before)&&await E(p,r=>copyOf('maj').raw===r,raw));
  // a machine set up afterwards for an exercise done before: the old loads are not given to it
  const mx=await E(p,()=>{const id=Object.keys(E).find(x=>isMachEx(x)&&D().logs.filter(l=>l.ex[x]).length>=2);if(!id)return null;const d=D();
    d.gyms=[{id:'g1',n:'Salle test'}];d.gym='g1';d.mach={m1:{ex:id,n:'Rouge',g:'g1',set:'',inc:2.5,as:0}};d.lm={['g1|'+id]:'m1'};save();
    const e=Object.values(P[S.p]).flatMap(w=>w.ex).find(x=>x[0]===id)||[id,3,8,12,90,2],g=sug(id,e,'A');
    U.ex=id;U.exm=null;navigate('prg');const prg=document.getElementById('v').textContent;navigate('set');const prof=document.getElementById('machc').textContent;
    return{id,n:D().logs.filter(l=>l.ex[id]).length,none:D().logs.filter(l=>l.ex[id]).every(l=>mOf(l,id)===''&&setsOn(l,id,'').length===l.ex[id].length),g,prg:prg.includes('tu peux les rattacher'),prof}});
  ok(tag+'A. A machine created afterwards for an exercise done before: its old workouts stay "non précisée", the first load on it is set by feel',
    !!mx&&mx.none&&mx.g.w===''&&mx.prg&&mx.prof.includes(`Rattacher l'historique sans machine (${mx.n} séance`),JSON.stringify(mx).slice(0,300));
  ok(tag+'A. No error',!p.errs.length,p.errs.join(' | '));await ctx.close();

  // ======================================================================= B. its backup restored on a phone that already has data
  ctx=await fresh();p=await page(ctx);await p.goto(url);
  await E(p,()=>{const d=S.d.M;d.logs=[{pr:[],date:Date.now()-864e5,wk:'B',dur:40,ex:{ms:[{w:50,r:10}]},note:'déjà sur le téléphone',...workoutTotals({ms:[{w:50,r:10}]}),tg:{},nx:{}}];save();go()});
  await E(p,()=>{navigate('set')});await p.clock.runFor(50);const mine=await E(p,()=>localStorage.getItem('duofit'));
  await restore(p,raw);
  d=kept(await E(p,()=>JSON.parse(localStorage.getItem('duofit'))),F0);
  ok(tag+'B. Backup restored on a phone that had data: everything there, field by field (stored, not only on screen)',!d.length,d.slice(0,5).join(' | '));
  const ci=await E(p,()=>copyOf('imp'));
  ok(tag+'B. The replaced data is kept as a copy ("Avant le dernier import")',!!ci&&ci.raw===mine);
  await E(p,()=>{navigate('set');copyBack('imp')});await accept(p);
  ok(tag+'B. "Revenir à cette copie": the phone\'s own data is back',await E(p,()=>S.d.M.logs.length===1&&S.d.M.logs[0].note==='déjà sur le téléphone'));
  await restore(p,raw);const exp=await E(p,()=>backupText());
  ok(tag+'B. No error',!p.errs.length,p.errs.join(' | '));await ctx.close();

  // ======================================================================= C. export → restore → reopen
  ctx=await fresh();p=await page(ctx);await p.goto(url);await restore(p,exp);
  let back=await E(p,()=>JSON.stringify(S));d=diff(JSON.parse(back),JSON.parse(exp),'S');
  await p.reload();const again=await E(p,()=>JSON.stringify(S));d.push(...diff(JSON.parse(again),JSON.parse(exp),'S(reopened)'));
  ok(tag+'C. Export → restore → close and reopen: identical, field for field',!d.length,d.slice(0,5).join(' | '));
  d=kept(JSON.parse(again),F0);ok(tag+'C. …and still everything that version wrote',!d.length,d.slice(0,5).join(' | '));
  ok(tag+'C. The backup file carries no internal mark',!exp.includes('"_w"'));
  ok(tag+'C. No error',!p.errs.length,p.errs.join(' | '));await ctx.close();
}

// ======================================================================= D. linking old history to a machine, by choice
for(const v of ['2026-11-13g','2026-11-25a']){const {raw}=fx.find(x=>x.v===v),tag=`[${v}] `;
  const ctx=await fresh(),p=await page(ctx);await p.goto(url);await E(p,r=>{localStorage.setItem('duofit',r)},raw);await p.reload();
  const s0=await E(p,()=>{const id=Object.keys(E).find(x=>isMachEx(x)&&D().logs.filter(l=>l.ex[x]).length>=2),d=D();d.cur=null;
    d.mach={m1:{ex:id,n:'Rouge',g:null,set:'',inc:2.5,as:0},m2:{ex:id,n:'Bleue',g:null,set:'',inc:5,as:0}};d.lm={['|'+id]:'m1'};save();navigate('set');return{id,logs:JSON.stringify(D().logs),dates:D().logs.filter(l=>l.ex[id]).map(l=>l.date)}});
  await tap(p.locator('#machc .mcrow[data-m="m1"] .asgb'));
  const pv=await E(p,(dt)=>{asgTog(dt);return{boxes:document.querySelectorAll('#machc .asr input').length,on:document.querySelectorAll('#machc .asr input:checked').length,prev:document.querySelector('#machc .asp').textContent}},s0.dates[0]);
  const n=s0.dates.length-1;
  ok(tag+`D. Panel: the ${s0.dates.length} workouts without a machine listed, all ticked; one unticked → preview of the ${n} left, with loads and dates`,
    pv.boxes===s0.dates.length&&pv.on===n&&pv.prev.startsWith(`Aperçu : ${n} séance`)&&pv.prev.includes('→ « Rouge »'),JSON.stringify(pv));
  await E(p,()=>document.querySelector('#machc .asg button.p').click());
  ok(tag+'D. Confirmation asked before anything changes',await E(p,()=>$('action-dialog').open&&$('action-detail').textContent.includes('passeront de « Machine non précisée » à « Rouge »'))&&await E(p,l=>JSON.stringify(D().logs)===l,s0.logs));
  await accept(p);
  const s1=await E(p,({id,dates})=>{const L=D().logs;return{on:L.filter(l=>l.ex[id]&&mOf(l,id)==='m1').map(l=>l.date),left:L.filter(l=>l.ex[id]&&mOf(l,id)==='').map(l=>l.date),
    others:JSON.stringify(L.map(l=>{const c=JSON.parse(JSON.stringify(l));if(c.mc){delete c.mc[id];if(!Object.keys(c.mc).length)delete c.mc}if(c.ma){delete c.ma[id];if(!Object.keys(c.ma).length)delete c.ma}return c})),
    g:sug(id,Object.values(P[S.p]).flatMap(w=>w.ex).find(x=>x[0]===id),'A').w,bleue:L.filter(l=>mOf(l,id)==='m2').length}},s0);
  ok(tag+`D. Linked: exactly the ${n} ticked workouts are on "Rouge", the unticked one stays "non précisée", nothing on "Bleue"`,same(s1.on,s0.dates.slice(1))&&same(s1.left,[s0.dates[0]])&&s1.bleue===0,JSON.stringify(s1).slice(0,300));
  ok(tag+'D. Nothing else changed: every other field of every workout identical',s1.others===s0.logs);
  ok(tag+'D. "Rouge" now starts from that history (a load is proposed, not "by feel")',typeof s1.g==='number'&&s1.g>0,s1.g);
  await p.reload();ok(tag+'D. Kept after closing and reopening',await E(p,({id})=>D().logs.filter(l=>l.ex[id]&&mOf(l,id)==='m1').length,s0)===n);
  await E(p,()=>{navigate('set')});await E(p,()=>asgUndo('m1'));await accept(p);
  ok(tag+'D. "Détacher": back to exactly the data before linking',await E(p,l=>JSON.stringify(D().logs)===l,s0.logs));
  ok(tag+'D. No error',!p.errs.length,p.errs.join(' | '));await ctx.close();
}

// ======================================================================= E. invalid files: refused, nothing overwritten
{const ctx=await fresh(),p=await page(ctx);await p.goto(url);const raw=fx.at(-1).raw;await E(p,r=>{localStorage.setItem('duofit',r)},raw);await p.reload();
  // the app's own pending writes (e.g. the exercises drawn for the week) are let through first; then only the data is compared
  const now=()=>E(p,()=>{const x=JSON.parse(localStorage.getItem('duofit'));delete x._w;return{ls:JSON.stringify(x),S:JSON.stringify(S),imp:localStorage.getItem('duofit-copy-imp')}});
  await E(p,()=>{navigate('set')});await p.clock.runFor(50);const before=await now();
  const bad=[['not JSON at all','bonjour'],['empty file',''],['a cut file (the end missing)',raw.slice(0,Math.floor(raw.length*.6))],['JSON of another app','{"foo":1,"bar":[1,2]}'],
    ['profiles missing',JSON.stringify({p:'M',lg:'fr',d:{M:JSON.parse(raw).d.M}})],['workouts not a list',(()=>{const x=JSON.parse(raw);x.d.M.logs='oops';return JSON.stringify(x)})()],
    ['a workout without a date',(()=>{const x=JSON.parse(raw);delete x.d.M.logs[0].date;return JSON.stringify(x)})()],['a set with a negative load',(()=>{const x=JSON.parse(raw);Object.values(x.d.M.logs[0].ex)[0][0].w=-5;return JSON.stringify(x)})()],
    ['an unknown exercise',(()=>{const x=JSON.parse(raw);x.d.M.logs[0].ex.zzz=[{w:10,r:10}];return JSON.stringify(x)})()]];
  for(const [name,j] of bad){await E(p,j=>{$('notice').textContent='';navigate('set');$('jx').value=j;restoreBackup()},j);
    const r={...await E(p,()=>({dialog:$('action-dialog').open,notice:$('notice').textContent})),...await now()};await p.clock.runFor(50);Object.assign(r,await now());
    ok(`E. Invalid file (${name}): refused ("Données invalides"), nothing asked, nothing overwritten (memory, storage, copies)`,!r.dialog&&r.notice.includes('Données invalides')&&r.ls===before.ls&&r.S===before.S&&r.imp===before.imp,JSON.stringify({dialog:r.dialog,notice:r.notice,ls:r.ls===before.ls,S:r.S===before.S,imp:r.imp===before.imp}))}
  ok('E. No error',!p.errs.length,p.errs.join(' | '));await ctx.close()}

// ======================================================================= F. the version in use reads what this one writes
{const {raw,F0:F25}=fx.find(x=>x.v==='2026-11-25a');const ctx=await fresh(),p=await page(ctx);await p.goto(url);await E(p,r=>{localStorage.setItem('duofit',r)},raw);await p.reload();
  await E(p,()=>{const d=D();d.cur=null;d.gyms=[{id:'g1',n:'Salle test'}];d.gym='g1';d.mach={m1:{ex:'ms',n:'Rouge',g:'g1',set:'siège 3',inc:2.5,as:0},m2:{ex:'ms',n:'Bleue',g:'g1',set:'',inc:5,as:0}};d.lm={'g1|ms':'m1'};save();
    start('A',0);const i=cx().findIndex((e,k)=>sid(k)==='ms'),a=cur().ex[i];a[0].w=30;a[0].r='10';a[0].touchedR=true;done(i,0);mPick(i,'m2');
    for(const j of [1,2]){a[j].w=35;a[j].r='9';a[j].touchedR=true;done(i,j)}cx().forEach((e,k)=>{if(k!==i)cur().ex[k].forEach((q,j)=>{q.w=q.w||10;q.r='10';q.touchedR=true;done(k,j)})});fin()});await accept(p);
  // The gym now remembers a first machine for each other machine exercise actually done.
  // Check exact contents before and after the round trip, including colours and last choices.
  const machineState=()=>{const d=D();return {mach:d.mach,lm:d.lm,mc:d.logs.at(-1).mc}};
  const before=await E(p,machineState);
  const expectedLm=await E(p,()=>{
    const d=D(),lm={...d.lm};
    for(const l of d.logs)for(const id of Object.keys(l.ex)){
      if(isMachEx(id)&&!Object.values(d.mach).some(x=>x.ex===id)&&!Object.keys(lm).some(k=>k.endsWith('|'+id))&&setsOn(l,id,"").length)
        lm['g1|'+id]="";
    }
    return lm
  });
  ok('F. Exactly the two named machines plus one per other machine exercise, none for free weights',await E(p,()=>{
    const d=D(),l=d.logs.at(-1),ids=Object.keys(l.ex).filter(isMachEx),others=ids.filter(id=>id!=='ms');
    return Object.keys(d.mach).length===2+others.length&&Object.keys(l.mc).length===ids.length&&
      l.mc.ms==='m2'&&d.mach.m1.n==='Rouge'&&d.mach.m2.n==='Bleue'&&others.every(id=>{
        const m=l.mc[id],x=d.mach[m];return x?.ex===id&&x.g==='g1'&&x.n==='Machine 1'&&x.hue===0&&d.lm['g1|'+id]===m
      })
  }));
  const n=await E(p,()=>D().logs.length),po=await page(ctx,T+7200e3);await po.goto(oldUrl('2026-11-25a'));
  const ov=await E(po,()=>{const w=!$('storage-warning').hidden;mergeH([{d:'2026-11-18',w:81.2,st:null,hr:null,sl:null}]);save();return{w,n:S.d.M.logs.length,last:S.d.M.logs.at(-1).ex.ms.map(q=>q.w),F:S.d.F.logs.length}});
  ok('F. 2026-11-25a (on main before PRs #12–#14) opens what this one wrote (two machines, set by set): no warning, the workout with its loads, Elle too',!ov.w&&ov.n===n&&same(ov.last,[30,35,35])&&ov.F===F25.d.F.logs.length&&!po.errs.length,JSON.stringify(ov)+po.errs.join(' | '));
  await po.close();await p.reload();
  const ag=await E(p,()=>{const d=D(),l=d.logs.at(-1);return{ms:l.ms?.ms,m1:setsOn(l,'ms','m1').map(q=>q.w),m2:setsOn(l,'ms','m2').map(q=>q.w),mach:Object.keys(d.mach||{}).length,set:d.mach?.m1?.set,hd:d.hd.length,warn:!$('storage-warning').hidden}});
  // v2026-12-14a: machines, colours and each set's machine come back exactly; the last choices too, plus — at the reload —
  // only the binding of the history saved without a machine to the gym in use ("" = "Machine non précisée", read by old versions)
  const keptMachines=async b=>require("node:util").isDeepStrictEqual(await E(p,machineState),{...b,lm:expectedLm});
  ok('F. …and after it saved, this version gets every machine, setting and machine of each set back, plus the weigh-in made meanwhile',
    same(ag.ms,['m1','m2','m2'])&&same(ag.m1,[30])&&same(ag.m2,[35,35])&&ag.mach===Object.keys(before.mach).length&&await keptMachines(before)&&ag.set==='siège 3'&&ag.hd===F25.d.M.hd.length+1&&!ag.warn,JSON.stringify(ag));
  // the announced limit: a workout this version added (assisted pull-up on a counterweight machine) cannot be read there
  await E(p,()=>{const d=D(),ex={apu:[{w:30,r:8}]};d.logs.push({pr:[],date:Date.now(),wk:'B',dur:20,ex,note:'',sets:1,vol:0,bw:80,tg:{},nx:{}});save()});
  const withNew=await E(p,()=>localStorage.getItem('duofit')),po3=await page(ctx,T+9000e3);await po3.goto(oldUrl('2026-11-25a'));
  const lim=await E(po3,()=>{const w=!$('storage-warning').hidden,txt=$('storage-warning').textContent;try{D().hd.push({d:'2026-11-19',w:80});save()}catch{}return{w,txt}});
  ok('F. Limit (announced in the app): data holding an exercise added since (assisted pull-up) is not read by 2026-11-25a — it says so and writes nothing',lim.w&&await E(po3,()=>localStorage.getItem('duofit'))===withNew,JSON.stringify(lim));
  await po3.close();await p.reload();ok('F. …and this version still has everything',await E(p,()=>$('storage-warning').hidden&&D().logs.at(-1).ex.apu?.[0]?.w===30));
  ok('F. No error',!p.errs.length,p.errs.join(' | '));await ctx.close()}

// ======================================================================= G. the oldest body-weight list (before the dated weigh-ins)
{const x=JSON.parse(fx[0].raw);x.d.M.bw=[80.2,79.8];x.d.M.hd=[];const ctx=await fresh(),p=await page(ctx);await p.goto(url);await E(p,r=>{localStorage.setItem('duofit',r)},JSON.stringify(x));await p.reload();
  const g=await E(p,()=>({warn:!$('storage-warning').hidden,hd:S.d.M.hd,logs:S.d.M.logs.length}));
  ok('G. A plain list of body weights (oldest format) becomes two weigh-ins; the workouts are all there',!g.warn&&same(g.hd,[{d:'old-0',w:80.2},{d:'old-1',w:79.8}])&&g.logs===fx[0].F0.d.M.logs.length,JSON.stringify(g));
  await ctx.close()}
// ======================================================================= H. no room for the copy before the update
{const {raw}=fx[0];const ctx=await fresh();await ctx.addInitScript(()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(String(k).startsWith('duofit-copy'))throw new Error('QuotaExceededError');return o.call(this,k,v)}});
  const p=await page(ctx);await p.goto(url);await E(p,r=>{localStorage.setItem('duofit',r)},raw);await p.reload();await E(p,()=>{navigate('set')});
  const h=await E(p,()=>({fail:!!U.copyFail,banner:document.getElementById('bkc').textContent.includes('Copie automatique impossible'),stored:localStorage.getItem('duofit')}));
  ok('H. No room for the copy before the update: Profil says so and asks for a backup download; the data is still there as that version left it',h.fail&&h.banner&&h.stored===raw,JSON.stringify({fail:h.fail,banner:h.banner}));
  await ctx.close()}
// ======================================================================= I. the new rows fit a small iPhone, even with a wider font
{const ctx=await fresh(),p=await page(ctx);await p.goto(url);const {raw}=fx.at(-1);
  await p.addStyleTag({content:'body,button,input,select,textarea{font-family:"DejaVu Sans",Verdana,sans-serif!important;letter-spacing:.02em}'});
  await E(p,r=>{localStorage.setItem('duofit',r)},raw);await p.reload();await p.addStyleTag({content:'body,button,input,select,textarea{font-family:"DejaVu Sans",Verdana,sans-serif!important;letter-spacing:.02em}'});
  await restore(p,raw);await E(p,()=>{const d=D();d.cur=null;d.mach={m1:{ex:'ms',n:'Machine rouge du fond',g:null,set:'siège 3',inc:2.5,as:0}};save();navigate('set')});
  const o1=await E(p,()=>({doc:document.documentElement.scrollWidth-innerWidth,rows:[...document.querySelectorAll('#bkc .cpy,#machc .mcrow')].filter(e=>e.scrollWidth>e.clientWidth+1).length}));
  await E(p,()=>{U.asg='m1';go()});const o2=await E(p,()=>({doc:document.documentElement.scrollWidth-innerWidth,rows:[...document.querySelectorAll('#machc .asg, #machc .asg *')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflowX!=='visible').length}));
  const sumOk=await E(p,()=>{const s=document.querySelector('#bkc summary');s.scrollIntoView({block:'center'});const r=s.getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return!!e&&(e===s||s.contains(e))});
  ok('I. iPhone SE, wider font: the copies and the linking panel fit (no sideways overflow, nothing covering "Copier / coller en texte")',o1.doc<=0&&!o1.rows&&o2.doc<=0&&!o2.rows&&sumOk,JSON.stringify({o1,o2,sumOk}));
  await ctx.close()}
// ======================================================================= J. the earlier version (2026-12-04e) ↔ this one
{const {raw,F0}=fx.find(x=>x.v==='2026-12-04e');const ctx=await fresh();let po=await page(ctx);await po.goto(oldUrl('2026-12-04e'));
  await E(po,r=>{localStorage.setItem('duofit',r)},raw);await po.reload();
  // that version writes as it does on the phone: with its internal mark
  await E(po,()=>{mergeH([{d:'2026-11-18',w:81.3,st:null,hr:null,sl:null}]);save()});const phone=await E(po,()=>localStorage.getItem('duofit'));
  ok('J. Setup: 2026-12-04e stored the data with its own internal mark (as stored on a phone)',phone.includes('"_w"')&&!po.errs.length,po.errs.join(' | '));await po.close();
  let p=await page(ctx,T+3600e3);await p.goto(url);
  const j1=await E(p,()=>({w:!$('storage-warning').hidden,cp:copyOf('maj'),hd:D().hd.length,cur:cx().map((e,i)=>sid(i))}));
  ok('J. Opened by this version: no warning, the weigh-in it just added, the workout in progress (its A) carries on, a copy kept "from 2026-12-04e"',
    !j1.w&&j1.hd===F0.d.M.hd.length+1&&same(j1.cur,F0.d.M.cur.pl.map(e=>e[0]))&&j1.cp?.raw===phone&&j1.cp.from==='2026-12-04e'&&j1.cp.to===await E(p,()=>VER),JSON.stringify({...j1,cp:j1.cp&&{from:j1.cp.from,to:j1.cp.to,same:j1.cp.raw===phone}}));
  // (the rest that was running in the workout in progress has ended in the meantime: an hour later)
  const sj=await E(p,()=>{const x=JSON.parse(JSON.stringify(S));x.d.M.hd=x.d.M.hd.filter(h=>h.d!=='2026-11-18');return x});sj.d.M.cur.rest=F0.d.M.cur.rest;
  let d=kept(sj,F0);ok('J. …everything 2026-12-04e had, field by field (besides that weigh-in), the workout in progress included',!d.length,d.slice(0,6).join(' | '));
  // his new B (with the trunk block) done here, then read by 2026-12-04e
  const nb=await E(p,()=>{const d=D();d.cur=null;start('B',0);const ids=cx().map((e,i)=>sid(i));
    cx().forEach((e,k)=>cur().ex[k].forEach((q,j)=>{q.w=q.w||10;q.r='10';q.touchedR=true;done(k,j)}));fin();return ids});await accept(p);
  const mine=await E(p,()=>({n:D().logs.length,last:D().logs.at(-1)}));
  ok('J. His new B (2 back, biceps, triceps, trunk block…) saved here',mine.last.wk==='B'&&nb.length===7&&nb.some(id=>['pl','dbg','pal','sp'].includes(id))&&Object.keys(mine.last.ex).length===7,JSON.stringify(nb));
  await p.close();po=await page(ctx,T+7200e3);await po.goto(oldUrl('2026-12-04e'));
  const j2=await E(po,()=>{const w=!$('storage-warning').hidden,l=S.d.M.logs.at(-1);mergeH([{d:'2026-11-19',w:81.1,st:null,hr:null,sl:null}]);save();
    return{w,n:S.d.M.logs.length,wk:l.wk,ex:Object.keys(l.ex).length,F:S.d.F.logs.length}});
  ok('J. 2026-12-04e (back on main, or a tab left open) opens it: no warning, the new B with its 7 exercises, Elle too — and writes a weigh-in',
    !j2.w&&j2.n===mine.n&&j2.wk==='B'&&j2.ex===7&&j2.F===F0.d.F.logs.length&&!po.errs.length,JSON.stringify(j2)+po.errs.join(' | '));
  await po.close();p=await page(ctx,T+9000e3);await p.goto(url);
  const j3=await E(p,()=>({w:!$('storage-warning').hidden,last:D().logs.at(-1),hd:D().hd.length}));
  ok('J. …and this version gets the B back set for set, plus the weigh-in made there',!j3.w&&same(j3.last,mine.last)&&j3.hd===F0.d.M.hd.length+2,JSON.stringify({w:j3.w,hd:j3.hd,same:same(j3.last,mine.last)}));
  ok('J. No error',!p.errs.length,p.errs.join(' | '));await ctx.close()}
// K. On 07m, set a gym with unnamed history in both profiles. Exercise real
// storage migration, file restoration and idempotence after a second reload.
{
  const ctx=await fresh(),po=await page(ctx);
  await po.goto(oldUrl('2026-12-07m'));
  await E(po,r=>localStorage.setItem('duofit',r),fx.at(-1).raw);await po.reload();
  const base07=await E(po,()=>{
    for(const d of Object.values(S.d)){
      d.cur=null;d.pf.var="fix";d.gym="g1";d.gyms=[{id:"g1",n:"North"},{id:"g2",n:"South"}]
    }
    // Import happens on Profile, which prepares the weekly previews. Prepare
    // them on 07m too so both paths compare the same draws, field for field.
    for(const wk of ["A","B","C"])eff(wk);
    navigate("set");save();return {phone:localStorage.getItem('duofit'),file:backupText()}
  });
  ok('K. Marked by 07m on both profiles',JSON.parse(base07.phone)._w.v==='2026-12-07m'&&!po.errs.length);
  await po.close();
  const p=await page(ctx);await p.goto(url);
  const a=await E(p,()=>({cp:copyOf('maj'),data:JSON.parse(backupText())}));
  ok('K. The automatic copy precedes the first gym write',a.cp?.raw===base07.phone&&a.cp.from==='2026-12-07m');
  const before=JSON.parse(base07.file),exact=require("node:util").isDeepStrictEqual;
  for(const key of ['M','F']){
    const d=a.data.d[key],lm=d.lm;
    ok('K. '+key+' inherits only the original gym and all past measurements and sets survive',
      lm?.['g1|lp']===''&&Object.keys(lm).every(k=>k.startsWith('g1|'))&&!diff(d,before.d[key],key).length);
  }
  await p.reload();
  ok('K. Two launches give the same backup',exact(await E(p,()=>JSON.parse(backupText())),a.data));
  // the import is done on Profile, which prepares the weekly previews; since v2026-12-18e they also draw the exercise of his new
  // leg-curl slot: the migrated data is looked at on Profile too, so both paths compare the same draws, field for field
  await E(p,()=>navigate('set'));const onSet=await E(p,()=>JSON.parse(backupText()));
  await restore(p,base07.file);
  const imported=await E(p,()=>JSON.parse(backupText()));
  ok('K. File import gives the same result immediately',exact(imported,onSet)&&!p.errs.length,
    [...p.errs,...diff(imported,onSet,"import"),...diff(onSet,imported,"disk")].join(' | '));
  await ctx.close()
}
console.log(`\n${R.length-fails}/${R.length} passed`);
await b.close();server.close();process.exit(fails?1:0);
})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
