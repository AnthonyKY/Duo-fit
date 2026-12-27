// v2026-12-27b — asked by Anthony on 27/12: the room workout tires the muscles like the gym (harder versions, near the maximum), adapts
// to what is around (chair, bed, table, bag), is added to the week unless he counts it as a planned workout, and is followed in Progress.
// Made-up data only.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{execFileSync}=require('node:child_process');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const REFS={'27a':'81854a2'};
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
const NEW=['wpu','dcu','acu','gdi','cdi','epk','bss','css','htl','tlc','twr','bpr','bpc'];
// a finished workout, made up
const LOG=`window.tMk=(n,wk,ex,x={})=>{const l={pr:[],date:Date.now()-n*864e5,wk,dur:30,ex,note:'',...workoutTotals(ex),tg:{},nx:{},...x};D().logs.push(l);D().logs.sort((a,b)=>a.date-b.date);return l};window.tSt=(n,r,w=0)=>Array.from({length:n},()=>({w,r}));0`;

// ===================================================================== 1. nothing ticked, nothing excluded, no history: the workouts of 27a
{const f=()=>{const o=[];for(const pr of ['M','F'])for(const lvl of ['beg','int','adv'])for(const back of [false,true])for(const min of HM_MIN)for(const v of [0,1]){S.p=pr;D().logs=[];D().cur=null;D().draw={};Object.assign(D().pf,{lvl,back,no:[],var:'fix',time:60});openHome(min);hmSet('v',v);const q=freePlan();o.push([pr,lvl,back,min,v,q.dur,q.ex.map(e=>e.slice(0,5).join(','))].join('|'));U.free=null}return o};
 const pn=await open(),po=await open({ver:'27a'});await E(pn,SETUP);await E(po,SETUP);const a=await E(pn,f),c=await E(po,f);
 ok(tag+`1. Rien de coché : les ${a.length} séances corps entier sont celles de v2026-12-27a (exercices, séries, reps, repos, durée)`,a.length===72&&a.join()===c.join(),a.filter((x,i)=>x!==c[i]).slice(0,2).join(' / '));
 const r=await E(pn,()=>{S.p='M';Object.assign(D().pf,{lvl:'adv',back:false});openHome(25);const a=freePlan().ex.map(e=>e[5]);D().pf.lvl='beg';hmSet('min',25);const b=freePlan().ex.map(e=>e[5]);U.free=null;D().pf.lvl='adv';openFree();freeAdd('pup');const c=freePlan().ex[0][5];U.free=U.draft=null;return{a,b,c}});
 ok(tag+'1. Effort : 1 rep en réserve sans charge (2 pour un débutant) ; la séance libre ordinaire garde sa valeur',r.a.every(x=>x===1)&&r.b.every(x=>x===2)&&r.c===2,JSON.stringify(r));
 await pn.ctx.close();await po.ctx.close()}

// ===================================================================== 2. what is around: only what is ticked, time held, body covered
{const p=await open();await E(p,SETUP);const r=await E(p,()=>{const bad=[],seen=new Set();let n=0;const sv=go;go=()=>{};const NEED={ibpu:'cb',dcu:'cb',epk:'cb',cdi:'cb',bss:'cb',css:'cb',htl:'b',twr:'t',bpr:'s',bpc:'s'};
   const sets=[[],...HM_FAM,['pup'],['pup','dcu'],['twr','bpr'],['elb','prn'],['tsq','sls','bss'],['cdi'],['pik','epk','cdi','gdi']];
   for(const pr of ['M','F'])for(const lvl of ['beg','int','adv'])for(const back of [false,true])for(let g=0;g<16;g++)for(const no of sets){S.p=pr;D().logs=[];D().cur=null;const G=['c','b','t','s'].filter((x,i)=>g&(1<<i));Object.assign(D().pf,{lvl,back,no,hmg:G});
     for(const m of HM_MIN)for(const v of [0,1,2,3]){openHome(m);hmSet('v',v);n++;const ids=U.free.rows.map(x=>x.id),q=ids.length?freePlan():null,k=[pr,lvl,back,G.join(''),no.join('+'),m,v,ids].join('/');ids.forEach(x=>seen.add(x));
       if(ids.some(x=>NEED[x]&&![...NEED[x]].some(y=>G.includes(y))))bad.push('matériel absent '+k);if(ids.some(x=>no.includes(x)||lvl==='beg'&&E[x][5]>0||AX.includes(x)))bad.push('interdit '+k);
       if(new Set(ids).size!==ids.length)bad.push('doublon '+k);if(q&&(q.timing.total>m*60||q.unavailable||q.ex.some(e=>e[1]<2)))bad.push('durée/séries '+k);
       const need=v===2?[0,2]:v===3?[1]:[0,1,2];for(const f of need)if(!ids.some(x=>HM_FAM[f].includes(x))&&HM_FAM[f].some(hmOk))bad.push('famille '+f+' '+k);if(v===2&&ids.some(x=>['lg','gl'].includes(GR[x]))||v===3&&ids.some(x=>['ch','bk','sh','ar'].includes(GR[x])))bad.push('mauvaise moitié '+k);U.free=null}}
   go=sv;return{n,bad:bad.length,ex:bad.slice(0,3),miss:HMX.filter(x=>!seen.has(x))}});
 ok(tag+`2. ${r.n} séances (16 combinaisons de matériel, exclusions, niveaux, 4 séances) : jamais un exercice sans son appui, durée tenue, pousser/jambes/dos présents, rien d'exclu ni de trop dur`,r.n>20000&&!r.bad,JSON.stringify(r));
 const t=await E(p,()=>{S.p='M';Object.assign(D().pf,{lvl:'adv',no:[],back:false,hmg:['c','b','t','s']});const q=v=>{openHome(40);hmSet('v',v);const a=U.free.rows.map(x=>x.id);U.free=null;return a};return[0,2,3].map(q)});
 ok(tag+'2. Tout coché, avancé, 40 min : pompes pieds surélevés, dips sur chaise, rowing sous une table, curl au sac, fente bulgare, hip thrust sur le lit',['dcu','cdi','twr','bpc'].every(x=>t[0].includes(x)&&t[1].includes(x))&&['bss','htl','tlc'].every(x=>t[2].includes(x)),JSON.stringify(t));
 ok(tag+'2. Aucune erreur de page',!p.errs.length,p.errs.join());await p.ctx.close()}

