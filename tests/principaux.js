// v2026-12-07l — asked by Invictus:
// 1. "définir moi-même les exercices principaux, dans un lot que tu proposes": Planning → "Mes exercices principaux". For
//    each main movement of each session, pick the exercise from the list the programme allows (same rules as the draw:
//    equipment, level, back, overhead), or "Au choix de l'appli" (the usual draw, kept for a block). Same storage as
//    "Toujours" in a workout. The main movements themselves stay (they carry the progression and open the session).
// 2. "un calendrier complet où ça coche les jours où je suis allé à la salle": a month calendar on top of History.
// Fictional data only.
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
const T0=new Date(2026,11,9,12,0).getTime();await p.clock.install({time:T0});await p.clock.pauseAt(T0+1000);
await p.goto(url);await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
const E=(f,a)=>p.evaluate(f,a),tap=loc=>loc.evaluate(el=>el.click()),tag=`[${dev}] `,fits=()=>E(()=>document.documentElement.scrollWidth<=innerWidth);
await E(()=>{for(const k of['M','F']){const d=S.d[k];d.logs=[];d.cur=null;d.sub={};d.draw={}}const d=S.d.M;d.pf.gear=['M','C','DB','SM','BB','EZ','KB'];d.pf.back=false;d.pf.noOverhead=false;d.pf.lvl='int';d.pf.var='bal';delete d.pf.flex;
  d.sched={'1':'A','3':'B','5':'C'};S.p='M';S.lg='fr';U.tab='plan';save();go()});

// ===================================================================== 1. main exercises
let tx=await p.textContent('#mainc');
ok(tag+'1. Planning: "Mes exercices principaux", one entry per session of the week (fixed days: A, B, C)',tx.includes('Mes exercices principaux')&&await p.locator('#mainc details').count()===3);
const slots=await E(()=>mainWs().flatMap(w=>SL.M[w].map((x,o)=>x[1]==='m'?w+o:null).filter(Boolean)));
const sel=await p.locator('#mainc select').evaluateAll(s=>s.map(x=>x.dataset.main));
ok(tag+'1. One menu per main movement, none for accessories',JSON.stringify(sel)===JSON.stringify(slots),JSON.stringify([sel,slots]));
const opts=await E(()=>{const [pt,,bid]=slotOf('A',1);return{pool:allowed(pt,bid),menu:[...document.querySelector('[data-main="A1"]').options].map(o=>o.value)}});
ok(tag+'1. The list offered is the one the programme allows for that movement, plus "Au choix de l\'appli"',JSON.stringify(opts.menu)===JSON.stringify(['',...opts.pool])&&opts.pool.length>=2,JSON.stringify(opts));

const now0=await E(()=>draw('A').ids[1]),choice=opts.pool.find(x=>x!==now0);
await p.locator('#mainc details').first().evaluate(d=>d.open=true);
const acc0=await E(()=>{const dr=draw('A');return{ids:dr.ids.filter((x,o)=>SL.M.A[o][1]!=='m'),wu:dr.wu.join(',')}});
await p.selectOption('[data-main="A1"]',choice);
let st=await E(()=>({sub:D().sub.A1,ids:draw('A').ids,eff:eff('A').ex.map(e=>e[0]),n:$('notice').textContent}));
const acc1=await E(()=>{const dr=draw('A');return{ids:dr.ids.filter((x,o)=>SL.M.A[o][1]!=='m'),wu:dr.wu.join(',')}});
ok(tag+'1. Choosing a main exercise leaves the rest of the session as it was (accessories, warm-up)',JSON.stringify(acc0)===JSON.stringify(acc1),JSON.stringify([acc0,acc1]));
ok(tag+'1. Chosen: kept for A (same place as "Toujours"), the next A opens with it',st.sub===choice&&st.ids[1]===choice&&st.eff.includes(choice)&&st.n.includes('principal de A'),JSON.stringify(st));
ok(tag+'1. The other sessions do not change',await E(()=>!D().sub.B0&&!D().sub.C0));
ok(tag+'1. Profil lists it with the other pinned exercises',await E(()=>{navigate('set');return document.querySelector('#varc').textContent.includes(nm(D().sub.A1))}));
await E(()=>{U.tab='plan';go()});
await p.locator('#mainc details').first().evaluate(d=>d.open=true);
await p.selectOption('[data-main="A1"]','');
ok(tag+'1. "Au choix de l\'appli": back to the draw, shown as "En ce moment : …"',await E(()=>D().sub.A1===undefined)&&(await p.textContent('#mainc')).includes('En ce moment :'));
ok(tag+'1. … and the app\'s choice is the block\'s one again (not the exercise chosen before), the rest unchanged',await E(()=>draw('A').ids[1])===now0&&JSON.stringify(await E(()=>{const dr=draw('A');return{ids:dr.ids.filter((x,o)=>SL.M.A[o][1]!=='m'),wu:dr.wu.join(',')}}))===JSON.stringify(acc0));
// the rules of the draw still apply: an exercise no longer allowed is not offered, a pin that became impossible is said
await E(c=>{D().sub.A1=c;D().pf.gear=['M','C'];save();go()},choice);
st=await E(()=>{const [pt,,bid]=slotOf('A',1);return{pool:allowed(pt,bid),ok:allowed(pt,bid).includes(D().sub.A1),txt:document.querySelector('#mainc').textContent}});
ok(tag+'1. Equipment removed: the choice is not offered any more, said so, the app chooses',!st.ok?st.txt.includes("n'est plus possible"):true,JSON.stringify(st).slice(0,200));
ok(tag+'1. Only one exercise possible: said so',await E(()=>{const all=[...document.querySelectorAll('#mainc .mainr')];return all.some(r=>r.querySelectorAll('option').length===2)?document.querySelector('#mainc').textContent.includes('seul choix possible'):true}));
await E(()=>{D().pf.gear=['M','C','DB','SM','BB','EZ','KB'];delete D().sub.A1;save();go()});
// a value forged in the page is refused
await E(()=>{setMain('A',1,'lp');setMain('A',2,'dlr')});
ok(tag+'1. Refused: an exercise outside the movement\'s list, or an accessory slot',await E(()=>D().sub.A1===undefined&&D().sub.A2===undefined));
// weekly mode: all the sessions of his split; during a workout: not here
await E(()=>{D().pf.flex=1;D().wf={'2026-12-07':3};save();go()});
ok(tag+'1. Weekly mode: every session of the week template (A, B, C, D, X, Y, Z)',await E(()=>mainWs().join(''))==='ABCDXYZ');
await E(()=>{start('A');U.tab='plan';go()});
ok(tag+'1. During a workout: no change here, it says to use ⇄ Changer → Toujours',(await p.textContent('#mainc')).includes('Changer → Toujours')&&!(await p.locator('#mainc select').count()));
await E(()=>{D().cur=null;save();U.tab='plan';go()});
ok(tag+'1. Fits the screen',await fits());
await E(()=>{S.p='F';save();go()});
ok(tag+'1. Elle: her own sessions and main movements',await E(()=>mainWs().every(w=>known(P.F,w))&&!!document.querySelector('#mainc')));
await E(()=>{S.p='M';save();go()});

