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
     const q=wkPlan(),gym=D().logs.filter(l=>!l.hm||l.hc===1),all=D().logs.slice();n++;D().logs=gym;const r=wkPlan();D().logs=all;if(q.done.length!==gym.length||q.plan.length!==r.plan.length||q.avail!==r.avail||q.nEff!==r.nEff||q.covered+''!==r.covered+''||q.extra!==all.length-gym.length)bad.push([day,a,b,wn].join());
     for(const l of all.filter(l=>l.hm&&l.hc)){const w=hmCovers(l);if(w&&!coverW(q.tpl,q.done).has(w))bad.push('libellé '+[day,a,b,wn,w].join())}}Date.now=sv;D().logs=[];return{n,bad}});
 ok(tag+`5. ${lang} — ${m.n} semaines mélangées : une séance ajoutée ne change ni le nombre fait, ni celles qui restent, ni les jours libres ; la séance annoncée comme remplacée l'est vraiment`,m.n>900&&!m.bad.length,m.bad.slice(0,4).join(' / '));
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
 await E(p,()=>{D().logs=D().logs.filter(x=>x.hm!==4);save()});const n0=await E(p,()=>D().logs.length);serve='27a';await p.reload();await p.waitForFunction(()=>typeof go==='function');const o=await E(p,()=>{const n=D().logs.length;D().pf.age=31;save();return{VER,n}});serve=null;await p.reload();await p.waitForFunction(()=>typeof go==='function');const bk=await E(p,()=>({VER,n:D().logs.length,g:D().pf.hmg?.join(''),hc:D().logs.at(-1).hc}));
 ok(tag+'7. Sans nouvel exercice : la sauvegarde passe par v2026-12-27a et revient entière (matériel et séance comptée compris)',o.VER==='2026-12-27a'&&o.n===n0&&bk.n===n0&&bk.g==='cs'&&bk.hc===1,JSON.stringify([n0,o,bk]));
 await E(p,()=>{const x={dcu:[{w:0,r:12}]};D().logs.push({pr:[],date:Date.now(),wk:'A',dur:25,ex:x,note:'',...workoutTotals(x),tg:{},free:1,hm:1});save()});const raw=await E(p,()=>localStorage.getItem('duofit'));serve='27a';await p.reload();await p.waitForTimeout(800);const q=await E(p,()=>({ill:/illisible|could not be read/i.test(document.body.innerText),raw:localStorage.getItem('duofit')}));
 ok(tag+'7. Avec un nouvel exercice : 27a le signale et ne modifie rien (limite annoncée)',q.ill&&q.raw===raw,JSON.stringify(q.ill));serve=null;
 ok(tag+'7. Aucune erreur de page',!p.errs.length,p.errs.join());await p.ctx.close()}

await b.close();server.close();console.log(`${R.length-fails}/${R.length} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});