// ===================================================================== 3. progression from one workout to the next
{const p=await open();await E(p,SETUP);await E(p,LOG);
 const r=await E(p,()=>{const o={},T=(k,pf,logs,v=0,hmg=['c','b','s'])=>{S.p='M';D().logs=[];Object.assign(D().pf,{lvl:'adv',no:[],back:false,noOverhead:false,...pf,hmg});logs.forEach((l,i)=>tMk(logs.length-i,'A',l[0],l[1]));openHome(40);hmSet('v',v);o[k]=U.free.rows.map(x=>x.id);U.free=null};
   T('first',{},[]);T('firstInt',{lvl:'int'},[]);T('up',{lvl:'int'},[[{pup:tSt(2,20)},{free:1,hm:1}]]);T('upNoGear',{lvl:'int'},[[{pup:tSt(2,20)},{free:1,hm:1}]],0,[]);T('stay',{lvl:'int'},[[{pup:[{w:0,r:20},{w:0,r:15}]},{free:1,hm:1}]]);T('one',{lvl:'int'},[[{pup:tSt(1,30)},{free:1,hm:1}]]);
   T('down',{},[[{dcu:tSt(2,4)},{free:1,hm:1}]]);T('top',{},[[{acu:tSt(2,10)},{free:1,hm:1}]]);T('gear',{},[[{dcu:tSt(2,12)},{free:1,hm:1}]],0,[]);T('beg',{lvl:'beg'},[[{kpu:tSt(2,12)},{free:1,hm:1}]]);T('excl',{lvl:'int',no:['dcu']},[[{pup:tSt(2,20)},{free:1,hm:1}]]);T('other',{lvl:'int'},[[{cpu:tSt(2,15),sls:tSt(2,15)},{free:1,hm:2}]]);T('back',{lvl:'int'},[[{pup:tSt(2,20)},{free:1,hm:1,back:1}]]);
   // a bag is a load: +1 kg once the top of the range is held, never beyond what was lifted
   S.p='M';D().logs=[];const e=['bpr',2,8,15,45,1,2.5,200];o.bag=[nextOf('bpr',tSt(2,15,12),e,0),nextOf('bpr',tSt(2,10,12),e,0),nextOf('bpr',tSt(2,15,0),e,0)].map(x=>[x.w,x.r,x.k].join());D().logs=[];delete D().pf.hmg;return o});
 ok(tag+'3. Première fois : avancé avec appui → pompes pieds surélevés et fente bulgare ; intermédiaire → pompes au sol',r.first.includes('dcu')&&r.first.includes('bss')&&r.firstInt.includes('pup'),JSON.stringify([r.first,r.firstInt]));
 ok(tag+'3. Toutes les séries en haut de la fourchette → variante au-dessus (pieds surélevés ; sans appui : archer) ; une série en dessous, ou une seule série faite → même variante',r.up.includes('dcu')&&r.upNoGear.includes('acu')&&r.stay.includes('pup')&&r.one.includes('pup'),JSON.stringify([r.up,r.upNoGear,r.stay,r.one]));
 ok(tag+'3. Toutes sous la fourchette → variante plus facile ; déjà au sommet → on y reste ; appui absent ce jour-là → la plus proche possible',r.down.includes('pup')&&r.top.includes('acu')&&r.gear.includes('pup')&&!r.gear.includes('dcu'),JSON.stringify([r.down,r.top,r.gear]));
 ok(tag+'3. Débutant : passe des genoux aux pompes, jamais plus haut que son niveau ; exercice exclu sauté ; séance 2 ou jour de gêne au dos sans effet sur la séance 1',r.beg.includes('pup')&&!r.beg.includes('dcu')&&r.excl.includes('acu')&&!r.excl.includes('dcu')&&r.other.includes('pup')&&r.other.includes('tsq')&&r.back.includes('pup'),JSON.stringify([r.beg,r.excl,r.other,r.back]));
 ok(tag+'3. Sac à dos : 12 kg tenus au maximum de reps → 13 kg ; dans la fourchette → même poids, 1 rep de plus ; sans poids noté → reps',r.bag[0]==='13,8,up'&&r.bag[1]==='12,11,keep'&&r.bag[2]==='0,16,topbw',JSON.stringify(r.bag));
 ok(tag+'3. Aucune erreur de page',!p.errs.length,p.errs.join());await p.ctx.close()}

// ===================================================================== 4. the journey, by hand, both languages and profiles, 320 px
for(const [lang,prof] of [['fr','M'],['en','F']]){const p=await open({lang,width:320}),fr=lang==='fr';await E(p,SETUP,lang);await E(p,([prof])=>{S.p=prof;Object.assign(D().pf,{lvl:'adv',back:false,no:[],w:70,noOverhead:false,flex:1,split:'ulu'});D().logs=[];D().cur=null;U.tab='today';go()},[prof]);
 const wd=()=>E(p,()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),d0=await E(p,()=>JSON.stringify([D().draw,D().pf.r0??null]));
 await p.locator('#homebtn').click();const a0=await E(p,()=>U.free.rows.map(x=>x.id));
 for(const g of ['c','b','t','s'])await p.locator(`[data-hmg="${g}"]`).click();const a1=await E(p,()=>({ids:U.free.rows.map(x=>x.id),pf:D().pf.hmg.join('')})),w1=await wd();
 await p.locator('[data-hmg="t"]').click();const a2=await E(p,()=>({ids:U.free.rows.map(x=>x.id),pf:JSON.parse(localStorage.getItem('duofit')).d[S.p].pf.hmg.join('')}));
 ok(tag+`4. ${lang} — « ${fr?'Autour de moi':'Around me'} » : cocher change les exercices, décocher la table retire le rowing dessous ; le choix est gardé ; rien ne dépasse à 320 px`,a1.pf==='cbts'&&a1.ids.includes('twr')&&!a0.includes('twr')&&!a2.ids.includes('twr')&&a2.pf==='cbs'&&w1,JSON.stringify([a0,a1,a2,w1]));
 // another version by hand; what needs something else is named, not offered
 const n0=await E(p,()=>U.free.rows.length);await p.locator('[data-hmx="0"]').click();const alt=await E(p,()=>({ok:[...document.querySelectorAll('[data-hmr]')].map(x=>x.dataset.hmr),all:[...document.querySelectorAll('[data-hmr]')].every(x=>hmOk(x.dataset.hmr)),cur:U.free.rows[0].id}));const w2=await wd();
 await p.locator('[data-hmr]').first().click();const a3=await E(p,()=>U.free.rows.map(x=>x.id));await p.locator(`button[onclick="freeEdit(1,'remove')"]`).click();const a4=await E(p,()=>U.free.rows.map(x=>x.id));
 ok(tag+`4. ${lang} — ⇄ : autre variante choisie à la main ; ✕ : exercice enlevé, les autres restent`,alt.ok.length>0&&alt.all&&w2&&a3[0]===alt.ok[0]&&a3.length===n0&&a4.length===n0-1&&!a4.includes(a3[1]),JSON.stringify([alt,a3,a4,w2]));
 const lk=await E(p,()=>{hmGearSet('c');hmGearSet('b');const i=U.free.rows.findIndex(x=>x.id==='pup'||x.id==='kpu');U.hmx=i;go();const b=document.querySelector('.hmalt')?.textContent||'';hmGearSet('c');hmGearSet('b');return b});
 ok(tag+`4. ${lang} — Sans chaise ni lit, les variantes qui en demandent sont citées, pas proposées`,lk.includes(fr?'Pompes pieds surélevés (':'Feet-up push-up ('),lk.slice(-200));
 // too easy, too hard
 await E(p,()=>{hmSet('v',2);hmSet('min',40);U.free.rows=[{id:'pup',n:3},{id:'pik',n:3},{id:'elb',n:2}];go()});await p.locator('#freeStart').click();await p.waitForTimeout(120);if(await E(p,()=>!!U.chk))await E(p,()=>start(U.chk,0));
 const f1=await E(p,()=>{setGuided(false);setv(0,0,'r','15');done(0,0);return document.querySelectorAll('.hmfit').length});
 await E(p,()=>{setv(0,1,'r','28');done(0,1);restCancel?.()}).catch(()=>{});const f2=await p.locator('.hmfit [data-hmf]').first().getAttribute('data-hmf');await p.locator('.hmfit [data-hmf]').first().click();
 const f3=await E(p,()=>({ids:cx().map((e,i)=>sid(i)+':'+cur().ex[i].map(s=>s.ok?s.r:'-').join('.')),r:cx().map(e=>e[4]+'/'+e[2]+'-'+e[3])}));
 ok(tag+`4. ${lang} — En séance : 15 reps, rien ; 28 reps sur 8–20 → « ${fr?'Trop facile':'Too easy'} », un toucher passe la série restante aux pieds surélevés, les 2 séries faites restent`,f1===0&&f2==='dcu'&&f3.ids[0]==='pup:15.28'&&f3.ids[1]==='dcu:-'&&f3.r[1]==='45/6-15',JSON.stringify([f1,f2,f3]));
 const f4=await E(p,()=>{const i=cx().findIndex((e,k)=>sid(k)==='pik');setv(i,0,'r','3');done(i,0);const t0=document.querySelector('.hmfit')?.textContent||'';setGuided(true);U.gi=i;go();const g=!!document.querySelector('.gd .hmfit');setGuided(false);return{t0,g}});
 ok(tag+`4. ${lang} — Sous la fourchette : « ${fr?'Trop dur':'Too hard'} » dit, dans la liste comme en mode guidé`,f4.t0.includes(fr?'Trop dur':'Too hard')&&f4.g,JSON.stringify(f4));
 await p.reload();await p.waitForFunction(()=>typeof go==='function');const f5=await E(p,()=>{const n=cx().length,i=n-1,id=sid(i);removeEx(i);return{hm:cur()?.hm,n,after:cx().length,gone:!cx().some((_,k)=>sid(k)===id)}});
 ok(tag+`4. ${lang} — Un rechargement garde la séance ; un exercice pas commencé se retire`,f5.hm===3&&f5.after===f5.n-1&&f5.gone,JSON.stringify(f5));
 const d1=await E(p,()=>{D().cur=null;save();return JSON.stringify([D().draw,D().pf.r0??null])});ok(tag+`4. ${lang} — Tirages du programme inchangés par tout ce parcours ; aucune erreur`,d0===d1&&!p.errs.length,[d0,d1,p.errs].join(' ').slice(0,300));await p.ctx.close()}

