// v2026-12-21a — asked by Anthony on 21/12: each gym can have its own equipment, and a free workout can have running and its
// own warm-up. His decisions: the exclusions already saved stay for every gym (no migration), "Pas dans ma salle" from now
// on marks the gym chosen (📍); per gym: absent exercises, equipment present, heaviest dumbbell, heaviest barbell load;
// running (outdoors or treadmill) in a free workout with minutes planned, then minutes done and km (optional); a free
// workout's warm-up: the one proposed, his own (cardio, minutes, mobility) or none. Made-up data only.
// 1. per gym: without settings everything is as in v2026-12-19a; with them, only that gym changes (equipment, absent
//    exercises, loads capped); "Pas dans ma salle" and the library go to the gym chosen; the editor; deleting a gym; load checks;
//    a session the gym capped is no reference where heavier weights exist; clubs sharing machines; one strength curve
// 2. running in a free workout: rows, duration, running only, before/after the exercises, finish checks, history, repeat
// 3. a free workout's warm-up: proposed = as before, his own, none (the ramp-up sets stay); the jogs are never drawn
// 4. going back: v2026-12-19a and the rollback copy v2026-12-18r open this version's data and keep it, then forward again
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{execFileSync}=require('node:child_process');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const REFS={'19a':'3d07647','18r':'2f4c1b5'};
const R=[];let fails=0;const ok=(n,c,x='')=>{const l=(c?'PASS ':'FAIL ')+n+(x?' — '+String(x).slice(0,500):'');R.push(l);console.log(l);if(!c)fails++};
const html=Object.fromEntries(Object.entries(REFS).map(([k,c])=>[k,execFileSync('git',['show',`${c}:index.html`],{cwd:root,maxBuffer:64<<20}).toString()]));
let serve=null;
(async()=>{
const server=http.createServer((req,res)=>{const route=new URL(req.url,'http://x').pathname,name=route===base?'index.html':route.slice(base.length);
  if(!route.startsWith(base)||!FILES.includes(name)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',name.endsWith('html')?'text/html; charset=utf-8':name.endsWith('js')?'application/javascript':name.endsWith('png')?'image/png':'application/manifest+json');
  res.setHeader('Cache-Control','no-store');res.end(name==='index.html'&&serve?html[serve]:fs.readFileSync(path.join(root,name)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+base;
const b=await BR.launch(),dev=BR.dev(BR.device||'iPhone 16 Plus'),tag=`[${BR.device||'iPhone 16 Plus'}] `;
const MON=new Date(2026,11,21,10,0).getTime();
async function open({ver=null,lang='fr'}={}){serve=ver;const ctx=await b.newContext({...dev,locale:lang==='fr'?'fr-FR':'en-GB',timezoneId:'Europe/Paris',serviceWorkers:'block'});
  await ctx.addInitScript(IOS);const p=await ctx.newPage();p.setDefaultTimeout(15000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.clock.install({time:MON});await p.clock.pauseAt(MON+1000);await p.goto(url);await p.waitForFunction(()=>typeof go==='function');p.ctx=ctx;return p}
const E=(p,f,a)=>p.evaluate(f,a);
const accept=async p=>{await p.waitForTimeout(150);if(await p.locator('#action-dialog[open]').count())await p.locator('#action-accept').click();await p.waitForTimeout(150)};
const SEEDJS="var seed=k=>{let a=k>>>0;Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};";
// two made-up gyms: g1 = full equipment; g2 = a hotel gym (dumbbells up to 15 kg, cables, no barbell, no machines)
const SETUP=()=>{S.p='M';S.lg='fr';const d=D();d.logs=[];d.cur=null;Object.assign(d.pf,{lvl:'adv',time:60,goal:'gain',back:false,var:'fix',split:'ulu',erm:false,gear:['M','DB','C','SM','BB','EZ','KB'],no:['mlr']});
  delete d.pf.pri;d.gyms=[{id:'g1',n:'Salle A'},{id:'g2',n:'Salle hôtel'}];d.gym='g1';delete d.gq;save()};

// ===================================================================== 1. per gym
// 1a. without equipment of its own, every workout is the one of v2026-12-19a (both profiles, both programmes, many settings)
{const sweep=([SEEDJS])=>{eval(SEEDJS);const out=[];
   for(const k of ['M','F']){S.p=k;const d=D();d.cur=null;delete d.pf.pri;d.gyms=[{id:'g1',n:'A'},{id:'g2',n:'B'}];d.gym='g2';delete d.gq;
     for(const split of ['abc','ulu'])for(const lvl of ['int','adv'])for(const time of [30,45,60,75])for(const gear of [['M','DB','C','SM','BB','EZ','KB'],['DB','C']]){
       d.draw={};seed(11);if(split==='ulu')d.pf.split='ulu';else delete d.pf.split;Object.assign(d.pf,{lvl,time,gear,back:false,var:'bal',goal:'gain'});
       for(const w of Object.keys(P[k])){const e=eff(w);out.push([k,split,lvl,time,gear.length,w,e.dur,e.ex.map(x=>x.slice(0,9).join(',')).join(' ')].join('|'))}}}
   return out};
 const pn=await open(),po=await open({ver:'19a'});const a=await E(pn,sweep,[SEEDJS]),c=await E(po,sweep,[SEEDJS]);const diff=a.filter((x,i)=>x!==c[i]);
 ok(tag+`1a. Sans matériel propre à la salle : séances identiques à v2026-12-19a (${a.length} cas, 2 profils, 2 programmes, 2 jeux de matériel)`,a.length>=700&&a.length===c.length&&!diff.length,diff.slice(0,2).join(' / '));
 ok(tag+'1a. Aucune erreur de page',!pn.errs.length&&!po.errs.length,[...pn.errs,...po.errs].join(' | '));await pn.ctx.close();await po.ctx.close()}

// 1b-1f. a gym's own equipment applies only there
{const p=await open();await E(p,SETUP);
 const r=await E(p,()=>{const d=D(),out={};const plans=()=>Object.fromEntries(['U','L','V','A','B','C'].map(w=>[w,eff(w).ex.map(x=>x[0])]));
   d.gq={g2:{gear:['DB','C'],db:15,bb:60,no:['fpl']}};
   d.gym='g2';out.g2=plans();d.gym='g1';out.g1=plans();
   out.kinds2=[...new Set(Object.values(out.g2).flat().map(id=>E[id][4]))];out.kinds1=[...new Set(Object.values(out.g1).flat().map(id=>E[id][4]))];
   out.g1Fpl=eligible('fpl','fpl');d.gym='g2';out.g2Fpl=eligible('fpl','fpl');out.mlr2=eligible('mlr','mlr');d.gym='g1';out.mlr1=eligible('mlr','mlr');
   return out});
 ok(tag+'1b. Salle hôtel (haltères + poulie) : aucun exercice machine, barre, Smith, EZ ou kettlebell dans aucune séance',r.kinds2.every(k=>['DB','C','BW'].includes(k)),JSON.stringify(r.kinds2));
 ok(tag+'1b. Un exercice absent de la salle hôtel reste possible dans l\'autre salle ; une exclusion du profil vaut partout',!r.g2Fpl&&r.g1Fpl&&!r.mlr1&&!r.mlr2,JSON.stringify(r).slice(0,200));
 ok(tag+'1b. Dans l\'autre salle, les machines reviennent',r.kinds1.includes('M'),JSON.stringify(r.kinds1));
 // 1c. loads capped by the gym
 const cap=await E(p,()=>{const d=D(),out={};const lg=(id,w)=>({pr:[],date:Date.now()-2*864e5,wk:'U',dur:40,ex:{[id]:[{w,r:12},{w,r:12},{w,r:12}]},note:'',...workoutTotals({[id]:[{w,r:12},{w,r:12},{w,r:12}]}),tg:{}});
   d.logs=[lg('idp',24),lg('bbp',90)];const e=(id)=>[id,3,8,12,120,2,2.5];
   d.gym='g2';out.db=sug('idp',e('idp'),'U');out.bb=sug('bbp',e('bbp'),'U');d.gym='g1';out.db1=sug('idp',e('idp'),'U');out.bb1=sug('bbp',e('bbp'),'U');d.logs=[];return out});
 ok(tag+'1c. Haltères à 15 kg max dans cette salle : charge proposée 15 kg (et non 24+), haut de la fourchette visé, consigne affichée',cap.db.w===15&&cap.db.r===12&&/15 kg par haltère.*12 répétitions/.test(cap.db.t),JSON.stringify(cap.db));
 ok(tag+'1c. Barre chargée à 60 kg max : charge proposée 60 kg',cap.bb.w===60&&/60 kg sur la barre/.test(cap.bb.t),JSON.stringify(cap.bb));
 ok(tag+'1c. Dans l\'autre salle, la progression normale',cap.db1.w>24&&cap.bb1.w>=90,JSON.stringify([cap.db1.w,cap.bb1.w]));
 // 1d. "Pas dans ma salle" during a workout: the gym chosen only; without a gym: every gym (as before)
 const ng=await E(p,()=>{const d=D(),out={};d.gym='g2';d.gq={g2:{gear:['DB','C']}};start('V',0);const i=cx().findIndex(e=>E[e[0]][4]==='DB'||E[e[0]][4]==='C');const id=sid(i);
   noGym(i);out.id=id;out.gq=JSON.parse(JSON.stringify(d.gq));out.pfno=[...d.pf.no];writeSessionEnd(null);clearView();
   delete d.gym;start('V',0);const j=cx().findIndex(e=>e[0]!==id&&E[e[0]][4]!=='BW');const id2=sid(j);noGym(j);out.id2=id2;out.pfno2=[...d.pf.no];out.gq2=JSON.parse(JSON.stringify(d.gq||{}));writeSessionEnd(null);clearView();
   d.pf.no=['mlr'];d.gym='g1';return out});
 ok(tag+'1d. « Pas dans ma salle » avec la salle hôtel choisie : absent de cette salle seulement',ng.gq.g2.no?.includes(ng.id)&&!ng.pfno.includes(ng.id),JSON.stringify(ng));
 ok(tag+'1d. Sans salle choisie : absent de toutes les salles (comme avant)',ng.pfno2.includes(ng.id2)&&!(ng.gq2.g2?.no||[]).includes(ng.id2),JSON.stringify(ng));
 // 1e. the library follows the gym chosen too
 const lib=await E(p,()=>{const d=D();d.gym='g2';tgNo('clr','lib');const a=[...(d.gq?.g2?.no||[])],b=[...d.pf.no];tgNo('clr','lib');const c=[...(d.gq?.g2?.no||[])];return{a,b,c}});
 ok(tag+'1e. Bibliothèque : « Pas dans ma salle » puis « Autoriser » sur la salle choisie, l\'exclusion du profil ne bouge pas',lib.a.includes('clr')&&!lib.b.includes('clr')&&!lib.c.includes('clr'),JSON.stringify(lib));
 ok(tag+'1. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// 1h. a session where the gym capped the load is no reference where heavier weights exist (found 21/12 while looking at
// holidays: one hotel session at 15 kg brought the home suggestion from 26 kg down to 15 kg). Through the app: start, finish
{const p=await open();await E(p,SETUP);
 const S4=w=>JSON.stringify([{w,r:12},{w,r:12},{w,r:12},{w,r:12}]);
 const prep=(db,w)=>E(p,([db,w])=>{const d=D(),sets=JSON.parse(w);d.gq={g2:{gear:['DB','C'],db}};d.logs=[{pr:[],date:Date.now()-10*864e5,wk:'U',dur:50,ex:{idp:sets},note:'',...workoutTotals({idp:sets}),tg:{}}];
   U.tab='today';openFree();U.free.rows=[];freeAdd('idp');const e=freePlan().ex.find(x=>x[0]==='idp');d.gym='g1';const home=sug('idp',e,freePlan().wk).w;
   d.gym='g2';begin(freePlan().wk);if(U.chk)start(U.chk,0);const c=cur(),hotel=c.ex[0][0].w;c.ex[0].forEach(x=>{x.w=+x.w||hotel;x.r=12;x.ok=1;x.touchedR=true});save();fin();return{home,hotel}},[db,w]);
 const after=()=>E(p,()=>{const d=D(),l=d.logs.at(-1);U.tab='today';openFree();U.free.rows=[];freeAdd('idp');const e=freePlan().ex.find(x=>x[0]==='idp'),wk=freePlan().wk,o={cp:l.cp||null,n:d.logs.length,still:!!cur()};
   d.gym='g1';o.home=sug('idp',e,wk).w;o.last=(last('idp',0,wk)?.ex.idp||[]).map(x=>x.w).join(',');d.gym='g2';o.hotel=sug('idp',e,wk).w;delete d.gym;o.none=sug('idp',e,wk).w;d.gym='g1';U.free=null;return o});
 const a0=await prep(15,S4(24));await accept(p);const a=await after();
 ok(tag+'1h. Hôtel à 15 kg max : séance terminée et marquée « plafonnée à 15 kg » pour cet exercice',a0.hotel===15&&!a.still&&a.n===2&&a.cp?.idp===15,JSON.stringify([a0,a]));
 ok(tag+'1h. Retour dans la salle habituelle : la charge repart de la séance d\'avant (au-dessus de 24 kg), pas des 15 kg de l\'hôtel ; « Dernière fois » = 24 kg',a.home===a0.home&&a.home>24&&a.last==='24,24,24,24',JSON.stringify([a0,a]));
 ok(tag+'1h. Sans salle choisie : pareil ; de nouveau à l\'hôtel : 15 kg',a.none===a.home&&a.hotel===15,JSON.stringify(a));
 // a cap that did not limit (dumbbells up to 30 kg): the session counts everywhere, as before
 const b0=await prep(30,S4(24));await accept(p);const b=await after();
 ok(tag+'1h. Plafond qui ne limite pas (30 kg, charge 26 kg) : séance non marquée, elle compte aussi dans l\'autre salle',b0.hotel===a0.home&&!b.cp&&b.last&&b.last.split(',').every(x=>+x===b0.hotel)&&b.home>b0.hotel,JSON.stringify([b0,b]));
 // rule revised after Astra's audit (21/12): the heaviest weight alone does not prove the equipment limited the effort.
 // Limited = the load wanted without any capped workout is above the cap (A), or more reps than the range at the cap (B)
 const run=(db,hist,w,r,keep)=>E(p,([db,hist,w,r,keep])=>{const d=D();d.gq={g2:{gear:['DB','C'],db}};
   if(keep)d.logs.forEach(l=>l.date-=3*864e5);else{const sets=JSON.parse(hist);d.logs=[{pr:[],date:Date.now()-10*864e5,wk:'U',dur:50,ex:{idp:sets},note:'',...workoutTotals({idp:sets}),tg:{}}]}
   U.tab='today';openFree();U.free.rows=[];freeAdd('idp');const e=freePlan().ex.find(x=>x[0]==='idp');d.gym='g1';const home=sug('idp',e,freePlan().wk).w;
   const reps=r==='min'?e[2]:r==='over'?e[3]+4:r;d.gym='g2';begin(freePlan().wk);if(U.chk)start(U.chk,0);const c=cur(),hotel=c.ex[0][0].w;
   c.ex[0].forEach(x=>{x.w=w;x.r=reps;x.ok=1;x.touchedR=true});save();fin();return{home,hotel,reps,range:[e[2],e[3]]}},[db,hist,w,r,keep]);
 const S8=w=>JSON.stringify([{w,r:8},{w,r:8},{w,r:8},{w,r:8}]);
 // A, the next hotel workouts too: a second one at 15 kg inside the range is still no reference at home (26 kg kept)
 const c1=await run(15,S4(24),15,12,false);await accept(p);const c1a=await after();
 const c2=await run(15,'',15,'min',true);await accept(p);const c2a=await after();
 ok(tag+'1h. Règle A — 2e séance à l\'hôtel, à 15 kg dans la fourchette : toujours marquée, la maison garde sa référence (> 24 kg, « Dernière fois » 24 kg)',
   c1a.cp?.idp===15&&c2a.cp?.idp===15&&c2a.n===3&&c2a.home===c1.home&&c2a.home>24&&c2a.last==='24,24,24,24',JSON.stringify([c1,c1a,c2,c2a]));
 // a hard workout at the heaviest weight, inside the range, when no more was wanted: a valid reference everywhere
 const v0=await run(15,S8(12),15,'min',false);await accept(p);const v=await after();
 ok(tag+'1h. Séance dure à l\'haltère le plus lourd (15 kg, bas de fourchette) alors que 15 kg au plus était voulu : non marquée, référence valable partout (maison ≥ 15 kg, « Dernière fois » 15 kg)',
   +v0.home<=15&&!v.cp&&+v.home>=15&&v.last.split(',').every(x=>+x===15),JSON.stringify([v0,v]));
 // B: the heaviest weight, more reps than the range — too light: marked, the reference at home stays the workout before
 const o0=await run(15,S8(12),15,'over',false);await accept(p);const o=await after();
 ok(tag+'1h. Règle B — 15 kg et plus de répétitions que la fourchette (trop léger) : marquée, la maison repart des 12 kg d\'avant',
   +o0.home<=15&&o.cp?.idp===15&&o.home===o0.home&&o.last==='12,12,12,12',JSON.stringify([o0,o]));
 // a load typed above the cap: the cap is wrong, nothing marked
 const t0=await run(15,S4(24),16,12,false);await accept(p);const tt=await after();
 ok(tag+'1h. Charge tapée au-dessus de la charge max (16 kg) : rien de marqué (la charge max est fausse)',!tt.cp,JSON.stringify([t0,tt]));
 // checks on load: only known exercises and loads from 0 to 500 kg
 // (22/12, Astra B1: a mark now has to agree with its sets, so the mark under test sits on a workout done at 15 kg; the last
 // workout above, typed at 16 kg, gets a stale mark that must go)
 const ld=await E(p,()=>{const d=D();save();const raw=JSON.parse(localStorage.getItem('duofit')),L=raw.d.M.logs,S=[{w:15,r:10},{w:15,r:10},{w:15,r:10}];
   L.at(-1).cp={idp:15};L.push({pr:[],date:Date.now()-3600e3,wk:'U',dur:40,ex:{idp:S},note:'',sets:3,vol:450,tg:{},nx:{},cp:{idp:15,zzz:5,bbp:'x',dbr:-3}});
   localStorage.setItem('duofit',JSON.stringify(raw));return 1});await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const ld2=await E(p,()=>{const L=D().logs;return{a:JSON.stringify(L.find(l=>l.ex.idp?.[0]?.w===15&&l.date>Date.now()-7200e3)?.cp),b:JSON.stringify(L.find(l=>l.ex.idp?.[0]?.w===16)?.cp??null)}});
 ok(tag+'1h. Au chargement : marque gardée pour un exercice connu, valeurs invalides retirées',ld2.a==='{"idp":15}',JSON.stringify(ld2));
 ok(tag+'1h. Au chargement : une marque à 15 kg sur des séries à 16 kg est retirée (charge au-dessus = charge max fausse)',ld2.b==='null',JSON.stringify(ld2));
 ok(tag+'1h. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// 1i. clubs of one chain (asked by Anthony on 21/12): a gym can use another gym's machines — usual machine, loads, new machines
{const p=await open();await E(p,SETUP);
 const r=await E(p,()=>{const d=D(),o={};d.mach={m1:{ex:'lp',n:'Presse',g:'g1',set:'',inc:null,as:0}};d.lm={'g1|lp':'m1'};
   const S3=[{w:100,r:10},{w:100,r:10},{w:100,r:10}];d.logs=[{pr:[],date:Date.now()-5*864e5,wk:'L',dur:50,ex:{lp:S3},mc:{lp:'m1'},note:'',...workoutTotals({lp:S3}),tg:{}}];
   const e=['lp',3,8,12,120,2,5];d.gym='g1';o.a=[mDef('lp'),sug('lp',e,'L').w];d.gym='g2';o.own=[mDef('lp'),sug('lp',e,'L').w];
   gqMM('g2','g1');o.mm=d.gq?.g2?.mm;o.shared=[mDef('lp'),sug('lp',e,'L').w];o.newG=quickInfo('hc').g;rememberM('hc','');o.key=Object.keys(d.lm).includes('g1|hc');
   gqMM('g1','g2');o.chain=d.gq?.g1?.mm||null;o.eq=eligible('lp','lp');d.gym='g1';return o});
 ok(tag+'1i. Sans réglage : la presse au Club B est une nouvelle machine (charge au ressenti)',r.own[0]==='g2'&&r.own[1]==='',JSON.stringify(r));
 ok(tag+'1i. « Mêmes que Salle A » : au Club B, la presse de Salle A et sa charge (100 kg) ; une nouvelle machine y est rangée avec Salle A',r.mm==='g1'&&r.shared[0]==='m1'&&r.shared[1]===r.a[1]&&r.a[1]>=100&&r.newG==='g1'&&r.key,JSON.stringify(r));
 ok(tag+'1i. Une salle dont les machines servent à une autre garde les siennes (pas de chaîne)',r.chain===null,JSON.stringify(r));
 // the editor, 320 px: the choice, the summary line
 await E(p,()=>{D().gq={};U.tab='set';U.gqe='g2';save();go()});const bt=p.locator('#gq-g2 button[data-gqmm="g1"]');await bt.scrollIntoViewIfNeeded();
 const vis=await bt.isVisible();await bt.click();await p.waitForTimeout(200);
 const ed=await E(p,()=>({mm:D().gq?.g2?.mm,on:document.querySelector('#gq-g2 button[data-gqmm="g1"]')?.getAttribute('aria-pressed'),line:document.getElementById('machc')?.textContent.includes('machines de Salle A'),
   tgt:(U.gqe='g1',go(),document.getElementById('gq-g1')?.textContent.includes('servent aussi à : Salle hôtel')),wide:document.documentElement.scrollWidth<=document.documentElement.clientWidth}));
 ok(tag+'1i. Éditeur : « Mêmes que Salle A » se choisit d\'un toucher, résumé « machines de Salle A », la salle source le dit, rien ne dépasse à 320 px',vis&&ed.mm==='g1'&&ed.on==='true'&&ed.line&&ed.tgt&&ed.wide,JSON.stringify(ed));
 // load checks, deleting the source gym
 await E(p,()=>{const raw=JSON.parse(localStorage.getItem('duofit'));raw.d.M.gyms.push({id:'g3',n:'Club C'});raw.d.M.gq={g1:{mm:'g1'},g2:{mm:'g3'},g3:{mm:'g2'},g9:{mm:'g1'},gx:{mm:'g9'}};localStorage.setItem('duofit',JSON.stringify(raw))});
 await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const ld=await E(p,()=>{const a=JSON.stringify(D().gq||{});D().gq={g2:{mm:'g1',db:20}};gymDel('g1');return{a,b:JSON.stringify(D().gq||{})}});
 ok(tag+'1i. Au chargement : vers elle-même, vers une salle inconnue ou en chaîne → retiré ; une seule des deux salles qui se pointent garde le lien',ld.a==='{"g3":{"mm":"g2"}}',ld.a);
 ok(tag+'1i. Salle source supprimée : le lien disparaît, le reste du réglage reste',ld.b==='{"g2":{"db":20}}',ld.b);
 ok(tag+'1i. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// 1k. shared machines and the history saved before machines were tracked (no machine on it): asked by Astra (21/12)
{const p=await open();await E(p,SETUP);
 const r=await E(p,()=>{const d=D(),o={},e=['lp',3,8,12,120,2,5],S3=[{w:100,r:10},{w:100,r:10},{w:100,r:10}];
   const reset=()=>{d.mach={};d.lm={};delete d.legacySkip;delete d.gq;d.cur=null;d.logs=[{pr:[],date:Date.now()-5*864e5,wk:'L',dur:50,ex:{lp:S3},note:'',...workoutTotals({lp:S3}),tg:{}}]};
   const at=g=>{d.gym=g;return[mDef('lp'),sug('lp',e,'L').w]};
   // a. Club B shares Salle A's machines before the old history is bound: it is bound with Salle A, both continue from 100 kg
   reset();d.gq={g2:{mm:'g1'}};d.gym='g2';o.a=[bindLegacy(d),JSON.stringify(d.lm),at('g2'),at('g1')];
   // b. without sharing (as before): bound at the gym in use only, the other gym starts apart
   reset();d.gym='g2';o.b=[bindLegacy(d),JSON.stringify(d.lm),at('g2'),at('g1')];
   // c. bound at Club B first, then B shares A's machines: the choice fills A's empty one; B's own is kept for a revert
   reset();d.gym='g2';bindLegacy(d);gqMM('g2','g1');o.c=[JSON.stringify(d.lm),at('g2'),at('g1')];gqMM('g2','');o.c.push(at('g2'),JSON.stringify(d.lm));
   // d. Salle A already has its machine: kept; B uses it, its own unnamed choice stays B's
   reset();d.mach={m1:{ex:'lp',n:'Presse A',g:'g1',set:'',inc:null,as:0}};d.lm={'g1|lp':'m1','g2|lp':''};d.gym='g2';gqMM('g2','g1');o.d=[JSON.stringify(d.lm),at('g2')];
   // e. during a workout the binding waits for its end, then goes to the shared gym
   reset();d.gq={g2:{mm:'g1'}};d.gym='g2';d.cur={wk:'L',pl:[],ex:[],t0:Date.now()};o.e=[bindLegacy(d),deferredGym.get(d.cur)||null,JSON.stringify(d.lm)];
   reset();d.gym='g1';return o});
 ok(tag+'1k. Historique sans machine, Club B « Mêmes que Salle A » : rattaché à Salle A, les deux salles continuent à 100 kg',r.a[0]===true&&r.a[1]==='{"g1|lp":""}'&&r.a[2][0]===''&&+r.a[2][1]>=100&&r.a[3][0]===''&&+r.a[3][1]>=100,JSON.stringify(r.a));
 ok(tag+'1k. Sans partage : rattaché à la salle utilisée seulement, l\'autre repart à part (comme avant)',r.b[1]==='{"g2|lp":""}'&&+r.b[2][1]>=100&&r.b[3][0]==='g1'&&r.b[3][1]==='',JSON.stringify(r.b));
 ok(tag+'1k. Rattaché au Club B puis partage activé : rien de perdu (les deux à 100 kg) ; partage retiré : le choix du Club B est toujours là',r.c[0]==='{"g2|lp":"","g1|lp":""}'&&+r.c[1][1]>=100&&+r.c[2][1]>=100&&r.c[3][0]===''&&+r.c[3][1]>=100&&r.c[4]===r.c[0],JSON.stringify(r.c));
 ok(tag+'1k. Salle A a déjà sa machine : gardée, le Club B l\'utilise ; le choix propre du Club B reste à lui',r.d[0]==='{"g1|lp":"m1","g2|lp":""}'&&r.d[1][0]==='m1',JSON.stringify(r.d));
 ok(tag+'1k. Pendant une séance : le rattachement attend la fin et vise Salle A',r.e[0]===false&&r.e[1]==='g1'&&r.e[2]==='{}',JSON.stringify(r.e));
 ok(tag+'1k. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// 1j. one strength curve whatever the gym (asked by Anthony on 21/12): the other machines converted to the usual one, hollow,
// through another machine if needed; workouts the gym capped left out of the curve and of the muscle trends
{const p=await open();await E(p,SETUP);
 const r=await E(p,()=>{const d=D(),o={},day=n=>Date.now()-n*864e5,lg=(n,m,w)=>({pr:[],date:day(n),wk:'L',dur:40,ex:{lp:[{w,r:10},{w,r:10}]},mc:{lp:m},note:'',...workoutTotals({lp:[{w,r:10},{w,r:10}]}),tg:{}});
   d.mach={m1:{ex:'lp',n:'Presse A',g:'g1',set:'',inc:null,as:0},m2:{ex:'lp',n:'Presse B',g:'g2',set:'',inc:null,as:0},m3:{ex:'lp',n:'Presse C',g:'g2',set:'',inc:null,as:0}};d.lm={'g1|lp':'m1'};
   // the same strength everywhere; the machines read 100 / 80 / 60 kg. C was never used within 6 weeks of A, only of B
   d.logs=[lg(95,'m3',60),lg(80,'m3',60),lg(55,'m2',80),lg(30,'m2',80),lg(20,'m1',100),lg(10,'m1',100),lg(5,'m1',100)].sort((a,b)=>a.date-b.date);
   U.per=0;U.ex='lp';U.exm=null;navigate('prg');const v=document.getElementById('v');o.on=v.querySelector('.mcv button.on')?.textContent;
   const sc=()=>document.getElementById('strength-exercise').closest('.c'),hp=()=>{const ch=sc().querySelector('.ch');return ch?CH[+ch.dataset.i].hp:[]};
   o.cv=sc().querySelectorAll('.ch circle.cv').length;o.txt=v.textContent;o.ys=hp().map(h=>Math.round(h.py*10)/10);
   // capped hotel workouts of a free weight: not drawn, said; the muscle trend ignores them
   const lg2=(n,w,cp)=>({pr:[],date:day(n),wk:'U',dur:40,ex:{idp:[{w,r:12},{w,r:12}]},note:'',...workoutTotals({idp:[{w,r:12},{w,r:12}]}),tg:{},...(cp?{cp:{idp:15}}:{})});
   d.logs=[lg2(40,22),lg2(30,23),lg2(20,15,1),lg2(15,15,1),lg2(10,24),lg2(5,24)];U.ex='idp';navigate('prg');o.n2=hp().length;o.t2=document.getElementById('v').textContent;
   o.tr=mzTrend('idp',d.logs);d.logs=[];return o});
 ok(tag+'1j. Plusieurs machines : « Toutes » par défaut, une seule courbe',r.on==='Toutes (≈ indicatif)'&&/Une seule courbe, toutes salles/.test(r.txt),JSON.stringify({on:r.on}));
 ok(tag+'1j. Machines B et C converties (points creux), C rattachée en passant par B : courbe plate pour une force constante',r.cv===4&&r.ys?.length===7&&new Set(r.ys).size===1&&!/Pas encore comparable/.test(r.txt),JSON.stringify({cv:r.cv,ys:r.ys}));
 ok(tag+'1j. Séances plafonnées par la salle : non tracées et dit',r.n2===4&&/2 séances où la salle limitait la charge/.test(r.t2),JSON.stringify({n2:r.n2}));
 ok(tag+'1j. Tendance par muscle : les séances plafonnées n\'y entrent pas (22 → 24 kg = hausse)',r.tr&&r.tr.pct>0&&r.tr.n===4,JSON.stringify(r.tr));
 const q=await E(p,()=>{const d=D(),o={},day=n=>Date.now()-n*864e5,lg=(n,m,w)=>({pr:[],date:day(n),wk:'L',dur:40,ex:{lp:[{w,r:10},{w,r:10}]},mc:{lp:m},note:'',...workoutTotals({lp:[{w,r:10},{w,r:10}]}),tg:{}});
   d.mach={m1:{ex:'lp',n:'Presse A',g:'g1',set:'',inc:null,as:0},m2:{ex:'lp',n:'Presse B',g:'g2',set:'',inc:null,as:0},m4:{ex:'lp',n:'Presse D',g:'g2',set:'',inc:null,as:0}};d.lm={'g1|lp':'m1'};
   // B reads 80 when A reads 100; one bad day on B (60) is the closest pair to A (1 day apart)
   d.logs=[lg(40,'m1',100),lg(38,'m2',80),lg(22,'m2',80),lg(20,'m1',100),lg(6,'m2',60),lg(5,'m1',100),lg(200,'m4',90),lg(190,'m4',90)].sort((a,b)=>a.date-b.date);
   U.per=0;U.ex='lp';U.exm=null;navigate('prg');const sc=document.getElementById('strength-exercise').closest('.c'),ch=sc.querySelector('.ch'),hp=ch?CH[+ch.dataset.i].hp:[];
   // hover points in time order (pixel heights: same height = same value): A 40 d, B 38 d, B 22 d, A 20 d, B 6 d (bad day), A 5 d
   o.ys=hp.map(h=>Math.round(h.py*10)/10);o.tips=hp.map(h=>String(h.tip||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,60));o.txt=sc.textContent;d.logs=[];return o});
 const y=q.ys;
 // with the closest pair alone (before), B's gap would be 60/100 and its two normal days would be drawn far above A
 ok(tag+'1j. Écart = médiane des 3 paires les plus proches : un mauvais jour (paire la plus proche) ne fausse pas la conversion ; seul ce jour-là reste plus bas',
   y.length===6&&y[1]===y[0]&&y[2]===y[0]&&y[3]===y[0]&&y[5]===y[0]&&y[4]>y[0],JSON.stringify(q));
 ok(tag+'1j. Machine jamais utilisée à moins de 6 semaines d\'une machine comparée : non tracée dans « Toutes », et dit',q.ys.length===6&&/Pas encore comparable : Presse D/.test(q.txt),JSON.stringify({n:q.ys.length}));
 ok(tag+'1j. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// 1f. the editor (Profil → Machines → Salles → 🏋️ Matériel), FR and EN, 320 px
for(const lang of ['fr','en']){const p=await open({lang});await E(p,SETUP);await E(p,lang=>{S.lg=lang;D().gq={g2:{no:['fpl']}};U.tab='set';save();go()},lang);
 const btn=p.locator(`#machc button[aria-label="${lang==='fr'?'Matériel':'Equipment'} · Salle hôtel"]`);await btn.scrollIntoViewIfNeeded();await btn.click();
 ok(tag+`1f. [${lang}] L\'éditeur de la salle hôtel s\'ouvre, « même matériel que mon profil » coché, l\'exercice absent listé`,await p.locator('#gq-g2').count()===1&&await p.locator('#gq-same-g2').isChecked()&&(await p.textContent('#gq-g2')).includes(await E(p,()=>nm('fpl'))));
 await p.locator('#gq-same-g2').uncheck();await p.locator('#gq-g2 input[data-gq="BB"]').uncheck();await p.locator('#gq-g2 input[data-gq="M"]').uncheck();
 // typed: saved as typed (the iOS simulation sends no "change" to text fields)
 await p.fill('#gq-db-g2',lang==='fr'?'17,5':'17.5');await p.fill('#gq-bb-g2','abc');
 const st=await E(p,()=>JSON.parse(JSON.stringify(D().gq))),bad=await E(p,()=>[document.getElementById('gq-bb-g2').getAttribute('aria-invalid'),document.getElementById('gq-bb-x-g2').textContent]);
 ok(tag+`1f. [${lang}] Charge invalide signalée sous le champ, non enregistrée`,bad[0]==='true'&&/0[,.]5/.test(bad[1]),JSON.stringify(bad));
 await E(p,()=>go());
 ok(tag+`1f. [${lang}] Matériel propre : copie du profil sans barre ni machines ; haltère max 17,5 kg ; une charge invalide est refusée`,JSON.stringify(st.g2.gear)===JSON.stringify(['C','DB','SM','EZ','KB'])&&st.g2.db===17.5&&st.g2.bb==null,JSON.stringify(st));
 await p.locator('#gq-g2 button',{hasText:lang==='fr'?'Remettre':'Put back'}).click();
 ok(tag+`1f. [${lang}] « Remettre » : l\'exercice redevient possible dans cette salle`,!(await E(p,()=>D().gq.g2.no||[])).includes('fpl'));
 ok(tag+`1f. [${lang}] Le résumé sous le nom de la salle`,(await p.textContent('#machc')).includes(lang==='fr'?'haltères ≤ 17.5 kg':'dumbbells ≤ 17.5 kg')||(await p.textContent('#machc')).includes(lang==='fr'?'haltères ≤ 17,5 kg':'dumbbells ≤ 17.5 kg'),await p.textContent('#machc .gql'));
 await p.setViewportSize({width:320,height:700});ok(tag+`1f. [${lang}] 320 px : rien ne dépasse`,await E(p,()=>document.documentElement.scrollWidth<=innerWidth));await p.setViewportSize(dev.viewport);
 await E(p,()=>gymDel('g2'));await accept(p);
 ok(tag+`1f. [${lang}] Supprimer la salle supprime son matériel`,await E(p,()=>!D().gq||!('g2' in D().gq)),JSON.stringify(await E(p,()=>D().gq)));
 ok(tag+`1f. [${lang}] Aucune erreur de page`,!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// 1g. load checks: only gyms that exist, known equipment and exercises, sensible loads; nothing else changes (no migration)
{const p=await open();await E(p,SETUP);
 const r=await E(p,()=>{const o=JSON.parse(localStorage.getItem('duofit'));const before=JSON.stringify(o.d.M.pf.no);
   o.d.M.gq={g1:{gear:['DB','XX','C'],no:['fpl','zzz'],db:'15',bb:-3},g9:{db:10},g2:'x'};localStorage.setItem('duofit',JSON.stringify(o));return before});
 await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const a=await E(p,()=>({gq:S.d.M.gq,no:JSON.stringify(S.d.M.pf.no),err:document.body.innerText.includes('illisible')}));
 ok(tag+'1g. Au chargement : salle inconnue retirée, matériel et exercices inconnus filtrés, charges invalides retirées',JSON.stringify(a.gq)===JSON.stringify({g1:{gear:['C','DB'],no:['fpl'],db:15}})&&!a.err,JSON.stringify(a.gq));
 ok(tag+'1g. Les exclusions déjà enregistrées ne bougent pas (pas de migration)',a.no===r,a.no+' / '+r);
 ok(tag+'1g. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 2. running in a free workout
{const p=await open();await E(p,SETUP);
 const r=await E(p,async()=>{const d=D(),out={};delete d.gym;U.tab='today';openFree();freeAdd('idp');freeAdd('clr');freeAddCa('ro');freeAddCa('rt');freeAddCa('ro');
   out.rows=JSON.parse(JSON.stringify(U.free.rows));const p0=freePlan();
   freeEdit(2,1);freeEdit(2,1);for(let k=0;k<40;k++)freeEdit(3,-1);const p1=freePlan();out.mins=U.free.rows.filter(x=>x.cd).map(x=>x.min);
   out.dur=[p0.dur,p1.dur,p0.timing.cardio,p1.timing.cardio];out.after=p1.caFirst;
   out.txt=document.getElementById('v').textContent;
   freeEdit(2,'up');freeEdit(1,'up');out.first=freePlan().caFirst;out.order=U.free.rows.map(x=>x.id||x.cd).join(',');
   return out});
 ok(tag+'2a. Séance libre : « Course dehors » et « Course sur tapis » s\'ajoutent une fois chacune, 30 min par défaut',JSON.stringify(r.rows)===JSON.stringify([{id:'idp',n:2},{id:'clr',n:2},{cd:'ro',min:30},{cd:'rt',min:30}]),JSON.stringify(r.rows));
 ok(tag+'2a. Minutes par pas de 5, entre 5 et 180 ; la durée prévue suit (course comptée en entier)',JSON.stringify(r.mins)===JSON.stringify([40,5])&&r.dur[2]===3600&&r.dur[3]===2700&&r.dur[1]===r.dur[0]-15,JSON.stringify(r));
 ok(tag+'2a. Course placée en premier : avant les exercices',r.after===0&&r.first===1,r.order);
 ok(tag+'2a. Libellés visibles',/Course dehors/.test(r.txt)&&/Course sur tapis/.test(r.txt)&&/minutes prévues/.test(r.txt));
 // a workout with the run first, then exercises
 const s=await E(p,async()=>{const d=D(),out={};begin(freePlan().wk);if(U.chk)start(U.chk,0);const c=cur();
   out.card=document.getElementById('v').innerHTML.indexOf('class="c cac"')<document.getElementById('v').innerHTML.indexOf(nm('idp'));out.rem0=remMin();
   caSet(0,'min','42');caSet(0,'km','8,3');caOk(0);out.rem1=remMin();
   caSet(1,'min','0');fin();out.err=document.querySelector('.notice,#notice')?.textContent||'';out.still=!!cur();
   caSet(1,'min','');caSet(1,'km','999');caOk(1);fin();out.still2=!!cur();caSet(1,'km','');caOk(1);
   cx().forEach((e,i)=>c.ex[i].forEach(x=>{x.w=x.w||10;x.r=10;x.ok=1;x.touchedR=true}));save();fin();return out});
 await accept(p);
 const lg=await E(p,()=>{const d=D(),l=d.logs.at(-1);U.tab='hist';go();return{l:JSON.parse(JSON.stringify(l)),h:document.getElementById('v').textContent,n:d.logs.length}});
 ok(tag+'2b. En séance : la carte « Course » avant les exercices ; temps restant = prévu tant que non cochée',s.card&&Math.round(s.rem0-s.rem1)===40,JSON.stringify(s));
 ok(tag+'2b. Minutes 0 refusées, km 999 refusés : la séance n\'est pas enregistrée',s.still&&s.still2);
 ok(tag+'2b. Enregistrée : course dehors 42 min · 8,3 km ; le tapis non coché et vide n\'est pas gardé ; les exercices aussi',JSON.stringify(lg.l.ca)===JSON.stringify([{k:'ro',min:42,km:8.3}])&&lg.l.free===1&&Object.keys(lg.l.ex).length===2,JSON.stringify(lg.l.ca));
 ok(tag+'2b. Historique : « 🏃 Course dehors 42 min · 8,3 km »',lg.h.includes('Course dehors 42 min · 8,3 km'),lg.h.slice(0,200));
 // history edit: km changed, then minutes cleared → the run is removed (the workout stays: it has sets)
 const ed=await E(p,()=>{const d=D(),i=d.logs.length-1;U.ed=i;U.tab='hist';go();document.getElementById('ed-ca-km-0').value='10';sved();const a=JSON.parse(JSON.stringify(d.logs[i].ca));
   U.ed=i;go();document.getElementById('ed-ca-min-0').value='';sved();return{a,b:d.logs[i].ca??null,n:d.logs.length}});
 ok(tag+'2c. Historique modifiable : km 8,3 → 10 ; minutes vidées → course retirée, séance gardée',JSON.stringify(ed.a)===JSON.stringify([{k:'ro',min:42,km:10}])&&ed.b===null&&ed.n===lg.n,JSON.stringify(ed));
 // running only, run last; then "repeat my last free workout"
 const o=await E(p,async()=>{const d=D(),out={};U.tab='today';U.ed=null;openFree();U.free.rows=[];freeAddCa('rt');const pl=freePlan();out.pl={un:!!pl.unavailable,ex:pl.ex.length,ramp:pl.ramp};
   begin(pl.wk);if(U.chk)start(U.chk,0);out.started=!!cur();out.v=document.getElementById('v').textContent;caOk(0);fin();return out});
 await accept(p);
 const o2=await E(p,()=>{const d=D(),l=d.logs.at(-1);U.tab='today';openFree();U.free.rows=[];repeatFree();const rows=JSON.parse(JSON.stringify(U.free.rows));U.free=null;U.draft=null;return{l:JSON.parse(JSON.stringify(l)),rows}});
 ok(tag+'2d. Course seule : séance possible (pas de séries d\'approche), « 0/0 séries » non affiché, enregistrée avec 30 min prévues',!o.pl.un&&o.pl.ex===0&&o.pl.ramp===0&&o.started&&!/0\/0/.test(o.v)&&JSON.stringify(o2.l.ca)===JSON.stringify([{k:'rt',min:30}]),JSON.stringify({o,l:o2.l.ca}));
 ok(tag+'2d. « Reprendre ma dernière séance libre » remet la course',JSON.stringify(o2.rows)===JSON.stringify([{cd:'rt',min:30}]),JSON.stringify(o2.rows));
 // load checks
 const lc=await E(p,()=>{const o=JSON.parse(localStorage.getItem('duofit'));const l=o.d.M.logs.at(-1);l.ca=[{k:'ro',min:20,km:'5'},{k:'zz',min:5},{k:'rt',min:-2},{k:'rt',min:30,km:900}];localStorage.setItem('duofit',JSON.stringify(o));return 1});
 await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const lc2=await E(p,()=>S.d.M.logs.at(-1).ca);
 ok(tag+'2e. Au chargement : sorte inconnue et minutes invalides retirées, km invalides ignorés',JSON.stringify(lc2)===JSON.stringify([{k:'ro',min:20,km:5},{k:'rt',min:30}]),JSON.stringify(lc2));
 ok(tag+'2. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 3. a free workout's warm-up
{const pn=await open(),po=await open({ver:'19a'});
 const auto=f=>E(f,(SEEDJS)=>{eval(SEEDJS);S.p='M';const d=D();d.cur=null;d.draw={};seed(5);U.tab='today';openFree();U.free.rows=[];freeAdd('idp');freeAdd('lp');const p=freePlan();U.free=null;U.draft=null;return JSON.stringify({g:p.g,gm:p.gm,wu:p.wu,ramp:p.ramp,wm:p.wm,dur:p.dur})},SEEDJS);
 const a=await auto(pn),c=await auto(po);
 ok(tag+'3a. Échauffement « Proposé » = celui de v2026-12-19a',a===c,a+' / '+c);
 const r=await E(pn,async()=>{const d=D(),out={};U.tab='today';openFree();U.free.rows=[];freeAdd('idp');const p0=freePlan();
   U.fwo=1;fwMode('own');fwSet('g','rnt');fwSet('gm',10);const d0=p0.wu[0];fwDrill(d0,false);fwDrill('dh',true);const p1=freePlan();out.own={g:p1.g,gm:p1.gm,wu:p1.wu,wm:p1.wm,dur:p1.dur,dur0:p0.dur,d0};
   out.html=document.getElementById('freeWarm').textContent;
   begin(p1.wk);if(U.chk)start(U.chk,0);out.wd=JSON.parse(JSON.stringify(cur().wd));out.card=wuCard();writeSessionEnd(null);clearView();
   openFree();U.free.rows=[];freeAdd('idp');fwMode('skip');const p2=freePlan();out.skip={gm:p2.gm,wu:p2.wu,ramp:p2.ramp,wm:p2.wm};begin(p2.wk);if(U.chk)start(U.chk,0);
   out.skipCard=wuCard();out.ramp=cur().wd.ramp;out.wuHtml=wuHtml(0);writeSessionEnd(null);clearView();return out});
 ok(tag+'3b. « Le mien » : course légère sur tapis 10 min, mobilité choisie ; la durée suit ; la séance démarre avec ce choix',r.own.g==='rnt'&&r.own.gm===10&&!r.own.wu.includes(r.own.d0)&&r.own.wu.includes('dh')&&r.wd.g==='rnt'&&r.wd.gm===10&&JSON.stringify(r.wd.d)===JSON.stringify(r.own.wu)&&r.card.includes('Course légère sur tapis'),JSON.stringify(r.own));
 ok(tag+'3c. « Aucun » : pas de carte d\'échauffement, les séries d\'approche du premier exercice restent',r.skip.gm===0&&!r.skip.wu.length&&r.skip.ramp>0&&r.skipCard===''&&r.ramp>0&&r.wuHtml.includes('🔥'),JSON.stringify(r.skip));
 const dr=await E(pn,(SEEDJS)=>{eval(SEEDJS);const found=[];for(const k of ['M','F']){S.p=k;const d=D();for(const gear of [['M','DB','C'],['DB']])for(let i=0;i<20;i++){d.pf.gear=gear;seed(i);for(const w of Object.keys(P[k])){const x=draw(w,true);if(['rno','rnt'].includes(x.g)||x.wu.some(y=>['rno','rnt'].includes(y)))found.push(k+w)}}}return found},SEEDJS);
 ok(tag+'3d. Les footings d\'échauffement ne sont jamais tirés dans les séances du programme',!dr.length,dr.join(','));
 ok(tag+'3. Aucune erreur de page',!pn.errs.length&&!po.errs.length,[...pn.errs,...po.errs].join(' | '));await pn.ctx.close();await po.ctx.close()}

// ===================================================================== 4. going back and forward again
// A. finished workouts and gym equipment: v2026-12-19a and the rollback copy open them and keep them when they save
// B. a running-only free workout in progress: the older versions do not know a workout without exercises; they refuse the
//    data without touching it (their message), and once the run is finished here they open it again
{const p=await open();await E(p,SETUP);
 await E(p,async()=>{const d=D();d.gq={g2:{gear:['DB','C'],db:15,no:['fpl'],mm:'g1'}};d.gym='g2';U.tab='today';openFree();U.free.rows=[];freeAdd('idp');freeAddCa('ro');begin(freePlan().wk);if(U.chk)start(U.chk,0);
   caSet(0,'min','25');caOk(0);cx().forEach((e,i)=>cur().ex[i].forEach(x=>{x.w=15;x.r=e[3]+4;x.ok=1;x.touchedR=true}));save();fin()});
 await accept(p);await p.reload();await p.waitForFunction(()=>typeof go==='function');await E(p,()=>save()); // as this version keeps it
 const mine=await E(p,()=>localStorage.getItem('duofit')),m=JSON.parse(mine);
 for(const ver of ['19a','18r']){serve=ver;await p.reload();await p.waitForTimeout(800);
   const r=await E(p,()=>{const ill=/illisible|could not be read/i.test(document.body.innerText);if(ill)return{VER,ill};const raw0=localStorage.getItem('duofit');
     U.tab='hist';go();S.d.M.note2=1;delete S.d.M.note2;save();const o2=JSON.parse(localStorage.getItem('duofit'));
     return{VER,ill,gq:JSON.stringify(o2.d.M.gq),ca:JSON.stringify(o2.d.M.logs.at(-1).ca),cp:JSON.stringify(o2.d.M.logs.at(-1).cp),logs:o2.d.M.logs.length}});
   ok(tag+`4A. v${ver==='19a'?'2026-12-19a':'2026-12-18r (copie de retour)'} : ouvre ces données sans message d\'erreur et garde, en enregistrant, le matériel des salles, la course et la marque « charge plafonnée »`,
     !r.ill&&r.gq===JSON.stringify(m.d.M.gq)&&r.ca===JSON.stringify(m.d.M.logs.at(-1).ca)&&m.d.M.logs.at(-1).cp?.idp===15&&r.cp===JSON.stringify(m.d.M.logs.at(-1).cp)&&r.logs===m.d.M.logs.length,JSON.stringify(r))}
 serve=null;await p.reload();await p.waitForFunction(()=>typeof go==='function');
 await E(p,()=>{U.tab='today';openFree();U.free.rows=[];freeAddCa('rt');begin(freePlan().wk);if(U.chk)start(U.chk,0);caSet(0,'min','12');save()});
 const run=await E(p,()=>localStorage.getItem('duofit'));
 await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const here=await E(p,()=>({cur:JSON.stringify(S.d.M.cur?.ca),ill:/illisible|could not be read/i.test(document.body.innerText)}));
 ok(tag+'4B. Une course seule en cours se relit dans cette version (rechargement)',!here.ill&&here.cur===JSON.stringify(JSON.parse(run).d.M.cur.ca),JSON.stringify(here));
 serve='19a';await p.reload();await p.waitForTimeout(800);
 const old=await E(p,()=>({VER,ill:/illisible|could not be read/i.test(document.body.innerText),raw:localStorage.getItem('duofit')}));
 ok(tag+'4B. v2026-12-19a pendant une course seule en cours : message « illisible », données non modifiées',old.VER==='2026-12-19a'&&old.ill&&old.raw===run,JSON.stringify({VER:old.VER,ill:old.ill,same:old.raw===run}));
 serve=null;await p.reload();await p.waitForFunction(()=>typeof go==='function');
 await E(p,()=>{caOk(0);fin()});await accept(p);
 serve='19a';await p.reload();await p.waitForTimeout(800);
 const old2=await E(p,()=>({ill:/illisible|could not be read/i.test(document.body.innerText),n:S.d?.M?.logs?.length}));
 ok(tag+'4B. Course terminée ici : v2026-12-19a rouvre les données',!old2.ill&&old2.n===m.d.M.logs.length+1,JSON.stringify(old2));
 serve=null;await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const back=await E(p,()=>({VER,gq:JSON.stringify(S.d.M.gq),ca:JSON.stringify(S.d.M.logs.at(-1).ca),ca0:JSON.stringify(S.d.M.logs.at(-2).ca)}));
 ok(tag+'4. Retour à cette version : tout est là',back.VER==='2026-12-21a'&&back.gq===JSON.stringify(m.d.M.gq)&&back.ca0===JSON.stringify(m.d.M.logs.at(-1).ca)&&back.ca==='[{"k":"rt","min":12}]',JSON.stringify(back));
 ok(tag+'4. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// C. a workout in progress with exercises, a run after them and the cap snapshot (cur.cq, cur.ca[].af — 22/12): v2026-12-19a
//    and the rollback copy open it; finished there, the exercises are saved but not the run nor the capped mark (they do not
//    know them: the limit stated in the PR); back here, everything they saved is read
{const p=await open();await E(p,SETUP);
 await E(p,()=>{const d=D();d.gq={g2:{gear:['DB','C'],db:15}};d.gym='g2';U.tab='today';openFree();U.free.rows=[];freeAdd('idp');freeAddCa('rt');begin(freePlan().wk);if(U.chk)start(U.chk,0);
   cur().ex[0].forEach(x=>{x.w=15;x.r=10;x.ok=1;x.touchedR=true});caSet(0,'min','20');caOk(0);save()});
 const run=await E(p,()=>localStorage.getItem('duofit')),rc=JSON.parse(run).d.M.cur;
 for(const ver of ['19a','18r']){serve=ver;await p.reload();await p.waitForTimeout(800);
   const r=await E(p,()=>{const ill=/illisible|could not be read/i.test(document.body.innerText);if(ill)return{VER,ill};const c=S.d.M.cur;return{VER,ill,cur:!!c,cq:JSON.stringify(c?.cq),ca:JSON.stringify(c?.ca)}});
   ok(tag+`4C. v${ver==='19a'?'2026-12-19a':'2026-12-18r'} : ouvre une séance en cours avec course « après » et charge max figée, sans message d'erreur`,!r.ill&&r.cur&&r.cq===JSON.stringify(rc.cq)&&r.ca===JSON.stringify(rc.ca),JSON.stringify(r))}
 serve='19a';await p.reload();await p.waitForTimeout(800);
 await E(p,()=>{fin()});await accept(p);
 const f19=await E(p,()=>{const l=JSON.parse(localStorage.getItem('duofit')).d.M.logs.at(-1);return{ex:Object.keys(l.ex).join(','),ca:l.ca??null,cp:l.cp??null,cur:!!JSON.parse(localStorage.getItem('duofit')).d.M.cur}});
 serve=null;await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const back=await E(p,()=>({VER,ex:Object.keys(D().logs.at(-1).ex).join(','),cur:!!D().cur}));
 ok(tag+'4C. Terminée dans v2026-12-19a : exercices enregistrés ; la course et la marque « plafonnée » ne le sont pas (limite annoncée) ; retour ici : lisible',f19.ex==='idp'&&f19.ca===null&&f19.cp===null&&!f19.cur&&back.VER==='2026-12-21a'&&back.ex==='idp'&&!back.cur,JSON.stringify({f19,back}));
 ok(tag+'4C. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 5. Astra's counter-audit (22/12): B1 to B5, as journeys
const HIST=`(d,w,r,n)=>({pr:[],date:Date.now()-n*864e5,wk:'U',dur:50,ex:{idp:[{w,r},{w,r},{w,r}]},note:'',...workoutTotals({idp:[{w,r},{w,r},{w,r}]}),tg:{}})`;
// a free workout at the hotel (dumbbells up to 15 kg): idp at w × r (2 sets, the free default), lateral raises at 6 × 12
const HOTEL=async(p,w,r,{tick=true,extra=null}={})=>{await E(p,([w,r,tick,extra])=>{const d=D();d.gq={...(d.gq||{}),g2:{gear:['DB','C'],db:15}};d.gym='g2';U.tab='today';openFree();U.free.rows=[];freeAdd('idp');freeAdd('dlr');
  begin(freePlan().wk);if(U.chk)start(U.chk,0);const c=cur();c.ex[0].forEach(x=>{x.w=w;x.r=r;x.ok=tick?1:0;x.touchedR=true});c.ex[1].forEach(x=>{x.w=6;x.r=12;x.ok=1;x.touchedR=true});save();if(extra)(0,eval)(extra);fin()},[w,r,tick,extra]);await accept(p)};
const homeSug=p=>E(p,()=>{const d=D(),g=d.gym;d.gym='g1';const e=['idp',3,8,12,120,2,2],o={w:sug('idp',e,'U').w,last:(last('idp',0,'U')?.ex.idp||[]).map(x=>x.w).join(',')};d.gym=g;return o});
// B1 — a correction in the history (Historique → Modifier)
{const p=await open();await E(p,SETUP);
 await E(p,h=>{const lg=(0,eval)(h);D().logs=[lg(0,24,10,20)];save()},HIST);
 await HOTEL(p,15,10);
 const m0=await E(p,()=>({cp:JSON.stringify(D().logs.at(-1).cp),cpc:!!D().logs.at(-1).cpc?.idp}));const h0=await homeSug(p);
 // note only: the mark stays
 await E(p,()=>{U.tab='hist';U.ed=D().logs.length-1;go()});await p.fill('#edn','note corrigée');await E(p,()=>sved());
 const m1=await E(p,()=>JSON.stringify(D().logs.at(-1).cp));
 // the loads corrected to 24 kg: above the old cap, a valid reference again
 await E(p,()=>{U.tab='hist';U.ed=D().logs.length-1;go()});for(let j=0;j<2;j++)await p.fill(`[data-e="idp"][data-j="${j}"][data-k="w"]`,'24');await E(p,()=>sved());
 const m2=await E(p,()=>JSON.stringify(D().logs.at(-1).cp??null));const h2=await homeSug(p);
 await p.reload();await p.waitForFunction(()=>typeof go==='function');const m3=await E(p,()=>JSON.stringify(D().logs.at(-1).cp??null));
 ok(tag+'5. B1 — Modifier la note seule : la marque « plafonnée » reste ; contexte du jour gardé avec la séance',m0.cp==='{"idp":15}'&&m0.cpc&&m1==='{"idp":15}'&&h0.last==='24,24,24',JSON.stringify({m0,m1,h0}));
 ok(tag+'5. B1 — Charges corrigées à 24 kg : marque retirée, la séance redevient la référence à la maison (« Dernière fois » 24 kg), aussi après rechargement',m2==='null'&&m3==='null'&&h2.last==='24,24'&&+h2.w>=24,JSON.stringify({m2,m3,h2}));
 // rule B corrected: 15 × 16 (too light) → 15 × 10: the workout is no longer limited; rule A corrected reps: still limited
 await E(p,h=>{const lg=(0,eval)(h);D().logs=[lg(0,12,8,20)];save()},HIST);await HOTEL(p,15,16);
 const b0=await E(p,()=>JSON.stringify(D().logs.at(-1).cp??null));
 await E(p,()=>{U.tab='hist';U.ed=D().logs.length-1;go()});for(let j=0;j<2;j++)await p.fill(`[data-e="idp"][data-j="${j}"][data-k="r"]`,'10');await E(p,()=>sved());
 const b1=await E(p,()=>JSON.stringify(D().logs.at(-1).cp??null));
 await E(p,h=>{const lg=(0,eval)(h);D().logs=[lg(0,24,10,20)];save()},HIST);await HOTEL(p,15,10);
 await E(p,()=>{U.tab='hist';U.ed=D().logs.length-1;go()});for(let j=0;j<2;j++)await p.fill(`[data-e="idp"][data-j="${j}"][data-k="r"]`,'8');await E(p,()=>sved());
 const a1=await E(p,()=>JSON.stringify(D().logs.at(-1).cp??null));
 ok(tag+'5. B1 — Répétitions corrigées : 15 × 16 → 15 × 10 (règle B) n\'est plus « limitée » ; 15 × 10 → 15 × 8 alors que 26 kg était dû (règle A) le reste',b0==='{"idp":15}'&&b1==='null'&&a1==='{"idp":15}',JSON.stringify({b0,b1,a1}));
 // the exercise removed from the workout (its reps cleared): mark and context go; the other exercise stays
 await E(p,()=>{U.tab='hist';U.ed=D().logs.length-1;go()});for(let j=0;j<2;j++)await p.fill(`[data-e="idp"][data-j="${j}"][data-k="r"]`,'');await E(p,()=>sved());
 const x1=await E(p,()=>{const l=D().logs.at(-1);return{ex:Object.keys(l.ex).join(','),cp:l.cp??null,cpc:l.cpc??null}});
 ok(tag+'5. B1 — Exercice retiré de la séance : marque et contexte retirés, l\'autre exercice reste',x1.ex==='dlr'&&x1.cp===null&&!x1.cpc?.idp,JSON.stringify(x1));
 // corrected in v2026-12-19a (which keeps cp and cpc as they were), then back here: the mark follows the sets
 await E(p,h=>{const lg=(0,eval)(h);D().logs=[lg(0,24,10,20)];save()},HIST);await HOTEL(p,15,10);
 serve='19a';await p.reload();await p.waitForTimeout(800);
 const o19=await E(p,()=>{const i=S.d.M.logs.length-1;U.tab='hist';U.ed=i;go();for(let j=0;j<2;j++)document.querySelector(`[data-e="idp"][data-j="${j}"][data-k="w"]`).value='24';sved();
   const l=JSON.parse(localStorage.getItem('duofit')).d.M.logs[i];return{VER,w:l.ex.idp.map(x=>x.w).join(','),cp:JSON.stringify(l.cp)}});
 serve=null;await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const o21=await E(p,()=>({VER,cp:JSON.stringify(D().logs.at(-1).cp??null)}));const h21=await homeSug(p);
 ok(tag+'5. B1 — Corrigée dans v2026-12-19a (qui garde l\'ancienne marque), puis retour ici : la marque suit les séries corrigées, la maison repart de 24 kg',o19.VER==='2026-12-19a'&&o19.w==='24,24'&&o19.cp==='{"idp":15}'&&o21.cp==='null'&&h21.last==='24,24',JSON.stringify({o19,o21,h21}));
 ok(tag+'5. B1 — Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// B2 — at the cap, one prescription: the text, the fields of List and Guided, a set left empty, Ermite; both profiles
for(const prof of ['M','F']){const p=await open();await E(p,SETUP);
 const r=await E(p,([h,prof])=>{const lg=(0,eval)(h),d0=()=>D();S.p=prof;const d=d0();Object.assign(d.pf,{lvl:'adv',time:60,back:false,gear:['M','DB','C','SM','BB','EZ','KB'],no:[]});d.gyms=[{id:'g1',n:'Salle A'},{id:'g2',n:'Salle hôtel'}];d.cur=null;
   d.logs=[lg(0,24,8,40)];d.gq={g2:{gear:['DB','C'],db:15}};d.gym='g2';save();const e=['idp',3,8,12,120,2,2],raw=sugRaw('idp',e,'U'),g=sug('idp',e,'U'),o={raw:[raw.w,!!raw.rs],g:[g.w,g.r,!!g.rs],tgr:[0,1,2].map(j=>tgr('idp',e,j,'U'))};
   U.tab='today';openFree();U.free.rows=[];freeAdd('idp');begin(freePlan().wk);if(U.chk)start(U.chk,0);setGuided(false);go();o.list=[0,1,2].map(j=>document.getElementById('r0_'+j)?.placeholder).filter(x=>x!=null);o.txt=/12 répétitions|12 reps/.test(document.getElementById('v').textContent);
   setGuided(true);go();o.guided=document.getElementById('r0_0')?.placeholder;setGuided(false);
   // sets ticked (✓, done()) with the reps left empty: filled with the prescription, 12 — not 8
   const c=cur();c.ex[0].forEach((x,j)=>{x.w=15;x.r='';done(0,j)});save();fin();return o},[HIST,prof]);
 await accept(p);
 const f=await E(p,()=>D().logs.at(-1)?.ex.idp.map(x=>x.r).join(','));
 // Ermite: a reference of 24 kg × 10 — at the hotel the same single prescription
 const er=await E(p,()=>{const d=D();d.cur=null;d.pf.erm=true;d.rq={idp:{w:24,r:10,src:'man',at:Date.now()-30*864e5}};save();const e=['idp',2,8,12,120,2,2],raw=sugRaw('idp',e,'U'),g=sug('idp',e,'U');
   return{raw:raw.w,w:g.w,r:g.r,rs:!!g.rs,tgr:[0,1].map(j=>tgr('idp',e,j,'U')).join(',')}});
 ok(tag+`5. B2 (${prof==='M'?'Lui':'Elle'}) — Au plafond : 15 kg et 12 répétitions partout (texte, champs Liste et Guidé, séries laissées vides enregistrées à 12) ; l\'ancien tableau de répétitions (retour de pause, 8) n\'est plus repris`,
   r.raw[1]&&r.g[0]===15&&r.g[1]===12&&!r.g[2]&&r.tgr.join(',')==='12,12,12'&&r.list.join(',')==='12,12'&&r.guided==='12'&&r.txt&&f==='12,12',JSON.stringify({r,f}));
 ok(tag+`5. B2 (${prof==='M'?'Lui':'Elle'}) — Ermite au plafond : même prescription (15 kg, 12 partout)`,er.raw>15&&er.w===15&&er.r===12&&!er.rs&&er.tgr==='12,12',JSON.stringify(er));
 ok(tag+`5. B2 (${prof==='M'?'Lui':'Elle'}) — Aucune erreur de page`,!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// B3 — the cap of the workout stays the one it started with: equipment changed (typed in the editor) or gym deleted before
// "Terminer"; a cap added during a workout started without one is for the next workouts; a reload in between
{const p=await open();await E(p,SETUP);
 const one=async(mid)=>{await E(p,h=>{const lg=(0,eval)(h);D().logs=[lg(0,24,10,20)];D().gq={g2:{gear:['DB','C'],db:15}};save()},HIST);
   await E(p,()=>{const d=D();d.gym='g2';U.tab='today';openFree();U.free.rows=[];freeAdd('idp');begin(freePlan().wk);if(U.chk)start(U.chk,0);cur().ex[0].forEach(x=>{x.w=15;x.r=12;x.ok=1;x.touchedR=true});save()});
   await mid();await E(p,()=>{U.tab='today';go();fin()});await accept(p);return{cp:await E(p,()=>JSON.stringify(D().logs.at(-1).cp??null)),h:await homeSug(p)}};
 const typed=await one(async()=>{await E(p,()=>{U.tab='set';U.gqe='g2';go()});await p.fill('#gq-db-g2','30');});
 const reloaded=await one(async()=>{await p.reload();await p.waitForFunction(()=>typeof go==='function');await E(p,()=>{U.tab='set';U.gqe='g2';go()});await p.fill('#gq-db-g2','30')});
 const deleted=await one(async()=>{await E(p,()=>gymDel('g2'))});
 await E(p,()=>{const d=D();d.gyms=[{id:'g1',n:'Salle A'},{id:'g2',n:'Salle hôtel'}];d.gq={};d.gym='g2';d.logs=[];save()});
 await E(p,h=>{const lg=(0,eval)(h);D().logs=[lg(0,24,10,20)];save()},HIST);
 await E(p,()=>{const d=D();U.tab='today';openFree();U.free.rows=[];freeAdd('idp');begin(freePlan().wk);if(U.chk)start(U.chk,0);cur().ex[0].forEach(x=>{x.w=15;x.r=12;x.ok=1;x.touchedR=true});d.gq={g2:{db:15}};save();fin()});await accept(p);
 const added=await E(p,()=>JSON.stringify(D().logs.at(-1).cp??null));
 ok(tag+'5. B3 — Charge max passée de 15 à 30 kg dans l\'éditeur avant « Terminer » : la séance reste « limitée à 15 kg », la maison garde sa référence de 24 kg',typed.cp==='{"idp":15}'&&typed.h.last==='24,24,24'&&+typed.h.w>=24,JSON.stringify(typed));
 ok(tag+'5. B3 — Même chose avec un rechargement de la page entre les séries et la modification',reloaded.cp==='{"idp":15}'&&reloaded.h.last==='24,24,24'&&+reloaded.h.w>=24,JSON.stringify(reloaded));
 ok(tag+'5. B3 — Salle supprimée avant « Terminer » : la séance reste « limitée à 15 kg »',deleted.cp==='{"idp":15}'&&deleted.h.last==='24,24,24'&&+deleted.h.w>=24,JSON.stringify(deleted));
 ok(tag+'5. B3 — Charge max ajoutée pendant une séance commencée sans limite : rien de marqué (réglage pour les prochaines séances)',added==='null',added);
 ok(tag+'5. B3 — Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// B3, completed after Astra's check of 4dd9049 (22/12): during the workout every proposal of its exercises keeps the cap it
// started with — instruction, List and Guided fields, "Recommencer l'exercice", Ermite — the editor says so; 15 → 30, 30 → 15,
// gym deleted, reload; both profiles. Loads typed by hand stay free
for(const [prof,erm] of [['M',false],['F',false],['M',true]]){const p=await open();await E(p,SETUP);
 const setup=db=>E(p,([prof,erm,db,h])=>{const lg=(0,eval)(h);S.p=prof;const d=D();Object.assign(d.pf,{lvl:'adv',time:60,back:false,erm,gear:['M','DB','C','SM','BB','EZ','KB'],no:[]});d.gyms=[{id:'g1',n:'Salle A'},{id:'g2',n:'Salle hôtel'}];
   d.cur=null;d.logs=[lg(0,24,12,1)];if(erm)d.rq={idp:{w:26,r:10,src:'man',at:Date.now()-30*864e5}};d.gq={g2:{gear:['DB','C'],db}};d.gym='g2';save();
   U.tab='today';openFree();U.free.rows=[];freeAdd('idp');begin(freePlan().wk);if(U.chk)start(U.chk,0);setGuided(false);go();setv(0,0,'r','12');return 1},[prof,erm,db,HIST]);
 const view=()=>E(p,()=>{setGuided(false);U.tab='today';go();const v=document.getElementById('v'),o={tip:v.querySelector('.tip-text')?.textContent||'',list:[0,1].map(j=>document.getElementById('w0_'+j)?.value),reps:[0,1].map(j=>document.getElementById('r0_'+j)?.placeholder)};
   setGuided(true);go();o.guided=document.getElementById('w0_0')?.value??document.querySelector('input[id^="w0_"]')?.value;setGuided(false);go();return o});
 const reset=async()=>{await E(p,()=>resetEx(0));await accept(p);return view()};
 await setup(15);await E(p,()=>{U.tab='set';U.gqe='g2';go()});const note=await E(p,()=>document.querySelector('#gq-g2 .gqlive')?.textContent||'');await p.fill('#gq-db-g2','30');
 const a=await view(),a2=await reset();
 await setup(15);await E(p,()=>{U.tab='set';U.gqe='g2';go()});await p.fill('#gq-db-g2','30');await p.reload();await p.waitForFunction(()=>typeof go==='function');const rl=await reset();
 await setup(15);await E(p,()=>gymDel('g2'));const del=await reset();
 await setup(30);const b0=await view();await E(p,()=>{U.tab='set';U.gqe='g2';go()});await p.fill('#gq-db-g2','15');const b1=await view(),b2=await reset();
 // a load typed by hand stays as typed
 await setup(15);await E(p,()=>{setv(0,1,'w','17,5')});await E(p,()=>gqNum('g2','db','30'));const typed=await E(p,()=>cur().ex[0][1].w);
 const lab=`${prof==='M'?'Lui':'Elle'}${erm?', Ermite':''}`;
 ok(tag+`5. B3 complément (${lab}) — Charge max 15 → 30 pendant la séance (tapée dans l'éditeur, qui prévient) : consigne, champs Liste et Guidé et « Recommencer l'exercice » restent à 15 kg × 12`,
   /prochaines séances/.test(note)&&/15/.test(a.tip)&&a.list.join(',')==='15,15'&&a.reps.join(',')==='12,12'&&String(a.guided)==='15'&&a2.list.join(',')==='15,15'&&String(a2.guided)==='15',JSON.stringify({note,a,a2}));
 ok(tag+`5. B3 complément (${lab}) — Avec un rechargement entre la modification et « Recommencer », et avec la salle supprimée : 15 kg`,rl.list.join(',')==='15,15'&&del.list.join(',')==='15,15',JSON.stringify({rl,del}));
 ok(tag+`5. B3 complément (${lab}) — Charge max 30 → 15 pendant la séance : la séance garde sa charge proposée (au-dessus de 15), aussi après « Recommencer »`,+b0.list[0]>15&&b1.list.join(',')===b0.list.join(',')&&b2.list.join(',')===b0.list.join(','),JSON.stringify({b0,b1,b2}));
 ok(tag+`5. B3 complément (${lab}) — Une charge tapée à la main reste telle quelle`,typed===17.5||typed==='17,5'||typed==='17.5',JSON.stringify(typed));
 ok(tag+`5. B3 complément (${lab}) — Aucune erreur de page`,!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// B4 — runs before or after the exercises: the editor says it and keeps it, the workout follows it (List and Guided), the
// save keeps it, "repeat" puts it back; FR/EN; both profiles
for(const [lang,prof] of [['fr','M'],['en','F']]){const p=await open({lang});await E(p,SETUP);const fr=lang==='fr';
 const r=await E(p,([lang,prof])=>{S.lg=lang;S.p=prof;const d=D();d.cur=null;d.logs=[];Object.assign(d.pf,{lvl:'adv',time:60,back:false,gear:['M','DB','C','SM','BB','EZ','KB'],no:[]});delete d.gym;
   U.tab='today';openFree();U.free.rows=[];freeAddCa('ro');freeAdd('idp');freeAddCa('rt');freeAdd('bbp');go();const v=()=>document.getElementById('v'),o={};
   const rows=()=>[...v().querySelectorAll('.manual')].map(x=>x.querySelector('span').textContent.replace(/\s+/g,' ').trim().slice(0,30));
   const pressed=i=>[...v().querySelectorAll('.manual')[i].querySelectorAll('.capos button')].map(b=>b.getAttribute('aria-pressed')+':'+b.textContent).join('|');
   o.order=U.free.rows.map(x=>x.id||x.cd).join(',');o.rows=rows();o.p0=pressed(0);o.p3=pressed(3);o.x=v().querySelector('.caposx')?.textContent||'';
   // an exercise moves among the exercises only; a run never lands between two exercises
   freeEdit(2,'up');o.up=U.free.rows.map(x=>x.id||x.cd).join(',');freeEdit(2,'up');
   v().querySelectorAll('.manual')[3].querySelectorAll('.capos button')[0].click();o.toBefore=U.free.rows.map(x=>x.id||x.cd).join(',');
   v().querySelectorAll('.manual')[1].querySelectorAll('.capos button')[1].click();o.back=U.free.rows.map(x=>x.id||x.cd).join(',');
   o.wide=document.documentElement.scrollWidth<=document.documentElement.clientWidth;
   begin(freePlan().wk);if(U.chk)start(U.chk,0);setGuided(false);go();let h=v().innerHTML;const pos=s=>h.indexOf(s);
   o.list=[pos('cac1'),pos(nm('idp')),pos('cac2')];o.c1=v().querySelector('.cac1')?.textContent.includes(CA.ro[li()])&&!v().querySelector('.cac1')?.textContent.includes(CA.rt[li()]);o.c2=v().querySelector('.cac2')?.textContent.includes(CA.rt[li()]);
   setGuided(true);go();h=v().innerHTML;o.guided=[h.indexOf('cac1'),h.indexOf('cac2')];o.g1=v().querySelector('.cac1')?.textContent.includes(CA.ro[li()]);setGuided(false);
   caSet(0,'min','10');caOk(0);caSet(1,'min','20');caOk(1);cx().forEach((e,i)=>cur().ex[i].forEach(x=>{x.w=x.w||20;x.r=10;x.ok=1;x.touchedR=true}));save();fin();return o},[lang,prof]);
 await accept(p);await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const s2=await E(p,()=>{const l=D().logs.at(-1);U.tab='today';openFree();repeatFree();return{ca:JSON.stringify(l.ca),rows:U.free.rows.map(x=>x.id||x.cd).join(',')}});
 ok(tag+`5. B4 (${lang}) — Éditeur : course dehors 1re, tapis après les exercices, numérotés dans cet ordre, choix « ${fr?'Avant/Après les exercices':'Before/After the exercises'} » et la règle dite`,
   r.order==='ro,idp,bbp,rt'&&/^1\. 🏃/.test(r.rows[0])&&/^4\. 🏃/.test(r.rows[3])&&r.p0.startsWith('true:'+(fr?'Avant':'Before'))&&r.p3.includes('true:'+(fr?'Après':'After'))&&r.x.length>20&&r.wide,JSON.stringify(r));
 ok(tag+`5. B4 (${lang}) — Un exercice ne monte qu\'entre exercices ; « Avant » place le tapis avant les exercices, « Après » le remet après`,r.up==='ro,bbp,idp,rt'&&r.toBefore==='ro,rt,idp,bbp'&&r.back==='ro,idp,bbp,rt',JSON.stringify(r));
 ok(tag+`5. B4 (${lang}) — En séance (Liste et Guidé) : course dehors avant les exercices, tapis après`,r.list[0]>=0&&r.list[0]<r.list[1]&&r.list[1]<r.list[2]&&r.c1&&r.c2&&r.guided[0]>=0&&r.guided[0]<r.guided[1]&&r.g1,JSON.stringify(r));
 ok(tag+`5. B4 (${lang}) — Enregistrée avec sa place (tapis « après ») ; après rechargement, « Reprendre » remet course dehors → exercices → tapis`,s2.ca==='[{"k":"ro","min":10},{"k":"rt","min":20,"af":1}]'&&s2.rows==='ro,idp,bbp,rt',JSON.stringify(s2));
 ok(tag+`5. B4 (${lang}) — Aucune erreur de page`,!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// B5 — only capped workouts in the period: no curve, "no comparable reference", FR/EN
for(const lang of ['fr','en']){const p=await open({lang});await E(p,SETUP);
 const r=await E(p,lang=>{S.lg=lang;const d=D(),S3=[{w:15,r:10},{w:15,r:10}],lg=n=>({pr:[],date:Date.now()-n*864e5,wk:'U',dur:40,ex:{idp:S3},note:'',...workoutTotals({idp:S3}),tg:{},cp:{idp:15},cpc:{idp:[15,26,12]}});
   d.logs=[lg(10),lg(5)];save();U.per=0;U.ex='idp';navigate('prg');const sc=document.getElementById('strength-exercise').closest('.c'),ch=sc.querySelector('.ch');
   return{pts:ch?CH[+ch.dataset.i].hp.length:0,msg:sc.querySelector('.capout')?.textContent||'',trend:mzTrend('idp',d.logs)}},lang);
 ok(tag+`5. B5 (${lang}) — Seulement des séances plafonnées : aucune courbe, « ${lang==='fr'?'Aucune référence comparable':'No comparable reference'} » et les 2 séances écartées expliquées ; la tendance par muscle aussi les écarte`,
   r.pts===0&&(lang==='fr'?/Aucune référence comparable sur cette période : tes 2 séances étaient limitées/:/No comparable reference in this period: your 2 workouts were limited/).test(r.msg)&&!r.trend,JSON.stringify(r));
 ok(tag+`5. B5 (${lang}) — Aucune erreur de page`,!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

await b.close();server.close();console.log(`${R.length-fails}/${R.length} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});
