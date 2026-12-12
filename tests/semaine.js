// v2026-12-03b — asked by Invictus: pick 4, 3, 2 or 1 workouts for the week and let the programme adapt (Lui; Elle too since v2026-12-07h, see parite.js),
// and choose in Profile between his usual A/B/C and Upper / Lower / Upper (H1 · B · H2, + H3 at 4 sessions).
// The app asks on Sunday for the week after, or he sets it any day: the days left in the week limit the choice.
// Days are free: each day the app suggests the workout that least repeats the muscles of yesterday and today, and the
// week shows the muscles worked each day (workouts done without the app included). 3 = his usual A/B/C, 4 adds D
// (back, chest, arms), 2 = two full-body (X, Y), 1 = one full-body (Z). Behind schedule, the week shrinks on its own.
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
// a saved workout on a given day: in the app (exercises) or without it (muscle groups)
const addLog=(day,wk,ex,mg)=>E(([ms,wk,ex,mg])=>{const log={pr:[],date:ms,wk,dur:55,ex:ex||{},note:'',...workoutTotals(ex||{}),tg:{},nx:{}};if(mg){log.off=1;log.mg=mg}
  D().logs.push(log);D().logs.sort((a,b)=>a.date-b.date);save();go()},[day,wk,ex,mg]);
const A_EX={ms:[{w:40,r:10},{w:40,r:10}],idp:[{w:30,r:10}],clr:[{w:7.5,r:15}],rpd:[{w:25,r:12}]};
await E(()=>{for(const k of['M','F']){const d=S.d[k];d.logs=[];d.cur=null;delete d.wf;delete d.pf.flex}S.p='M';S.lg='fr';U.tab='today';U.pick=null;save();go()});

// ======================================================================= 1. the offer, fixed days kept on request
let tx=await txt();
ok(tag+'1. Lui, Today: the offer and the question "Combien de séances cette semaine ?"',tx.includes('Choisis chaque semaine ton nombre de séances')&&tx.includes('Combien de séances cette semaine ?'));
// v2026-12-07g: the weekly summary's bars once used the class of these buttons (.wfb) and squashed them to a 6 px strip
const wfH=await p.locator('.wfq .wfb').evaluate(g=>({row:g.getBoundingClientRect().height,btn:[...g.querySelectorAll('button')].map(x=>x.getBoundingClientRect().height)}));
ok(tag+'1. The 1-4 buttons are real tap targets, not clipped (row and buttons at least 40 px high)',wfH.btn.length===4&&wfH.row>=40&&wfH.btn.every(h=>h>=40),JSON.stringify(wfH));
ok(tag+'1. Thursday, nothing done: 4 days left, 1 to 4 all possible',tx.includes('Il reste 4 jours (aujourd\'hui compris)')&&await p.locator('.wfq .wfb button:not([disabled])').count()===4);
ok(tag+'1. What each number gives is said',tx.includes('4 : A, B, C + D (dos, pecs et bras en plus)')&&tx.includes('2 : deux corps entier'));
await tap(p.locator('.wfq button',{hasText:'Garder mes jours fixes'}));
tx=await txt();
ok(tag+'1. "Garder mes jours fixes": the question goes, Today as before (fixed days)',await E(()=>D().pf.flex)===0&&!(await p.locator('.wfq').count())&&tx.includes('Jour de récupération')&&tx.includes('séances sur les 7 derniers jours'));
await E(()=>{navigate('plan')});
ok(tag+'1. Plan: the fixed days, plus the way back to the weekly number',await p.locator('#v .c.r select').count()===7&&await p.locator('.wfon').count()===1);
await tap(p.locator('.wfon button',{hasText:'Choisir 1 à 4 séances par semaine'}));
ok(tag+'1. Turned on from Plan: back on Today with the question (no offer text this time)',await E(()=>D().pf.flex===1&&U.tab==='today')&&await p.locator('.wfq').count()===1&&!(await txt()).includes('🆕 Choisis'));

// ======================================================================= 2. 3 workouts: his usual A, B, C
await tap(p.locator('.wfq .wfb button',{hasText:'3'}));
tx=await txt();
ok(tag+'2. Saved for this week (Monday 30 Nov)',await E(()=>JSON.stringify(D().wf))==='{"2026-11-30":3}');
ok(tag+'2. Message, question gone',(await p.textContent('#notice')).includes('3 séances cette semaine : programme adapté')&&!(await p.locator('.wfq').count()));
ok(tag+'2. "Ma semaine · 0/3", suggested: A — Épaules & Pecs, choices A B C',tx.includes('Ma semaine · 0/3')&&tx.includes('Séance proposée : A — Épaules & Pecs')&&JSON.stringify(await p.locator('#v .r button').evaluateAll(b=>b.map(x=>x.textContent).filter(x=>/^[A-Z]$/.test(x))))==='["A","B","C"]');
ok(tag+'2. The 7 days, today outlined',await p.locator('.wdp').count()===7&&(await p.locator('.wdp.td').textContent()).includes('Jeu'));
ok(tag+'2. Bottom line: 0/3 this week',tx.includes('0/3 séances cette semaine'));

