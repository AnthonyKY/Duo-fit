// v2026-12-18a — "Priorité : épaules & bras" (Lui, Profil & réglages). His physique goal is the arms and the shoulder–arm
// tie-in; with a 60-min budget the arm exercises, last in each workout, were the first to lose sets (A's curl went 2 times
// out of 2). With the option on: arm and delt accessories right after the main lifts and protected from the time cuts,
// side delts 4 sets, hammer-type curls added (brachialis), arms and delts paired in supersets before losing a set; chest and
// leg accessories take the cuts. Off (default): the programme exactly as v2026-12-16d. Made-up data only.
// 1. option off = v2026-12-16d: same workouts (exercises, sets, order, durations) for every programme, time budget, level
//    and setting, both profiles, with the same draws
// 2. option on, his settings (advanced, back-sensitive, 60 min): weekly arm and delt sets well up, every workout within its
//    time, arms and delts right after the main lifts, main lifts kept, no accessory left at 1 set from 45 min; never fewer
//    arm or delt sets than off, in every programme (A/B/C, Haut/Bas/Haut, 1 to 4 sessions) and budget
// 3. switching keeps the exercises already drawn (only the added slots are drawn) — both ways
// 4. Profil & réglages: card for Lui only, the buttons, the notice, Today's line, the weekly sets, FR/EN, 320 px
// 5. data: only pf.pri is written ("arms"; absent when off); an invalid value or one on Elle's profile is dropped on load;
//    a workout in progress does not change; a workout started with the option on is saved like any other
// 6. going back to v2026-12-16d with the option on: it opens the data without error, nothing lost, and the option is
//    still on when this version opens it again
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{execFileSync}=require('node:child_process');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const REF='bef5498'; // v2026-12-16d, the production version this option is added to
const R=[];let fails=0;const ok=(n,c,x='')=>{const l=(c?'PASS ':'FAIL ')+n+(x?' — '+String(x).slice(0,400):'');R.push(l);console.log(l);if(!c)fails++};
const oldHtml=execFileSync('git',['show',`${REF}:index.html`],{cwd:root,maxBuffer:64<<20}).toString();
let serveOld=false;
(async()=>{
const server=http.createServer((req,res)=>{const route=new URL(req.url,'http://x').pathname,name=route===base?'index.html':route.slice(base.length);
  if(!route.startsWith(base)||!FILES.includes(name)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',name.endsWith('html')?'text/html; charset=utf-8':name.endsWith('js')?'application/javascript':name.endsWith('png')?'image/png':'application/manifest+json');
  res.setHeader('Cache-Control','no-store');
  res.end(name==='index.html'&&serveOld?oldHtml:fs.readFileSync(path.join(root,name)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+base;
const b=await BR.launch(),dev=BR.dev(BR.device||'iPhone 16 Plus'),tag=`[${BR.device||'iPhone 16 Plus'}] `;
// same random numbers in both versions, so the exercise draws are the same
const SEED=s=>{let a=s>>>0;Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
const T0=new Date(2026,11,18,18,0).getTime();
async function open({old=false,seed=7,lang='fr'}={}){serveOld=old;const ctx=await b.newContext({...dev,locale:lang==='fr'?'fr-FR':'en-GB',timezoneId:'Europe/Paris',serviceWorkers:'block'});
  await ctx.addInitScript(IOS);await ctx.addInitScript(SEED,seed);const p=await ctx.newPage();p.setDefaultTimeout(15000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.clock.install({time:T0});await p.clock.pauseAt(T0+1000);await p.goto(url);await p.waitForFunction(()=>typeof go==='function');p.ctx=ctx;return p}
const E=(p,f,a)=>p.evaluate(f,a);
const HIS={lvl:'adv',time:60,goal:'gain',back:true,var:'bal',gear:['M','DB','C','SM','BB','EZ','KB'],no:['mlr']};

// ===================================================================== 1. off = v2026-12-16d
{const sweep=()=>{const out=[];
   for(const k of ['M','F']){S.p=k;const d=D();d.cur=null;
     for(const lvl of ['beg','int','adv'])for(const back of [false,true])for(const noOverhead of (k==='M'?[false,true]:[false]))for(const goal of ['gain','loss'])
       for(const time of [20,30,45,60,75,90]){Object.assign(d.pf,{lvl,back,noOverhead,goal,time,var:'bal'});
         for(const w of Object.keys(P[k])){const e=eff(w);out.push([k,lvl,back,noOverhead,goal,time,w,e.dur,e.cut,e.red,e.bon,e.ss,e.ex.map(x=>x.slice(0,10).join(','))].join('|'))}}}
   return out};
 const pn=await open(),po=await open({old:true});
 const a=await E(pn,sweep),c=await E(po,sweep);
 const diff=a.map((x,i)=>x===c[i]?null:i).filter(i=>i!=null);
 ok(tag+`1. Option éteinte : mêmes séances que v2026-12-16d (${a.length} cas : 2 profils × 3 niveaux × dos × développé au-dessus de la tête × 2 objectifs × 6 durées × chaque séance)`,
   a.length===c.length&&a.length>1000&&!diff.length,diff.length?`${diff.length} différences, ex. nouveau=${a[diff[0]]} / 16d=${c[diff[0]]}`:'');
 const dn=await E(pn,()=>JSON.stringify(S.d.M.draw)+JSON.stringify(S.d.F.draw)),dold=await E(po,()=>JSON.stringify(S.d.M.draw)+JSON.stringify(S.d.F.draw));
 ok(tag+'1. Option éteinte : mêmes exercices tirés (rien de plus enregistré)',dn===dold);
 ok(tag+'1. Aucune erreur de page',!pn.errs.length&&!po.errs.length,[...pn.errs,...po.errs].join(' | '));await pn.ctx.close();await po.ctx.close()}

// ===================================================================== 2. on: what changes
const weekOf=(p,{ws,time,on,N=12,pf={}})=>E(p,({ws,time,on,N,pf,HIS})=>{S.p='M';const d=D();d.cur=null;Object.assign(d.pf,HIS,pf,{time});if(on)d.pf.pri='arms';else delete d.pf.pri;
  const Z=['bi','tr','dl','dp'],tot={bi:0,tr:0,dl:0,dp:0},bad=[];let maxDur=0,over=0;
  const seed=k=>{let a=k>>>0;Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
  for(let k=0;k<N;k++)for(const w of ws){seed(1000+k*31+w.charCodeAt(0));draw(w,true);const e=eff(w);maxDur=Math.max(maxDur,e.dur);if(e.dur>time)over++;
    const main=x=>SL.M[w][x[7]]?.[1]==='m',arm=x=>!main(x)&&PRI_PAT.includes(slotOf(w,x[7])?.[0]);
    const solo=e.ex.filter(x=>x[8]!==2),rank=solo.map(x=>main(x)?0:arm(x)?1:2); // a superset partner sits right after its pair
    if(on&&rank.some((r,i)=>i&&r<rank[i-1]))bad.push(`${w} ordre ${e.ex.map(x=>x[0]).join(' ')}`);
    const mains=SL.M[w].map((s,o)=>s[1]==='m'?o:-1).filter(o=>o>=0&&d.draw[w].ids[o]);if(!mains.every(o=>e.ex.some(x=>x[7]===o)))bad.push(`${w} exercice principal manquant`);
    if(on&&time>=45&&e.ex.some(x=>!main(x)&&x[1]<2))bad.push(`${w} ${time} min : exercice à 1 série ${e.ex.map(x=>x[0]+'×'+x[1]).join(' ')}`);
    for(const x of e.ex)for(const t of (MZ[x[0]]||'').split(' '))if(Z.includes(t.slice(0,2))&&t[2]==='3')tot[t.slice(0,2)]+=x[1]}
  const r=v=>Math.round(v/N*10)/10;return{bi:r(tot.bi),tr:r(tot.tr),dl:r(tot.dl),dp:r(tot.dp),maxDur,over,bad}},{ws,time,on,N,pf,HIS});
{const p=await open();const line=x=>`biceps ${x.bi} · triceps ${x.tr} · deltoïde latéral ${x.dl} · deltoïde arrière ${x.dp} (séries directes / semaine, moyenne sur 12 tirages)`;
 const off60=await weekOf(p,{ws:['A','B','C'],time:60,on:false}),on60=await weekOf(p,{ws:['A','B','C'],time:60,on:true});
 console.log(`NOTE 60 min, ses réglages — sans : ${line(off60)}\nNOTE 60 min, ses réglages — avec : ${line(on60)}`);
 ok(tag+'2. 60 min (ses réglages) : biceps ≥ 10 séries directes / semaine (au moins +4)',on60.bi>=10&&on60.bi>=off60.bi+4,`${off60.bi} → ${on60.bi}`);
 ok(tag+'2. 60 min : deltoïde latéral ≥ 10 et deltoïde arrière ≥ 5 séries directes / semaine',on60.dl>=10&&on60.dp>=5,`latéral ${off60.dl} → ${on60.dl} · arrière ${off60.dp} → ${on60.dp}`);
 ok(tag+'2. 60 min : triceps pas en baisse',on60.tr>=off60.tr,`${off60.tr} → ${on60.tr}`);
 ok(tag+'2. 60 min : chaque séance tient dans le temps, exercices principaux gardés, bras et épaules juste après eux',on60.maxDur<=60&&!on60.over&&!on60.bad.length,on60.bad.slice(0,3).join(' | ')||`durée max ${on60.maxDur} min`);
 const progs=[['A / B / C',['A','B','C']],['Haut / Bas / Haut',['U','L','V'],{split:'ulu'}],['4 séances',['A','B','C','D']],['4 séances Haut/Bas',['U','L','V','E'],{split:'ulu'}],['2 séances',['X','Y']],['1 séance',['Z']]];
 for(const time of [30,45,60,75,90]){const worse=[],bad=[];let longest=0;
   for(const [name,ws,pf] of progs){const a=await weekOf(p,{ws,time,on:false,N:6,pf}),c=await weekOf(p,{ws,time,on:true,N:6,pf});longest=Math.max(longest,c.maxDur);
     for(const z of ['bi','tr','dl','dp'])if(c[z]<a[z]-0.01)worse.push(`${name} ${z} ${a[z]}→${c[z]}`);if(c.over||c.bad.length)bad.push(`${name}: ${c.bad[0]||c.over+' séance(s) trop longue(s)'}`)}
   ok(tag+`2. ${time} min, tous les programmes : jamais moins de séries de bras ou d'épaules qu'avant, chaque séance dans le temps, ordre et principaux respectés`,!worse.length&&!bad.length,[...worse,...bad].slice(0,4).join(' | ')||`séance la plus longue ${longest} min`)}
 ok(tag+'2. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 3. switching keeps the drawn exercises
{const p=await open();
 const r=await E(p,HIS=>{S.p='M';const d=D();Object.assign(d.pf,HIS);delete d.pf.pri;const before={};for(const w of ['A','B','C']){draw(w);before[w]=JSON.stringify(d.draw[w].ids)+JSON.stringify(d.draw[w].bon)}
   d.pf.pri='arms';const on={};for(const w of ['A','B','C']){draw(w);on[w]={ids:JSON.stringify(d.draw[w].ids),bon:d.draw[w].bon}}
   delete d.pf.pri;const back={};for(const w of ['A','B','C']){draw(w);back[w]=JSON.stringify(d.draw[w].ids)+JSON.stringify(d.draw[w].bon)}
   return ['A','B','C'].map(w=>{const b0=JSON.parse(before[w].slice(before[w].indexOf(']')+1)),k=BON.M[w].length;
     return{w,sameMain:before[w].startsWith(on[w].ids),sameBonus:JSON.stringify(on[w].bon.slice(0,k))===JSON.stringify(b0),added:on[w].bon.length-k,expected:PRI_ADD.M[w].length,backSame:back[w]===before[w]}})},HIS);
 ok(tag+'3. Activer garde les exercices déjà tirés ; seuls les ajouts sont tirés',r.every(x=>x.sameMain&&x.sameBonus&&x.added===x.expected),JSON.stringify(r));
 ok(tag+'3. Désactiver rend exactement le tirage d\'avant',r.every(x=>x.backSame),JSON.stringify(r));await p.ctx.close()}

// ===================================================================== 4. Profil & réglages
for(const lang of ['fr','en']){const p=await open({lang});
 await E(p,([HIS,lang])=>{S.lg=lang;S.p='M';Object.assign(D().pf,HIS);delete D().pf.pri;U.tab='set';save();go()},[HIS,lang]);
 const card=p.locator('#pric');
 ok(tag+`4. [${lang}] Carte « ${lang==='fr'?'Priorité musculaire':'Muscle priority'} » dans le profil de Lui, 2 choix, « ${lang==='fr'?'Équilibrée':'Balanced'} » actif`,
   await card.count()===1&&await card.locator('button').count()===2&&await card.locator('button[aria-pressed="true"]').textContent()===(lang==='fr'?'Équilibrée':'Balanced'));
 const wk0=await card.locator('p.mu').last().textContent();
 await card.locator('button',{hasText:lang==='fr'?'Épaules & bras':'Shoulders & arms'}).click();
 const st=await E(p,()=>({pri:D().pf.pri,stored:JSON.parse(localStorage.getItem('duofit')).d.M.pf.pri,notice:document.getElementById('notice').textContent}));
 ok(tag+`4. [${lang}] Un appui active l'option, l'enregistre et le confirme`,st.pri==='arms'&&st.stored==='arms'&&st.notice.includes(lang==='fr'?'Épaules & bras':'Shoulders & arms'),JSON.stringify(st));
 const wk1=await p.locator('#pric p.mu').last().textContent();
 ok(tag+`4. [${lang}] Les séries de la semaine affichées changent (biceps en hausse)`,wk0!==wk1&&+(/Biceps (\d+)/.exec(wk1)||[])[1]>+(/Biceps (\d+)/.exec(wk0)||[])[1],`${wk0} → ${wk1}`);
 ok(tag+`4. [${lang}] L'explication dit ce qui change et ce qui ne change pas`,(await p.locator('#pric').textContent()).includes(lang==='fr'?'historique':'history'));
 await E(p,()=>{U.tab='today';U.pick='A';go()});
 ok(tag+`4. [${lang}] Séance du jour : la ligne de durée signale la priorité`,(await p.locator('#v').textContent()).includes(lang==='fr'?'Priorité : épaules & bras.':'Priority: shoulders & arms.'));
 await p.setViewportSize({width:320,height:700});await E(p,()=>{U.tab='set';go()});
 ok(tag+`4. [${lang}] 320 px : rien ne dépasse`,await E(p,()=>document.documentElement.scrollWidth<=innerWidth));
 await p.setViewportSize(dev.viewport);
 await p.locator('#pric button',{hasText:lang==='fr'?'Équilibrée':'Balanced'}).click();
 ok(tag+`4. [${lang}] Revenir à « ${lang==='fr'?'Équilibrée':'Balanced'} » retire le réglage (aucune trace)`,await E(p,()=>!('pri' in D().pf)&&!('pri' in JSON.parse(localStorage.getItem('duofit')).d.M.pf)));
 await E(p,()=>{S.p='F';U.tab='set';save();go()});
 ok(tag+`4. [${lang}] Profil d'Elle : pas de carte`,await p.locator('#pric').count()===0);
 ok(tag+`4. [${lang}] Aucune erreur de page`,!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 5. data
{const p=await open();
 const r=await E(p,HIS=>{S.p='M';Object.assign(D().pf,HIS);delete D().pf.pri;save();for(const w of ['A','B','C'])draw(w);save();
   const strip=o=>{o=JSON.parse(JSON.stringify(o));delete o._w;for(const k of ['M','F'])delete o.d[k].draw;return o};
   const before=strip(JSON.parse(localStorage.getItem('duofit')));setPri('arms');const after=strip(JSON.parse(localStorage.getItem('duofit')));
   const mp=after.d.M.pf.pri;delete after.d.M.pf.pri;return{same:JSON.stringify(before)===JSON.stringify(after),mp}},HIS);
 ok(tag+'5. Activer n\'écrit qu\'un réglage : pf.pri = "arms" (tirages mis à part)',r.same&&r.mp==='arms',JSON.stringify(r));
 const raw=await E(p,()=>{const o=JSON.parse(localStorage.getItem('duofit'));o.d.F.pf.pri='arms';return JSON.stringify(o)});
 await E(p,r=>localStorage.setItem('duofit',r),raw);await p.reload();await p.waitForFunction(()=>typeof go==='function');
 ok(tag+'5. Réglage relu au démarrage pour Lui ; supprimé s\'il apparaît sur le profil d\'Elle',await E(p,()=>S.d.M.pf.pri==='arms'&&!('pri' in S.d.F.pf)));
 await E(p,()=>{const o=JSON.parse(localStorage.getItem('duofit'));o.d.M.pf.pri='legs';localStorage.setItem('duofit',JSON.stringify(o))});await p.reload();await p.waitForFunction(()=>typeof go==='function');
 ok(tag+'5. Une valeur inconnue est ignorée (programme normal)',await E(p,()=>!('pri' in S.d.M.pf)&&!pri()));
 // a workout in progress does not change; one started with the option on is the priority plan and saves like any other
 const s=await E(p,HIS=>{S.p='M';Object.assign(D().pf,HIS);delete D().pf.pri;D().logs=[];D().cur=null;U.tab='today';save();start('A',0);const plan=JSON.stringify(cx());
   setPri('arms');const kept=JSON.stringify(cx())===plan;writeSessionEnd(null);
   start('A',0);const ids=cx().map((_,i)=>sid(i)),want=eff('A').ex.map(e=>e[0]);const c=cur();Object.values(c.ex).forEach(a=>a.forEach(x=>{x.w=x.w||20;x.r=10;x.touchedR=true;x.ok=1}));save();fin();
   return{kept,ids,want}},HIS);
 await p.waitForTimeout(300);if(await p.locator('#action-dialog[open]').count())await p.locator('#action-accept').click();await p.waitForTimeout(200);
 const end=await E(p,()=>({logs:D().logs.length,last:Object.keys(D().logs.at(-1)?.ex||{}),cur:!!D().cur}));
 ok(tag+'5. Une séance en cours ne change pas quand on active l\'option',s.kept);
 ok(tag+'5. Une séance lancée avec l\'option suit le plan prioritaire et s\'enregistre normalement',JSON.stringify(s.ids)===JSON.stringify(s.want)&&end.logs>=1&&!end.cur&&end.last.some(id=>PRI_ARMS(id)),JSON.stringify({ids:s.ids,end}));
 ok(tag+'5. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 6. back to v2026-12-16d and forward again
{const p=await open();
 await E(p,HIS=>{S.p='M';Object.assign(D().pf,HIS);setPri('arms');for(const w of ['A','B','C'])eff(w);D().logs.push({pr:[],date:Date.now()-864e5,wk:'A',dur:50,ex:{idc:[{w:12,r:10},{w:12,r:9}]},note:'',...workoutTotals({idc:[{w:12,r:10},{w:12,r:9}]}),tg:{}});save()},HIS);
 const mine=await E(p,()=>localStorage.getItem('duofit'));
 serveOld=true;await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const old=await E(p,()=>({VER,logs:S.d.M.logs.length,pri:S.d.M.pf.pri,ex:(()=>{try{return eff('B').ex.length}catch(e){return 'erreur '+e.message}})()}));
 await E(p,()=>{U.tab='today';go();U.tab='set';go();U.tab='hist';go()});
 ok(tag+'6. Retour à v2026-12-16d avec l\'option active : ouverture sans erreur, séances et réglage conservés, séances calculées',old.VER==='2026-12-16d'&&old.logs===1&&old.pri==='arms'&&typeof old.ex==='number'&&!p.errs.length,JSON.stringify(old)+' '+p.errs.join(' | '));
 serveOld=false;await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const back=await E(p,()=>({VER,pri:pri(),logs:S.d.M.logs.length}));
 ok(tag+'6. Puis retour à cette version : l\'option est toujours active, rien de perdu',back.VER!=='2026-12-16d'&&back.pri&&back.logs===1,JSON.stringify(back));
 ok(tag+'6. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

await b.close();server.close();console.log(`${R.length-fails}/${R.length} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});
function PRI_ARMS(id){return ['hmc','crc','idc','bcc','pcm','bcu','czc','spc','ezc','ezp','rpd','oce','ske','tdm','barpd','mtr','cgb','ezs','clr','dlr','mlr','lrr','cyr','rdf','rcf','fpl','crd'].includes(id)}
