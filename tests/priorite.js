// v2026-12-18e — "Priorité musculaire", rebuilt after Astra's audit of 18/12 (NO-GO on the #39–#41 stack), with his decisions
// of the same day (second hamstring exposure all year, progressive ramp, other groups kept at half at least) and Astra's
// arbitrations of the same day (first block Épaules & bras + Pecs; machine hip thrust on Bas; guard rails 6 quads, 2 calves,
// trunk; the extra sets given up first: forearm isolation, then the side delts beyond ~8; ranges for later blocks).
// Made-up data only (never his backup); his kind of settings are copied as settings (Haut/Bas/Haut, 60 min, advanced,
// back-sensitive, Ermite on, exclusions mlr/bsq/ms, leg press and lying leg curl pinned on Bas).
// 1. balanced programme = v2026-12-18d (Ermite fix) once his balanced additions are switched off: both profiles, all settings
// 1b. his balanced additions: the same workout + 2 sets of leg curl on an upper day / 2 sets of machine hip thrust on Bas, in
//     place of 4th sets of main lifts or of non-arm accessory sets (never below 2, never under a guard rail); arms untouched;
//     left out when it does not fit; exclusions and pins respected (no Smith or bridge in place of the machine)
// 2. every priority (10 selections) × programmes (A/B/C, Haut/Bas/Haut, 1 to 4 workouts) × 30–75 min × gain/loss ×
//    intermediate/advanced × Ermite off/on × exclusions, draw by draw, workout by workout: a chosen group never below the
//    balanced workout; another group never below half of it (never 0 when it had some) nor, in weeks of 3 workouts or more,
//    under its guard rail; within time; no orphan superset; no heavy exercise in a superset; no excluded exercise
// 3. his kind of week (Astra's candidate): Épaules & bras + Pecs, Ermite on and off, 6 individual draws: side delts ≥ 8,
//    rear 3–5, triceps 6–8, biceps ≥ 6, chest kept, quads ≥ 6, hamstrings 6, glutes 2, calves 2, trunk kept, each workout
//    ≤ 60 min; shortfalls reported draw by draw; ramp-up = half of the targets; "Jambes"; Ermite never takes a triceps slot
// 4. card: 5 buttons, 2 at most, block dates (review at 4 and 8 weeks), ramp-up, this week vs balanced for each chosen group,
//    this week's programme (4 workouts → U/L/V/E, Astra's I4), forearms apart from triceps (I1), FR/EN, 320 px, no card for Elle
// 5. data: only pf.pri and pf.priAt; cleaned on load; a workout in progress unchanged; one started with a priority saved
// 6. going back (I5): v2026-12-16d refuses a backup with the new exercises without touching it; the rollback copy
//    v2026-12-18r reads it; forward again, nothing lost
// 7. forearm exercises: catalogue, muscle map, animations; 8. pins and draws kept when switching
// 9. each workout has its own copy of the plan (discomfort/pain → discard → back OK); 10. supersets of unequal length: real
//    rest on the extra sets, in the timer and the estimate; 11. the hip thrust's approach set shown and counted; 12. the week
//    shrinking on Friday evening, the priority plan following it
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{execFileSync}=require('node:child_process');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const REFS={'16d':'bef5498','18d':'b372eac','18r':'2f4c1b5'}; // production · Ermite fix · rollback copy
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
const FRI=new Date(2026,11,18,18,0).getTime(),MON=new Date(2026,11,14,10,0).getTime();
async function open({ver=null,lang='fr',time=FRI}={}){serve=ver;const ctx=await b.newContext({...dev,locale:lang==='fr'?'fr-FR':'en-GB',timezoneId:'Europe/Paris',serviceWorkers:'block'});
  await ctx.addInitScript(IOS);const p=await ctx.newPage();p.setDefaultTimeout(15000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.clock.install({time});await p.clock.pauseAt(time+1000);await p.goto(url);await p.waitForFunction(()=>typeof go==='function');p.ctx=ctx;return p}
const E=(p,f,a)=>p.evaluate(f,a);
const SEEDJS="var seed=k=>{let a=k>>>0;Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};";
// his kind of settings (copied as settings; no data of his)
const HIS={lvl:'adv',time:60,goal:'gain',back:true,var:'fix',split:'ulu',erm:true,no:['mlr','bsq','ms'],gear:['M','DB','C','SM','BB','EZ','KB']};
const setHis=p=>E(p,([HIS,SEEDJS])=>{eval(SEEDJS);S.p='M';const d=D();Object.assign(d.pf,HIS);d.sub={L0:'lp',['L'+SL.M.L.findIndex(s=>s[0]==='ham')]:'llc'};
  d.rq={hmc:{w:16,r:12},fdp:{w:40,r:10}};for(const w of ['U','L','V']){seed(1000+w.charCodeAt(0));draw(w,true)}},[HIS,SEEDJS]);

// ===================================================================== 1. balanced = v2026-12-18d without his additions
{const sweep=([off,SEEDJS])=>{eval(SEEDJS);if(off)BASE_ADD.M={};const out=[];seed(7);
   for(const k of ['M','F']){S.p=k;const d=D();d.cur=null;delete d.pf.pri;d.draw={};
     for(const lvl of ['beg','int','adv'])for(const back of [false,true])for(const noOverhead of (k==='M'?[false,true]:[false]))for(const goal of ['gain','loss'])
       for(const time of [20,30,45,60,75,90]){Object.assign(d.pf,{lvl,back,noOverhead,goal,time,var:'bal'});
         for(const w of Object.keys(P[k])){const e=eff(w);out.push([k,lvl,back,noOverhead,goal,time,w,e.dur,e.cut,e.red,e.bon,e.ss,e.ex.map(x=>x.slice(0,10).join(','))].join('|'))}}}
   return out};
 const pn=await open(),po=await open({ver:'18d'});
 // v2026-12-18e corrects the time of supersets of unequal length (counter-audit §3): the 18d page gets the same time model
 // (budgetParts of this version), so that the comparison isolates everything else; how many workouts that correction changes
 // in 18d is reported
 const raw=await E(po,sweep,[false,SEEDJS]);
 const bpSrc=await E(pn,()=>budgetParts.toString());await E(po,src=>{window.budgetParts=eval('('+src+')')},bpSrc);
 const a=await E(pn,sweep,[true,SEEDJS]),c=await E(po,sweep,[false,SEEDJS]),moved=raw.filter((x,i)=>x!==c[i]);
 console.log(`NOTE correction du temps des supersets inégaux, appliquée à v2026-12-18d : ${moved.length} séances sur ${raw.length} changent, dont ${raw.filter((x,i)=>x!==c[i]&&x.split('|').at(-1)!==c[i].split('|').at(-1)).length} dans leurs exercices ou séries (les autres : durée affichée) ; ex. ${moved.slice(0,2).map((x,i)=>x.split('|').slice(0,8).join('|')).join(' · ')}`);
 const diff=a.map((x,i)=>x===c[i]?null:i).filter(i=>i!=null);
 ok(tag+`1. Programme équilibré, ajouts de Lui retirés : séances identiques à v2026-12-18d (${a.length} cas, 2 profils, tous réglages)`,a.length===c.length&&a.length>2000&&!diff.length,diff.length?`${diff.length} différences, ex. ${a[diff[0]]} / 18d=${c[diff[0]]}`:'');
 ok(tag+'1. Aucune erreur de page',!pn.errs.length&&!po.errs.length,[...pn.errs,...po.errs].join(' | '));await pn.ctx.close();await po.ctx.close()}

// ===================================================================== 1b. his balanced additions
{const p=await open();
 const r=await E(p,(SEEDJS)=>{eval(SEEDJS);S.p='M';const d=D();delete d.pf.pri;const bad=[],wk={},cost={},left={};
   const GD={quads:6,calves:2,core:99};
   for(const [split,nS] of [['abc',3],['ulu',3],['abc',4],['ulu',4]])for(const time of [45,60,75])for(const goal of ['gain','loss'])for(const lvl of ['int','adv']){
     if(split==='ulu')d.pf.split='ulu';else delete d.pf.split;Object.assign(d.pf,{lvl,back:true,goal,time,var:'bal',no:['mlr']});
     for(let k=0;k<4;k++){const gain={hams:0,glutes:0};for(const w of freqT()[nS]){seed(1000+k*31+w.charCodeAt(0));draw(w,true);
       const a=effCore(w),z=effCore(w,true),tag=`${split}${nS} ${time} ${goal} ${lvl} tirage${k} ${w}`,main=e=>SL.M[w][e[7]]?.[1]==='m';
       const ca=grpSets(a.ex),cz=grpSets(z.ex);for(const g of ['hams','glutes'])gain[g]+=(ca[g]||0)-(cz[g]||0);
       if(!BASE_ADD.M[w]||a.ex.length===z.ex.length){if(JSON.stringify(a)!==JSON.stringify(z))bad.push(tag+' : séance sans ajout modifiée');if(BASE_ADD.M[w]){const q=`${w} ${time} ${lvl}`;left[q]=(left[q]||0)+1}continue}
       const add=a.ex.slice(z.ex.length);
       if(!add.every(e=>e[1]===2&&(e[0]==='hp'||['slc','llc'].includes(e[0]))))bad.push(tag+' : ajout '+add.map(e=>e[0]+'×'+e[1]));
       const hip=add.some(e=>e[0]==='hp'); // the hip thrust is paid by accessory sets only: leg press and leg curl keep their 4 sets
       z.ex.forEach((e,i)=>{const x=a.ex[i],dn=e[1]-x[1];
         if(x[0]!==e[0]||dn<0||dn>1||dn&&!(main(e)?e[1]===4&&!hip:GR[e[0]]!=='ar'&&!rqOn(e[0])&&e[1]>2))bad.push(tag+` : ${e[0]}×${e[1]} → ${x[0]}×${x[1]}`);
         else if(dn){const g=main(e)?'4e série d\'un mouvement principal':'série d\'accessoire hors bras ('+grpOf(e[0]).join('+')+')';cost[g]=(cost[g]||0)+1}});
       for(const g of Object.keys(GD))if(cz[g]&&(ca[g]||0)<Math.min(cz[g],GD[g]))bad.push(tag+` : ${g} ${cz[g]} → ${ca[g]||0} (garde-fou)`);
       if(a.dur>time&&!(z.dur>time))bad.push(tag+` : ${a.dur} min > ${time}`)}
       const q=`${split} ${time} ${lvl}`;(wk[q]=wk[q]||[]).push(gain)}}
   // exclusions and pins: the machine hip thrust excluded → nothing in its place; both leg curls excluded → no second one;
   // his pins (leg press, lying leg curl on Bas) stay
   d.pf.split='ulu';Object.assign(d.pf,{lvl:'adv',time:60,goal:'gain',var:'fix'});d.sub={L0:'lp',['L'+SL.M.L.findIndex(s=>s[0]==='ham')]:'llc'};
   const ids=w=>{draw(w,true);return effCore(w).ex.map(e=>e[0])};
   d.pf.no=['mlr'];const L0=ids('L'),V0=ids('V');
   d.pf.no=['mlr','hp'];const L1=ids('L');d.pf.no=['mlr','slc','llc'];const V1=ids('V'),L2=ids('L');d.pf.no=['mlr'];d.sub={};
   const ex={L0,V0,L1,V1,L2};
   return{bad,wk,cost,left,ex}},SEEDJS);
 const avg=(q,g)=>(r.wk[q].reduce((a,c)=>a+c[g],0)/r.wk[q].length).toFixed(1);
 console.log('NOTE ajouts par semaine (moyenne de 8 semaines simulées par ligne) : '+Object.keys(r.wk).map(q=>`${q} : ischios +${avg(q,'hams')}, fessiers +${avg(q,'glutes')}`).join(' · '));
 console.log('NOTE séances où un ajout ne rentre pas : '+JSON.stringify(r.left));
 console.log('NOTE ce que les ajouts remplacent (séries, toutes semaines simulées) : '+JSON.stringify(r.cost));
 ok(tag+'1b. Séances sans ajout = programme sans ajout ; avec : la même séance + leg curl (à la place de 4es séries principales ou de séries d\'accessoire hors bras) ou hip thrust machine (séries d\'accessoire hors bras seulement), 2 séries, jamais sous 2 ni sous un garde-fou, bras intacts, dans le temps',!r.bad.length,r.bad.slice(0,6).join(' | '));
 // his scenario is 3 × 60 (Astra's arbitration); at 45 min the hip thrust fits only some weeks (reported above)
 ok(tag+'1b. Avancé, Haut/Bas/Haut, 60 et 75 min : +2 séries d\'ischios et +2 de fessiers chaque semaine',['ulu 60 adv','ulu 75 adv'].every(q=>r.wk[q].every(x=>x.hams===2&&x.glutes===2)),JSON.stringify(Object.fromEntries(['ulu 60 adv','ulu 75 adv'].map(q=>[q,r.wk[q]]))));
 // A/B/C (Astra, 18/12): the same intention on C, within its own budget — no quota forced at every budget (reported above)
 ok(tag+'1b. A/B/C, avancé, 45 à 75 min : +2 séries d\'ischios chaque semaine ; fessiers +2 (hip thrust machine sur C) ou rien quand il ne rentre pas',['abc 45 adv','abc 60 adv','abc 75 adv'].every(q=>r.wk[q].every(x=>x.hams===2&&[0,2].includes(x.glutes))),JSON.stringify(Object.fromEntries(['abc 45 adv','abc 60 adv','abc 75 adv'].map(q=>[q,r.wk[q].map(x=>x.glutes).join('')]))));
 const e=r.ex;
 ok(tag+'1b. Ses épingles (presse, leg curl allongé) restent sur Bas ; hip thrust machine sur Bas, leg curl assis sur Haut 2',e.L0[0]==='lp'&&e.L0.includes('llc')&&e.L0.includes('hp')&&e.V0.includes('slc'),JSON.stringify(e));
 ok(tag+'1b. Hip thrust machine exclu : rien à sa place (ni Smith ni pont) ; les deux leg curls exclus : pas de 2e leg curl',!e.L1.some(x=>['hp','sht','gb'].includes(x))&&!e.V1.some(x=>['slc','llc'].includes(x))&&!e.L2.includes('llc'),JSON.stringify(e));
 ok(tag+'1b. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 2. every priority, draw by draw, workout by workout
// (Astra's counter-audit: the frequency is really set — Monday, D().wf — and checked through weekWs() before every case; the
// groups are counted here from the muscle map, not with the app's grpSets)
{const p=await open({time:MON});
 const r=await E(p,(SEEDJS)=>{eval(SEEDJS);S.p='M';const d=D();
   const Z={lat:["dl"],rear:["dp"],triceps:["tr"],biceps:["bi"],forearms:["fa"],chest:["pu","pm","pb"],back:["la","tm"],quads:["qu"],hams:["ha"],glutes:["gl","gm"],calves:["ca"],core:["ab","ob"]};
   const grpSets=ex=>{const c={};for(const e of ex){const m=mzOf(e[0]);for(const [g,zs] of Object.entries(Z))if(zs.some(z=>m[z]===3))c[g]=(c[g]||0)+e[1]}return c};
   const freqBad=[],notPri=[];const SEL=['arms','chest','back','legs','arms+chest','arms+back','arms+legs','chest+back','chest+legs','back+legs'];
   const PROGS=[['abc',3],['ulu',3],['abc',4],['ulu',4],['abc',2],['abc',1]];let n=0,limited=0,limitedOk=0;const bad=[],orphan=[],heavy=[],stats={};
   for(const [split,nS] of PROGS)for(const time of [30,45,60,75])for(const goal of ['gain','loss'])for(const lvl of ['int','adv'])for(const erm of [false,true])for(const no of [['mlr'],['mlr','bsq','ms']]){
     if(split==='ulu')d.pf.split='ulu';else delete d.pf.split;Object.assign(d.pf,{time,goal,lvl,erm,no,back:true,var:'bal',gear:['M','DB','C','SM','BB','EZ','KB']});d.rq=erm?{hmc:{w:16,r:12},fdp:{w:40,r:10}}:{};
     const ws=freqT()[nS];d.wf={'2026-12-14':nS};
     if(weekWs().join('')!==ws.join(''))freqBad.push(`${split}${nS} : semaine ${weekWs().join('')} au lieu de ${ws.join('')}`);
     for(let k=0;k<3;k++){for(const w of ws){seed(1000+k*31+w.charCodeAt(0));draw(w,true)}
       for(const sel of SEL){d.pf.pri=sel;d.pf.priAt=Date.now()-30*864e5;const G=[...new Set(priKeys().flatMap(x=>PRIG[x]))],wk={},wb={};
         for(const w of ws){n++;const b=effCore(w),e=eff(w),cb=grpSets(b.ex),ce=grpSets(e.ex);if(!e.pri)notPri.push(`${split}${nS} ${sel} ${w}`);
           if(e.priLimited){limited++;if(b.dur>time)limitedOk++}
           for(const g of Object.keys(PGRP)){const B=cb[g]||0,P=ce[g]||0;wk[g]=(wk[g]||0)+P;wb[g]=(wb[g]||0)+B;
             const gd=nS>=3&&{quads:6,calves:2,core:99}[g]?Math.min(B,{quads:6,calves:2,core:99}[g]):0;
             if(G.includes(g)?P<B:P<Math.max(B?Math.max(1,Math.ceil(B/2)):0,gd))bad.push(`${split}${nS} ${time} ${goal} ${lvl} Ermite${+erm} excl${no.length} tirage${k} ${sel} ${w} : ${g} ${B}→${P}`)}
           if(e.dur>time&&!(b.dur>time))bad.push(`${split}${nS} ${time} ${sel} ${w} : durée ${e.dur} > ${time}`);
           e.ex.forEach((x,i)=>{if(x[8]===1&&e.ex[i+1]?.[8]!==2||x[8]===2&&e.ex[i-1]?.[8]!==1)orphan.push(`${sel} ${w} ${x[0]}`)});
           // a superset made by the priority: neither partner may be a heavy exercise — first partner judged on its own rest kept in
           // e[9] (e[4] is the 15-s transition), second partner on e[4]
           const bp=new Set(b.ex.filter(x=>x[8]).map(x=>x[0]));e.ex.forEach((x,i)=>{if(x[8]!==1||e.ex[i+1]?.[8]!==2)return;const y=e.ex[i+1];
             if((!bp.has(x[0])||!bp.has(y[0]))&&((x[9]||x[4])>=120||y[4]>=120))heavy.push(`${sel} ${w} ${x[0]}(${x[9]}s)⇄${y[0]}(${y[4]}s)`)});
           for(const x of e.ex)if(d.pf.no.includes(x[0])||!eligible(x[0],x[0])&&!rqOn(x[0]))bad.push(`${sel} ${w} : exercice non admissible ${x[0]}`)}
         if(split==='ulu'&&nS===3&&time===60&&lvl==='adv'&&goal==='gain')for(const g of G){const key=sel+' '+g,v=wk[g]-wb[g];(stats[key]=stats[key]||[]).push([wb[g],wk[g]])}}}}
   delete d.pf.pri;const sum={};for(const [k,v] of Object.entries(stats)){const after=v.map(x=>x[1]);sum[k]=`équilibré ${Math.min(...v.map(x=>x[0]))}–${Math.max(...v.map(x=>x[0]))} → priorité min ${Math.min(...after)} · moy ${(after.reduce((a,c)=>a+c,0)/after.length).toFixed(1)} · max ${Math.max(...after)}`}
   d.wf={};return{n,bad:bad.slice(0,8),nbad:bad.length,orphan:orphan.slice(0,4),heavy:heavy.slice(0,4),limited,limitedOk,sum,freqBad,notPri:notPri.slice(0,4),nNotPri:notPri.length}},SEEDJS);
 console.log(`NOTE ${r.n} séances vérifiées ; Haut/Bas/Haut 3 × 60, avancé, prise de muscle (séries directes / semaine, ${'min · moyenne · max sur 24 semaines simulées'}) :`);
 for(const [k,v] of Object.entries(r.sum))console.log(`NOTE   ${k} : ${v}`);
 ok(tag+`2. ${r.n} séances, une par une : un groupe choisi jamais sous la séance équilibrée, un autre jamais sous la moitié (ni à 0) ni sous son garde-fou (quadriceps 6, mollets 2, tronc, semaines de 3 séances et plus), dans le temps, aucun exercice exclu ou non admissible`,!r.nbad&&r.n>30000,`${r.nbad} cas : `+r.bad.join(' | '));
 ok(tag+'2. Chaque fréquence annoncée (1, 2, 3, 4 séances, A/B/C et Haut/Bas/Haut) est bien la semaine du planificateur (weekWs), et chaque séance vérifiée sort du plan priorité',!r.freqBad.length&&!r.nNotPri,[...r.freqBad,...r.notPri].join(' | '));
 ok(tag+'2. Aucun superset orphelin',!r.orphan.length,r.orphan.join(' | '));
 ok(tag+'2. Aucun superset ajouté avec un exercice lourd (repos d\'origine de 2 min ou plus, sur l\'un ou l\'autre partenaire)',!r.heavy.length,r.heavy.join(' | '));
 ok(tag+`2. Séance équilibrée gardée telle quelle seulement quand elle dépasse déjà le temps (${r.limited} cas)`,r.limited===r.limitedOk,`${r.limited-r.limitedOk} autres cas`);
 ok(tag+'2. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 3. his kind of week (Astra's candidate of 18/12)
{const p=await open();await setHis(p);
 const week=arg=>E(p,([pri,ago,erm])=>{const d=D();d.pf.erm=erm;d.rq=erm?{hmc:{w:16,r:12},fdp:{w:40,r:10}}:{};if(pri){d.pf.pri=pri;d.pf.priAt=Date.now()-ago*864e5}else{delete d.pf.pri;delete d.pf.priAt}
   const ws=weekWs(),c={},tri=[],dur={};for(const w of ws){const e=eff(w);dur[w]=e.dur;for(const [g,v] of Object.entries(grpSets(e.ex)))c[g]=(c[g]||0)+v;tri.push(...e.ex.filter(x=>mzOf(x[0]).tr===3).map(x=>w+':'+x[0]))}
   return{c,dur,ws:ws.join(''),tri}},arg);
 const show=x=>['lat','rear','triceps','biceps','forearms','chest','back','quads','hams','glutes','calves','core'].map(g=>`${g} ${x.c[g]||0}`).join(' · ');
 // Astra's candidate: side delts about 8, rear 3-5, triceps 6-8 (7-8 aimed), biceps 6, chest kept (9 with Ermite), quads 6,
 // hamstrings 6, glutes 2, calves 2, trunk kept; every workout within 60 min
 const want=(b,a)=>({lat:a.lat>=8,rear:a.rear>=3&&a.rear<=5,triceps:a.triceps>=6&&a.triceps<=8,biceps:a.biceps>=6&&a.biceps<=8,chest:a.chest>=b.chest,
   quads:a.quads>=6,hams:a.hams>=6,glutes:a.glutes>=2,calves:a.calves>=2,core:(a.core||0)>=(b.core||0)});
 for(const erm of [true,false]){const bal=await week([null,0,erm]),ac=await week(['arms+chest',30,erm]),ac1=await week(['arms+chest',3,erm]);
   const lab=erm?'Ermite actif':'Ermite éteint',w=want(bal.c,Object.fromEntries(['lat','rear','triceps','biceps','forearms','chest','back','quads','hams','glutes','calves','core'].map(g=>[g,ac.c[g]||0]))),miss=Object.keys(w).filter(g=>!w[g]);
   console.log(`NOTE sa semaine type (${bal.ws}, 3 × 60, ${lab}) — équilibrée : ${show(bal)}`);
   console.log(`NOTE   Épaules & bras + Pecs : ${show(ac)} · durées ${JSON.stringify(ac.dur)}`);console.log(`NOTE   … semaines 1–2 (montée) : ${show(ac1)}`);
   ok(tag+`3. ${lab} : Épaules & bras + Pecs atteint le candidat d'Astra (latéral ≥ 8, arrière 3–5, triceps 6–8, biceps 6–8, pecs gardés, quadriceps ≥ 6, ischios ≥ 6, fessiers ≥ 2, mollets ≥ 2, tronc gardé), chaque séance ≤ 60 min`,
     !miss.length&&Object.values(ac.dur).every(x=>x<=60),miss.join(', ')+' · '+show(ac));
   ok(tag+`3. ${lab} : équilibrée avec ses ajouts de base (hip thrust 2, leg curl 2), garde-fous tenus, chaque séance ≤ 60 min`,(bal.c.glutes||0)>=2&&(bal.c.hams||0)>=6&&(bal.c.quads||0)>=6&&(bal.c.calves||0)>=2&&Object.values(bal.dur).every(x=>x<=60),show(bal));
   ok(tag+`3. ${lab} : montée progressive — aucun groupe choisi sous l'équilibré`,['lat','rear','triceps','biceps','forearms','chest'].every(g=>(ac1.c[g]||0)>=(bal.c[g]||0)),show(ac1))}
 // individual draws (variety "équilibrée": the accessories change from draw to draw): invariants every time, shortfalls reported
 const draws=await E(p,(SEEDJS)=>{eval(SEEDJS);const d=D(),out=[];d.pf.var='bal';
   for(const erm of [true,false])for(let k=0;k<6;k++){d.pf.erm=erm;d.rq=erm?{hmc:{w:16,r:12},fdp:{w:40,r:10}}:{};delete d.pf.pri;
     for(const w of ['U','L','V']){seed(2000+k*37+w.charCodeAt(0));draw(w,true)}
     const sum=()=>{const c={},dur=[];for(const w of weekWs()){const e=eff(w);dur.push(e.dur);for(const [g,v] of Object.entries(grpSets(e.ex)))c[g]=(c[g]||0)+v}return{c,dur}};
     const b=sum();d.pf.pri='arms+chest';d.pf.priAt=Date.now()-30*864e5;const a=sum();delete d.pf.pri;
     out.push({erm,k,b:b.c,a:a.c,dur:a.dur})}
   d.pf.var='fix';return out},SEEDJS);
 const GD={quads:6,calves:2},rows=draws.map(x=>{const short=[['lat',8],['rear',3],['triceps',6],['biceps',6]].filter(([g,lo])=>(x.a[g]||0)<lo).map(([g,lo])=>`${g} ${x.a[g]||0}/${lo}`);
   const broken=[...['lat','rear','triceps','biceps','forearms','chest'].filter(g=>(x.a[g]||0)<(x.b[g]||0)).map(g=>`${g} sous l'équilibré`),
     ...Object.entries(GD).filter(([g,v])=>(x.a[g]||0)<Math.min(x.b[g]||0,v)).map(([g])=>`${g} sous le garde-fou`),...((x.a.core||0)<(x.b.core||0)?['tronc']:[]),...(x.dur.some(m=>m>60)?['durée']:[])];
   return{tag:`Ermite ${x.erm?'oui':'non'} tirage ${x.k}`,short,broken}});
 for(const x of rows)console.log(`NOTE   tirage individuel, ${x.tag} : ${x.short.length?'manque '+x.short.join(', '):'bas de fourchette atteint partout'}`);
 ok(tag+`3. ${rows.length} tirages individuels (Ermite oui/non) : groupes choisis jamais sous l'équilibré, garde-fous et tronc tenus, séances ≤ 60 min`,rows.every(x=>!x.broken.length),rows.filter(x=>x.broken.length).map(x=>x.tag+' : '+x.broken.join(', ')).join(' | '));
 const tgt=await E(p,()=>{const d=D(),r={};d.pf.erm=true;for(const ago of [30,3]){d.pf.pri='arms+chest';d.pf.priAt=Date.now()-ago*864e5;const n=priWeek().need;r[ago]=Object.fromEntries(Object.entries(n).map(([g,x])=>[g,x.lo+x.hi]))}return r});
 ok(tag+`3. Montée progressive (2 premières semaines) : objectif d'ajout divisé par deux, arrondi au-dessus, groupe par groupe`,Object.keys(tgt[30]).every(g=>tgt[3][g]===Math.ceil(tgt[30][g]/2)),JSON.stringify(tgt));
 const bal=await week([null,0,true]),lg=await week(['legs',30,true]);
 console.log(`NOTE   Jambes (Ermite actif) : ${show(lg)} · durées ${JSON.stringify(lg.dur)}`);
 ok(tag+'3. Jambes : quadriceps, ischios, fessiers et mollets au moins comme en équilibré, ≤ 60 min',['quads','hams','glutes','calves'].every(g=>(lg.c[g]||0)>=(bal.c[g]||0))&&Object.values(lg.dur).every(x=>x<=60),show(lg));
 const ac=await week(['arms+chest',30,true]);
 ok(tag+'3. Avec la référence Ermite « curl marteau », aucun exercice de triceps remplacé, quelle que soit la priorité',[ac,lg].every(x=>x.tri.length>=bal.tri.length),[bal,ac,lg].map(x=>x.tri.join(',')).join(' / '));
 ok(tag+'3. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 4. the card
for(const lang of ['fr','en']){const p=await open({lang,time:MON});await setHis(p);
 await E(p,lang=>{S.lg=lang;D().pf.var='bal';delete D().pf.pri;delete D().pf.priAt;U.tab='set';save();go()},lang);
 const btn=x=>p.locator('#pric button',{hasText:x});const L=lang==='fr'?{arms:'Épaules & bras',chest:'Pecs',legs:'Jambes',off:'Équilibrée'}:{arms:'Shoulders & arms',chest:'Chest',legs:'Legs',off:'Balanced'};
 ok(tag+`4. [${lang}] Carte dans le profil de Lui : 5 boutons, « ${L.off} » actif`,await p.locator('#pric button').count()===5&&await p.locator('#pric button[aria-pressed="true"]').textContent()===L.off);
 await btn(L.arms).click();await btn(L.chest).click();
 let st=await E(p,()=>({pri:D().pf.pri,at:D().pf.priAt,ts:document.querySelector('#pric .ts')?.textContent||''}));
 ok(tag+`4. [${lang}] Deux priorités, début du bloc, bilans à 4 et 8 semaines (sans changement automatique), introduction progressive des ajouts affichés`,st.pri==='arms+chest'&&st.at===MON+1000&&(lang==='fr'?/14 déc.*11 janv.*4 semaines.*8 févr.*8 semaines.*Rien ne change tout seul.*Introduction progressive des ajouts.*28 déc.*réduit de moitié/:/(14 Dec|Dec 14).*(11 Jan|Jan 11).*4 weeks.*(8 Feb|Feb 8).*8 weeks.*Nothing changes by itself.*brought in gradually.*(28 Dec|Dec 28).*halved/).test(st.ts),st.ts);
 // Astra (18/12): say what the block really does this week — each chosen group, balanced → with the priority
 const dl=await E(p,()=>{const W=priWeek(),c={};for(const s of W.ws)for(const [g,v] of Object.entries(grpSets(W.plans[s].ex)))c[g]=(c[g]||0)+v;
   return{txt:document.getElementById('pridelta')?.textContent||'',exp:W.G.map(g=>[t("grpN")[g],W.base[g]||0,c[g]||0])}});
 ok(tag+`4. [${lang}] « Cette semaine, par rapport à Équilibrée » : chaque groupe choisi, avant → après, « protégés, sans ajout » quand rien n'est ajouté`,
   dl.exp.length===6&&dl.exp.every(([n,b,a])=>dl.txt.includes(`${n} ${b} → ${a}`)&&(a!==b||dl.txt.includes(`${n} ${b} → ${a} ${lang==='fr'?'(protégés, sans ajout)':'(kept, nothing added)'}`))),dl.txt);
 await btn(L.legs).click();
 ok(tag+`4. [${lang}] Une 3e priorité est refusée (2 au plus)`,await E(p,()=>D().pf.pri)==='arms+chest');
 // Astra's I4: the summary follows this week's programme (4 workouts chosen → Haut/Bas/Haut + Haut 3)
 await E(p,()=>{const d=D();d.pf.flex=1;d.wf={'2026-12-14':4};save();go()});
 const card=await E(p,()=>({ws:weekWs().join(''),txt:document.querySelector('#pric').textContent,exp:weekSets(weekWs())}));
 ok(tag+`4. [${lang}] 4 séances choisies cette semaine : le résumé de la carte est celui des 4 séances`,card.ws==='ULVE'&&card.txt.includes(card.exp)&&card.txt.includes(lang==='fr'?'4 séances':'4 workouts'),JSON.stringify({ws:card.ws,exp:card.exp}));
 // Astra's I1: forearm work counted apart from the triceps
 const fa=await E(p,()=>{const plan=['U','L','V','E'].flatMap(w=>eff(w).ex),tr=plan.filter(x=>mzOf(x[0]).tr===3).reduce((a,x)=>a+x[1],0),fa=plan.filter(x=>mzOf(x[0]).fa===3&&!mzOf(x[0]).tr).reduce((a,x)=>a+x[1],0);
   const t=weekSets(['U','L','V','E']);return{t,tr,fa,shown:+(/Triceps (\d+)/.exec(t)||[])[1]}});
 ok(tag+`4. [${lang}] Résumé : les avant-bras à part, les triceps comptent seulement les triceps`,fa.shown===fa.tr&&(fa.fa?fa.t.includes(lang==='fr'?'Avant-bras':'Forearms'):true),JSON.stringify(fa));
 await E(p,()=>{U.tab='today';U.pick='U';go()});
 ok(tag+`4. [${lang}] Séance du jour : la priorité est indiquée`,(await p.locator('#v').textContent()).includes(lang==='fr'?'Priorité : Épaules & bras + Pecs.':'Priority: Shoulders & arms + Chest.'));
 await E(p,()=>{U.tab='set';go()});await p.setViewportSize({width:320,height:700});
 ok(tag+`4. [${lang}] 320 px : rien ne dépasse`,await E(p,()=>document.documentElement.scrollWidth<=innerWidth));await p.setViewportSize(dev.viewport);
 await btn(L.off).click();
 ok(tag+`4. [${lang}] « ${L.off} » retire le réglage et sa date`,await E(p,()=>!('pri' in D().pf)&&!('priAt' in D().pf)));
 await E(p,()=>{S.p='F';go()});ok(tag+`4. [${lang}] Profil d'Elle : pas de carte`,await p.locator('#pric').count()===0);
 ok(tag+`4. [${lang}] Aucune erreur de page`,!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 5. data
{const p=await open();await setHis(p);
 const r=await E(p,()=>{const strip=o=>{o=JSON.parse(JSON.stringify(o));delete o._w;for(const k of ['M','F'])delete o.d[k].draw;return o};save();
   const before=strip(JSON.parse(localStorage.getItem('duofit')));setPri('arms');setPri('chest');const after=strip(JSON.parse(localStorage.getItem('duofit')));
   const v=[after.d.M.pf.pri,after.d.M.pf.priAt];delete after.d.M.pf.pri;delete after.d.M.pf.priAt;return{same:JSON.stringify(before)===JSON.stringify(after),v}});
 ok(tag+'5. Choisir des priorités n\'écrit que pf.pri et pf.priAt (tirages mis à part)',r.same&&r.v[0]==='arms+chest'&&r.v[1]===FRI+1000,JSON.stringify(r));
 const out={};for(const v of ['legs+arms','arms+chest+legs','foo','arms']){await E(p,v=>{const o=JSON.parse(localStorage.getItem('duofit'));o.d.M.pf.pri=v;o.d.M.pf.priAt=5;o.d.F.pf.pri='arms';localStorage.setItem('duofit',JSON.stringify(o))},v);
   await p.reload();await p.waitForFunction(()=>typeof go==='function');out[v]=await E(p,()=>[S.d.M.pf.pri??null,S.d.M.pf.priAt??null,'pri' in S.d.F.pf])}
 ok(tag+'5. Au chargement : ordre remis, 2 au plus, valeur inconnue retirée avec sa date, jamais sur le profil d\'Elle',
   JSON.stringify(out)===JSON.stringify({'legs+arms':['arms+legs',5,false],'arms+chest+legs':['arms+chest',5,false],'foo':[null,null,false],'arms':['arms',5,false]}),JSON.stringify(out));
 const s=await E(p,()=>{S.p='M';const d=D();d.pf.pri='arms+chest';d.logs=[];d.cur=null;save();start('U',0);const plan=JSON.stringify(cx());setPri('legs');const kept=JSON.stringify(cx())===plan;writeSessionEnd(null);
   start('V',0);const ids=cx().map((_,i)=>sid(i)),want=eff('V').ex.map(e=>e[0]);Object.values(cur().ex).forEach(a=>a.forEach(x=>{x.w=x.w||20;x.r=10;x.touchedR=true;x.ok=1}));save();fin();return{kept,ids,want}});
 await p.waitForTimeout(300);if(await p.locator('#action-dialog[open]').count())await p.locator('#action-accept').click();await p.waitForTimeout(200);
 const end=await E(p,()=>({logs:D().logs.length,cur:!!D().cur}));
 ok(tag+'5. Une séance en cours ne change pas quand on change de priorité',s.kept);
 ok(tag+'5. Une séance lancée avec une priorité suit son plan et s\'enregistre normalement',JSON.stringify(s.ids)===JSON.stringify(s.want)&&end.logs===1&&!end.cur,JSON.stringify({s,end}));
 ok(tag+'5. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 6. going back (Astra's I5)
{const p=await open();
 await E(p,()=>{S.p='M';setPri('arms');setPri('chest');const x={wcl:[{w:12,r:15},{w:12,r:14}],rvc:[{w:20,r:12}],idc:[{w:12,r:10}]};D().logs.push({pr:[],date:Date.now()-864e5,wk:'V',dur:50,ex:x,note:'',...workoutTotals(x),tg:{}});save()});
 const mine=await E(p,()=>localStorage.getItem('duofit'));
 serve='16d';await p.reload();await p.waitForTimeout(1500);
 const v16=await E(p,()=>({VER,txt:document.body.innerText.slice(0,300),raw:localStorage.getItem('duofit')}));
 ok(tag+'6. v2026-12-16d : refuse la sauvegarde qui contient les nouveaux exercices, sans la modifier (message « illisible », stockage intact)',v16.VER==='2026-12-16d'&&/could not be read|ne peuvent pas être lues|illisible/i.test(v16.txt)&&v16.raw===mine,v16.txt.slice(0,120));
 serve='18r';await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const r=await E(p,()=>{U.tab='hist';go();return{VER,logs:S.d.M.logs.length,ex:Object.keys(S.d.M.logs[0]?.ex||{}),name:nm('wcl'),pri:S.d.M.pf.pri,txt:document.getElementById('v').textContent.includes('Curl poignet')}});
 ok(tag+'6. Copie de retour v2026-12-18r : lit la sauvegarde, séance et exercices d\'avant-bras affichés, réglage gardé',r.VER==='2026-12-18r'&&r.logs===1&&r.ex.includes('wcl')&&r.pri==='arms+chest'&&r.txt&&!p.errs.length,JSON.stringify(r)+' '+p.errs.join(' | '));
 serve=null;await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const back=await E(p,()=>({VER,keys:priKeys().join('+'),logs:S.d.M.logs.length}));
 ok(tag+'6. Retour à cette version : priorités et séances intactes',back.keys==='arms+chest'&&back.logs===1&&!['2026-12-16d','2026-12-18r'].includes(back.VER),JSON.stringify(back));
 ok(tag+'6. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 7. forearm exercises
{const p=await open();
 const ex=await E(p,()=>['rvc','wcl','rwc'].map(id=>({id,gr:GR[id],mz:MZ[id],eq:E[id][4],ok:!!(E[id][0]&&E[id][1]&&E[id][6].length>40&&E[id][7].length>40)})));
 ok(tag+'7. Trois exercices d\'avant-bras (FR/EN, consignes), groupe Bras, avant-bras au niveau 3',ex.every(x=>x.gr==='ar'&&/fa3/.test(x.mz)&&x.ok)&&ex.map(x=>x.eq).join()==='EZ,DB,DB',JSON.stringify(ex));
 const anim=await E(p,()=>['wcl','rwc','rvc'].map(id=>{const fr=[0,.25,.5].map(u=>maParse(motionPose(id,u)).filter(q=>q.k==='l'&&q.c===MA_SKIN)[0]?.p||[]);const svg=motionArt(id,.5);
   return{id,nan:/NaN/.test(svg),fa:/data-z="fa"/.test(svg),pts:fr[0].length,still:JSON.stringify(fr[0][1])===JSON.stringify(fr[2][1]),moves:JSON.stringify(fr[0].at(-1))!==JSON.stringify(fr[2].at(-1))}}));
 ok(tag+'7. Curls poignet : coude et poignet immobiles, seule la main bouge ; avant-bras en rouge, sans NaN',anim.filter(a=>a.id!=='rvc').every(a=>!a.nan&&a.fa&&a.pts===4&&a.still&&a.moves),JSON.stringify(anim));
 ok(tag+'7. Curl en pronation : le mouvement du curl barre EZ, avant-bras en rouge',(a=>!a.nan&&a.fa)(anim.find(x=>x.id==='rvc')));
 ok(tag+'7. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 8. pins and draws when switching
{const p=await open();await setHis(p);
 const r=await E(p,()=>{const d=D();d.pf.var='bal';delete d.pf.pri;const before={};for(const w of ['U','L','V']){draw(w);before[w]=JSON.stringify(d.draw[w].ids)+JSON.stringify(d.draw[w].bon)}
   d.pf.pri='arms+chest';const on={};for(const w of ['U','L','V']){draw(w);on[w]=d.draw[w]}
   delete d.pf.pri;const back={};for(const w of ['U','L','V']){draw(w);back[w]=JSON.stringify(d.draw[w].ids)+JSON.stringify(d.draw[w].bon)}
   return ['U','L','V'].map(w=>{const k=BON.M[w].length+(BASE_ADD.M[w]||[]).length,b0=JSON.parse(before[w].slice(before[w].indexOf(']')+1));
     return{w,same:before[w].startsWith(JSON.stringify(on[w].ids))&&JSON.stringify(on[w].bon.slice(0,k))===JSON.stringify(b0),back:back[w]===before[w]}})});
 ok(tag+'8. Choisir une priorité garde les exercices déjà tirés ; revenir à « Équilibrée » rend le tirage d\'avant',r.every(x=>x.same&&x.back),JSON.stringify(r));
 const pin=await E(p,()=>{const d=D();d.pf.var='fix';d.pf.pri='arms';const j=BON.M.V.length+(BASE_ADD.M.V||[]).length,k=SL.M.V.length+j;d.sub['V'+k]='hmc';draw('V');const a=d.draw.V.bon[j];
   d.pf.pri='legs';draw('V');const b=d.draw.V.bon[j];delete d.sub['V'+k];return{a,b,pool:PRIS.legs.add.V[0][0]}});
 ok(tag+'8. Un exercice épinglé dans un créneau ajouté ne passe pas dans le créneau d\'une autre priorité',pin.a==='hmc'&&pin.b!=='hmc',JSON.stringify(pin));
 ok(tag+'8. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 9. each workout has its own plan (Astra's counter-audit §2)
// start with back discomfort → discard → start with back OK: the second workout is the normal one; same with pain
// (replacements); the week's kept plan is never changed by a workout
{const p=await open();await setHis(p);
 const r=await E(p,()=>{const d=D();d.pf.pri='arms+chest';d.pf.priAt=Date.now()-30*864e5;d.logs=[];d.cur=null;
   const snap=w=>JSON.stringify(eff(w).ex),plan=e=>e.map(x=>x.slice(0,8).join(',')).join(' | '),out={};
   for(const w of ['U','L','V']){const ref=snap(w),ref0=plan(eff(w).ex),cache=JSON.stringify(priWeek().plans[w].ex);
     const runs=[];for(const back of [1,2,1,2]){start(w,back);runs.push(JSON.stringify(cx().map(e=>e[5])));writeSessionEnd(null);clearView()}
     start(w,0);const again=plan(cx());writeSessionEnd(null);clearView();
     out[w]={okEff:snap(w)===ref,okCache:JSON.stringify(priWeek().plans[w].ex)===cache,okAgain:again===ref0,again,ref0,rir1:runs[0],rir3:runs[2]}}
   return out});
 ok(tag+'9. Gêne puis douleur (remplacements), deux fois de suite, abandon à chaque fois : le plan de la semaine ne change pas',Object.values(r).every(x=>x.okEff&&x.okCache),JSON.stringify(r).slice(0,400));
 ok(tag+'9. Puis démarrage « dos OK » : séance normale, sans le supplément de RIR ni les remplacements des démarrages précédents',Object.values(r).every(x=>x.okAgain),JSON.stringify(Object.fromEntries(Object.entries(r).map(([w,x])=>[w,{again:x.again.slice(0,140),ref:x.ref0.slice(0,140)}]))));
 ok(tag+'9. Deux démarrages avec gêne : le supplément de RIR ne se cumule pas',Object.values(r).every(x=>x.rir1===x.rir3),JSON.stringify(Object.fromEntries(Object.entries(r).map(([w,x])=>[w,[x.rir1,x.rir3]]))));
 ok(tag+'9. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 10. supersets of unequal length (counter-audit §3)
// once the partner has no set left, the first exercise rests its own rest, not the 15-s transition; the time estimate counts it
{const p=await open();await setHis(p);
 const r=await E(p,()=>{const d=D();d.pf.pri='arms+chest';d.pf.priAt=Date.now()-30*864e5;d.logs=[];d.cur=null;
   // his week's pair of unequal length if there is one (face pull 4 / pulldown 2 in Astra's audit), else one made for the test
   let w=null,i=-1;for(const x of ['U','L','V']){const ex=eff(x).ex,k=ex.findIndex((e,j)=>e[8]===1&&ex[j+1]?.[8]===2&&e[1]>ex[j+1][1]);if(k>=0){w=x;i=k;break}}
   const natural=!!w;w=w||'V';start(w,0);const c=cur(),pl=cx();
   if(!natural){const k=pl.findIndex((e,j)=>!e[8]&&!pl[j+1]?.[8]&&pl[j+1]&&SL.M[w][e[7]]?.[1]!=='m'&&SL.M[w][pl[j+1][7]]?.[1]!=='m');pl[k][8]=1;pl[k][9]=pl[k][4];pl[k][4]=15;pl[k+1][8]=2;
     pl[k][1]=4;pl[k+1][1]=2;c.ex[k]=Array.from({length:4},()=>({w:10,r:"",ok:0}));c.ex[k+1]=Array.from({length:2},()=>({w:10,r:"",ok:0}));i=k}
   const A=pl[i],B=pl[i+1],rests=[];const val=(x,j)=>{const s=c.ex[x][j];s.w=s.w||10;s.r=10;done(x,j);rests.push([x===i?'A':'B',j+1,c.rest.totalMs])};
   for(let j=0;j<B[1];j++){val(i,j);val(i+1,j)}for(let j=B[1];j<A[1];j++)val(i,j);
   // independent time model of the pair: sets × set time; A: one transition per round + its own rest before each extra set;
   // B: its rest between rounds, then one station change
   const bp=budgetParts([A,B],0,0),mine=(A[1]+B[1])*0+B[1]*A[4]+(A[1]-B[1])*A[9]+(B[1]-1)*B[4]+Math.max(60,B[4]);
   const rest=bp.rest+bp.move;writeSessionEnd(null);clearView();
   return{natural,w,A:[A[0],A[1],A[4],A[9]],B:[B[0],B[1],B[4]],rests,rest,mine}});
 console.log(`NOTE paire inégale ${r.natural?'de sa semaine':'construite pour le test'} (${r.w}) : ${r.A[0]} ×${r.A[1]} ⇄ ${r.B[0]} ×${r.B[1]} — minuteur après chaque série : ${r.rests.map(x=>x[0]+x[1]+' '+x[2]/1000+' s').join(', ')}`);
 const tail=r.rests.filter(x=>x[0]==='A'&&x[1]>r.B[1]),early=r.rests.filter(x=>x[0]==='A'&&x[1]<=r.B[1]);
 ok(tag+'10. Superset inégal : transition de 15 s tant que le partenaire a des séries, puis le repos propre du premier exercice (ex. 60 s) sur ses séries restantes',early.every(x=>x[2]===15000)&&tail.length>0&&tail.every(x=>x[2]===r.A[3]*1000),JSON.stringify(r.rests));
 ok(tag+'10. Estimation du temps : les séries restantes comptent leur vrai repos (modèle indépendant)',r.rest===r.mine,`${r.rest} s calculées, ${r.mine} s attendues`);
 ok(tag+'10. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 11. the hip thrust's approach set (counter-audit §5)
{const p=await open();await setHis(p);
 const r=await E(p,()=>{const d=D();delete d.pf.pri;d.logs=[];d.cur=null;const plan=eff('L'),i0=plan.ex.findIndex(e=>e[0]==='hp');
   const comp=(plan.wm-(plan.ramp||0)-(plan.gm||0)-(plan.wu||[]).length);start('L',0);const c=cur(),i=cx().findIndex(e=>e[0]==='hp');
   const card=wuHtml(i),noCard=wuHtml(i-1),wuc=wuCard(),k=xkey(i),xp=xPlan(k),xb=(()=>{const b=budgetParts([[...cx()[i]]],0,0);return b.work+b.rest})();
   c.ex[i][0].w=60;const card2=wuHtml(i);
   // the session already under way (first exercise's first set done), so the general warm-up is out of both measures
   c.ex[0][0].w=c.ex[0][0].w||100;c.ex[0][0].r=10;c.ex[0][0].ok=1;const m0=remMin();c.ex[i][0].r=10;c.ex[i][0].ok=1;const m1=remMin();c.ex[i][0].ok=0;c.ex[0][0].ok=0;
   // same work otherwise: the difference is the set itself (time + rest) and the approach minute
   const set=(()=>{const e=[...cx()[i]];const a=budgetParts([e],0,0);e[1]--;const b=budgetParts([e],0,0);return(a.total-b.total)/60})();
   writeSessionEnd(null);clearView();return{i0,i,comp,card,noCard,wuc:wuc.includes(t("apprWu")(1,nm('hp'))),xp,xb,card2,dm:+(m0-m1).toFixed(3),set:+set.toFixed(3),wm:plan.wm}});
 ok(tag+'11. Hip thrust sur Bas : consigne visible « 1 série d\'approche légère », non comptée, sur la fiche de l\'exercice ; rien sur les autres',r.i>=0&&r.card.includes('approche')&&r.card.includes('non compté')&&!r.noCard.includes('approche'),r.card);
 ok(tag+'11. Avec sa charge de travail (60 kg) : la série d\'approche est chiffrée (≈ la moitié × 8)',/30 kg × 8|32[.,]5 kg × 8|27[.,]5 kg × 8/.test(r.card2),r.card2);
 ok(tag+'11. La carte d\'échauffement annonce la minute réservée plus tard (12 min = composantes + 1)',r.wuc&&r.comp===1,JSON.stringify({wuc:r.wuc,comp:r.comp,wm:r.wm}));
 ok(tag+'11. Temps restant et chrono de l\'exercice comptent cette minute tant que le hip thrust n\'a pas commencé',Math.abs(r.dm-(r.set+1))<0.01&&r.xp===r.xb+60,JSON.stringify({dm:r.dm,set:r.set,xp:r.xp,xb:r.xb}));
 ok(tag+'11. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 12. the week shrinks at the end of the week (counter-audit §4)
// Friday evening, 4 workouts planned, none done: 3 days left → the planner keeps 3 workouts, and the priority plan follows
{const p=await open({time:FRI});await setHis(p);
 const r=await E(p,()=>{const d=D();d.logs=[];d.wf={'2026-12-14':4};d.pf.pri='arms+chest';d.pf.priAt=Date.now()-30*864e5;
   const ws=weekWs().join(''),W=priWeek(),plans=Object.keys(W.plans).join(''),pa=W.ws.map(w=>W.plans[w].pa),ef=W.ws.every(w=>eff(w).pri);
   d.wf={};return{ws,plans,pa,ef,n:wkPlan().nEff}});
 ok(tag+'12. Vendredi soir, 4 séances prévues, aucune faite : la semaine passe à 3 (Haut/Bas/Haut) et le plan priorité suit ces 3 séances',r.ws==='ULV'&&r.plans==='ULV'&&r.ef&&r.pa.some(x=>x>0),JSON.stringify(r));
 ok(tag+'12. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

await b.close();server.close();console.log(`${R.length-fails}/${R.length} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});