// ======================================================================= 3. yesterday's muscles are remembered, today's suggestion spares them
await addLog(at(2,18),'A',A_EX);
tx=await txt();
ok(tag+'3. Wednesday ticked, with the muscles worked that day',(await p.locator('.wdp.ok').textContent()).includes('Mer')&&tx.includes('Mer Épaules, Pectoraux, Bras'));
// v2026-12-04f: his A also trains biceps, so after A both B (rear delts, biceps, triceps) and C (incline press, lateral
// raise, triceps) load yesterday's muscles with 3 accessories: a tie, the programme order decides — and no reason is claimed
ok(tag+'3. Left: B and C; suggested today: B (B and C spare yesterday\'s muscles equally: programme order)',tx.includes('Reste : B Dos & Bras · C Jambes & Épaules')&&tx.includes('Séance proposée : B — Dos & Bras')&&(await p.locator('.wnx').textContent()).startsWith('B'));
ok(tag+'3. …and says so: an equal load on yesterday\'s muscles, the programme order decides, no promise about recovery',!tx.includes('cette séance les sollicite le moins')&&tx.includes('les séances restantes les sollicitent autant, c\'est l\'ordre du programme qui décide (sans garantie que ce soit le mieux pour récupérer)'));
// when one clearly spares them, it is chosen and the reason is said: the same day with B done the day before instead of A
const sp3=await E(()=>{const d=D(),l=d.logs.find(x=>x.wk==='A'&&isoDay(x.date)===isoDay(Date.now()-864e5)),keep=JSON.stringify(l);
  Object.assign(l,{wk:'B',ex:{lpd:[{w:60,r:10}],csr:[{w:40,r:10}],idc:[{w:12,r:10}],oce:[{w:20,r:12}]}});const w=wkPlan();Object.assign(l,JSON.parse(keep));
  U.tab='today';go();return{next:w.next,avoided:w.avoided,recent:w.recent.join(',')}});
ok(tag+'3. Back and arms the day before: C (legs) is suggested, sparing them, and that is said',sp3.next==='C'&&sp3.avoided,JSON.stringify(sp3));
ok(tag+'3. Fits the screen',await fits());

// ======================================================================= 4. a workout done without the app counts, its muscles too
await E(()=>{offOpen()});
await tap(p.locator('.offg button',{hasText:/^Dos$/}));await tap(p.locator('.offg button',{hasText:'Bras'}));
await tap(p.locator('#off button',{hasText:'Enregistrer la séance'}));
ok(tag+'4. Off-app back + arms stands for B (this week\'s own workout)',await E(()=>D().logs.at(-1).off===1&&D().logs.at(-1).wk==='B'));
await E(()=>{navigate('today')});tx=await txt();
ok(tag+'4. 2/3, today ticked "hors appli" with its muscles',tx.includes('Ma semaine · 2/3')&&tx.includes('Jeu Dos, Bras hors appli')&&await p.locator('.wdp.ok').count()===2);
ok(tag+'4. Done today: "Séance du jour faite ✓ · prochaine : C", only C left',tx.includes('Séance du jour faite ✓ · prochaine : C — Jambes & Épaules')&&tx.includes('Reste : C Jambes & Épaules')&&!tx.includes('Reste : B'));

// ======================================================================= 5. changed mid-week
await tap(p.locator('.wkc button',{hasText:'✎ 3 séances'}));
const btn=n=>p.locator('.wkc .wfb').first().locator('button',{hasText:String(n)});
ok(tag+'5. ✎: this week and next week; below 2 (already done) not possible',await p.locator('.wkc .wfb').count()===2&&await btn(1).isDisabled()&&!(await btn(2).isDisabled())&&!(await btn(4).isDisabled()));
await tap(btn(4));tx=await txt();
ok(tag+'5. 4 → D added: left C and D, choices A B C D',tx.includes('Ma semaine · 2/4')&&tx.includes('Reste : C Jambes & Épaules · D Haut : Dos, Pecs & Bras')&&JSON.stringify(await p.locator('#v .r button').evaluateAll(b=>b.map(x=>x.textContent).filter(x=>/^[A-Z]$/.test(x))))==='["A","B","C","D"]');
await E(()=>{setWf('2026-11-30',2)});tx=await txt();
ok(tag+'5. 2 → goal reached (2/2), one more still possible',tx.includes('Objectif de la semaine atteint ✓ (2/2)')&&!tx.includes('Reste :'));
await E(()=>{setWf('2026-11-30',1)});
ok(tag+'5. 1 refused (2 already done)',await E(()=>D().wf['2026-11-30'])===2);
await E(()=>{setWf('2026-12-14',3);setWf('2026-11-23',3)});
ok(tag+'5. Only this week and next week can be set',await E(()=>JSON.stringify(Object.keys(D().wf)))==='["2026-11-30"]');

