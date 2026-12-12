// v2026-12-07h — parity Lui / Elle (asked by Invictus after PR #21): Elle can also pick 1, 2, 3 or 4 workouts a week.
// Her programme is built for her goal (glutes and legs first, fat loss, machines to learn safely):
// 3 = her usual A, B, C (unchanged) · 4 adds D "Haut du corps & Ischios-fessiers" (back, chest, hamstrings, glutes)
// 2 = two full-body (X, Y), legs, glutes and back each time · 1 = one full-body (Z), the minimum dose.
// Her A/B/C stays her only 3-session programme (Upper / Lower / Upper is his). Nothing changes until she answers, and
// "Garder mes jours fixes" keeps everything as before. Lui is untouched.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const R=[];let fails=0;const ok=(n,c,x='')=>{const l=(c?'PASS ':'FAIL ')+n+(x?' — '+String(x).slice(0,300):'');R.push(l);console.log(l);if(!c)fails++};
(async()=>{
const server=http.createServer((req,res)=>{const route=new URL(req.url,'http://x').pathname,name=route===base?'index.html':route.slice(base.length);
  if(!route.startsWith(base)||!FILES.includes(name)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',name.endsWith('html')?'text/html; charset=utf-8':name.endsWith('js')?'application/javascript':name.endsWith('png')?'image/png':'application/manifest+json');
  res.end(fs.readFileSync(path.join(root,name)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+base;
const b=await BR.launch();
for(const dev of BR.device?[BR.device]:['iPhone SE','iPhone 16 Plus']){
const ctx=await b.newContext({...BR.dev(dev),locale:'fr-FR',timezoneId:'Europe/Paris'});await ctx.addInitScript(IOS);
const p=await ctx.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
// Thursday 3 December 2026, 19:00 (the week started on Monday 30 November)
const at=(d,h=19)=>new Date(2026,11,d,h,0).getTime(),T0=at(3);await p.clock.install({time:T0});await p.clock.pauseAt(T0+1000);
await p.goto(url);await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
const E=(f,a)=>p.evaluate(f,a),txt=async()=>(await p.textContent('#v')).replace(/[  ]/g,' ');
const tap=loc=>loc.evaluate(el=>el.click()),tag=`[${dev}] `;
const fits=()=>E(()=>document.documentElement.scrollWidth<=innerWidth);
const addLog=(day,wk,ex,mg)=>E(([ms,wk,ex,mg])=>{const log={pr:[],date:ms,wk,dur:55,ex:ex||{},note:'',...workoutTotals(ex||{}),tg:{},nx:{}};if(mg){log.off=1;log.mg=mg}
  D().logs.push(log);D().logs.sort((a,b)=>a.date-b.date);save();go()},[day,wk,ex,mg]);
const letters=()=>p.locator('#v .r button').evaluateAll(b=>b.map(x=>x.textContent).filter(x=>/^[A-Z]$/.test(x)));
// fictional data only
await E(()=>{for(const k of['M','F']){const d=S.d[k];d.logs=[];d.cur=null;delete d.wf;delete d.pf.flex;delete d.pf.split;d.pf.erm=false}
  S.d.F.sched={'1':'A','3':'B','5':'C'};S.p='F';S.lg='fr';U.tab='today';U.pick=null;save();go()});
// his weekly-mode fields and fixed days (the load also fills ordinary defaults such as weight steps: not compared)
const luiNow=()=>E(()=>JSON.stringify({flex:S.d.M.pf.flex??null,split:S.d.M.pf.split??null,sched:S.d.M.sched,wf:S.d.M.wf??null,logs:S.d.M.logs.length})),lui0=await luiNow();

// ======================================================================= 1. the offer, as for Lui, with her own legend
let tx=await txt();
ok(tag+'1. Elle, Today: the offer and "Combien de séances cette semaine ?"',tx.includes('Choisis chaque semaine ton nombre de séances')&&tx.includes('Combien de séances cette semaine ?'));
ok(tag+'1. Her legend: D adds back, chest, hamstrings and glutes (not his "bras")',tx.includes('4 : A, B, C + D (dos, pecs, ischios et fessiers en plus)')&&!tx.includes('dos, pecs et bras en plus'));
ok(tag+'1. Fits the screen',await fits());
await tap(p.locator('.wfq button',{hasText:'Garder mes jours fixes'}));
tx=await txt();
ok(tag+'1. "Garder mes jours fixes": question gone, her fixed days as before',await E(()=>S.d.F.pf.flex)===0&&!(await p.locator('.wfq').count())&&tx.includes('séances sur les 7 derniers jours'));
await E(()=>{navigate('plan')});
ok(tag+'1. Plan: her fixed days, and the way to the weekly number',await p.locator('#v .c.r select').count()===7&&await p.locator('.wfon').count()===1&&(await p.textContent('.wfon')).includes('ischios et fessiers'));
await tap(p.locator('.wfon button',{hasText:'Choisir 1 à 4 séances par semaine'}));
ok(tag+'1. Turned on: back on Today with the question',await E(()=>S.d.F.pf.flex===1&&U.tab==='today')&&await p.locator('.wfq').count()===1);

// ======================================================================= 2. 4 workouts: A, B, C + her D
await tap(p.locator('.wfq .wfb button',{hasText:'4'}));
tx=await txt();
ok(tag+'2. Saved in her profile only (Monday 30 Nov)',await E(()=>JSON.stringify(S.d.F.wf))==='{"2026-11-30":4}'&&await luiNow()===lui0);
ok(tag+'2. "Ma semaine · 0/4", choices A B C D, D named for her',tx.includes('Ma semaine · 0/4')&&JSON.stringify(await letters())==='["A","B","C","D"]'&&tx.includes('D Haut du corps & Ischios-fessiers'));
ok(tag+'2. Fits the screen',await fits());

// ======================================================================= 3. her workouts: what they train, what they never draw
const shape=await E(()=>{const r={};for(const w of ['D','X','Y','Z']){const e=eff(w);r[w]={g:[...new Set(e.ex.map(x=>GR[x[0]]))],n:e.ex.length,ids:e.ex.map(x=>x[0])}}return r});
ok(tag+'3. D: back and chest first, then hamstrings, glutes, side delts',shape.D.ids[0]==='lpd'&&['bk','ch','lg','gl','sh'].every(g=>shape.D.g.includes(g)),JSON.stringify(shape.D));
ok(tag+'3. X and Z: legs, glutes and back on main lifts; Y: legs, hamstrings, back and glutes',['X','Z'].every(w=>['lg','gl','bk'].every(g=>shape[w].g.includes(g)))&&['lg','bk','gl'].every(g=>shape.Y.g.includes(g)),JSON.stringify(shape));
ok(tag+'3. No arm isolation in her programme (as before)',['D','X','Y','Z'].every(w=>!shape[w].g.includes('ar')));
const backSafe=await E(()=>{D().pf.back=true;const bad=['D','X','Y','Z'].flatMap(w=>eff(w).ex.map(x=>x[0]).filter(id=>AX.includes(id)));D().pf.back=false;return bad});
ok(tag+'3. Back-sensitive: none of them draws an exercise that loads the spine (Y\'s split squat is replaced)',backSafe.length===0,JSON.stringify(backSafe));
const fit=await E(()=>{const bad=[];const pf=D().pf,old={time:pf.time,lvl:pf.lvl};
  for(const lvl of ['beg','int','adv'])for(const time of [30,45,60,75,90]){pf.time=time;pf.lvl=lvl;for(const w of ['D','X','Y','Z']){const e=eff(w);
    const tot=budgetParts(e.ex,0,5).total/60;if(e.ex.length<3||!FOCUS_GROUPS.F[w].every(gs=>e.ex.some(x=>gs.includes(GR[x[0]]))))bad.push(w+lvl+time)}}
  pf.time=old.time;pf.lvl=old.lvl;return bad});
ok(tag+'3. 30 to 90 min, 3 levels: every workout keeps its key muscles',fit.length===0,fit.join(','));

// ======================================================================= 4. yesterday's muscles are spared
await addLog(at(2,18),'A',{lp:[{w:60,r:12}],hp:[{w:40,r:12}],slc:[{w:20,r:15}]});
tx=await txt();
const nx=await E(()=>wkPlan().next);
ok(tag+'4. After her A (legs, glutes) yesterday: an upper-body workout is suggested (B or D), not C',['B','D'].includes(nx)&&tx.includes('Séance proposée : '+nx),nx);
ok(tag+'4. Wednesday ticked with her muscles (glutes shown)',tx.includes('Mer')&&/Mer [^\n]*Fessiers/.test(tx));

// ======================================================================= 5. Plan: the 4 numbers with her own workouts and sets
await E(()=>{navigate('plan')});
const card=n=>p.textContent(`.wft[data-n="${n}"]`);
const c4=await card(4),c2=await card(2),c1=await card(1),c3=await card(3);
ok(tag+'5. 4: A, B, C + D, her sets per week count glutes (no biceps line)',c4.includes('D Haut du corps & Ischios-fessiers')&&c4.includes('Fessiers')&&!c4.includes('Biceps'),c4.slice(0,300));
ok(tag+'5. 3: her usual A/B/C and its explanation',c3.includes('A Bas du corps')&&c3.includes('fessiers et jambes 2 fois par semaine'));
ok(tag+'5. 2: two full-body; 1: the essentials',c2.includes('X Corps entier 1')&&c2.includes('Y Corps entier 2')&&c1.includes('Z Corps entier : l\'essentiel'));
const more=await E(()=>{const n=t=>Object.fromEntries(weekSets(t).split(' · ').map(x=>{const m=x.match(/^(.*) (\d+)$/);return[m[1],+m[2]]}));
  const a=n(FREQ.F.abc[3]),b=n(FREQ.F.abc[4]);return{a,b}});
ok(tag+'5. 4 workouts give more back, chest and hamstring+glute sets than 3',more.b.Dos>more.a.Dos&&more.b.Pectoraux>more.a.Pectoraux&&more.b.Fessiers>=more.a.Fessiers,JSON.stringify(more));
ok(tag+'5. Fits the screen',await fits());

// ======================================================================= 6. 2 a week, and behind schedule
await E(()=>{S.d.F.wf['2026-11-30']=2;save();navigate('today')});
tx=await txt();
ok(tag+'6. 2: A counts for one full body; the other one (with back) is suggested',/Séance proposée : [XY] — Corps entier [12]/.test(tx)&&await E(()=>{const w=wkPlan().next;return['X','Y'].includes(w)&&prog()[w].ex.some(e=>GR[e[0]]==='bk')}),tx.slice(0,400));
// Sunday 6 Dec, 3 planned, only A done: the week shrinks to what is still possible
await p.clock.pauseAt(at(6,10));await E(()=>{S.d.F.wf['2026-11-30']=3;save();navigate('today')});
const sun=await E(()=>{const w=wkPlan();return{nEff:w.nEff,behind:w.behind,plan:w.plan}});
ok(tag+'6. Sunday, 1 of 3 done: one workout left, a full body that covers back and upper body',sun.behind&&sun.nEff===2&&sun.plan.length===1&&['X','Y'].includes(sun.plan[0]),JSON.stringify(sun));

// ======================================================================= 7. a workout without the app, start, save
const off=await E(()=>offBestWk(['gl','lg']));
ok(tag+'7. Without the app (glutes + legs): matched to one of her lower-body workouts',['A','C','X','Y','Z'].includes(off)&&off!=='D',off);
await p.clock.pauseAt(at(7,19));
await E(()=>{start('D');go()});
const cur=await E(()=>({wk:D().cur?.wk,n:cx().length}));
ok(tag+'7. Monday 7 Dec: her D starts with its exercises',cur.wk==='D'&&cur.n>=4,JSON.stringify(cur));
await E(()=>{D().cur=null;save();go()});

// ======================================================================= 8. kept, cleaned, Lui untouched, English
await E(()=>{const x=JSON.parse(localStorage.getItem('duofit'));x.d.F.wf={...x.d.F.wf,'2026-12-09':3,'2026-12-14':7};x.d.F.pf.split='ulu';localStorage.setItem('duofit',JSON.stringify(x))});
await p.reload();await E(()=>{go()});
ok(tag+'8. Reopened: her weekly number kept; not a Monday or outside 1-4 removed; her Upper/Lower/Upper kept',await E(()=>S.d.F.pf.flex===1&&JSON.stringify(S.d.F.wf)==='{"2026-11-30":3}'&&S.d.F.pf.split==='ulu'));
ok(tag+'8. Lui untouched (no weekly number, no split, his days, his workouts)',await luiNow()===lui0,await luiNow());
await E(()=>{S.p='F';save();navigate('set')});
ok(tag+'8. Elle: Upper/Lower/Upper shown in Profile',await p.locator('#splitc .sg button.on',{hasText:'Haut / Bas / Haut'}).count()===1);
await E(()=>navigate("plan"));
ok(tag+'8. Her four-day option has H3 and the correct week legend',await p.locator('.wft [data-day="E"]').count()===1&&await E(()=>wfLeg()==='wfLegendU'));
const oldPlan=await E(()=>JSON.stringify([D().sched,D().wf,D().sub]));
await E(()=>scrollTo(0,200));
await tap(p.locator('.wft[data-n="3"] [data-day="V"]'));
ok(tag+'8. H2 opens in Today with every exercise previewable and no timer',await E(()=>U.pick==="V"&&U.tab==="today"&&!cur()&&document.querySelectorAll('[data-planned] [data-demo]').length===eff("V").ex.length&&eff("V").ex.length>0)&&await fits());
await tap(p.locator('[data-planned] [data-demo]').first());
ok(tag+'8. Movement before starting',await p.locator('#movement[open] svg').count()===1&&!await E(()=>!!cur()));
await tap(p.locator('#movement button').first());
await p.waitForSelector('#movement',{state:'hidden'});
await tap(p.locator('#preview .returnbtn'));
ok(tag+'8. Back where we were in Plan',await E(()=>U.tab==="plan"&&Math.abs(scrollY-200)<3));
await E(()=>navigate('today'));
await tap(p.locator('.quick button').first());
await tap(p.locator('#choices [data-day="B"]'));
ok(tag+'8. Choose B from ABC independently of Lower (also B in French)',await E(()=>U.pick==="B"&&split()==="ulu"&&!cur()&&document.querySelector('#preview h2').textContent===prog().B.n[li()]));
await tap(p.locator('#freebtn'));await tap(p.locator('.freepick .sg button').first());
await tap(p.locator('[data-free]').first());
ok(tag+'8. Custom preview and plan unchanged',await fits()&&await E(()=>U.free.rows.length===1&&!cur()&&JSON.stringify([D().sched,D().wf,D().sub]))===oldPlan);
await tap(p.locator('#freeStart'));
ok(tag+'8. Starts only the chosen exercise',await E(()=>cur()?.free===1&&cx().length===1)&&await fits());
await E(()=>{navigate('plan');chooseDay('E')});
ok(tag+'8. Active workout protected',await E(()=>U.tab==='today'&&cur()?.free===1&&cx().length===1));
await E(()=>{D().cur=null;save();navigate('set')});
await tap(p.locator('#splitc .sg button',{hasText:'A / B / C'}));
ok(tag+'8. Back to her original programme, independent of his choice',await luiNow()===lui0&&await E(()=>split()==='abc'));
await E(()=>{S.p='M';save();navigate('today')});tx=await txt();
ok(tag+'8. Lui: his own legend and D as before',tx.includes('4 : A, B, C + D (dos, pecs et bras en plus)')&&await E(()=>P.M.D.n[1])==='Haut : Dos, Pecs & Bras');
await E(()=>{S.p='F';S.lg='en';save();navigate('plan')});tx=await txt();
ok(tag+'8. English',tx.includes('Upper Body, Hamstrings & Glutes')&&tx.includes('Your usual programme: glutes and legs twice a week'));
await E(()=>{S.lg='fr';save();go()});

// ======================================================================= 9. an old backup of hers: nothing changes until she answers
await E(()=>{const x=JSON.parse(localStorage.getItem('duofit'));delete x.d.F.pf.flex;delete x.d.F.wf;x.d.F.sched={'2':'A','4':'B','6':'C'};localStorage.setItem('duofit',JSON.stringify(x))});
await p.reload();await E(()=>{S.p='F';save();navigate('plan')});
ok(tag+'9. Old data (no weekly number): her fixed days read as before',await E(()=>JSON.stringify(S.d.F.sched))==='{"2":"A","4":"B","6":"C"}'&&await E(()=>!flexOn())&&await p.locator('#v .c.r select').count()===7);

ok(tag+'No errors, no native dialogs',!errs.length&&await E(()=>window.__nd.length===0),errs.join(' | '));
await ctx.close();
}
console.log(`\n${R.length-fails}/${R.length} passed`);
await b.close();server.close();process.exit(fails?1:0);
})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
