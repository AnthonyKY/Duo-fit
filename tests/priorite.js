// v2026-12-18e — "Priorité musculaire", rebuilt after Astra's audit of 18/12 (NO-GO on the #39–#41 stack), with his decisions
// of the same day: a second hamstring exposure all year, calves kept, progressive ramp, other groups kept at half at least.
// Made-up data only (never his backup); his kind of settings are copied as settings (Haut/Bas/Haut, 60 min, advanced,
// back-sensitive, Ermite on, exclusions mlr/bsq/ms, leg press and lying leg curl pinned on Bas).
// 1. balanced programme = v2026-12-18d (Ermite fix) once his balanced additions are switched off: both profiles, all settings
// 1b. his balanced additions: the same workout + 2 sets of leg curl on an upper day, in place of the 4th set of main lifts
//     (or of a non-arm accessory set); arms untouched; left out when it does not fit
// 2. every priority (10 selections) × programmes (A/B/C, Haut/Bas/Haut, 1 to 4 workouts) × 30–75 min × gain/loss ×
//    intermediate/advanced × Ermite off/on × exclusions, draw by draw, workout by workout: a chosen group never below the
//    balanced workout; another group never below half of it (never 0 when it had some); within time; no orphan superset;
//    no excluded exercise; the balanced workout kept as it is only when it is itself longer than the budget
// 3. his kind of week, "Épaules & bras + Pecs": every chosen group in its start range, never pushed above it; ramp-up
//    (first two weeks) = half of the additions; "Jambes"; an Ermite curl reference never takes a triceps slot
// 4. card: 5 buttons, 2 at most, block dates and ramp-up, this week's programme (4 workouts → A/B/C/D, Astra's I4),
//    forearms counted apart from triceps (I1), FR/EN, 320 px, Elle has no card
// 5. data: only pf.pri and pf.priAt; cleaned on load; a workout in progress unchanged; one started with a priority saved
// 6. going back (I5): v2026-12-16d refuses a backup with the new exercises without touching it; the rollback copy
//    v2026-12-18r reads it; forward again, nothing lost
// 7. forearm exercises: catalogue, muscle map, animations; 8. pins and draws kept when switching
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
 const a=await E(pn,sweep,[true,SEEDJS]),c=await E(po,sweep,[false,SEEDJS]),diff=a.map((x,i)=>x===c[i]?null:i).filter(i=>i!=null);
 ok(tag+`1. Programme équilibré, ajouts de Lui retirés : séances identiques à v2026-12-18d (${a.length} cas, 2 profils, tous réglages)`,a.length===c.length&&a.length>2000&&!diff.length,diff.length?`${diff.length} différences, ex. ${a[diff[0]]} / 18d=${c[diff[0]]}`:'');
 ok(tag+'1. Aucune erreur de page',!pn.errs.length&&!po.errs.length,[...pn.errs,...po.errs].join(' | '));await pn.ctx.close();await po.ctx.close()}