// ======================================================================= 6. the new programmes fit his 60 minutes, at any length
const fitAll=await E(()=>{const out=[],t0=D().pf.time;for(const tm of [30,45,60,75,90]){D().pf.time=tm;for(const w of ['D','X','Y','Z','U','L','V','E']){const e=eff(w);if(e.unavailable||!e.ex.length||e.dur>tm)out.push(w+tm+':'+e.dur)}}D().pf.time=t0;return out});
ok(tag+'6. D, X, Y, Z and Upper/Lower/Upper (U, L, V, E): never "too long", from 30 to 90 min',!fitAll.length,fitAll.join(' '));
const groups=await E(()=>Object.fromEntries(['D','X','Y','Z'].map(w=>[w,[...new Set(eff(w).ex.map(e=>GR[e[0]]))].sort().join(',')])));
ok(tag+'6. D = back, chest, arms (+ rear delts); X, Y, Z = whole body',groups.D.includes('bk')&&groups.D.includes('ch')&&groups.D.includes('ar')&&['X','Y','Z'].every(w=>['ch','bk','sh','lg'].every(g=>groups[w].includes(g))),JSON.stringify(groups));
ok(tag+'6. Nothing that loads the lower back drawn in any of them',await E(()=>['D','X','Y','Z','U','L','V','E'].every(w=>eff(w).ex.every(e=>!AX.includes(e[0])))));
ok(tag+'6. D starts with the back check-in (2 back exercises), like B',await E(()=>{begin('D');const r=U.chk==='D';U.chk=null;go();return r}));

// ======================================================================= 7. behind schedule: Sunday, only A done → the week shrinks to a full body
await p.clock.pauseAt(at(6,10));
await E(()=>{D().logs=D().logs.filter(l=>!l.off);D().logs[0].date=new Date(2026,10,30,18).getTime();D().wf={'2026-11-30':3};save();go()});
tx=await txt();
ok(tag+'7. Sunday, 1/3, 1 day left: "Plus que 1 jour : ta semaine passe à 2 séances"',tx.includes('Ma semaine · 1/3')&&tx.includes('Plus que 1 jour : ta semaine passe à 2 séances'));
// A (shoulders + chest) stands for one of the two full-body workouts: the other one is suggested, with back and legs
ok(tag+'7. Suggested: the other full body (back and legs not trained yet)',/Séance proposée : [XY] — Corps entier [12]/.test(tx)&&await E(()=>{const w=wkPlan().next;return['X','Y'].includes(w)&&['bk','lg'].every(g=>prog()[w].ex.some(e=>GR[e[0]]===g))}));

// ======================================================================= 8. Sunday: the question for next week
ok(tag+'8. Sunday: "Semaine prochaine : combien de séances ?", 1 to 4',tx.includes('Semaine prochaine : combien de séances ?')&&await p.locator('.wfq .wfb button:not([disabled])').count()===4&&await E(()=>document.querySelector('.wfq .wfb').dataset.wf)==='2026-12-07');
await tap(p.locator('.wfq .wfb button',{hasText:'2'}));tx=await txt();
ok(tag+'8. Saved for Monday 7 Dec, question gone, reminder in the week',await E(()=>D().wf['2026-12-07'])===2&&(await p.textContent('#notice')).includes('la semaine prochaine')&&!(await p.locator('.wfq').count())&&tx.includes('Semaine prochaine : 2 séances'));

// ======================================================================= 9. Monday: 2 workouts = two full-body
await p.clock.pauseAt(at(7,8));await E(()=>{go()});tx=await txt();
ok(tag+'9. Monday: 0/2, no question, suggested X; choices X Y',tx.includes('Ma semaine · 0/2')&&!(await p.locator('.wfq').count())&&tx.includes('Séance proposée : X — Corps entier 1')&&JSON.stringify(await p.locator('#v .r button').evaluateAll(b=>b.map(x=>x.textContent).filter(x=>/^[A-Z]$/.test(x))))==='["X","Y"]');
ok(tag+'9. X previewed and startable',(await txt()).includes('Corps entier 1')&&await p.locator('#v button',{hasText:'Commencer la séance'}).count()===1);
await addLog(at(7,18),'X',{idp:[{w:30,r:10}],lpd:[{w:60,r:10}],lp:[{w:120,r:10}]});
await E(()=>{navigate('hist')});
ok(tag+'9. History names it "Corps entier 1"',(await txt()).includes('Corps entier 1'));
await E(()=>{navigate('prg')});
ok(tag+'9. Progress: "objectif 2 cette semaine"',(await txt()).includes('objectif 2 cette semaine'));
await E(()=>{navigate('today')});