// ===================================================================== 5. the week: added unless counted
for(const [lang,prof] of [['fr','M'],['en','F']]){const p=await open({lang,width:390}),fr=lang==='fr';await E(p,SETUP,lang);await E(p,LOG);
 await E(p,prof=>{S.p=prof;const d=D();Object.assign(d.pf,{lvl:'adv',back:false,no:[],flex:1,split:'ulu'});d.wf={};d.wf[wkIso(Date.now())]=3;d.logs=[];d.cur=null;U.tab='today';go()},prof);
 const run=async cnt=>{await p.locator('#homebtn').click();if(cnt)await p.locator('#hmcnt').click();const e=await E(p,()=>({v:U.free.hm.v,x:document.getElementById('hmcntx').textContent,cmp:document.querySelectorAll('[data-cmp]').length,nx:hmNext()}));await p.locator('#freeStart').click();await p.waitForTimeout(100);
   await E(p,()=>{cx().forEach((e,i)=>cur().ex[i].forEach((_,j)=>{setv(i,j,'r',String(e[2]+1));done(i,j)}));fin()});await accept(p);return e};
 const wkp=()=>E(p,()=>{const q=wkPlan();return{done:q.done.length,extra:q.extra,plan:q.plan.slice().sort().join(),avail:q.avail,days:q.days.filter(x=>x.ls.length).length}});
 const w0=await wkp(),e1=await run(false),l1=await E(p,()=>({hc:D().logs.at(-1).hc??null,box:document.querySelector('.hmcb')?.textContent||''})),w1=await wkp();
 ok(tag+`5. ${lang} — Par défaut la séance Chambre s'ajoute : les 3 séances restent prévues, aucun jour perdu, le jour est coché, « 1 en plus »`,e1.cmp===0&&l1.hc===null&&w1.done===0&&w1.extra===1&&w1.plan===w0.plan&&w1.avail===w0.avail&&w1.days===1,JSON.stringify([w0,w1,e1,l1]));
 // afterwards: counted from the summary, then not any more from the history
 await p.locator('.hmcb button').click();const w2=await wkp(),b2=await E(p,()=>document.querySelector('.hmcb').textContent);await E(p,()=>{U.sum=null;U.tab='hist';go()});await p.locator('.hmcb button').first().click();const w3=await wkp();
 const lbl=await E(p,plan=>{const l=D().logs.at(-1),w=hmCovers(l);return{w,inPlan:plan.split(',').includes(w)}},w1.plan);
 ok(tag+`5. ${lang} — Comptée après coup depuis le résumé : la séance annoncée disparaît du reste ; décomptée depuis l'historique : retour à 3`,w2.done===1&&w2.extra===0&&w2.plan.split(',').length===2&&lbl.inPlan&&!w2.plan.split(',').includes(lbl.w)&&b2.length>10&&w3.done===0&&w3.plan===w0.plan,JSON.stringify([w2,w3,lbl,b2]));
 // counted before: same half of the body as the next planned workout, sets compared, the label tells the truth
 await E(p,()=>{D().logs=[];U.tab='today';U.sum=null;save();go()});const e4=await run(true),w4=await wkp(),l4=await E(p,()=>({hc:D().logs.at(-1).hc,hm:D().logs.at(-1).hm,w:hmCovers(D().logs.at(-1)),nm:Object.fromEntries(Object.keys(prog()).map(w=>[w,wl(w)+' '+prog()[w].n[li()]]))}));
 ok(tag+`5. ${lang} — « ${fr?'Compter comme ma séance prévue':'Count as my planned workout'} » : la moitié du corps de la prochaine séance, séries comparées muscle par muscle, une séance de moins à faire, celle annoncée`,l4.hc===1&&l4.hm===e4.v+1&&e4.v>=2&&e4.cmp>=3&&w4.done===1&&w4.plan.split(',').length===2&&!w4.plan.split(',').includes(l4.w)&&e4.x.includes(l4.nm[l4.w]),JSON.stringify([e4,w4,l4.w]));
 // every count, against the rule: any mix of gym, counted, added
 const m=await E(p,()=>{const bad=[];let n=0;const T=[null,'U','L','V','add','cnt2','cnt3'];const sv=Date.now;for(let day=0;day<7;day++)for(const a of T)for(const b of T)for(const wn of [2,3,4]){const base=new Date(2026,11,21+day,18).getTime();Date.now=()=>base;D().logs=[];D().wf={'2026-12-21':wn};
     [a,b].forEach((x,i)=>{if(!x||i>day)return;const g=['U','L','V'].includes(x);tMk(i,g?x:'A',g?{[prog()[x].ex[0][0]]:tSt(3,10,20)}:x==='cnt3'?{bss:tSt(2,9),slb:tSt(2,9)}:{pup:tSt(2,9),elb:tSt(2,9)},g?{}:{free:1,hm:x==='cnt3'?4:3,...(x==='add'?{}:{hc:1})})});
     const q=wkPlan(),gym=D().logs.filter(l=>!l.hm||l.hc===1),all=D().logs.slice();n++;D().logs=gym;const r=wkPlan();D().logs=all;if(q.done.length!==gym.length||q.plan.length!==r.plan.length||q.avail!==r.avail||q.nEff!==r.nEff||!(q.covered instanceof Set)||[...q.covered].sort().join()!==[...r.covered].sort().join()||q.extra!==all.length-gym.length)bad.push([day,a,b,wn].join());
     {const by=coverOf(q.tpl,q.done),own=gym.filter(l=>!l.hm).map(l=>by.get(l)).filter(Boolean),lb=all.filter(l=>l.hm&&l.hc).map(l=>hmCovers(l)),got=[...own,...lb.filter(Boolean)].sort().join(),lost=[...gym].filter(l=>!by.get(l)&&!(q.tpl.includes(l.wk)&&!l.hm)&&q.tpl.some(w=>!q.covered.has(w)&&wkGroups(w).some(g=>logGroups(l).includes(g))));if(got!==[...q.covered].sort().join()||new Set(got.split(',')).size!==got.split(',').length||lost.length)bad.push('libellés '+[day,a,b,wn,got,[...q.covered],lost.length].join())}}Date.now=sv;D().logs=[];return{n,bad}});
 ok(tag+`5. ${lang} — ${m.n} semaines mélangées : une séance ajoutée ne change ni le nombre fait, ni celles qui restent, ni les jours libres ; la séance annoncée comme remplacée l'est vraiment`,m.n>900&&!m.bad.length,m.bad.slice(0,4).join(' / '));
 // B1 (Astra, 27/12): several counted workouts, one planned workout each — label, week and history agree; any number planned, other dates
 const b1=await E(p,()=>{const bad=[];let n=0;const sv=Date.now,ws=wk(new Date(2026,11,21,10).getTime());const T=[['pup','elb'],['bss','slb'],['pup','tsq','elb']];Date.now=()=>ws+5*864e5+36e6;
   for(const flex of [1,0])for(const wn of [1,2,3,4])for(const past of [0,1])for(let m=1;m<4;m++)for(let c=0;c<3**m;c++){D().pf.flex=flex;D().sched=flex?{}:{1:'U',3:'L',5:'V'};const w0=past?ws-7*864e5:ws;D().wf={[wkIso(w0)]:wn};D().logs=[];
     for(let i=0,x=c;i<m;i++,x=Math.floor(x/3)){const l=tMk(0,'A',Object.fromEntries(T[x%3].map(id=>[id,tSt(2,9)])),{free:1,hm:x%3===1?4:x%3===2?1:3,hc:1});l.date=w0+i*864e5+36e6+i}
     const tpl=flex?(past?freqT()[wn]:wkPlan().tpl):['U','L','V'],cov=[...coverW(tpl,D().logs)].sort().join(),lb=D().logs.map(l=>hmCovers(l)),k=lb.filter(Boolean).sort().join();n++;if(k!==cov)bad.push([flex,wn,past,c,lb,cov].join('/'))}
   // the preview tells what will be taken once saved
   D().pf.flex=1;D().sched={};D().wf={[wkIso(ws)]:3};D().logs=[];const pv=[];for(let i=0;i<3;i++){const f=hmFake([{id:'pup'},{id:'elb'}]);f.date=ws+i*864e5+36e6;f.hm=3;const a=hmCovers(f);const l={...f,wk:'A',ex:{pup:tSt(2,9),elb:tSt(2,9)}};D().logs.push(l);pv.push([a,hmCovers(l)].join())}
   Date.now=sv;D().logs=[];D().wf={};D().wf[wkIso(Date.now())]=3;return{n,bad,pv}});
 ok(tag+`5. ${lang} — B1 : ${b1.n} semaines de 1 à 3 séances comptées (planning libre ou jours fixes, 1 à 4 séances prévues, cette semaine ou la précédente) : un libellé différent par séance, exactement ceux que la semaine retire ; l'aperçu dit la même chose qu'après`,b1.n===624&&!b1.bad.length&&b1.pv.every(x=>x.split(',')[0]===x.split(',')[1])&&new Set(b1.pv.map(x=>x.split(',')[0])).size===3,JSON.stringify([b1.n,b1.bad.slice(0,3),b1.pv]));
 // fixed days
 const fx=await E(p,()=>{D().pf.flex=0;D().sched={1:'U',3:'L',5:'V'};const ws=wk(Date.now());D().logs=[];const mk2=(t,ex,x)=>{const l={pr:[],date:t,wk:'A',dur:30,ex,note:'',...workoutTotals(ex),tg:{},nx:{},...x};D().logs.push(l)};mk2(ws-6*864e5+36e6,{idp:tSt(3,10,20)},{wk:'U'});mk2(ws-3*864e5+36e6,{tsq:tSt(2,9),pup:tSt(2,9)},{free:1,hm:1});const a=fixMissed();D().logs[1].hc=1;const b=fixMissed();D().logs=[];D().sched={};D().pf.flex=1;return{a,b}});
 ok(tag+`5. ${lang} — Jours fixes : la séance manquée reste proposée si la Chambre n'est qu'ajoutée ; plus si elle est comptée`,fx.a==='L'&&fx.b!=='L',JSON.stringify(fx));
 ok(tag+`5. ${lang} — Aucune erreur de page`,!p.errs.length,p.errs.join());await p.ctx.close()}