// ===================================================================== 1b. his balanced additions
{const p=await open();
 const r=await E(p,(SEEDJS)=>{eval(SEEDJS);S.p='M';const d=D();delete d.pf.pri;const bad=[],wk={},cost={},left={};
   for(const [split,nS] of [['abc',3],['ulu',3],['abc',4],['ulu',4]])for(const time of [45,60,75])for(const goal of ['gain','loss'])for(const lvl of ['int','adv']){
     if(split==='ulu')d.pf.split='ulu';else delete d.pf.split;Object.assign(d.pf,{lvl,back:true,goal,time,var:'bal',no:['mlr']});
     for(let k=0;k<4;k++){let ha=0,ha0=0;for(const w of freqT()[nS]){seed(1000+k*31+w.charCodeAt(0));draw(w,true);
       const a=effCore(w),z=effCore(w,true),tag=`${split}${nS} ${time} ${goal} ${lvl} tirage${k} ${w}`,main=e=>SL.M[w][e[7]]?.[1]==='m';
       ha+=grpSets(a.ex).hams||0;ha0+=grpSets(z.ex).hams||0;
       if(!BASE_ADD.M[w]||a.ex.length===z.ex.length){if(JSON.stringify(a)!==JSON.stringify(z))bad.push(tag+' : séance sans ajout modifiée');if(BASE_ADD.M[w]){const q=`${time} ${lvl}`;left[q]=(left[q]||0)+1}continue}
       const add=a.ex.slice(z.ex.length);
       if(!add.every(e=>e[1]===2&&grpOf(e[0]).includes('hams')))bad.push(tag+' : ajout '+add.map(e=>e[0]+'×'+e[1]));
       z.ex.forEach((e,i)=>{const x=a.ex[i],dn=e[1]-x[1];
         if(x[0]!==e[0]||dn<0||dn>1||dn&&!(main(e)?e[1]===4:GR[e[0]]!=='ar'&&!rqOn(e[0])&&e[1]>2))bad.push(tag+` : ${e[0]}×${e[1]} → ${x[0]}×${x[1]}`);
         else if(dn){const g=main(e)?'4e série d\'un mouvement principal':'série d\'accessoire (hors bras)';cost[g]=(cost[g]||0)+1}});
       if(a.dur>time&&!(z.dur>time))bad.push(tag+` : ${a.dur} min > ${time}`)}
       const q=`${time} ${lvl}`;(wk[q]=wk[q]||[]).push(ha-ha0)}}
   return{bad,wk,cost,left}},SEEDJS);
 const avg=q=>r.wk[q].reduce((a,c)=>a+c,0)/r.wk[q].length;
 console.log('NOTE ischios ajoutés par semaine (moyenne sur 64 semaines simulées) : '+Object.keys(r.wk).map(q=>`${q.replace(' adv',' min avancé').replace(' int',' min intermédiaire')} +${avg(q).toFixed(1)}`).join(' · ')+' ; séances où il ne rentre pas : '+JSON.stringify(r.left));
 console.log('NOTE ce que le leg curl remplace (séries, toutes semaines simulées) : '+JSON.stringify(r.cost));
 ok(tag+'1b. Séances sans leg curl ajouté = programme sans ajout ; avec : la même séance + leg curl 2 séries, à la place de 4es séries de mouvements principaux ou d\'une série d\'accessoire hors bras (jamais sous 2), bras intacts, dans le temps',!r.bad.length,r.bad.slice(0,6).join(' | '));
 ok(tag+'1b. Avancé, 45 à 75 min : +2 séries d\'ischios chaque semaine (A/B/C et Haut/Bas/Haut, 3 ou 4 séances, gain et perte)',['45 adv','60 adv','75 adv'].every(q=>r.wk[q].every(x=>x===2)),JSON.stringify(r.wk));
 ok(tag+'1b. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 2. every priority, draw by draw, workout by workout
{const p=await open();
 const r=await E(p,(SEEDJS)=>{eval(SEEDJS);S.p='M';const d=D();const SEL=['arms','chest','back','legs','arms+chest','arms+back','arms+legs','chest+back','chest+legs','back+legs'];
   const PROGS=[['abc',3],['ulu',3],['abc',4],['ulu',4],['abc',2],['abc',1]];let n=0,limited=0,limitedOk=0;const bad=[],orphan=[],stats={};
   for(const [split,nS] of PROGS)for(const time of [30,45,60,75])for(const goal of ['gain','loss'])for(const lvl of ['int','adv'])for(const erm of [false,true])for(const no of [['mlr'],['mlr','bsq','ms']]){
     if(split==='ulu')d.pf.split='ulu';else delete d.pf.split;Object.assign(d.pf,{time,goal,lvl,erm,no,back:true,var:'bal',gear:['M','DB','C','SM','BB','EZ','KB']});d.rq=erm?{hmc:{w:16,r:12},fdp:{w:40,r:10}}:{};
     const ws=freqT()[nS];
     for(let k=0;k<3;k++){for(const w of ws){seed(1000+k*31+w.charCodeAt(0));draw(w,true)}
       for(const sel of SEL){d.pf.pri=sel;d.pf.priAt=Date.now()-30*864e5;const G=[...new Set(priKeys().flatMap(x=>PRIG[x]))],wk={},wb={};
         for(const w of ws){n++;const b=effCore(w),e=eff(w),cb=grpSets(b.ex),ce=grpSets(e.ex);
           if(e.priLimited){limited++;if(b.dur>time)limitedOk++}
           for(const g of Object.keys(PGRP)){const B=cb[g]||0,P=ce[g]||0;wk[g]=(wk[g]||0)+P;wb[g]=(wb[g]||0)+B;
             if(G.includes(g)?P<B:P<(B?Math.max(1,Math.ceil(B/2)):0))bad.push(`${split}${nS} ${time} ${goal} ${lvl} Ermite${+erm} excl${no.length} tirage${k} ${sel} ${w} : ${g} ${B}→${P}`)}
           if(e.dur>time&&!(b.dur>time))bad.push(`${split}${nS} ${time} ${sel} ${w} : durée ${e.dur} > ${time}`);
           e.ex.forEach((x,i)=>{if(x[8]===1&&e.ex[i+1]?.[8]!==2||x[8]===2&&e.ex[i-1]?.[8]!==1)orphan.push(`${sel} ${w} ${x[0]}`)});
           for(const x of e.ex)if(d.pf.no.includes(x[0])||!eligible(x[0],x[0])&&!rqOn(x[0]))bad.push(`${sel} ${w} : exercice non admissible ${x[0]}`)}
         if(split==='ulu'&&nS===3&&time===60&&lvl==='adv'&&goal==='gain')for(const g of G){const key=sel+' '+g,v=wk[g]-wb[g];(stats[key]=stats[key]||[]).push([wb[g],wk[g]])}}}}
   delete d.pf.pri;const sum={};for(const [k,v] of Object.entries(stats)){const after=v.map(x=>x[1]);sum[k]=`équilibré ${Math.min(...v.map(x=>x[0]))}–${Math.max(...v.map(x=>x[0]))} → priorité min ${Math.min(...after)} · moy ${(after.reduce((a,c)=>a+c,0)/after.length).toFixed(1)} · max ${Math.max(...after)}`}
   return{n,bad:bad.slice(0,8),nbad:bad.length,orphan:orphan.slice(0,4),limited,limitedOk,sum}},SEEDJS);
 console.log(`NOTE ${r.n} séances vérifiées ; Haut/Bas/Haut 3 × 60, avancé, prise de muscle (séries directes / semaine, ${'min · moyenne · max sur 24 semaines simulées'}) :`);
 for(const [k,v] of Object.entries(r.sum))console.log(`NOTE   ${k} : ${v}`);
 ok(tag+`2. ${r.n} séances, une par une : un groupe choisi jamais sous la séance équilibrée, un autre jamais sous la moitié (ni à 0), dans le temps, aucun exercice exclu ou non admissible`,!r.nbad&&r.n>30000,`${r.nbad} cas : `+r.bad.join(' | '));
 ok(tag+'2. Aucun superset orphelin',!r.orphan.length,r.orphan.join(' | '));
 ok(tag+`2. Séance équilibrée gardée telle quelle seulement quand elle dépasse déjà le temps (${r.limited} cas)`,r.limited===r.limitedOk,`${r.limited-r.limitedOk} autres cas`);
 ok(tag+'2. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 3. his kind of week
{const p=await open();await setHis(p);
 const week=arg=>E(p,([pri,ago])=>{const d=D();if(pri){d.pf.pri=pri;d.pf.priAt=Date.now()-ago*864e5}else{delete d.pf.pri;delete d.pf.priAt}
   const ws=weekWs(),c={},tri=[];for(const w of ws){const e=eff(w);for(const [g,v] of Object.entries(grpSets(e.ex)))c[g]=(c[g]||0)+v;tri.push(...e.ex.filter(x=>mzOf(x[0]).tr===3).map(x=>w+':'+x[0]))}
   return{c,ws:ws.join(''),tri,plan:ws.map(w=>w+' '+eff(w).ex.map(x=>x[0]+'×'+x[1]).join(' ')).join(' | ')}},arg);
 const bal=await week([null,0]),ac=await week(['arms+chest',30]),ac1=await week(['arms+chest',3]),lg=await week(['legs',30]);
 const show=x=>['lat','rear','triceps','biceps','forearms','chest','back','quads','hams','glutes','calves'].map(g=>`${g} ${x.c[g]||0}`).join(' · ');
 console.log(`NOTE sa semaine type (${bal.ws}, 3 × 60, Ermite, exclusions) — équilibrée : ${show(bal)}`);
 console.log(`NOTE   Épaules & bras + Pecs : ${show(ac)}`);console.log(`NOTE   … 1re semaine (montée) : ${show(ac1)}`);console.log(`NOTE   Jambes : ${show(lg)}`);
 const G=['lat','rear','triceps','biceps','forearms','chest'],PR=await E(p,()=>PRANGE);
 const inRange=G.filter(g=>{const [lo,hi]=PR[g],v=ac.c[g]||0,b0=bal.c[g]||0;return v>=b0&&v<=Math.max(hi,b0)&&(g==='forearms'||v>=Math.min(lo,Math.max(lo,b0)))});
 ok(tag+'3. Épaules & bras + Pecs : chaque groupe choisi dans sa fourchette de départ (latéral 6–10, arrière 3–5, triceps 5–8, biceps 6–8, pecs 8–12 ; avant-bras ≤ 2)',inRange.length===G.length,show(ac));
 ok(tag+'3. Jamais poussé au-dessus de la fourchette par les ajouts',G.every(g=>(ac.c[g]||0)<=Math.max(PR[g][1],bal.c[g]||0)),show(ac));
 const full=G.reduce((a,g)=>a+(ac.c[g]||0)-(bal.c[g]||0),0),half=G.reduce((a,g)=>a+(ac1.c[g]||0)-(bal.c[g]||0),0);
 const tgt=await E(p,()=>{const d=D(),r={};for(const ago of [30,3]){d.pf.pri='arms+chest';d.pf.priAt=Date.now()-ago*864e5;const n=priShare().need;r[ago]=Object.fromEntries(Object.entries(n).map(([g,x])=>[g,x.lo+x.hi]))}return r});
 ok(tag+`3. Montée progressive (2 premières semaines) : objectif d'ajout divisé par deux, arrondi au-dessus, groupe par groupe ; réalisé ${half} séries contre ${full} ensuite`,
   Object.keys(tgt[30]).every(g=>tgt[3][g]===Math.ceil(tgt[30][g]/2))&&half<=full&&half>0&&G.every(g=>(ac1.c[g]||0)>=(bal.c[g]||0)),JSON.stringify(tgt));
 ok(tag+'3. Jambes : quadriceps, ischios et mollets au moins comme en équilibré, fessiers travaillés (hip thrust)',['quads','hams','calves'].every(g=>(lg.c[g]||0)>=(bal.c[g]||0))&&(lg.c.glutes||0)>=2,show(lg));
 ok(tag+'3. Avec la référence Ermite « curl marteau », aucun exercice de triceps remplacé, quelle que soit la priorité',[ac,lg,ac1].every(x=>x.tri.length>=bal.tri.length),[bal,ac,lg].map(x=>x.tri.join(',')).join(' / '));
 ok(tag+'3. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 4. the card
for(const lang of ['fr','en']){const p=await open({lang,time:MON});await setHis(p);
 await E(p,lang=>{S.lg=lang;D().pf.var='bal';delete D().pf.pri;delete D().pf.priAt;U.tab='set';save();go()},lang);
 const btn=x=>p.locator('#pric button',{hasText:x});const L=lang==='fr'?{arms:'Épaules & bras',chest:'Pecs',legs:'Jambes',off:'Équilibrée'}:{arms:'Shoulders & arms',chest:'Chest',legs:'Legs',off:'Balanced'};
 ok(tag+`4. [${lang}] Carte dans le profil de Lui : 5 boutons, « ${L.off} » actif`,await p.locator('#pric button').count()===5&&await p.locator('#pric button[aria-pressed="true"]').textContent()===L.off);
 await btn(L.arms).click();await btn(L.chest).click();
 let st=await E(p,()=>({pri:D().pf.pri,at:D().pf.priAt,ts:document.querySelector('#pric .ts')?.textContent||''}));
 ok(tag+`4. [${lang}] Deux priorités, début du bloc, fenêtre 10–12 semaines et montée progressive affichés`,st.pri==='arms+chest'&&st.at===MON+1000&&(lang==='fr'?/14 déc.*22 févr.*8 mars.*Montée progressive.*28 déc/:/(14 Dec|Dec 14).*(22 Feb|Feb 22).*(8 Mar|Mar 8).*Ramp-up.*(28 Dec|Dec 28)/).test(st.ts),st.ts);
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

await b.close();server.close();console.log(`${R.length-fails}/${R.length} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});