// ======================================================================= 10. not answered: last choice by default, and the days left limit it
await p.clock.pauseAt(at(15,9));await E(()=>{go()});tx=await txt();
// since v2026-12-07i the week starts with Y, the full body not done last week (X only), instead of X again
ok(tag+'10. Week of 14 Dec not answered: asked, last choice (2) used meanwhile, starting with Y missed last week',tx.includes('Combien de séances cette semaine ?')&&tx.includes('Ma semaine · 0/2')&&tx.includes('Séance proposée : Y')&&tx.includes('Y Corps entier 2 : reportée de la semaine dernière'));
await p.clock.pauseAt(at(19,9));await E(()=>{go()});tx=await txt();
ok(tag+'10. Saturday, nothing done: 3 and 4 no longer possible, said',await p.locator('.wfq .wfb button[disabled]').count()===2&&tx.includes('Au-delà de 2, ça ne tient plus dans les jours restants'));
await tap(p.locator('.wfq .wfb button',{hasText:'1'}));tx=await txt();
ok(tag+'10. 1 → Z — Corps entier : l\'essentiel',tx.includes('Séance proposée : Z — Corps entier : l\'essentiel')&&tx.includes('Ma semaine · 0/1'));

// ======================================================================= 11. Plan: the number and what each one gives, honestly
await E(()=>{navigate('plan')});tx=await txt();
ok(tag+'11. Plan: this week and next week, the 4 programmes with their sessions',await p.locator('.wfp .wfb').count()===2&&await p.locator('.wft').count()===4&&tx.includes('D Haut : Dos, Pecs & Bras')&&tx.includes('Z Corps entier : l\'essentiel'));
{const w3=await p.locator('.wft[data-n="3"]').textContent(),w4=await p.locator('.wft[data-n="4"]').textContent(),dos=x=>+(/Dos (\d+)/.exec(x)||[])[1],bras=x=>+(/Biceps (\d+)/.exec(x)||[])[1]+ +(/Triceps (\d+)/.exec(x)||[])[1];
 ok(tag+'11. Sets per week shown, biceps and triceps apart, 4 sessions above 3 (v2026-12-04f: back 9 → more with D; arms 15 with 3 sessions)',dos(w3)===9&&bras(w3)===15&&/Biceps \d+ · Triceps \d+/.test(w3)&&!/Bras \d/.test(w3)&&dos(w4)>dos(w3)&&bras(w4)>bras(w3),w3.slice(-110)+' || '+w4.slice(-110))}
ok(tag+'11. This week\'s number outlined',(await p.locator('.wft.on').getAttribute('data-n'))==='1');
ok(tag+'11. Fits the screen',await fits());

// ======================================================================= 12. kept, cleaned, Elle untouched, English
await E(()=>{const x=JSON.parse(localStorage.getItem('duofit'));x.d.M.wf={...x.d.M.wf,'2026-12-16':3,'2026-12-21':9,'bad':2};x.d.F.pf.flex=1;x.d.F.wf={'2026-12-14':2};localStorage.setItem('duofit',JSON.stringify(x))});
await p.reload();await E(()=>{go()});
ok(tag+'12. Reopened: kept; a day that is not a Monday, a number outside 1-4 removed',await E(()=>D().pf.flex===1&&JSON.stringify(D().wf))==='{"2026-11-30":3,"2026-12-07":2,"2026-12-14":1}');
// v2026-12-07h (parity): Elle has her own weekly number now — kept in her profile, with her own workouts (tests/parite.js)
ok(tag+'12. Elle: her own weekly number is kept in her profile, his is unchanged',await E(()=>S.d.F.pf.flex===1&&JSON.stringify(S.d.F.wf)==='{"2026-12-14":2}'));
await E(()=>{S.p='F';save();navigate('today')});tx=await txt();
ok(tag+'12. Elle: her week, not his (her A/B/C names, no H1)',await p.locator('.wkc').count()===1&&!tx.includes('Épaules & Pecs')&&!tx.includes('H1'));
await E(()=>{navigate('plan')});
ok(tag+'12. Elle\'s Plan: her four numbers',await p.locator('.wft').count()===4&&(await p.textContent('.wft[data-n="4"]')).includes('Ischios-fessiers'));
await E(()=>{S.p='M';S.lg='en';save();navigate('today')});tx=await txt();
ok(tag+'12. English',tx.includes('My week · 0/1')&&tx.includes('Suggested workout : Z — Full body: the essentials'));
await E(()=>{S.lg='fr';save();navigate('plan')});
await tap(p.locator('#v > button',{hasText:'Revenir aux jours fixes'}));
ok(tag+'12. Back to fixed days from Plan, the weekly numbers kept for later',await E(()=>D().pf.flex===0&&Object.keys(D().wf).length===3)&&await p.locator('#v .c.r select').count()===7);

