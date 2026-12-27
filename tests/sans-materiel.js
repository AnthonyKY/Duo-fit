// v2026-12-27a — asked by Anthony on 27/12: "Sans matériel" (🏠 Chambre), a full-body workout for any room: no equipment, quiet.
// 1. the programme is untouched: every workout is the one of v2026-12-21a; the new exercises are never drawn
// 2. the workout built: both profiles, three levels, 15/25/40 min, two workouts in turn; only no-equipment exercises
// 3. the journey: Today → 🏠 → start → swap/add lists → no beep → wall sit timed → history, sets per muscle, next workout
// 4. load checks; going back: v2026-12-21a refuses a backup with these exercises and writes nothing (as for any new exercise)
// Made-up data only.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{execFileSync}=require('node:child_process');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const REFS={'21a':'e58b3eb'};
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
async function open({ver=null,lang='fr',width=null}={}){serve=ver;const ctx=await b.newContext({...dev,...(width?{viewport:{width,height:800}}:{}),locale:lang==='fr'?'fr-FR':'en-GB',timezoneId:'Europe/Paris',serviceWorkers:'block'});
  await ctx.addInitScript(IOS);const p=await ctx.newPage();p.setDefaultTimeout(15000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.clock.install({time:MON});await p.clock.pauseAt(MON+1000);await p.goto(url);await p.waitForFunction(()=>typeof go==='function');p.ctx=ctx;return p}
const E=(p,f,a)=>p.evaluate(f,a);
const accept=async p=>{await p.waitForTimeout(150);if(await p.locator('#action-dialog[open]').count())await p.locator('#action-accept').click();await p.waitForTimeout(150)};
const SEEDJS="var seed=k=>{let a=k>>>0;Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};";
const SETUP=lang=>{S.p='M';S.lg=lang||'fr';const d=D();d.logs=[];d.cur=null;Object.assign(d.pf,{lvl:'adv',time:60,goal:'gain',back:false,var:'fix',split:'ulu',erm:false,gear:['M','DB','C','SM','BB','EZ','KB'],no:[]});delete d.pf.pri;delete d.gym;delete d.gq;save()};
const NEW=['pup','kpu','cpu','pik','tsq','sls','wst','slb','cfr','prn','elb','scu'];

// ===================================================================== 1. the programme is untouched
{const sweep=([SEEDJS])=>{eval(SEEDJS);const out=[];
   for(const k of ['M','F']){S.p=k;const d=D();d.cur=null;delete d.pf.pri;delete d.gym;delete d.gq;
     for(const split of ['abc','ulu'])for(const lvl of ['beg','int','adv'])for(const time of [30,45,60,75])for(const back of [false,true])for(const gear of [['M','DB','C','SM','BB','EZ','KB'],['DB','C'],[]]){
       d.draw={};seed(11);if(split==='ulu')d.pf.split='ulu';else delete d.pf.split;Object.assign(d.pf,{lvl,time,gear,back,var:'bal',goal:'gain'});
       for(const w of Object.keys(P[k])){const e=eff(w);out.push([k,split,lvl,time,back,gear.length,w,e.dur,e.g,(e.wu||[]).join('+'),e.ex.map(x=>x.slice(0,9).join(',')).join(' ')].join('|'))}}
     if(k==='M')for(const pri of ['arms','arms+chest','legs']){d.draw={};seed(7);Object.assign(d.pf,{lvl:'adv',time:60,gear:['M','DB','C','SM','BB','EZ','KB'],back:false,pri});const W=priWeek();out.push(pri+JSON.stringify(W.ws.map(w=>W.plans[w].ex)))}delete d.pf.pri}
   return out};
 const pn=await open(),po=await open({ver:'21a'});const a=await E(pn,sweep,[SEEDJS]),c=await E(po,sweep,[SEEDJS]),diff=a.filter((x,i)=>x!==c[i]);
 ok(tag+`1. Séances du programme identiques à v2026-12-21a, échauffements et priorités compris (${a.length} cas)`,a.length>2000&&a.length===c.length&&!diff.length,diff.slice(0,2).join(' / '));
 ok(tag+'1. Les 12 nouveaux exercices ne sont jamais tirés dans le programme',!a.some(x=>NEW.some(id=>new RegExp('\\b'+id+',').test(x))));
 // a planned week looked at during a no-equipment workout is the same as without it
 const w=await E(pn,([SEEDJS])=>{eval(SEEDJS);S.p='M';const d=D();d.cur=null;d.draw={};seed(3);const t0=JSON.stringify(['A','B','C'].map(x=>eff(x).ex)),d0=JSON.stringify(d.draw);openHome(25);start(freePlan().wk,0);const t1=JSON.stringify(['A','B','C'].map(x=>eff(x).ex)),d1=JSON.stringify(d.draw);d.cur=null;return{t:t0===t1,d:d0===d1}},[SEEDJS]);
 ok(tag+'1. Pendant une séance sans matériel, le programme prévu et ses tirages ne changent pas',w.t&&w.d,JSON.stringify(w));
 ok(tag+'1. Aucune erreur de page',!pn.errs.length&&!po.errs.length,[...pn.errs,...po.errs].join(' | '));await pn.ctx.close();await po.ctx.close()}

// ===================================================================== 2. the workout built
{const p=await open();await E(p,SETUP);
 const r=await E(p,()=>{const bad=[],o={n:0,cover:{}};const zone=(ids,z)=>ids.some(id=>z.some(q=>mzOf(id)[q]===3));
   for(const pr of ['M','F'])for(const lvl of ['beg','int','adv'])for(const gear of [['M','DB','C'],[]])for(const back of [false,true])for(const min of HM_MIN)for(const v of [0,1]){
     S.p=pr;const d=D();d.logs=[];d.cur=null;Object.assign(d.pf,{lvl,gear,back,no:[],time:60});openHome(min);hmSet('v',v);const q=freePlan(),ids=q.ex.map(e=>e[0]),k=[pr,lvl,back,min,v].join('/')+' '+ids.join(',');o.n++;
     if(ids.some(id=>!HMX.includes(id)||!isBW(id)||AX.includes(id)))bad.push('matériel ou dos : '+k);
     if(q.unavailable||ids.length<3)bad.push('incomplet : '+k);
     if(!zone(ids,['pu','pm','pb','tr','da'])||!zone(ids,['qu'])||!zone(ids,['tm','la']))bad.push('pas corps entier : '+k);
     if(min>=25&&ids.length<4)bad.push('trop peu : '+k);if(q.dur>min)bad.push('trop long '+q.dur+' : '+k);
     if(q.ex.some(e=>e[4]!==(min===15?30:45)||e[1]<2))bad.push('repos/séries : '+k);if(lvl==='beg'&&ids.some(id=>['pup','cpu','pik'].includes(id)||E[id][5]>0))bad.push('trop dur : '+k);
     if(q.g!=='march'||q.wu.some(x=>!HM_DR.includes(x)))bad.push('échauffement : '+k);U.free=null}
   // his priorities over the two workouts of 25 minutes: chest, shoulders, triceps, biceps, thighs, back
   S.p='M';Object.assign(D().pf,{lvl:'adv',back:false});const two=[0,1].flatMap(v=>{openHome(25);hmSet('v',v);const a=freePlan().ex.map(e=>e[0]);U.free=null;return a});
   o.miss=[['pm'],['da'],['tr'],['bi'],['qu'],['tm'],['gl']].filter(z=>!zone(two,z)).flat();
   // an exercise excluded by the profile is left out, and a sore shoulder leaves out the pike push-up
   D().pf.no=['pup'];D().pf.noOverhead=true;openHome(40);o.ex=freePlan().ex.map(e=>e[0]);hmSet('v',1);o.ex2=freePlan().ex.map(e=>e[0]);U.free=null;D().pf.no=[];delete D().pf.noOverhead;o.bad=bad;return o});
 ok(tag+`2. ${r.n} séances construites : corps entier (pousser, jambes, dos), aucun matériel, durée tenue avec le tempo des consignes (jamais au-dessus), repos 45 s (30 s en 15 min), échauffement sur place`,r.n===144&&!r.bad.length,r.bad.slice(0,4).join(' / '));
 ok(tag+'2. Lui, 25 min : sur les deux séances, pecs, épaules, triceps, biceps, cuisses, dos et fessiers ont chacun un exercice principal',!r.miss.length,r.miss.join());
 ok(tag+'2. Exercice exclu du profil et « épaules sensibles » respectés',!r.ex.includes('pup')&&!r.ex2.includes('pik')&&r.ex.length>=3&&r.ex2.length>=3,JSON.stringify([r.ex,r.ex2]));
 ok(tag+'2. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 3. the journey, both languages and profiles, 320 px
for(const [lang,prof] of [['fr','M'],['en','F']]){const p=await open({lang,width:320}),fr=lang==='fr';await E(p,SETUP,lang);
 // a free workout being prepared must survive a visit to the room mode
 await E(p,prof=>{S.p=prof;D().logs=[];D().cur=null;Object.assign(D().pf,{back:false,lvl:'int',no:[],gear:['M','DB','C']});U.tab='today';openFree();freeAdd('idp');freeBack();go()},prof);
 const wd=()=>E(p,()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth);
 const w0=await wd();await p.locator('#homebtn').click();await p.waitForTimeout(80);
 const s1=await E(p,()=>({h:document.querySelector('h1').textContent,min:U.free.hm.min,v:U.free.hm.v,ids:U.free.rows.map(x=>x.id),run:!!document.querySelector('[data-ca]'),txt:document.getElementById('hmc').textContent}));
 await p.locator('[data-hmm="40"]').click();const s2=await E(p,()=>({min:U.free.hm.min,sets:U.free.rows.reduce((a,x)=>a+x.n,0)}));await p.locator('[data-hmm="15"]').click();const s3=await E(p,()=>U.free.rows.reduce((a,x)=>a+x.n,0));
 await p.locator('[data-hmv="1"]').click();const s4=await E(p,()=>U.free.rows.map(x=>x.id));await p.locator('[data-hmv="0"]').click();await p.locator('[data-hmm="25"]').click();const w1=await wd();
 ok(tag+`3. ${lang} — Écran « ${fr?'Sans matériel':'No equipment'} » : 25 min et séance 1 au départ, 15/40 min changent le volume, séance 2 différente, pas de course, rien ne dépasse à 320 px`,
   s1.h.includes(fr?'Sans matériel':'No equipment')&&s1.min===25&&s1.v===0&&!s1.run&&s2.min===40&&s2.sets>s3&&s4.join()!==s1.ids.join()&&w0&&w1&&(fr?/Pas de bip ni de vibration/:/No beep or vibration/).test(s1.txt),JSON.stringify({s1,s2,s3,s4,w0,w1}));
 const ch=await E(p,()=>{const a=[];for(const g of Object.keys(GN)){U.free.group=g;go();a.push(...[...document.querySelectorAll('[data-free]')].map(x=>x.dataset.free))}U.free.group='';fwMode('own');const c=[...document.querySelectorAll('[data-fwg]')].map(x=>x.dataset.fwg),dr=[...document.querySelectorAll('[data-fwd]')].map(x=>x.dataset.fwd);fwMode('auto');return{a,c,dr,hx:HMX}});
 ok(tag+`3. ${lang} — Exercices et échauffements proposés à l'ajout : seulement ceux sans matériel`,ch.a.length>3&&ch.a.every(x=>ch.hx.includes(x))&&ch.c.join()==='march'&&!ch.dr.some(x=>['bpa','cer','ipu','fpw','dh','scp','mwk','bsw'].includes(x)),JSON.stringify(ch));
 await p.locator('.returnbtn').click();const dr=await E(p,()=>({free:!!U.free,draft:U.draft?.rows.map(x=>x.id).join()}));
 ok(tag+`3. ${lang} — Retour : la séance libre en préparation est toujours là`,!dr.free&&dr.draft==='idp',JSON.stringify(dr));
 await p.locator('#homebtn').click();await p.locator('#freeStart').click();await p.waitForTimeout(150);
 const c1=await E(p,()=>{const c=cur();setGuided(false);go();const sw=cx().map((_,i)=>swapOptions(i));U.add=1;const add=[];for(const g of Object.keys(GN)){U.addg=g;add.push(...[...addPanel().matchAll(/addEx\('(\w+)'\)/g)].map(m=>m[1]))}U.add=0;
   return{hm:c.hm,free:c.free,draft:U.draft?.rows.map(x=>x.id).join(),sw:sw.every(a=>a.length&&a.every(x=>HMX.includes(x))),add:add.length>0&&add.every(x=>HMX.includes(x)),h:document.querySelector('h1').textContent}});
 ok(tag+`3. ${lang} — Séance démarrée ; ⇄ Changer et ➕ Ajouter ne proposent que des exercices sans matériel ; la séance libre en préparation est gardée`,c1.hm===1&&c1.free===1&&c1.sw&&c1.add&&c1.draft==='idp'&&c1.h.includes(fr?'Sans matériel':'No equipment'),JSON.stringify(c1));
 // no beep: an audio context that counts its sounds; the same rest in an ordinary workout does beep
 const bp=await E(p,()=>{let n=0;const sv=audioContext;audioContext={state:'running',currentTime:0,destination:{},createOscillator:()=>({frequency:{},connect(){},start(){n++},stop(){}}),createGain:()=>({gain:{},connect(){}})};
   let v=0;Object.defineProperty(navigator,'vibrate',{value:()=>{v++;return true},configurable:true});signalRestEnd();const a=n+v,h=cur().hm;delete cur().hm;signalRestEnd();const b=n;cur().hm=h;audioContext=sv;return{a,b,v}});
 ok(tag+`3. ${lang} — Aucun bip ni vibration en séance sans matériel ; il reste dans les autres séances`,bp.a===0&&bp.b===1&&bp.v===1,JSON.stringify(bp));
 // wall sit: timed with the hold timer; reload in the middle; finish
 await E(p,()=>{addEx('wst');save()});const w=await E(p,()=>{const i=cx().findIndex((_,k)=>sid(k)==='wst');return{i,t:isT('wst'),rest:cx()[i][4],btn:document.getElementById('v').innerHTML.includes(`holdStart(${i},`)}});
 await p.reload();await p.waitForFunction(()=>typeof go==='function');const rl=await E(p,()=>({hm:cur()?.hm,n:cx().length}));
 ok(tag+`3. ${lang} — Chaise ajoutée : chronométrée en secondes, repos 45 s ; un rechargement garde la séance`,w.t&&w.rest===45&&w.btn&&rl.hm===1&&rl.n===w.i+1,JSON.stringify({w,rl}));
 await E(p,()=>{cx().forEach((e,i)=>cur().ex[i].forEach((_,j)=>{setv(i,j,'r',String(e[3]));done(i,j)}));fin()});await accept(p);
 const f=await E(p,()=>{const l=D().logs.at(-1),mz=mzWeek();U.sum=null;U.tab='hist';go();const h=document.getElementById('v').textContent;const last=hmLast()?.hm;openHome(25);const v=U.free.hm.v,sg=freePlan().ex.map(e=>sug(e[0],e,freePlan().wk).w);U.free=null;
   U.tab='today';openFree();U.free.rows=[];go();const rep=/repeatFree/.test(document.getElementById('v').innerHTML);U.free=null;
   const e=['tsq',2,12,20,45,2,0],s=sug('tsq',e,'A');return{hm:l.hm,free:l.free,ids:Object.keys(l.ex),h,qu:mz.d('qu').replace(/<[^>]+>/g,' ').slice(0,60),last,v,sg,rep,s:[s.w,s.t]}});
 ok(tag+`3. ${lang} — Enregistrée « ${fr?'Sans matériel':'No equipment'} » dans l'historique, comptée dans les séries par muscle ; la prochaine fois : séance 2`,f.hm===1&&f.free===1&&f.h.includes(fr?'Sans matériel':'No equipment')&&/^[1-9]/.test(f.qu.trim())&&f.v===1&&f.sg.every(x=>x===0||x===''),JSON.stringify({...f,h:''}));
 ok(tag+`3. ${lang} — « Reprendre ma dernière séance libre » ne propose pas la séance sans matériel`,f.rep===false);
 ok(tag+`3. ${lang} — Aucune erreur de page`,!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== 5. Astra's audit of 091cec6 (27/12): R1 to R4, as journeys
// R1 — the time of each slow exercise is at least what its instructions say (seconds read in the text, both languages)
{const p=await open();await E(p,SETUP);const r=await E(p,()=>{const o=[];for(const id in TEMPO)for(const k of [6,7]){const txt=E[id][k].split(/Harder|Plus dur|Too |Trop /)[0],said=[...txt.matchAll(/(\d+) s\b/g)].reduce((a,m)=>a+ +m[1],0);if(!said||TEMPO[id]<said)o.push(id+' '+said+' > '+TEMPO[id])}
   const miss=HMX.filter(id=>!isT(id)&&!TEMPO[id]&&/\b[234] s\b/.test(E[id][7].split(/Plus dur|Trop /)[0]));openHome(25);const q=freePlan(),t=budgetParts(q.ex,0,q.wm,undefined,45).total;start(q.wk,0);const rem=remMin();return{o,miss,dur:q.dur,t,rem}});
 ok(tag+'5. R1 — Durée de chaque exercice lent ≥ secondes écrites dans ses consignes (FR et EN) ; temps restant en séance = durée annoncée',!r.o.length&&!r.miss.length&&r.dur<=25&&Math.abs(r.rem*60-r.t)<=61,JSON.stringify(r));await p.ctx.close()}
// R2 — a beginner never sees a harder push-up, in no menu, with every variety setting; both profiles, both languages
for(const [lang,prof] of [['fr','M'],['en','F']]){const p=await open({lang});await E(p,SETUP,lang);const bad=[];
 for(const v of ['fix','bal','max']){await E(p,([prof,v])=>{S.p=prof;const d=D();d.cur=null;U.free=null;Object.assign(d.pf,{lvl:'beg',var:v,no:[],back:false});U.tab='today';go()},[prof,v]);
  await p.locator('#homebtn').click();const seen=[];
  for(const g of await p.locator('.freepick .sg button').all()){await g.click();seen.push(...await E(p,()=>[...document.querySelectorAll('[data-free]')].map(x=>x.dataset.free)))}
  await p.locator('#freeStart').click();await p.waitForTimeout(120);
  const r=await E(p,()=>{setGuided(false);U.add=1;const a=[];for(const g of Object.keys(GN)){U.addg=g;go();a.push(...[...document.getElementById('v').innerHTML.matchAll(/addEx\('(\w+)'\)/g)].map(m=>m[1]))}U.add=0;const sw=cx().flatMap((_,i)=>swapOptions(i));
    const n=cx().length;addEx('pik');addEx('cpu');swapTo(0,'cpu');return{a,sw,same:cx().length===n&&!['cpu','pik'].includes(sid(0)),ids:cx().map((_,i)=>sid(i))}});
  const all=[...seen,...r.a,...r.sw,...r.ids];if(!seen.length||!r.a.length||!r.sw.length||all.some(x=>['cpu','pik'].includes(x))||!r.same)bad.push(v+JSON.stringify(r))}
 // an advanced lifter still gets them
 const adv=await E(p,()=>{D().cur=null;D().pf.lvl='adv';openHome(25);const x=hmOk('pik')&&hmOk('cpu');U.free=null;return x});
 ok(tag+`5. R2 (${lang}, ${prof==='M'?'Lui':'Elle'}) — Débutant : ni pompes serrées ni piquées dans l'éditeur, ➕ Ajouter, ⇄ Changer, ni par appel direct ; variété fixe, équilibrée et maximale`,!bad.length&&adv&&!p.errs.length,bad.join(' / ')+p.errs.join());await p.ctx.close()}
// R3 — looking at it, changing time and workout, going back, starting, finishing or cancelling: the draws stay as they are
{const p=await open();const r=await E(p,async()=>{const o={};for(const [k,draw0] of [['vide',{}],['périmé',{C:{sig:'old|x',ids:['lp','le'],bon:[],wu:['bdg'],g:'bike'}}]]){S.p='M';S.lg='fr';const d=D();d.logs=[];d.cur=null;Object.assign(d.pf,{lvl:'adv',time:60,back:false,var:'bal',split:'ulu',no:[]});d.draw=JSON.parse(JSON.stringify(draw0));delete d.pf.r0;
   const t=()=>JSON.stringify([d.draw,d.pf.r0??null]),a=t(),st=[];openHome(25);st.push(t());for(const m of HM_MIN)hmSet('min',m),st.push(t());hmSet('v',1);st.push(t());fwMode('skip');fwMode('own');fwMode('auto');st.push(t());const wk=freePlan().wk;start(wk,0);st.push(t());swapOptions(0);U.add=1;addPanel();U.add=0;st.push(t());d.cur=null;U.free=null;o[k]=st.every(x=>x===a)?'ok':st.findIndex(x=>x!==a)+' '+st.find(x=>x!==a)}return o});
 ok(tag+'5. R3 — Tirages du programme (vides ou périmés) et début de bloc inchangés : aperçu, durée, séance, échauffement, démarrage, annulation',r['vide']==='ok'&&r['périmé']==='ok',JSON.stringify(r));await p.ctx.close()}
// R4 — exclusions: another exercise of the family, never the excluded one; nothing left → said on screen, FR/EN
for(const lang of ['fr','en']){const p=await open({lang,width:320});await E(p,SETUP,lang);
 const r=await E(p,()=>{const bad=[],F=[["pup","cpu","kpu","pik"],["tsq","sls","wst"],["elb","prn"]];let n=0;const sets=[...HMX.map(x=>[x]),['pup','kpu'],['pup','cpu','pik'],['elb','tsq'],['pup','tsq','elb'],['cpu','sls','prn']];
   for(const pr of ['M','F'])for(const lvl of ['beg','adv'])for(const no of sets)for(const m of HM_MIN)for(const v of [0,1]){S.p=pr;D().cur=null;Object.assign(D().pf,{lvl,no,back:false});openHome(m);hmSet('v',v);n++;const ids=U.free.rows.map(x=>x.id),k=[pr,lvl,no,m,v,ids].join('/');
     if(ids.some(x=>no.includes(x)))bad.push('exclu présent '+k);if(new Set(ids).size!==ids.length)bad.push('doublon '+k);const gone=F.filter(f=>!ids.some(x=>f.includes(x)));if(gone.some(f=>f.some(hmOk)))bad.push('famille manquante '+k);if(!!gone.length!==!!document.querySelector('.hmpart'))bad.push('annonce '+k);if(freePlan().dur>m)bad.push('trop long '+k);U.free=null}
   S.p='M';Object.assign(D().pf,{lvl:'adv',no:['elb','prn']});openHome(25);const part=document.querySelector('.hmpart')?.textContent||'',ids=U.free.rows.map(x=>x.id),w=document.documentElement.scrollWidth<=document.documentElement.clientWidth;U.free=null;
   D().pf.no=[...HMX];openHome(25);const none={rows:U.free.rows.length,st:!!document.getElementById('freeStart'),msg:document.querySelector('.hmpart')?.textContent||''};U.free=null;D().pf.no=[];return{n,bad,part,ids,w,none}});
 const fr=lang==='fr';
 ok(tag+`5. R4 (${lang}) — ${r.n} exclusions simples ou multiples : pousser, jambes et dos là dès qu'une alternative est permise, sinon « partielle » annoncée ; exercice exclu jamais remis`,r.n>=500&&!r.bad.length,r.bad.slice(0,3).join(' | '));
 ok(tag+`5. R4 (${lang}) — Plus aucun exercice de dos possible : « ${fr?'Séance partielle : rien pour dos':'Partial workout: nothing for back'} » ; tout exclu : pas de démarrage, dit`,(fr?/Séance partielle : rien pour dos/:/Partial workout: nothing for back/).test(r.part)&&r.ids.length>=3&&r.w&&r.none.rows===0&&!r.none.st&&r.none.msg.length>20,JSON.stringify({p:r.part,i:r.ids,n:r.none}));
 ok(tag+`5. R4 (${lang}) — Aucune erreur de page`,!p.errs.length,p.errs.join());await p.ctx.close()}

// ---- Astra's second audit (27/12, GO with two reservations on 9d89c0c)
// 1 — whole families left out too: the time chosen is never exceeded, and what is left still makes a workout that can start
{const p=await open();await E(p,SETUP);const r=await E(p,()=>{const bad=[];let n=0,few=0;const sv=go;go=()=>{};for(const pr of ['M','F'])for(const lvl of ['beg','int','adv'])for(const back of [false,true])for(let a=0;a<128;a++){S.p=pr;D().cur=null;Object.assign(D().pf,{lvl,back,no:HM_FAM.filter((x,i)=>a&(1<<i)).flat()});
    for(const m of HM_MIN)for(const v of [0,1]){openHome(m);hmSet('v',v);n++;const rows=U.free.rows,L=hmList(v),q=rows.length?freePlan():null,k=[pr,lvl,back,a,m,v,rows.map(x=>x.id)].join('/');if(rows.length<3)few++;
     if(L.length&&!rows.length)bad.push('vide '+k);if(q&&(q.timing.total>m*60||q.unavailable))bad.push('trop long '+k+' '+q.timing.total);if(rows.some(x=>!hmOk(x.id)||x.n<2))bad.push('interdit '+k);if(hmMiss(rows).some(i=>HM_FAM[i].some(hmOk)))bad.push('famille '+k);U.free=null}}go=sv;
   S.p='M';Object.assign(D().pf,{lvl:'adv',back:false,no:[...HM_FAM[0]]});openHome(15);hmSet('v',0);const f=freePlan(),o={ids:f.ex.map(e=>e[0]),s:f.timing.total,part:!!document.querySelector('.hmpart'),st:!!document.getElementById('freeStart')};U.free=null;D().pf.no=[];return{n,few,bad,o}});
 ok(tag+`5. Contre-audit, réserve 1 — ${r.n} exclusions de familles entières : durée choisie jamais dépassée, à la seconde ; sans aucune poussée en 15 min : ${r.o.ids.join(', ')}, ${r.o.s} s, « partielle » dite`,r.n===9216&&!r.bad.length&&r.few>0&&r.o.s<=900&&r.o.ids.length===3&&r.o.part&&r.o.st,JSON.stringify([r.bad.slice(0,3),r.o]));await p.ctx.close()}
// 2 — "+ time" in the list = the time really added = the message, in 15, 25 and 40 minutes; the gym workout as in 21a
for(const [lang,prof] of [['fr','M'],['en','F']]){const p=await open({lang});await E(p,SETUP,lang);const bad=[];let n=0;
 for(const m of [15,25,40]){await E(p,([prof,m])=>{S.p=prof;D().cur=null;U.free=null;Object.assign(D().pf,{lvl:'adv',no:[],back:false,noOverhead:false,hmg:['c','b','t','s']});openHome(m);start(freePlan().wk,0);setGuided(false)},[prof,m]);
  const ids=await E(p,()=>HMX.filter(id=>hmOk(id)&&!cx().some((_,i)=>sid(i)===id)));
  for(const id of ids){n++;const r=await E(p,id=>{U.add=1;U.addg=GR[id];go();const b=document.querySelector(`button[onclick="addEx('${id}')"]`),shown=b?.closest('.swr').textContent.match(/\+(\d+:\d\d)/)?.[1],b0=remainingParts().total;b?.click();
     const d=remainingParts().total-b0,said=document.body.textContent.includes(t('added')(nm(id),mmss(d))),e=cx().at(-1);return{id,shown,real:mmss(d),said,rest:e[4],last:sid(cx().length-1)}},id);
   if(r.last!==id||r.shown!==r.real||!r.said||r.rest!==(m===15?30:45))bad.push(m+JSON.stringify(r))}}
 ok(tag+`5. Contre-audit, réserve 2 (${lang}) — ➕ Ajouter en 15, 25 et 40 min, ${n} ajouts : temps affiché = temps ajouté à la séance = temps du message ; repos du mode`,n>=70&&!bad.length&&!p.errs.length,bad.slice(0,3).join(' / ')+p.errs.join());await p.ctx.close()}
{const f=()=>{const o=[];for(const pr of ['M','F']){S.p=pr;const d=D();d.cur=null;d.draw={};Object.assign(d.pf,{lvl:'adv',time:60,var:'fix',back:false,no:[]});start('A',0);for(const id of ['idp','cu','lr','lp','gb','pl','sp','le'])if(E[id]&&!cx().some((_,i)=>sid(i)===id)){const b0=remainingParts().total,s=addTime(id);addEx(id);o.push([pr,id,s,remainingParts().total-b0,cx().at(-1).slice(0,7).join()].join('|'))}d.cur=null}return o};
 const pn=await open();await E(pn,SETUP);const po=await open({ver:'21a'});await E(po,SETUP);const a=await E(pn,f),c=await E(po,f);
 ok(tag+`5. Contre-audit, réserve 2 — Séance en salle : temps affiché et ajouté identiques à v2026-12-21a (${a.length} ajouts)`,a.length>=6&&a.join()===c.join(),JSON.stringify([a.filter((x,i)=>x!==c[i]).slice(0,2),a.length]));await pn.ctx.close();await po.ctx.close()}

// ===================================================================== 4. load checks, going back
{const p=await open();await E(p,SETUP);
 await E(p,()=>{const d=D(),lg=(n,x)=>({pr:[],date:Date.now()-n*864e5,wk:'C',dur:25,ex:{pup:[{w:0,r:12}],tsq:[{w:0,r:20}]},note:'',...workoutTotals({pup:[{w:0,r:12}],tsq:[{w:0,r:20}]}),tg:{},...x});d.logs=[lg(3,{free:1,hm:2}),lg(2,{hm:1}),lg(1,{free:1,hm:7})];save()});
 await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const l=await E(p,()=>D().logs.map(x=>x.hm??null).join());ok(tag+'4. Au chargement : marque « sans matériel » gardée si valide (1 ou 2, séance libre), retirée sinon, séances gardées',l==='2,,',l);
 await E(p,()=>save());const raw=await E(p,()=>localStorage.getItem('duofit'));
 serve='21a';await p.reload();await p.waitForTimeout(800);const o=await E(p,()=>({VER,ill:/illisible|could not be read/i.test(document.body.innerText),raw:localStorage.getItem('duofit')}));
 ok(tag+'4. Retour à v2026-12-21a : elle signale la sauvegarde illisible et ne modifie rien (limite annoncée, comme pour tout nouvel exercice)',o.VER==='2026-12-21a'&&o.ill&&o.raw===raw,JSON.stringify({VER:o.VER,ill:o.ill,same:o.raw===raw}));
 serve=null;await p.reload();await p.waitForFunction(()=>typeof go==='function');const bk=await E(p,()=>({VER,n:D().logs.length}));ok(tag+'4. De retour dans cette version : tout est là',bk.n===3&&bk.VER!=='2026-12-21a',JSON.stringify(bk));
 ok(tag+'4. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}
// data of v2026-12-21a without these exercises go both ways
{const p=await open({ver:'21a'});await E(p,SETUP);await E(p,()=>{const d=D(),x={idp:[{w:20,r:10}]};d.logs=[{pr:[],date:Date.now()-864e5,wk:'U',dur:40,ex:x,note:'',...workoutTotals(x),tg:{},nx:{}}];save()});
 serve=null;await p.reload();await p.waitForFunction(()=>typeof go==='function');const a=await E(p,()=>{save();return D().logs.length});serve='21a';await p.reload();await p.waitForFunction(()=>typeof go==='function');const c=await E(p,()=>({VER,n:D().logs.length}));
 ok(tag+'4. Sans séance de ce type : les données passent de 21a à cette version et reviennent en 21a',a===1&&c.VER==='2026-12-21a'&&c.n===1,JSON.stringify({a,c}));await p.ctx.close()}

await b.close();server.close();console.log(`${R.length-fails}/${R.length} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});
