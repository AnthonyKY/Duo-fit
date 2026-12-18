// v2026-12-18d — Mode Ermite: a reference only takes the place of an exercise of the same movement. Found by Astra on 18/12
// in his backup (Haut/Bas/Haut, Ermite on): a hammer-curl reference took the triceps slot (biceps and triceps are both "ar"),
// so about 5 triceps sets a week became curls. Made-up data only.
// 1. Astra's minimal reproduction: in Haut 1 (U) the hammer-curl reference takes the curl slot, the triceps stay
// 2. every exercise as a reference, in every workout of both profiles and both programmes: each replacement is the same
//    movement (the slot's list allows it, or both share a main muscle); references are still placed
// 3. through the whole workout (time budget, exclusions, Haut/Bas/Haut): a curl reference no longer removes a triceps exercise
//    (its longer rests may still cost the last set of a full workout, as any reference)
// 4. everything else as v2026-12-16d: Ermite off, and every reference that 16d already placed on the same movement
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{execFileSync}=require('node:child_process');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const REF='bef5498'; // v2026-12-16d
const R=[];let fails=0;const ok=(n,c,x='')=>{const l=(c?'PASS ':'FAIL ')+n+(x?' — '+String(x).slice(0,400):'');R.push(l);console.log(l);if(!c)fails++};
const oldHtml=execFileSync('git',['show',`${REF}:index.html`],{cwd:root,maxBuffer:64<<20}).toString();let serveOld=false;
(async()=>{
const server=http.createServer((req,res)=>{const route=new URL(req.url,'http://x').pathname,name=route===base?'index.html':route.slice(base.length);
  if(!route.startsWith(base)||!FILES.includes(name)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',name.endsWith('html')?'text/html; charset=utf-8':name.endsWith('js')?'application/javascript':name.endsWith('png')?'image/png':'application/manifest+json');
  res.setHeader('Cache-Control','no-store');res.end(name==='index.html'&&serveOld?oldHtml:fs.readFileSync(path.join(root,name)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+base;
const b=await BR.launch(),dev=BR.dev(BR.device||'iPhone 16 Plus'),tag=`[${BR.device||'iPhone 16 Plus'}] `;
const T0=new Date(2026,11,18,18,0).getTime();
async function open(old=false){serveOld=old;const ctx=await b.newContext({...dev,locale:'fr-FR',timezoneId:'Europe/Paris',serviceWorkers:'block'});await ctx.addInitScript(IOS);
  const p=await ctx.newPage();p.setDefaultTimeout(15000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.clock.install({time:T0});await p.clock.pauseAt(T0+1000);
  await p.goto(url);await p.waitForFunction(()=>typeof go==='function');p.ctx=ctx;return p}
const E=(p,f,a)=>p.evaluate(f,a);

// ===== 1. Astra's reproduction
{const p=await open();
 const r=await E(p,()=>{S.p='M';Object.assign(D().pf,{erm:true,split:'ulu',back:true,lvl:'adv',time:60,var:'fix'});D().rq={hmc:{w:16,r:12}};
   const xs=prog().U.ex.map((e,i)=>[...e.slice(0,7),i]),before=xs.map(e=>e[0]);rqFit('U',xs);return{before,after:xs.map(e=>e[0]),slots:xs.map(e=>slotOf('U',e[7])[0])}});
 const tri=r.slots.indexOf('tri'),bi=r.slots.indexOf('bi');
 ok(tag+'1. Haut 1 : la référence curl marteau prend le créneau du curl, l\'extension triceps reste',r.after[tri]===r.before[tri]&&r.after[bi]==='hmc',JSON.stringify(r));
 ok(tag+'1. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===== 2. every reference, every workout
{const p=await open();
 const r=await E(p,()=>{const bad=[];let placed=0,refs=0;
   for(const k of ['M','F']){S.p=k;const d=D();for(const split of (k==='M'?['abc','ulu']:['abc'])){if(split==='ulu')d.pf.split='ulu';else delete d.pf.split;
     Object.assign(d.pf,{erm:true,back:false,lvl:'int',time:60,var:'fix'});
     for(const id of Object.keys(E)){d.rq={[id]:{w:20,r:10}};if(!(eligible(id,id)&&rqOn(id)))continue;refs++;
       for(const w of Object.keys(prog())){const xs=prog()[w].ex.map((e,i)=>[...e.slice(0,7),i]),before=xs.map(e=>e[0]);rqFit(w,xs);
         xs.forEach((e,i)=>{if(e[0]===before[i])return;placed++;const sl=slotOf(w,e[7]);
           if(!((PAT[sl[0]]||[]).includes(e[0])||rqMain(before[i]).some(z=>rqMain(e[0]).includes(z))))bad.push(`${k} ${w}: ${before[i]} (${sl[0]}) → ${e[0]}`)})}}}
     d.rq={};delete d.pf.erm}
   return{bad,placed,refs}});
 ok(tag+`2. Chaque exercice comme référence, chaque séance des deux profils et des deux programmes : toujours le même mouvement (${r.refs} références, ${r.placed} placements)`,!r.bad.length&&r.placed>100,r.bad.slice(0,6).join(' | '));
 ok(tag+'2. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===== 3. the whole workout: a curl reference never lowers the triceps
{const p=await open();
 const r=await E(p,()=>{const out=[];S.p='M';const d=D();
   for(const [split,ws] of [['ulu',['U','L','V']],['abc',['A','B','C']]])for(const time of [45,60,75])for(const no of [['mlr'],['mlr','ms']])for(const ref of ['hmc','idc','bcc','crc','spc']){
     if(split==='ulu')d.pf.split='ulu';else delete d.pf.split;Object.assign(d.pf,{erm:true,back:true,lvl:'adv',time,var:'fix',goal:'gain',no});
     const count=()=>{let tr=0,n=0;for(const w of ws){const e=eff(w);for(const x of e.ex){const m=mzOf(x[0]);if(m.tr===3){tr+=x[1];n++}}}return{tr,n}};
     // the triceps exercises keep their place; the reference's longer rests (+30 s a set) may cost the last set of the workout
     d.rq={};const a=count();d.rq={[ref]:{w:16,r:12}};const c=count();if(c.n<a.n||c.tr<a.tr-1)out.push(`${split} ${time} min ${no.join('+')} réf. ${ref} : triceps ${a.n} exercices / ${a.tr} séries → ${c.n} / ${c.tr}`)}
   d.rq={};delete d.pf.erm;return out});
 ok(tag+'3. Séances complètes (Haut/Bas/Haut et A/B/C, 45–75 min, avec ou sans développé épaules machine) : une référence de curl ne remplace plus aucun exercice de triceps (au plus 1 série en moins : ses repos plus longs allongent la séance)',!r.length,r.slice(0,4).join(' | '));
 ok(tag+'3. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===== 4. everything else as v2026-12-16d
{const sweep=()=>{const out=[];
   // v2026-12-18e adds a leg curl to his balanced A/V (checked in priorite.js, 1b): switched off here, to isolate the Ermite change
   if(typeof BASE_ADD!=='undefined')BASE_ADD.M={};
   for(const k of ['M','F']){S.p=k;const d=D();
     for(const erm of [false,true])for(const split of (k==='M'?['abc','ulu']:['abc']))for(const time of [30,60,90])for(const ref of ['','hmc','idc','rpd','lrr','lp','fdp']){
       if(split==='ulu')d.pf.split='ulu';else delete d.pf.split;Object.assign(d.pf,{erm,back:true,lvl:'adv',time,var:'fix'});d.rq=ref?{[ref]:{w:20,r:10}}:{};
       for(const w of Object.keys(prog())){const e=eff(w);out.push({key:[k,erm,split,time,ref,w].join('|'),ex:e.ex.map(x=>x.slice(0,8).join(',')).join(' ')})}}
     d.rq={};delete d.pf.erm}
   return out};
 const pn=await open(),po=await open(true);const a=await E(pn,sweep),c=await E(po,sweep);
 // a difference is allowed only with Ermite and a reference, where 16d put that reference on another movement
 const diffs=a.map((x,i)=>x.ex===c[i].ex?null:i).filter(i=>i!=null);
 const checked=await E(pn,([cases])=>cases.map(([key,oldEx])=>{const [k,erm,split,,ref,w]=key.split('|');S.p=k;if(split==='ulu')D().pf.split='ulu';else delete D().pf.split;
   const wrongOld=oldEx.split(' ').map(x=>x.split(',')).some(([id,,,,,,,o])=>id===ref&&!rqSame(ref,slotOf(w,+o),prog()[w].ex[+o]?.[0]||id));
   return{key,ok:erm==='true'&&!!ref&&wrongOld}}),[diffs.map(i=>[a[i].key,c[i].ex])]);
 const unexplained=checked.filter(x=>!x.ok).map(x=>x.key);
 ok(tag+`4. Sinon séances identiques à v2026-12-16d (${a.length} cas) ; chaque différence = une référence que la v16d plaçait sur un autre mouvement`,a.length===c.length&&!unexplained.length,unexplained.slice(0,5).join(' | '));
 console.log(`NOTE ${diffs.length} séance(s) différente(s) de la v16d, toutes avec Ermite et une référence que la v16d plaçait sur un autre mouvement`);
 ok(tag+'4. Aucune erreur de page',!pn.errs.length&&!po.errs.length,[...pn.errs,...po.errs].join(' | '));await pn.ctx.close();await po.ctx.close()}

await b.close();server.close();console.log(`${R.length-fails}/${R.length} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});