// ======================================================================= 13. Profile: his A/B/C or Upper / Lower / Upper, his choice
// what versions older than this one require to read the data: fixed days, workouts and the one in progress all A, B or C
const oldOK=()=>E(()=>{const x=JSON.parse(localStorage.getItem('duofit'));return Object.values(x.d).every(q=>Object.values(q.sched).every(w=>!w||['A','B','C'].includes(w))&&q.logs.every(l=>['A','B','C'].includes(l.wk))&&(!q.cur||['A','B','C'].includes(q.cur.wk)))});
await E(()=>{D().logs=D().logs.filter(l=>l.wk==='A');D().pf.flex=0;save();navigate('set')});
ok(tag+'13. Profile: "Programme à 3 séances", his A/B/C marked current',await p.locator('#splitc').count()===1&&(await p.locator('#splitc .sg button.on').textContent())==='A / B / C'&&(await p.locator('.spo.on').getAttribute('data-sp'))==='abc');
const spo=x=>p.locator(`.spo[data-sp="${x}"]`).textContent();
// the volumes shown are the ones planned (they depend on the exercises drawn for this block): same numbers as eff()
const planned=ws=>E(ws=>{const s={};for(const w of ws)for(const e of eff(w).ex){const g=GR[e[0]];s[g]=(s[g]||0)+e[1];if(g==='ar'){const k=PAT.bi.includes(e[0])?'bi':'tri';s[k]=(s[k]||0)+e[1]}}return s},ws);
const vA=await planned(['A','B','C']),vU=await planned(['U','L','V']),line=v=>`Pectoraux ${v.ch||0} · Dos ${v.bk||0} · Épaules ${v.sh||0} · Biceps ${v.bi||0} · Triceps ${v.tri||0} · Jambes ${v.lg||0}`;
ok(tag+'13. Both compared at his 60 min, with the sets actually planned',(await spo('abc')).includes('séries par semaine avec tes séances de 60 min')&&(await spo('abc')).includes(line(vA))&&(await spo('ulu')).includes(line(vU)),JSON.stringify({vA,vU}));
const arms=await E(()=>{const r={bi:0,tri:0,bk:0,biS:0,triS:0};for(const w of ['A','B','C']){const ex=eff(w).ex;let b=0,t=0;for(const e of ex){if(PAT.bi.includes(e[0]))b+=e[1];if(PAT.tri.includes(e[0]))t+=e[1];if(GR[e[0]]==='bk')r.bk+=e[1]}r.bi+=b;r.tri+=t;if(b)r.biS++;if(t)r.triS++}return r});
const tr=await E(()=>{const pf=D().pf,was={lvl:pf.lvl,time:pf.time,back:pf.back};const r={};const safe=['pl','dbg','pal','sp'];
  for(const [lvl,time] of [['adv',60],['int',60],['beg',60],['adv',45],['int',45],['beg',45]]){Object.assign(pf,{lvl,time,back:true});const e=eff('B'),co=e.ex.filter(x=>GR[x[0]]==='co'),n=q=>e.ex.filter(x=>PAT[q].includes(x[0])).reduce((a,x)=>a+x[1],0);
    r[lvl+time]={dur:Math.round(e.dur*10)/10,core:co.map(x=>x[0]+'×'+x[1]),safe:co.every(x=>safe.includes(x[0])),bi:n('bi'),tri:n('tri')}}
  Object.assign(pf,was);return r});
ok(tag+'13. B at 60 min (every level): a short trunk block (2 sets, back-friendly: no loaded flexion), biceps and triceps 3 sets each, within 60 min',
  ['adv60','int60','beg60'].every(k=>tr[k].core.length===1&&/×2$/.test(tr[k].core[0])&&tr[k].safe&&tr[k].bi===3&&tr[k].tri===3&&tr[k].dur<=60),JSON.stringify(tr));
ok(tag+'13. B at 45 min: the trunk block is removed first, the arms stay (3 sets each below advanced, whose main lifts take a set more)',
  ['adv45','int45','beg45'].every(k=>!tr[k].core.length&&tr[k].bi>=2&&tr[k].tri>=2&&tr[k].dur<=45)&&['int45','beg45'].every(k=>tr[k].bi===3&&tr[k].tri===3),JSON.stringify(tr));
