// v2026-12-14a — Claude's counter-review of PRs #28 (navigation, free workouts, her Upper/Lower/Upper), #29 (machines per gym)
// and #30 (Ermite beyond the reference). One check per bug found and fixed; made-up data only.
// 1. history saved without a machine stays the default at a gym (it used to vanish: "Nouvelle machine", no load)
// 2. a free workout leaves the drawn exercises of the day it borrows alone
// 3. "changed machine?" needs ≥ 20 % and two load steps (one step up at 5 kg is a progression)
// 4. one workout below the range takes one step off (42 → 40), not −10 % rounded down (42 → 36)
// 5. a "dos sensible" workout is not the base of the next one; two back days in a row do not compound
// 6. ≥ 4 weeks without the exercise: a little lighter, bottom of the range
// 7. Ermite: warn about approximate equivalence above 12 reps; consolidating keeps the reps done; "at least" one more rep
// 8. a free workout with fewer sets than planned does not add load
// 9. her Upper / Lower / Upper: her own glutes-and-legs lower day; the split card says what she gives up
// 10. Today: one row to choose (⋯ other workout, ✦ free), no bar repeating it at the top
// 11. a store from before these versions loads and saves back without losing or changing a set
// 12. a workout in progress when the update arrives keeps its unnamed machine history until it ends (then bound)
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const R=[];let fails=0;const ok=(n,c,x='')=>{const l=(c?'PASS ':'FAIL ')+n+(x?' — '+String(x).slice(0,500):'');R.push(l);console.log(l);if(!c)fails++};
(async()=>{
const server=http.createServer((req,res)=>{const route=new URL(req.url,'http://x').pathname,name=route===base?'index.html':route.slice(base.length);
  if(!route.startsWith(base)||!FILES.includes(name)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',name.endsWith('html')?'text/html; charset=utf-8':name.endsWith('js')?'application/javascript':name.endsWith('png')?'image/png':'application/manifest+json');
  res.end(fs.readFileSync(path.join(root,name)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+base;
const b=await BR.launch();
for(const dev of BR.device?[BR.device]:['iPhone 16 Plus']){
const ctx=await b.newContext({...BR.dev(dev),locale:'fr-FR',timezoneId:'Europe/Paris'});await ctx.addInitScript(IOS);
const p=await ctx.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
const T0=new Date(2026,11,14,18).getTime();await p.clock.install({time:T0});await p.clock.pauseAt(T0+1000);
await p.goto(url);
const E=(f,a)=>p.evaluate(f,a),tag=`[${dev}] `,tap=loc=>loc.evaluate(el=>el.click());
// a profile with made-up history; ex = {id:[[w,r],…]}, extra = log fields; days = days ago
const reset=(o={})=>E(o=>{const d=S.d.M;d.logs=[];d.cur=null;d.rq={};d.rqm={};d.draw={};d.sub={};for(const k of['mach','gyms','lm','gym'])delete d[k];
  Object.assign(d.pf,{back:false,erm:false,lvl:'int',time:60,gearSeen:true,var:'bal',gear:['M','DB','C','SM','BB','EZ','KB']});Object.assign(d,o.d||{});Object.assign(d.pf,o.pf||{});
  S.p='M';S.lg='fr';U.tab='today';U.pick=null;U.free=null;U.draft=null;U.chooser=false;save();go()},o);
const add=(days,wk,ex,extra={})=>E(([days,wk,ex,extra])=>{const x={};for(const [id,a] of Object.entries(ex))x[id]=a.map(([w,r])=>({w,r}));
  D().logs.push({pr:[],date:Date.now()-days*864e5,wk,dur:50,ex:x,note:'',...workoutTotals(x),tg:{},...extra});D().logs.sort((a,b)=>a.date-b.date);save()},[days,wk,ex,extra]);
const S3=(w,...r)=>r.map(x=>[w,x]);
const g=(id,e,wk='A',m)=>E(([id,e,wk,m])=>{const x=sug(id,e,wk,m===undefined?mNow(id):m);return{w:x.w,r:x.r,rs:x.rs,t:x.t||'',goal:x.goal}},[id,e,wk,m]);
const LP=['lp',3,8,12,120,2],FDP=['fdp',3,8,12,120,2];

// ===== 1. legacy history at a gym
await reset({d:{gyms:[{id:'g1',n:'Salle fictive'},{id:'g2',n:'Autre salle'}],gym:'g1'}});await add(9,'C',{lp:S3(100,12,12,12)});await add(2,'C',{lp:S3(105,10,10,10)});
await E(()=>{localStorage.setItem('duofit',JSON.stringify(S));initialLoad();go()}); // this version opens the data
let x=await g('lp',LP,'C');
ok(tag+'1. Gym selected, history without machine: the leg press keeps its load (105 kg), no "new machine"',x.w===105&&!x.t.includes('Nouvelle machine'),JSON.stringify(x));
await E(()=>{U.pick='C';start('C');const i=cx().findIndex((_,k)=>sid(k)==='lp');cur().ex[i].forEach(s=>{s.r=10;s.ok=1});fin()});await tap(p.locator('#action-accept'));
ok(tag+'1. Saved on the same (unnamed) history, no machine created behind the scenes',await E(()=>!Object.keys(D().mach||{}).length&&!D().logs.at(-1).mc?.lp));
await E(()=>{U.sum=null;go()});
ok(tag+'1. Bound once: the other gym still starts apart (no load inherited there)',await E(()=>{setGym('g2');const r=mDef('lp')==='g2'&&sug('lp',['lp',3,8,12,120,2],'C').w==='';setGym('g1');return r&&mDef('lp')===''}));
await reset();await add(9,'C',{lp:S3(100,12,12,12)});
ok(tag+'1. No gym yet: the first gym created later takes the unnamed history (no load lost)',await E(()=>{const d=D();d.gyms=[{id:'g7',n:'Première salle'}];setGym('g7');return D().lm?.['g7|lp']===''&&sug('lp',['lp',3,8,12,120,2],'C').w>=100}));

// ===== 2. free workout and the day's draw
await reset();
const fk=await E(()=>{openFree();freeAdd('lp');const k=freePlan().wk;eff(k);U.free=null;U.draft=null;return k});
const drawn=await E(k=>JSON.stringify(D().draw[k]),fk);
await E(()=>{openFree();freeAdd('lp');begin(freePlan().wk)});await E(()=>{cur().ex[0].forEach(s=>{s.w=100;s.r=10;s.ok=1});fin()});await tap(p.locator('#action-accept'));
ok(tag+'2. Its summary does not claim a first time on a workout (nothing to compare)',!(await p.textContent('#v')).includes('Première fois sur cette séance'));await E(()=>{U.sum=null;go()});
ok(tag+'2. A free workout keeps the exercises drawn for the day whose warm-up it borrows ('+fk+')',await E(k=>JSON.stringify(D().draw[k]),fk)===drawn&&drawn!==undefined,drawn);

// ===== 3. machine-change question
await reset();await add(5,'A',{clr:S3(5,15,15,15),lp:S3(140,10,10,10)});
const gap=await E(()=>{const out={};for(const [id,v] of [['clr',7.5],['clr',10],['lp',160],['lp',170]]){D().cur=null;start('A');let i=cx().findIndex((_,k)=>sid(k)===id);if(i<0){addEx(id);i=cx().findIndex((_,k)=>sid(k)===id)}
  cur().ex[i].forEach(s=>{s.w=startW(id,cx()[i],'A',null)});setv(i,0,'w',String(v));out[id+'@'+v]=!!mGap(i)}D().cur=null;return out});
ok(tag+'3. 5 → 7.5 kg (one step) does not ask about the machine; 5 → 10 kg does',!gap['clr@7.5']&&gap['clr@10'],JSON.stringify(gap));
ok(tag+'3. 140 → 160 kg (14 %) does not ask; 140 → 170 kg (21 %) does',!gap['lp@160']&&gap['lp@170'],JSON.stringify(gap));

// ===== 4. one bad workout
await reset();await add(9,'A',{fdp:S3(42,8,8,8)});
const bad=await E(()=>{const o=nextOf('fdp',[{w:42,r:6},{w:42,r:6},{w:42,r:6}],['fdp',3,8,12,120,2],null,'');return{k:o.k,w:o.w}});
ok(tag+'4. 42 × 6 (range 8–12): next time 40 kg (one step), not 36',bad.k==='heavy'&&bad.w===40,JSON.stringify(bad));
await reset({pf:{erm:true},d:{rq:{fdp:{w:40,r:10,src:'man',at:Date.now()-30*864e5}}}});await add(9,'A',{fdp:S3(42,10,10,10)});await add(2,'A',{fdp:S3(42,6,6,6)});
x=await g('fdp',FDP);ok(tag+'4. Same in Ermite mode, beyond the reference (42 × 10 done, then 42 × 6): 40 kg, not 36',x.w===40&&x.t.includes('Allège'),JSON.stringify(x));

// ===== 5. back days
await reset();await add(9,'A',{fdp:S3(42,9,8,8)});await add(2,'A',{fdp:S3(38,8,8,8)},{back:1});
x=await g('fdp',FDP);ok(tag+'5. After a "dos sensible" workout at 38 kg: back to 42 kg × 8 (the load from before), not 38',x.w===42&&x.r===8&&x.t.includes('dos sensible'),JSON.stringify(x));
const again=await E(()=>startW('fdp',['fdp',3,8,12,120,2],'A',1));
ok(tag+'5. Another back day lightens from 42 (→ 36–38), not from 38 again (→ 34)',again>=36&&again<42,String(again));
await reset({pf:{erm:true},d:{rq:{fdp:{w:40,r:10,src:'man',at:Date.now()-30*864e5}}}});await add(9,'A',{fdp:S3(42,9,8,8)});await add(2,'A',{fdp:S3(38,8,8,8)},{back:1});
x=await g('fdp',FDP);ok(tag+'5. Same in Ermite mode',x.w===42,JSON.stringify(x));

// ===== 6. long break
await reset();await add(35,'A',{fdp:S3(42,10,10,10)});
x=await g('fdp',FDP);ok(tag+'6. Five weeks without it: lighter (≈ −10 %), 8 reps, and it says why',x.w<42&&x.w>=36&&x.r===8&&x.t.includes('Reprise après 5 semaines'),JSON.stringify(x));
await reset();await add(20,'A',{fdp:S3(42,10,10,10)});
x=await g('fdp',FDP);ok(tag+'6. Three weeks: no change',x.w>=42,JSON.stringify(x));

// ===== 7. Ermite details
await reset({pf:{erm:true}});await E(()=>{U.tab='set';U.rqa=1;go()});
await p.selectOption('#rq-ex','fdp');await E(()=>{$('rq-w').value='20';$('rq-r').value='20'});await tap(p.locator('#erm button',{hasText:'Enregistrer la référence'}));
ok(tag+'7. A reference beyond 12 reps is saved and says the match with another load is approximate',await E(()=>D().rq.fdp?.r===20&&!document.getElementById('notice').hidden&&document.getElementById('notice').textContent.includes('approximative')));
await E(()=>{U.tab='today';go()});
await reset({pf:{erm:true},d:{rq:{idp:{w:32,r:10,src:'man',at:Date.now()-5*864e5}}}});await add(1,'A',{idp:[[32,10],[32,8],[32,7]]});
x=await g('idp',['idp',3,8,12,120,2]);ok(tag+'7. Consolidating 10 / 8 / 7 aims 10 / 8 / 8 (keeps what was done)',JSON.stringify(x.rs)==='[10,8,8]',JSON.stringify(x));
await reset({pf:{erm:true},d:{rq:{fdp:{w:40,r:10,src:'man',at:Date.now()-30*864e5}}}});await add(2,'A',{fdp:S3(40,10,10,10)});
x=await g('fdp',FDP);ok(tag+'7. Beyond the reference the extra rep is a floor ("au moins")',x.t.includes('Au moins une rep de plus'),x.t);

// ===== 8. free workout with fewer sets
await reset();await add(2,'A',{fdp:S3(42,12,12)},{free:1,nx:{fdp:{w:44,r:8,k:'up',lo:8,hi:12}}}); // what fin() saves for 2 sets of 2 at the top
x=await g('fdp',FDP);ok(tag+'8. 2 sets at the top in a free workout: 3 planned today → same load (42), not +1 step',x.w===42,JSON.stringify(x));

// ===== 9. her Upper / Lower / Upper
const her=await E(()=>{S.p='F';const d=D(),was=d.pf.split;d.pf.split='ulu';const e=eff('L'),r={first:e.ex[0][0],glute:GR[e.ex[0][0]],same:SL.F.L===SL.F.C,his:SL.M.L!==SL.F.L};U.tab='set';go();r.txt=document.getElementById('splitc')?.textContent||'';d.pf.split=was;S.p='M';U.tab='today';go();return r});
ok(tag+'9. Her lower day starts with a glute exercise (her own "Fessiers & Jambes"), his stays his',her.glute==='gl'&&her.same&&her.his,JSON.stringify({...her,txt:''}));
ok(tag+'9. Under Haut / Bas / Haut the split card tells her A / B / C trains glutes and legs twice',her.txt.includes('Ton A / B / C (bas, haut, bas) fait travailler fessiers et jambes 2 fois'),her.txt.slice(-400));

// ===== 10. Today
await reset();
const today=await E(()=>{U.pick='A';go();const pv=document.getElementById('preview');return{top:!document.querySelector('.quick'),more:!!pv?.querySelector('.morew'),free:!!pv?.querySelector('#freebtn'),startY:Math.round([...document.querySelectorAll('#v button')].find(b=>/Commencer la séance/.test(b.textContent))?.getBoundingClientRect().top+scrollY)}});
ok(tag+'10. Today: no bar on top repeating the choice; ⋯ and ✦ Libre sit in the row of workouts',today.top&&today.more&&today.free,JSON.stringify(today));
await tap(p.locator('#preview .morew'));
ok(tag+'10. ⋯ opens every workout below the row, nothing starts',await E(()=>!!document.querySelector('#preview #choices [data-day="X"]')&&!cur()));
await E(()=>{U.chooser=false;go()});

// ===== 11. older store round trip
const legacy=await E(()=>{const raw=JSON.stringify({p:'M',lg:'fr',d:{M:{logs:[{wk:'A',date:Date.now()-5*864e5,dur:55,ex:{ms:[{w:40,r:10},{w:40,r:9}],lp:[{w:100,r:12}]},sets:3,vol:1300,nx:{ms:{w:40,r:10,k:'keep'}}}],sched:{1:'A',3:'B',5:'C'},hd:[],ms:[],body:[],sub:{},notes:{},draw:{},cur:null,pf:{}},F:{logs:[],sched:{1:'A',3:'B',5:'C'},hd:[],ms:[],body:[],sub:{},notes:{},draw:{},cur:null,pf:{}}}});
  const before=JSON.parse(raw).d.M.logs[0].ex;const st=readState(raw);const after=st.d.M.logs[0].ex;return{same:JSON.stringify(before)===JSON.stringify(after),sched:JSON.stringify(st.d.M.sched)}});
ok(tag+'11. A store from before machines/gyms loads with every set unchanged and the same schedule',legacy.same&&legacy.sched==='{"1":"A","3":"B","5":"C"}',JSON.stringify(legacy));

// ===== 12. a workout in progress when the update arrives (v2026-12-14d)
await reset({d:{gyms:[{id:'g1',n:'Salle fictive'}],gym:'g1'}});await add(4,'C',{lp:S3(100,10,10,10)});
const wip=await E(()=>{U.pick='C';start('C');const c=cur(),i=cx().findIndex((_,k)=>sid(k)==='lp');delete c.mc;const a=c.ex[i];a[0].w=100;a[0].r=10;a[0].ok=1; // as an older version left it
  localStorage.setItem('duofit',JSON.stringify(S));initialLoad();go();return{i,m:mNow('lp'),bound:D().lm?.['g1|lp']}});
ok(tag+'12. Workout in progress at the update: the leg press stays on its history ("Machine non précisée"), nothing bound mid-workout',wip.m===''&&wip.bound===undefined,JSON.stringify(wip));
await E(i=>{Object.values(cur().ex).forEach(a=>a.forEach(q=>{q.w=q.w===''?100:q.w;q.r=q.r||10;q.ok=1}));fin()},wip.i);await tap(p.locator('#action-accept'));
const end=await E(()=>{U.sum=null;go();return{mc:D().logs.at(-1).mc?.lp??'',mach:Object.values(D().mach||{}).some(x=>x.ex==='lp'),bound:D().lm?.['g1|lp'],w:sug('lp',['lp',3,8,12,120,2],'C').w}});
ok(tag+'12. …saved on that same history (no "Machine 1" splitting it), then bound to the gym; next load ≥ 100 kg',end.mc===''&&!end.mach&&end.bound===''&&end.w>=100,JSON.stringify(end));

ok(tag+'No page error',!errs.length,errs.join(' | '));
await ctx.close()}
await b.close();server.close();console.log(`${R.length-fails}/${R.length} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});