// ===================================================================== 6. followed in Progress
for(const lang of ['fr','en']){const p=await open({lang,width:320}),fr=lang==='fr';await E(p,SETUP,lang);await E(p,LOG);
 const none=await E(p,()=>{U.tab='prg';go();return!!document.getElementById('hmprog')});
 const r=await E(p,()=>{tMk(30,'A',{pup:[{w:0,r:12},{w:0,r:10}],bpc:tSt(2,12,8)},{free:1,hm:3});tMk(20,'A',{pup:[{w:0,r:20},{w:0,r:20}],scu:tSt(2,8)},{free:1,hm:3});tMk(5,'A',{dcu:[{w:0,r:11},{w:0,r:9}],bpc:tSt(2,10,10),tlc:tSt(2,8)},{free:1,hm:3});tMk(0,'A',{bpc:tSt(2,11,10),scu:tSt(2,9),gdi:tSt(2,12)},{free:1,hm:3});
   U.per=0;U.tab='prg';go();const q=s=>[...document.querySelectorAll(s)],rec=Object.fromEntries(q('[data-hmrec]').map(x=>[x.dataset.hmrec,[...x.children].slice(1).map(y=>y.textContent)]));const lad=[...document.querySelector('[data-lad=pup]').querySelectorAll('.hmst')].map(x=>x.className+'|'+x.textContent);
   const sel=id=>{U.hmp=id;go();const c=document.querySelector('#hmprog .ch');return c?CH[+c.dataset.i].hp.map(x=>x.tip.replace(/<[^>]+>/g,' ')):[]};const cp=sel('pup'),cb=sel('bpc');
   const wf=[...document.querySelectorAll('.wfr')].map(x=>x.getAttribute('aria-label')),str=[...document.querySelectorAll('#strength-exercise option')].map(x=>x.value);
   return{rec,lad,cp,cb,wf,str,w:document.documentElement.scrollWidth<=document.documentElement.clientWidth}});
 ok(tag+`6. ${lang} — Progrès, carte « ${fr?'Sans matériel':'No equipment'} » : absente sans séance ; records en reps (et kg du sac), début et meilleur`,!none&&/12/.test(r.rec.pup[0])&&/20/.test(r.rec.pup[1])&&/8 kg/.test(r.rec.bpc[0])&&/10 kg × 11/.test(r.rec.bpc[1])&&!!r.rec.tlc&&r.w,JSON.stringify(r.rec)+r.w);
 ok(tag+`6. ${lang} — Échelle des pompes : genoux et sol passés, pieds surélevés atteints, archer à venir`,r.lad.length===4&&r.lad[0].startsWith('hmst ok')&&r.lad[1].startsWith('hmst ok')&&/20/.test(r.lad[1])&&r.lad[2].startsWith('hmst on')&&/11/.test(r.lad[2])&&r.lad[3].startsWith('hmst|'),JSON.stringify(r.lad));
 ok(tag+`6. ${lang} — Courbes : pompes 12 → 20 reps ; curl au sac en 1RM estimé ; le sac apparaît aussi dans « Force »`,r.cp.length===2&&/12/.test(r.cp[0])&&/20/.test(r.cp[1])&&r.cb.length===3&&r.cb.every(x=>x.includes('kg'))&&r.str.includes('bpc')&&!r.str.includes('pup'),JSON.stringify([r.cp,r.cb,r.str]));
 const bi=r.wf.find(x=>x.startsWith('Biceps')),tr=r.wf.find(x=>x.startsWith('Triceps'));
 ok(tag+`6. ${lang} — « ${fr?'Cette semaine':'This week'} » : curls comptés en biceps (4), dips en triceps (2)`,/· 4 \//.test(bi)&&/· 2 \//.test(tr),bi+' | '+tr);
 ok(tag+`6. ${lang} — Aucune erreur de page`,!p.errs.length,p.errs.join());await p.ctx.close()}

// ===================================================================== 7. sentences, drawings, load checks, back to 27a
{const p=await open();await E(p,SETUP);
 const r=await E(p,NEW=>{const o=[];for(const id of NEW){const e=E[id];if(!e||e.length!==11||e.slice(0,4).some(x=>!x)||!GR[id]||!XR[id]||!TEMPO[id]||!MZ[id]||!isBW(id)||e[10].some(x=>!E[x]))o.push('fiche '+id);const said=[6,7].map(k=>[...e[k].split(/Harder|Plus dur/)[0].matchAll(/(\d+) s\b/g)].reduce((a,m)=>a+ +m[1],0));if(said.some(x=>x>TEMPO[id]))o.push('tempo '+id);
     for(let i=0;i<=20;i++){const s=motionArt(id,i/20);if(/NaN|undefined|Infinity/.test(s)||s.length<500){o.push('dessin '+id+' '+i);break}}}
   for(const k of ['M','F'])for(const [w,s] of Object.entries(SL[k]))for(const [pt] of s)if((PAT[pt]||[]).concat(PATF[pt]||[]).some(x=>NEW.includes(x)))o.push('tirable '+w);
   const lg=S.lg;S.lg='fr';const F=['hmGt','hmGx','hmAdd','hmAddS','hmCntOn','hmCntOff','hmCntNo','hmAlt','hmTake','hmNeedL','hmEasy','hmHard','hmMax','hmBagUp','hmPT','hmPX','hmPC','hmPB'],a=F.map(x=>t(x));S.lg='en';const b=F.map(x=>t(x));S.lg=lg;F.forEach((x,i)=>{if(!a[i]||!b[i]||a[i]===b[i]||a[i]===x)o.push('texte '+x)});return o},NEW);
 ok(tag+'7. Les 13 exercices : fiche, muscles, fourchette, tempo ≥ consigne, dessin sans défaut, jamais tirables dans le programme ; textes FR et EN',!r.length,r.join());
 await E(p,()=>{const d=D(),x={pup:[{w:0,r:12}]},lg=(n,y)=>({pr:[],date:Date.now()-n*864e5,wk:'A',dur:25,ex:x,note:'',...workoutTotals(x),tg:{},...y});d.logs=[lg(6,{free:1,hm:4,hc:1}),lg(5,{free:1,hm:1,hc:2}),lg(4,{hc:1}),lg(3,{free:1,hm:9,hc:1}),lg(2,{free:1,hm:2,hc:1})];d.pf.hmg=['s','x','c','c',3];S.d.F.pf.hmg='chaise';save()});
 await p.reload();await p.waitForFunction(()=>typeof go==='function');const l=await E(p,()=>({l:D().logs.map(x=>(x.hm??'')+':'+(x.hc??'')).join(),g:D().pf.hmg.join(''),f:S.d.F.pf.hmg??null}));
 ok(tag+'7. Au chargement : marques et matériel valides gardés, le reste retiré, séances gardées',l.l==='4:1,1:,:,:,2:1'&&l.g==='cs'&&l.f===null,JSON.stringify(l));
 // same exercises as 27a: the data go there and come back whole
 // B2 (Astra, 27/12): the four workouts, added and counted, finished — through 27a, changed and saved there, and back
 const EXS={1:['pup','tsq','elb'],2:['cpu','sls','prn'],3:['pup','elb'],4:['tsq','slb']};
 const look=()=>({l:D().logs.map(x=>[x.hm??'',x.hc??'',x.mode??'',x.hk??'',Object.entries(x.ex).map(([k,q])=>k+q.map(z=>z.r)).join('+'),x.note].join(':')),w:wkPlan().done.length,e:wkPlan().extra,p:wkPlan().plan.join(),lb:D().logs.filter(x=>x.hc).map(x=>hmCovers(x)).join(),g:D().pf.hmg?.join('')});
 const a0=await E(p,EXS=>{const d=D();d.pf.flex=1;d.pf.split='ulu';d.pf.hmg=['c','s'];d.wf={[wkIso(Date.now())]:3};d.logs=[];let i=0;const ws=wk(Date.now());for(const hm of [1,2,3,4])for(const hc of [0,1]){const x=Object.fromEntries(EXS[hm].map(id=>[id,[{w:0,r:10+i}]]));d.logs.push({pr:[],date:ws+36e5*(++i),wk:'A',dur:20,ex:x,note:'n'+i,...workoutTotals(x),tg:{},nx:{},free:1,hm,...(hc?{hc:1}:{}),mode:'fix'})}save();return 0},EXS);
 const l0=await E(p,look);serve='27a';await p.reload();await p.waitForFunction(()=>typeof go==='function');const o1=await E(p,()=>{const r={VER,n:D().logs.length,hm:D().logs.map(x=>x.hm).join('')};D().pf.age=31;save();return r});
 // edited there too: a note of an upper workout corrected in 27a's own history screen
 await E(p,()=>{U.tab='hist';U.ed=4;go();document.getElementById('edn').value='corrigée en 27a';sved()});serve=null;await p.reload();await p.waitForFunction(()=>typeof go==='function');const l1=await E(p,look);const want=JSON.parse(JSON.stringify(l0));want.l[4]=want.l[4].replace(/:n5$/,':corrigée en 27a');
 ok(tag+'7. B2 — Terminées, 4 séances × ajoutée/comptée, sans nouvel exercice : par v2026-12-27a (réglage changé, note corrigée, enregistrée) et retour : type, choix, reps, notes, semaine et libellés identiques',o1.VER==='2026-12-27a'&&o1.n===8&&o1.hm==='11221122'&&l0.l.length===8&&JSON.stringify(l1)===JSON.stringify(want),JSON.stringify([o1,l0,l1]));
 const cu=[];for(const hm of [1,2,3,4])for(const hc of [0,1])for(const end of ['27a','27b']){await E(p,([hm,hc,ids])=>{const d=D();d.logs=[];d.cur=null;d.pf.hmg=[];openHome(25);hmSet('v',hm-1);U.free.hm.cnt=hc;U.free.rows=ids.map(id=>({id,n:2}));start(freePlan().wk,0);setv(0,0,'r','11');done(0,0);save()},[hm,hc,EXS[hm]]);
   serve='27a';await p.reload();await p.waitForFunction(()=>typeof go==='function');const m=await E(p,()=>{setv(0,1,'r','12');done(0,1);save();return[VER,!!cur()].join()});if(end==='27a'){await E(p,()=>fin());await accept(p)}
   serve=null;await p.reload();await p.waitForFunction(()=>typeof go==='function');if(end==='27b'){const c=await E(p,()=>[cur()?.hm,cur()?.hc??0,cur()?.mode].join());if(c!==[hm,hc,'fix'].join())cu.push('en cours '+[hm,hc,c]);await E(p,()=>fin());await accept(p)}
   const r=await E(p,()=>{const l=D().logs[0];return[D().logs.length,l?.hm,l?.hc??0,l?.mode,Object.values(l?.ex||{})[0]?.map(q=>q.r).join('.'),wkPlan().done.length].join()});if(m!=='2026-12-27a,true'||r!==[1,hm,hc,'fix','11.12',hc].join())cu.push([hm,hc,end,m,r].join('/'))}
 ok(tag+'7. B2 — En cours, 4 séances × ajoutée/comptée : commencée ici, continuée en 27a, terminée en 27a ou ici : type, choix, séries et semaine gardés (16 parcours)',!cu.length,cu.join(' | '));
 const bkp=await E(p,()=>{const x={pup:[{w:0,r:9}]};D().logs=[{pr:[],date:Date.now(),wk:'A',dur:20,ex:x,note:'',...workoutTotals(x),tg:{},free:1,hm:4,hc:1}];save();const raw=backupText(),b=readState(raw),mem=D().logs[0];return{raw:JSON.parse(raw).d.M.logs[0].hm,b:[b.d.M.logs[0].hm,b.d.M.logs[0].hc].join(),mem:mem.hm,hk:'hk' in mem,same:raw===backupText()}});
 ok(tag+'7. B2 — Copie de sauvegarde : écrite sous la forme connue de 27a, relue avec le vrai type ; la mémoire ne change pas',bkp.raw===2&&bkp.b==='4,1'&&bkp.mem===4&&!bkp.hk&&bkp.same,JSON.stringify(bkp));
 await E(p,()=>{const x={dcu:[{w:0,r:12}]};D().logs.push({pr:[],date:Date.now(),wk:'A',dur:25,ex:x,note:'',...workoutTotals(x),tg:{},free:1,hm:1});save()});const raw=await E(p,()=>localStorage.getItem('duofit'));serve='27a';await p.reload();await p.waitForTimeout(800);const q=await E(p,()=>({ill:/illisible|could not be read/i.test(document.body.innerText),raw:localStorage.getItem('duofit')}));
 ok(tag+'7. Avec un nouvel exercice : 27a le signale et ne modifie rien (limite annoncée)',q.ill&&q.raw===raw,JSON.stringify(q.ill));serve=null;
 ok(tag+'7. Aucune erreur de page',!p.errs.length,p.errs.join());await p.ctx.close()}

// ===================================================================== 8. the bag: back days, light bag, and unfinished exercises
{const p=await open();await E(p,SETUP);await E(p,LOG);
 // B3 (Astra, 27/12): both bag exercises, both levels — start, during the workout, added, started again; a body-weight exercise keeps its 0
 const r=await E(p,()=>{const o=[];const F={0:1,1:.9,2:.8};D().pf.hmg=['c','s'];for(const id of ['bpr','bpc'])for(const lv of [1,2]){const H=()=>{D().logs=[];D().cur=null;tMk(1,'A',{[id]:tSt(2,10,12),pup:tSt(2,10)},{free:1,hm:3,nx:{[id]:{w:12,r:11,k:'keep',n:2,lo:8,hi:15}}})},want=lv===2?9:10,go1=(rows,back)=>{openHome(40);U.free.hm.kg=null;U.free.rows=rows.map(x=>({id:x,n:2}));start(freePlan().wk,back)},at=()=>cx().findIndex((_,i)=>sid(i)===id),w=()=>cur().ex[at()].map(s=>s.w).join();
     const k=id+lv;H();go1([id,'pup'],lv);if(w()!==[want,want].join())o.push('départ '+k+' '+w());if(cur().ex[cx().findIndex((_,i)=>sid(i)==='pup')].some(s=>s.w!==0))o.push('pompes '+k);
     H();go1([id,'pup'],0);const b0=w();applyBack(lv);if(b0!=='12,12'||w()!==[want,want].join())o.push('pendant '+k+' '+b0+' '+w());
     H();go1([id,'pup'],0);setv(at(),0,'w','14');applyBack(lv);if(w()!=='14,'+want)o.push('poids tapé gardé '+k+' '+w());
     H();go1(['pup'],lv);addEx(id);if(w()!==[want,want].join())o.push('ajout '+k+' '+w());
     H();go1([id,'pup'],lv);const e=cx()[at()];if(startW(id,e,cur().wk,cur().back)!==want)o.push('recommencer '+k)}
   // the next normal workout after a back day, and after a long pause: from the last normal load
   D().cur=null;D().logs=[];tMk(9,'A',{bpr:tSt(2,10,12)},{free:1,hm:3});tMk(2,'A',{bpr:tSt(2,10,9)},{free:1,hm:3,back:2});const e=['bpr',2,8,15,45,1,1,200];o.ret=startW('bpr',e,'A',0);D().logs=[];tMk(40,'A',{bpr:tSt(2,10,12)},{free:1,hm:3});o.pause=startW('bpr',e,'A',0);const x=['pup',2,8,20,45,1,0,200];D().logs=[];tMk(40,'A',{pup:tSt(2,10)},{free:1,hm:1});o.pup=startW('pup',x,'A',0);return{bad:[...o],ret:o.ret,pause:o.pause,pup:o.pup}});
 ok(tag+'8. B3 — Sac de 12 kg, rowing et curl, gêne (10 kg) et douleur (9 kg) : au départ, en cours de séance, à l\'ajout, en recommençant ; un poids déjà tapé reste ; les pompes restent sans poids',!r.bad.length,r.bad.join(' / '));
 ok(tag+'8. B3 — Séance normale après un jour de gêne : 12 kg repris ; après 40 jours d\'arrêt : 10 kg ; pompes : aucun poids inventé',r.ret===12&&r.pause===10&&r.pup===0,JSON.stringify(r));
 // B4 (Astra, 27/12)
 const q=await E(p,()=>{const o={};const T=(k,sets,tg,x={})=>{S.p='M';D().cur=null;D().logs=[];Object.assign(D().pf,{lvl:'int',no:[],back:false,hmg:['c']});tMk(1,'A',{pup:sets},{free:1,hm:1,...(tg?{tg:{pup:tg}}:{}),...x});o[k]=hmRung('pup',0)};const s=(n,r,x={})=>Array.from({length:n},()=>({w:0,r,...x}));
   T('2/4',s(2,20),[4,8,20,1]);T('3/4',s(3,20),[4,8,20,1]);T('2/3',s(2,20),[3,8,20,1]);T('4/4',s(4,20),[4,8,20,1]);T('2/2',s(2,20),[2,8,20,1]);T('1/2',s(1,30),[2,8,20,1]);T('2/4+2 bonus',[...s(2,20),...s(2,20,{add:1})],[4,8,20,1]);T('2/2+bonus faible',[...s(2,20),...s(1,5,{add:1})],[2,8,20,1]);T('fourchette du jour',s(2,15),[2,5,12,1]);T('sans prévu',s(2,20));T('sans prévu, partielle',s(2,20),null,{nx:{pup:{w:0,r:20,k:'partial'}}});T('sans prévu, 1',s(1,20));
   // for real: four sets planned, two done, finished
   return o});
 const up=['4/4','2/2','2/2+bonus faible','fourchette du jour','sans prévu'];ok(tag+'8. B4 — Variante au-dessus seulement si toutes les séries prévues sont faites en haut de la fourchette : 2/4, 3/4, 2/3, 1/2 et séries bonus ne suffisent pas',Object.entries(q).every(([k,v])=>v===(up.includes(k)?'dcu':'pup')),JSON.stringify(q));
 const j=[];for(const n of [2,4]){await E(p,()=>{D().logs=[];D().cur=null;U.sum=null;D().pf.hmg=['c'];D().pf.lvl='int';openHome(40);U.free.rows=[{id:'pup',n:4},{id:'elb',n:2}];start(freePlan().wk,0);setGuided(false)});await E(p,n=>{for(let k=0;k<n;k++){setv(0,k,'r','20');done(0,k)}setv(1,0,'r','12');done(1,0);fin()},n);await accept(p);j.push(await E(p,()=>{const l=D().logs.at(-1);U.sum=null;openHome(40);hmSet('v',l.hm-1);const r=U.free.rows[0].id;U.free=null;return[l.ex.pup.length,l.tg.pup[0],l.nx.pup.k,r].join()}))}
 ok(tag+'8. B4 — Parcours réel : 2 séries sur 4 puis Terminer → pompes au sol la fois suivante ; 4 sur 4 → pieds surélevés',j[0]==='2,4,partial,pup'&&j[1]==='4,4,topbw,dcu',j.join(' | '));
 // the bag of the day (Anthony, 27/12): any weight; a lighter one today neither blocks nor lowers the reference
 await E(p,()=>{D().cur=null;D().logs=[];U.sum=null;D().pf.hmg=['s'];D().pf.lvl='adv';tMk(3,'A',{bpr:tSt(2,15,12),bpc:tSt(2,10,12)},{free:1,hm:3,tg:{bpr:[2,8,15,1],bpc:[2,8,15,1]}});U.tab='today';go()});
 await p.locator('#homebtn').click();const k0=await p.locator('#hmkg').inputValue();await p.locator('#hmkg').fill('abc');const inv=await p.locator('#hmkg').getAttribute('aria-invalid');await p.locator('#hmkg').fill('5,5');await p.locator('[data-hmv="2"]').click();const k1=await p.locator('#hmkg').inputValue();
 await E(p,()=>{begin(freePlan().wk);setGuided(false)});const c1=await E(p,()=>{const i=cx().findIndex((_,k)=>sid(k)==='bpr');return{i,w:cur().ex[i].map(s=>s.w).join(),t:sug('bpr',cx()[i],cur().wk).t,add:(()=>{const n=cx().length;if(cx().some((_,k)=>sid(k)==='bpc'))return 5.5;addEx('bpc');return cur().ex[n][0].w})()}});
 await E(p,i=>{cur().ex[i].forEach((_,k)=>{setv(i,k,'r','26');done(i,k)});const k=cx().findIndex((_,k)=>sid(k)==='bpc');cur().ex[k].forEach((_,j)=>{setv(k,j,'w','4');setv(k,j,'r','20');done(k,j)});fin()},c1.i);await accept(p);
 const c2=await E(p,()=>{const l=D().logs.at(-1);U.sum=null;U.tab='today';openHome(40);const kg=U.free.hm.kg;U.free.hm.kg=null;const e=['bpr',2,8,15,45,1,1,200],free=sug('bpr',e,'A').w;U.free.hm.kg=20;const more=sug('bpr',e,'A').w;U.free.hm.kg=5.5;const same=sug('bpr',e,'A').w;U.free=null;U.per=0;U.tab='prg';go();return{b:l.ex.bpr.map(s=>s.w+'x'+s.r).join(),c:l.ex.bpc.map(s=>s.w+'x'+s.r).join(),kg,free,more,same,rec:document.querySelector('[data-hmrec=bpr]')?.textContent}});
 ok(tag+'8. Sac du jour — « 5,5 kg au maximum » : proposé 5,5 kg au lieu de 13, texte adapté, exercice ajouté aussi ; saisie invalide signalée ; vide au départ',k0===''&&inv==='true'&&k1==='5,5'&&c1.w.split(',').every(x=>x==='5.5')&&/5,5 kg/.test(c1.t)&&c1.add===5.5,JSON.stringify([k0,inv,k1,c1]));
 ok(tag+'8. Sac du jour — Séances légères enregistrées telles quelles (autre poids tapé compris) ; dès qu\'un sac plus lourd est possible, l\'appli repart de 12 kg tenus, pas de 5,5 ; le maximum est reproposé',c2.b==='5.5x26,5.5x26'&&c2.c.startsWith('4x20')&&c2.kg===5.5&&c2.free===13&&c2.more===13&&c2.same===5.5&&/12 kg/.test(c2.rec),JSON.stringify(c2));
 // C1 (Astra, 27/12): a text that is not a weight never lifts the limit — real field, real button, other settings, other tab, back check
 for(const lang of ['fr','en']){const fr=lang==='fr';await E(p,lang=>{S.lg=lang;D().cur=null;D().logs=[];U.sum=null;U.free=null;Object.assign(D().pf,{lvl:'adv',back:false,hmg:['s']});tMk(1,'A',{bpr:tSt(2,15,12)},{free:1,hm:1,tg:{bpr:[2,8,15,1]}});U.tab='today';go()},lang);
  const F=p.locator('#hmkg'),st=()=>E(p,()=>({on:!!cur(),chk:U.chk??null,kg:U.free?.hm?.kg??null,v:document.getElementById('hmkg')?.value,inv:document.getElementById('hmkg')?.getAttribute('aria-invalid'),msg:!!document.getElementById('hmkge')&&!document.getElementById('hmkge').hidden})),bad=[];
  await p.locator('#homebtn').click();for(const x of ['abc','4 kgs','-4','0','101','4 5','4kg/2']){await F.fill('4');await F.fill(x);await p.locator('#freeStart').click();const r=await st();if(r.on||r.kg!==null||r.inv!=='true'||!r.msg||r.v!==x)bad.push(x+JSON.stringify(r))}
  const foc=await E(p,()=>document.activeElement?.id);await p.locator('[data-hmm="40"]').click();const r1=await st();await E(p,()=>{U.tab='prg';go();U.tab='today';go()});const r2=await st();await p.locator('#freeStart').click();const r3=await st();
  await E(p,()=>{D().pf.back=true;go()});await p.locator('#freeStart').click();const r4=await st();await E(p,()=>{D().pf.back=false;go()});
  await p.locator('[data-hmg="s"]').click();const off=await E(p,()=>[hmKgBad(),U.free.rows.some(x=>BAG.has(x.id))].join());await p.locator('[data-hmg="s"]').click();const r5=await st();
  ok(tag+`8. C1 (${lang}) — Plafond illisible (7 saisies après « 4 ») : Commencer refusé, message, texte gardé ; toujours refusé après changement de durée, d'onglet, avec le contrôle du dos ; sans le sac, plus d'erreur`,!bad.length&&foc==='hmkg'&&[r1,r2,r3,r4,r5].every(r=>!r.on&&r.chk===null&&r.v==='4kg/2'&&r.inv==='true'&&r.msg)&&off==='false,false',JSON.stringify([bad,foc,r1,r2,r3,r4,r5,off]));
  const w=[];for(const [x,cap,max] of [['4 kg',4,4],['5,5KG',5.5,5.5],[' 4 ',4,4],['',null,13]]){await F.fill('abc');await F.fill(x);const m=await st();await p.locator('#freeStart').click();const g=await E(p,()=>{const i=cx().findIndex((_,k)=>sid(k)==='bpr'),r=[cur().ex[i][0].w,cur().cq?.bpr??null];D().cur=null;U.tab='today';openHome(25);return r});if(m.msg||m.inv!=='false'||m.kg!==cap||g[0]!==max||g[1]!==cap)w.push(x+JSON.stringify([m,g]))}
  await p.locator('#hmkg').fill('abc');await E(p,()=>{D().cur=null;save()});await p.reload();await p.waitForFunction(()=>typeof go==='function');await E(p,LOG);await p.locator('#homebtn').click();const r6=await st();
  ok(tag+`8. C1 (${lang}) — « 4 kg », « 5,5KG » lus 4 et 5,5 ; champ vidé exprès : aucune limite (13 kg) ; page rechargée : champ vide, sans erreur cachée`,!w.length&&r6.v===''&&r6.inv==='false'&&!r6.msg,JSON.stringify([w,r6]))}
 // C2 (Astra, 27/12): the seconds asked in every sentence of this mode are the ones counted; time kept with a maximum
 const tp=await E(p,()=>{const bad=[],sv=go;let n=0;go=()=>{};D().logs=[];D().cur=null;for(const lg of ['fr','en']){S.lg=lg;for(const k of ['hmMax','hmBagUp','hmBag1'])if([...t(k).matchAll(/(\d+) s\b/g)].some(m=>+m[1]!==3))bad.push(lg+k);
    for(const pr of ['M','F'])for(const lvl of ['beg','int','adv'])for(let g=8;g<16;g++)for(const m of HM_MIN)for(const v of [0,1,2,3]){S.p=pr;Object.assign(D().pf,{lvl,no:[],back:false,hmg:HM_G.filter((x,i)=>g&(1<<i))});openHome(m);hmSet('v',v);hmKg('4');const q=freePlan();n++;let x=q.timing.total;
      for(const e of q.ex)if(BAG.has(e[0])){const d=+(sug(e[0],e,q.wk).t.match(/(\d+) s\b/)||[])[1];if(d!==3)bad.push('consigne '+d);x+=Math.max(0,d+1-TEMPO[e[0]])*e[1]*e[3]*(BOTH_SIDES.has(e[0])?2:1)}
      if(x>m*60)bad.push([pr,lvl,g,m,v,x].join('/'));U.free=null}}go=sv;S.lg='fr';S.p='M';return{n,bad:bad.slice(0,5)}});
 const op=await E(p,()=>{Object.assign(D().pf,{lvl:'adv',hmg:['s']});U.tab='today';openHome(25);const a=!!document.getElementById('hmopen');hmGearSet('s');const b=!!document.getElementById('hmopen');hmGearSet('s');U.free=null;return[a,b].join()});
 ok(tag+`8. C2 — ${tp.n} séances avec un sac de 4 kg au plus (FR et EN) : descente demandée = descente comptée (3 s, plus 1 s de montée), durée choisie tenue ; reps au-delà de la fourchette annoncées en plus`,tp.n===1152&&!tp.bad.length&&op==='true,false',JSON.stringify([tp,op]));
 const c3=await E(p,()=>{D().logs=[];openHome(25);const e=['bpc',2,8,15,45,1,1,200],a=sug('bpc',e,'A');U.free.hm.kg=4;const b=sug('bpc',e,'A');U.free=null;const w=[3,7.5,20].map(w=>{D().logs=[];tMk(1,'A',{bpc:tSt(2,10,w)},{free:1,hm:3});return sug('bpc',e,'A').w});D().logs=[];return{a:[a.w,a.t],b:[b.w,b.t],w}});
 ok(tag+'8. Sac — Première fois : aucun poids imposé ; maximum de 4 kg : 4 kg proposés ; ensuite, toujours le poids noté (3, 7,5 ou 20 kg)',!(+c3.a[0]>0)&&/Prends le poids que tu as/.test(c3.a[1])&&c3.b[0]===4&&c3.w.join()==='3,7.5,20',JSON.stringify(c3));
 ok(tag+'8. Aucune erreur de page',!p.errs.length,p.errs.join());await p.ctx.close()}

await b.close();server.close();console.log(`${R.length-fails}/${R.length} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});