ok(tag+'13. His A/B/C at 60 min (v2026-12-04f): biceps ≥ 6 sets in 2 sessions, triceps ≥ 6 in 3 sessions, back ≥ 9 (was 3 / 6 / 6)',arms.bi>=6&&arms.biS===2&&arms.tri>=6&&arms.triS===3&&arms.bk>=9,JSON.stringify(arms));
ok(tag+'13. Honest (v2026-12-04f): Upper/Lower/Upper has more back and legs, A/B/C more arms — and the texts say exactly that',vU.bk>vA.bk&&vU.lg>=vA.lg&&vA.ar>vU.ar&&(await spo('ulu')).includes('moins de séries de bras')&&(await spo('abc')).includes('Bras en priorité'),JSON.stringify({vA,vU}));
ok(tag+'13. Fits the screen',await fits());
// review: at 30 and 45 min the time budget drops arm work — the volumes shown are the ones actually planned
for(const tm of [30,45]){
  await E(tm=>{D().pf.time=tm;save();go()},tm);
  const want=await E(()=>{const s={};for(const w of ['U','L','V'])for(const e of eff(w).ex){const g=GR[e[0]];s[g]=(s[g]||0)+e[1];if(g==='ar'){const k=PAT.bi.includes(e[0])?'bi':'tri';s[k]=(s[k]||0)+e[1]}}return{ar:s.ar||0,bi:s.bi||0,tri:s.tri||0}});
  ok(tag+`13. ${tm} min: volumes as planned with the cuts (arms ${want.ar} < 12, biceps and triceps apart), labelled ${tm} min`,want.ar<12&&(await spo('ulu')).includes(`séances de ${tm} min`)&&(await spo('ulu')).includes(`Biceps ${want.bi} · Triceps ${want.tri} `),await spo('ulu'));
}
await E(()=>{D().pf.time=60;save();go()});
await tap(p.locator('#splitc .sg button',{hasText:'Haut / Bas / Haut'}));
ok(tag+'13. Switched: saved, said, with the old-versions warning',await E(()=>D().pf.split)==='ulu'&&(await p.textContent('#notice')).includes('Programme à 3 séances : Haut / Bas / Haut')&&(await p.textContent('#notice')).includes('anciennes versions'));
ok(tag+'13. The warning stays in Profile, under Haut / Bas / Haut',(await p.locator('.spo[data-sp="ulu"] .spw').textContent()).includes('une version de DUOFIT plus ancienne que celle-ci ne peut plus lire tes données'));
ok(tag+'13. Review: switching alone keeps the fixed days as A/B/C — older versions still read the data',await E(()=>JSON.stringify(D().sched))==='{"1":"A","3":"B","5":"C"}'&&await oldOK());
await E(()=>{navigate('today')});
ok(tag+'13. Today: H1 B H2',JSON.stringify(await p.locator('#v .r button').evaluateAll(b=>b.map(x=>x.textContent).filter(x=>/^(H\d|B|[A-Z])$/.test(x))))==='["H1","B","H2"]');
await E(()=>{navigate('plan')});
ok(tag+'13. Plan (fixed days): Monday reads "H1 — Haut : Pecs & Dos", still stored as A',await E(()=>{const s=document.querySelector('#v select');return s.value==='A'&&s.selectedOptions[0].textContent})==='H1 — Haut : Pecs & Dos');
await p.clock.pauseAt(at(21,8));await E(()=>{go()});
await E(()=>{navigate('today')});
ok(tag+'13. Fixed days, Monday: today is H1',(await txt()).includes(': H1 — Haut : Pecs & Dos'));
// review: the most recent load carries over between programmes, both ways; within one programme its own history stays first
const C8=['idp',3,8,12,120,2,2],set=(w,r=9)=>[{w,r},{w,r},{w,r}];
await E(([s1,s2])=>{const d=D();d.logs=[];const log=(day,wk,ex)=>d.logs.push({pr:[],date:new Date(2026,11,day,18).getTime(),wk,dur:55,ex,note:'',...workoutTotals(ex),tg:{},nx:{}});
  log(14,'A',{idp:s1});log(16,'U',{idp:s2});save()},[set(20),set(30)]);