// ===================================================================== 2. the calendar
await E(()=>{const d=D();const L=(m,dd,wk,off)=>{const ex=off?{}:Object.fromEntries(prog()[wk].ex.map(e=>[e[0],[{w:20,r:10}]]));const l={pr:[],date:new Date(2026,m,dd,18).getTime(),wk,dur:50,note:'',ex,...workoutTotals(ex),tg:{},nx:{}};if(off){l.off=1;l.mg=['lg']}return l};
  d.logs=[L(10,24,'A'),L(10,26,'B'),L(11,1,'A'),L(11,3,'C'),L(11,5,'X',1),L(11,7,'A'),L(11,8,'B')];U.tab='hist';U.calM=undefined;save();go()});
tx=(await p.textContent('.calc')).replace(/\s+/g,' ');
ok(tag+'2. History opens on this month (décembre 2026), Monday first',/décembre 2026/i.test(tx)&&(await p.locator('.cal>b').first().textContent())==='Lu');
const cells=await p.locator('.cd').evaluateAll(c=>c.map(x=>({d:x.querySelector('span').textContent,c:x.className,m:x.querySelector('i').textContent})));
const by=Object.fromEntries(cells.map(x=>[x.d,x]));
ok(tag+'2. Days with a workout are filled with its letter (1 A, 3 C, 7 A, 8 B)',by['1'].c.includes('on')&&by['1'].m==='A'&&by['3'].m==='C'&&by['7'].m==='A'&&by['8'].m==='B'&&!by['2'].c.includes('on'),JSON.stringify([by['1'],by['3'],by['2']]));
ok(tag+'2. A workout done without the app is outlined with ✓ (5)',by['5'].c.includes(' of')&&by['5'].m==='✓');
ok(tag+'2. Today framed (9), the days to come dimmed',by['9'].c.includes('td')&&by['20'].c.includes('fu'));
ok(tag+'2. 1 December is a Tuesday: one empty cell first',await p.locator('.cal>span').count()===1);
ok(tag+'2. Count of the month: 5 workouts on 5 days',tx.includes('5 séances sur 5 jours'));
ok(tag+'2. No next month (it is the current one)',await p.locator('.calh button').nth(1).isDisabled());
await tap(p.locator('.calh button').first());tx=(await p.textContent('.calc')).replace(/\s+/g,' ');
ok(tag+'2. Previous month: novembre 2026 with its 2 workouts; no month before the first workout',/novembre 2026/i.test(tx)&&tx.includes('2 séances sur 2 jours')&&await p.locator('.calh button').first().isDisabled());
await tap(p.locator('.calh button').nth(1));
await tap(p.locator('.cd',{hasText:'8'}).first());
ok(tag+'2. Tapping a day shows its workout in the list',await E(()=>{const el=document.getElementById('h'+(D().logs.length-1));const r=el.getBoundingClientRect();return el.classList.contains('hl')&&r.top>=0&&r.bottom<=innerHeight+1}));
ok(tag+'2. Days without a workout do nothing',await p.locator('.cd',{hasText:'2'}).first().isDisabled());
ok(tag+'2. Fits the screen',await fits());
await tap(p.locator('.calh button').first());
await E(()=>{switchProfile('F')});
ok(tag+'2. Elle: her own calendar (no workout of his), on the current month even after his was moved back',/décembre 2026/i.test(await p.textContent('.calc'))&&(await p.textContent('.calc')).includes('Aucune séance ce mois-ci'));
await E(()=>{S.p='M';S.lg='en';save();go()});
tx=await p.textContent('.calc');
ok(tag+'English',/December 2026/i.test(tx)&&tx.includes('5 workouts on 5 days')&&await E(()=>t('mainCT'))==='My main exercises');
await E(()=>{S.lg='fr';save();go()});
ok(tag+'No errors, no native dialogs',!errs.length&&await E(()=>window.__nd.length===0),errs.join(' | '));
await ctx.close();
}
console.log(`\n${R.length-fails}/${R.length} passed`);
await b.close();server.close();process.exit(fails?1:0);
})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