ok(tag+'13. Load: 20 kg in A, then 30 kg in H1 → back to A proposes 30 kg',await E(c=>sug('idp',c,'A').w,C8)===30);
await E(s3=>{D().logs.push({pr:[],date:new Date(2026,11,18,18).getTime(),wk:'A',dur:55,ex:{idp:s3},note:'',...workoutTotals({idp:s3}),tg:{},nx:{}});save()},set(40));
ok(tag+'13. Load: then 40 kg in A → back to H1 proposes 40 kg',await E(c=>sug('idp',c,'U').w,C8)===40);
await E(([a,b2])=>{const d=D(),log=(day,wk,ex)=>d.logs.push({pr:[],date:new Date(2026,11,day,19).getTime(),wk,dur:55,ex,note:'',...workoutTotals(ex),tg:{},nx:{}});log(19,'A',{clr:a});log(20,'B',{clr:b2});save()},[set(7.5,14),set(10,14)]);
ok(tag+'13. Same programme: lateral raise 7.5 kg in A, 10 kg in B → A keeps its own 7.5 kg',await E(()=>sug('clr',['clr',3,12,20,60,1,1.25],'A').w)===7.5);
await E(()=>{const d=D();d.logs.push({pr:[],date:new Date(2026,11,20,20).getTime(),wk:'V',dur:55,ex:{clr:[{w:12.5,r:14}]},note:'',...workoutTotals({clr:[{w:12.5,r:14}]}),tg:{},nx:{}});save()});
ok(tag+'13. …but 12.5 kg since in H2 → A proposes 12.5 kg',await E(()=>sug('clr',['clr',3,12,20,60,1,1.25],'A').w)===12.5);
ok(tag+'13. Once an Upper/Lower/Upper workout is saved, older versions cannot read it (the warning is right)',!(await oldOK()));
await E(()=>{D().pf.flex=1;D().wf['2026-12-21']=3;D().logs=D().logs.filter(l=>l.date<new Date(2026,11,21).getTime());save();navigate('today')});
let tu=await txt();
ok(tag+'13. Weekly mode, 3: suggested H1, left H1 · B · H2',tu.includes('Séance proposée : H1 — Haut : Pecs & Dos')&&tu.includes('Reste : H1 Haut : Pecs & Dos · B Bas : Jambes & Abdos'),tu.slice(0,400));
await E(()=>{D().wf['2026-12-21']=4;save();go()});
ok(tag+'13. 4: H3 "Haut : Épaules, Pecs & Bras" instead of D',JSON.stringify(await p.locator('#v .r button').evaluateAll(b=>b.map(x=>x.textContent).filter(x=>/^(H\d|B|[A-Z])$/.test(x))))==='["H1","B","H2","H3"]'&&(await txt()).includes('Haut : Épaules, Pecs & Bras'));
await E(()=>{navigate('plan')});
ok(tag+'13. Plan: the Upper/Lower/Upper programmes, their sets at 60 min, the compatibility note',(await p.locator('.wft[data-n="3"]').textContent()).includes('H1 Haut : Pecs & Dos')&&(await p.locator('.wft[data-n="3"]').textContent()).includes('séances de 60 min')&&(await p.locator('.wft[data-n="3"]').textContent()).includes(`Dos ${(await planned(['U','L','V'])).bk} `)&&(await p.locator('.wft[data-n="4"]').textContent()).includes('H3 Haut : Épaules, Pecs & Bras')&&(await txt()).includes('ne sont lisibles que par cette version'));
await E(()=>{const x=JSON.parse(localStorage.getItem('duofit'));x.d.F.pf.split='ulu';x.d.M.sched={'1':'U','3':'L','5':'V'};localStorage.setItem('duofit',JSON.stringify(x))});await p.reload();await E(()=>{go()});
ok(tag+'13. Reopened: kept for both profiles',await E(()=>S.d.M.pf.split==='ulu'&&S.d.F.pf.split==='ulu'));
ok(tag+'13. Fixed days saved by the first build of this PR (U/L/V) read back as A/B/C',await E(()=>JSON.stringify(D().sched))==='{"1":"A","3":"B","5":"C"}');
await E(()=>{S.p='F';save();navigate('set')});
ok(tag+'13. Elle: programme switch available',await p.locator('#splitc .sg button.on').count()===1);
await E(()=>{S.p='M';save();navigate('set')});
await tap(p.locator('#splitc .sg button',{hasText:'A / B / C'}));
ok(tag+'13. Back to his A/B/C any time, fixed days untouched',await E(()=>D().pf.split===undefined&&JSON.stringify(D().sched))==='{"1":"A","3":"B","5":"C"}');
await E(()=>{S.lg='en';save();go()});
ok(tag+'13. English',(await txt()).includes('3-session programme')&&(await txt()).includes('Upper / Lower / Upper')&&(await txt()).includes('sets per week with your 60-min sessions'));
await E(()=>{S.lg='fr';save();go()});
// ======================================================================= 16. v2026-12-07i: last week's missed workout first
// Asked by Invictus: when only 2 of 3 are done, C (legs) must not be the one that always skips. Not an extra workout: the
// new week starts with the missed one; yesterday's muscles still come first; nothing carried after a week off.
const jan=(d,h=8)=>new Date(2027,0,d,h,0).getTime(),dec=(d,h=18)=>new Date(2026,11,d,h,0).getTime();
const mk=(date,wk,off)=>E(([date,wk,off])=>{const ex=off?{}:Object.fromEntries(prog()[wk].ex.map(e=>[e[0],[{w:20,r:10}]]));
  const l={pr:[],date,wk,dur:50,note:'',ex,...workoutTotals(ex),tg:{},nx:{}};if(off){l.off=1;l.mg=off}D().logs.push(l);D().logs.sort((a,b)=>a.date-b.date);save()},[date,wk,off||null]);
await p.clock.pauseAt(jan(4));
await E(()=>{S.p='M';S.lg='fr';const d=D();d.cur=null;d.logs=[];d.pf.flex=1;delete d.pf.split;d.wf={'2026-12-28':3};U.tab='today';U.pick=null;U.wfe=0;save()});
await mk(dec(28),'A');await mk(dec(30),'B');await E(()=>{go()});tx=await txt();
ok(tag+'16. Monday after A + B (C missed): the week starts with C',await E(()=>wkPlan().plan.join(''))==='CAB'&&tx.includes('Séance proposée : C — Jambes & Épaules'),tx.slice(0,200));
ok(tag+'16. Said why, in the week card',tx.includes('reportée de la semaine dernière'));
await mk(jan(3,10),'X',['lg']);await E(()=>{go()});
ok(tag+'16. Legs trained yesterday: yesterday\'s rule still wins (not C today)',await E(()=>wkPlan().next)!=='C'&&!(await txt()).includes('reportée de la semaine dernière'));
await E(()=>{D().logs=D().logs.filter(l=>!l.off);save()});
await mk(jan(4,9),'C');await p.clock.pauseAt(jan(5));await E(()=>{go()});
ok(tag+'16. C done on Monday: the rest of the week as usual (A, B), nothing carried any more',await E(()=>wkPlan().plan.join('')+'|'+wkPlan().carried.join(''))==='AB|');
await E(()=>{D().logs=[];save()});await p.clock.pauseAt(jan(11));await E(()=>{go()});
ok(tag+'16. After a week with nothing done (holidays): plain A, B, C',await E(()=>wkPlan().plan.join('')+'|'+wkPlan().carried.join(''))==='ABC|');
// fixed days: offered in one tap, the days stay as set
await E(()=>{const d=D();d.pf.flex=0;d.sched={'1':'A','3':'B','5':'C'};save()});await mk(jan(4,18),'A');await mk(jan(6,18),'B');await E(()=>{go()});
tx=await txt();
ok(tag+'16. Fixed days, Monday after C was missed: offered, today\'s A still the default',tx.includes('C Jambes & Épaules : ratée la semaine dernière.')&&tx.includes('Aujourd\'hui : A'),tx.slice(0,300));
await tap(p.locator('.fxm button',{hasText:'Faire C aujourd\'hui'}));
ok(tag+'16. One tap: C chosen for today, the fixed days unchanged',await E(()=>U.pick==='C'&&JSON.stringify(D().sched)==='{"1":"A","3":"B","5":"C"}')&&await p.locator('.fxm button').count()===0);
await mk(jan(11,19),'C');await E(()=>{U.pick=null;go()});
ok(tag+'16. Once C is done this week: no more offer',!(await p.locator('.fxm').count()));
// weekly mode: three weeks in a row at 2 of 3 → a suggestion, never a change by itself
await E(()=>{const d=D();d.pf.flex=1;d.logs=[];d.wf={'2026-12-28':3};save()});
for(const [a,b] of [[dec(28),dec(30)],[jan(4,18),jan(6,18)],[jan(11,18),jan(13,18)]]){await mk(a,'A');await mk(b,'B')}
await p.clock.pauseAt(jan(18));await E(()=>{go()});tx=await txt();
ok(tag+'16. 3 weeks at 2 of 3: suggests 2 full-body workouts (nothing changed by itself)',tx.includes('Ces 3 dernières semaines : 2 séances faites sur 3')&&await E(()=>wkPlan().n)===3);
await tap(p.locator('.wtwo button'));
ok(tag+'16. One tap: 2 this week (X, Y)',await E(()=>wkPlan().n===2&&freqT()[2].join('')==='XY'));
ok(tag+'16. Fits the screen',await E(()=>document.documentElement.scrollWidth<=innerWidth));
await E(()=>{S.lg='en';save();go()});
ok(tag+'16. English',await E(()=>t('wfCarry')('C')).then(x=>x.includes('carried over from last week')));
await E(()=>{S.lg='fr';const d=D();d.logs=[];d.wf={};delete d.pf.flex;save();go()});
ok(tag+'No errors, no native dialogs',!errs.length&&await E(()=>window.__nd.length===0),errs.join(' | '));
await ctx.close();
}
console.log(`\n${R.length-fails}/${R.length} passed`);
await b.close();server.close();process.exit(fails?1:0);
})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
