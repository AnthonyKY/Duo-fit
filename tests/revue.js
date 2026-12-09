// v2026-12-03b — Astra's review of 7fbaf2c, each point reproduced first, then fixed:
//  2. the target saved last time (nx) was proposed whatever today's rep range (40 kg × 9 in a 12–15 workout)
//  3. Mode Ermite lengthened rests after the time budget was applied (60 min → up to 69 min, preview ≠ workout)
//  4. a programme change mid-week planned from keys only (C then Upper/Lower/Upper → H1 + B: legs twice, H2 dropped)
//  + "dos sensible": the back check-in before every workout (leg day included), the in-workout button kept after "Ça va"
//  + short workouts no longer drop the same muscles every time: arms kept (superset first) and legs at every length
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const R=[];let fails=0;const ok=(n,c,x='')=>{const l=(c?'PASS ':'FAIL ')+n+(x?' — '+String(x).slice(0,400):'');R.push(l);console.log(l);if(!c)fails++};
(async()=>{
const server=http.createServer((req,res)=>{const route=new URL(req.url,'http://x').pathname,name=route===base?'index.html':route.slice(base.length);
  if(!route.startsWith(base)||!FILES.includes(name)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',name.endsWith('html')?'text/html; charset=utf-8':name.endsWith('js')?'application/javascript':name.endsWith('png')?'image/png':'application/manifest+json');
  res.end(fs.readFileSync(path.join(root,name)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+base;
const b=await BR.launch();
const ctx=await b.newContext({...BR.dev('iPhone SE'),locale:'fr-FR',timezoneId:'Europe/Paris'});await ctx.addInitScript(IOS);
const p=await ctx.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
// Thursday 3 December 2026, 19:00
const T0=new Date(2026,11,3,19).getTime();await p.clock.install({time:T0});await p.clock.pauseAt(T0+1000);
await p.goto(url);await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
const E=(f,a)=>p.evaluate(f,a),txt=async()=>(await p.textContent('#v')).replace(/[  ]/g,' ');
// made-up data
await E(()=>{for(const k of['M','F']){const d=S.d[k];d.logs=[];d.cur=null;d.rq={};delete d.wf;delete d.pf.flex;delete d.pf.split;d.pf.erm=false}
  S.d.M.pf.gear=['M','DB','C','SM','BB','EZ','KB'];S.p='M';S.lg='fr';U.tab='today';save();go()});

// ======================================================================= 2. today's rep range drives the target
const tg=await E(()=>{const d=D();d.logs=[];const mk=sets=>{const e=['lpd',3,8,12,120,2],o=nextOf('lpd',sets,e,0);d.logs=[{pr:[],date:Date.now()-864e5,wk:'B',dur:50,ex:{lpd:sets},note:'',...workoutTotals({lpd:sets}),tg:{lpd:[3,8,12,2]},nx:{lpd:{w:o.w,r:o.r,k:o.k,n:o.n,lo:o.lo,hi:o.hi}}}]};
  const s=(w,r)=>[{w,r},{w,r},{w,r}],f=x=>`${x.w}x${x.r}`;
  mk(s(40,8));const same=f(sug('lpd',['lpd',3,8,12,120,2],'B')),up=sug('lpd',['lpd',3,12,15,90,1],'D'),low=f(sug('lpd',['lpd',3,5,8,150,2],'B'));
  mk(s(40,12));const top=f(sug('lpd',['lpd',3,12,15,90,1],'D')),topSame=f(sug('lpd',['lpd',3,8,12,120,2],'B'));
  return{same,up:f(up),upT:up.t,low,top,topSame}});
ok('2. Same range as last time: the saved target is kept (40 kg × 9)',tg.same==='40x9',JSON.stringify(tg));
ok('2. Today 12–15 after 40 kg × 8: load lowered, 12 reps — not 40 kg × 9',tg.up==='35x12'&&tg.upT.includes('fourchette du jour : 12–15'),tg.up+' '+tg.upT);
ok('2. Today 5–8 after 40 kg × 8: heavier, 5 reps',tg.low==='42.5x5',tg.low);
ok('2. Today 12–15 after 40 kg × 12: same load, 12 reps (no rep added only because the range moved)',tg.top==='40x12',tg.top);
ok('2. Top of 8–12 reached, same range: heavier as before (42.5 kg × 8)',tg.topSame==='42.5x8',tg.topSame);

// ======================================================================= 3. Mode Ermite inside the time budget
const er=await E(()=>{const d=D(),out=[];d.pf.erm=true;d.pf.back=false;const now=Date.now();
  const refs={ms:[40,10],idp:[30,10],dsp:[30,10],ibb:[50,8],lpd:[60,10],csr:[50,10],lp:[140,10],slc:[45,12],cp:[50,10],clr:[10,15],mlr:[30,15],rpd:[30,12],idc:[14,10],fdp:[32,8]};
  d.logs=[];d.rq={};for(const [id,[w,r]] of Object.entries(refs)){d.rq[id]={w,r,src:'m',at:now-90*864e5};const ex={[id]:[{w:Math.round(w*0.8),r}]};d.logs.push({pr:[],date:now-3*864e5,wk:'A',dur:50,ex,note:'',...workoutTotals(ex),tg:{},nx:{}})}
  let n=0,long=0;for(const tm of [30,45,60,75,90])for(const w of ['A','B','C','D','U','L','V','E','X','Y','Z']){d.pf.time=tm;d.cur=null;const pv=eff(w);start(w,0);const c=d.cur;if(!c){out.push(w+tm+' not started');continue}n++;
    const tot=budgetParts(c.pl,pv.cm,pv.wm).total,pvt=budgetParts(pv.ex,pv.cm,pv.wm).total;
    if(tot>tm*60)out.push(`${w}${tm}: ${(tot/60).toFixed(1)} min`);if(Math.abs(tot-pvt)>1)out.push(`${w}${tm}: preview ${(pvt/60).toFixed(1)} ≠ ${(tot/60).toFixed(1)}`);
    if(c.pl.some(e=>rqOn(e[0])&&!e[8]&&e[4]>=120))long++;d.cur=null}
  d.pf.time=60;d.pf.erm=false;return{out,n,long}});
ok(`3. Ermite on, 11 workouts × 30/45/60/75/90 min: every workout within its length, preview = workout (${er.n} checked)`,!er.out.length&&er.n===55,er.out.join(' | '));
ok('3. The full rests of the exercises being won back are still there (≥ 120 s)',er.long>=40,er.long);

// ======================================================================= 4. programme or number changed mid-week: from what was really done
const sw=await E(()=>{const d=D(),out={};d.pf.flex=1;const mon=wk(Date.now()),at=(i,h=18)=>{const t=new Date(mon);t.setDate(t.getDate()+i);t.setHours(h);return t.getTime()};
  const run=(label,split,n,done)=>{d.logs=[];if(split==='ulu')d.pf.split='ulu';else delete d.pf.split;d.wf={[isoDay(mon)]:n};
    for(const [i,w] of done){const ex={};for(const e of prog()[w].ex)ex[e[0]]=[{w:20,r:10}];d.logs.push({pr:[],date:at(i),wk:w,dur:50,ex,note:'',...workoutTotals(ex),tg:{},nx:{}})}
    out[label]=wkPlan(at(Math.max(...done.map(x=>x[0]))+1,9)).plan.join(',')};
  run('C→ulu3','ulu',3,[[0,'C']]);run('L→abc3','abc',3,[[0,'L']]);run('C,A→ulu4','ulu',4,[[0,'C'],[1,'A']]);run('A,B→abc4','abc',4,[[0,'A'],[1,'B']]);run('U→abc3','abc',3,[[0,'U']]);
  d.logs=[];delete d.pf.split;delete d.pf.flex;delete d.wf;return out});
ok('4. Legs C done, then Haut/Bas/Haut: H1 + H2 left (no 2nd legs workout)',sw['C→ulu3']==='U,V',JSON.stringify(sw));
ok('4. Lower B done, then A/B/C: A + B left',sw['L→abc3']==='A,B',sw['L→abc3']);
ok('4. C and A done, then Haut/Bas/Haut × 4: H2 + H3 left',sw['C,A→ulu4']==='V,E',sw['C,A→ulu4']);
ok('4. Same programme, number changed (A, B done, 3 → 4): C + D left, as before',sw['A,B→abc4']==='C,D',sw['A,B→abc4']);
ok('4. H1 done, back to A/B/C: B + C left',sw['U→abc3']==='B,C',sw['U→abc3']);

// ======================================================================= back check-in before every workout ("dos sensible")
await E(()=>{D().pf.back=true;D().cur=null;U.chk=null;U.pick='C';save();go()});
await p.locator('#v button',{hasText:'Commencer la séance'}).evaluate(b=>b.click());
ok('Dos sensible: leg workout C asks the back question first',(await txt()).includes('comment va ton dos aujourd\'hui')&&await E(()=>U.chk==='C'&&!cur()));
await p.locator('#v button.bkx',{hasText:'Ça va'}).evaluate(b=>b.click());
ok('"Ça va": C starts as planned',await E(()=>cur()?.wk==='C'&&cur().back===0));
ok('…and the in-workout button stays for pain that starts later',await p.locator('.bkbtn').count()===1);
await p.locator('.bkbtn').evaluate(b=>b.click());await p.locator('.bkp button',{hasText:'Gêne légère'}).evaluate(b=>b.click());
ok('Mild discomfort during the workout: recorded, loads adapted',await E(()=>cur().back===1)&&(await txt()).includes('gêne légère'));
await E(()=>{D().cur=null;D().pf.back=false;U.pick='A';save();go()});
await p.locator('#v button',{hasText:'Commencer la séance'}).evaluate(b=>b.click());
ok('Back option off: starts directly, no question',await E(()=>cur()?.wk==='A'&&!U.chk));
await E(()=>{D().cur=null;D().pf.back=true;save();go()});

// ======================================================================= short workouts: no muscle always left out
// the accessories are drawn at random per block: every claim below holds for every draw (40 redraws each)
const vol=await E(()=>{const d=D(),bad=[],keep=JSON.stringify(d.draw||{});const T={abc3:['A','B','C'],abc4:['A','B','C','D'],ulu3:['U','L','V'],ulu4:['U','L','V','E'],fb2:['X','Y'],fb1:['Z']};
  for(let k=0;k<40;k++)for(const [name,ws] of Object.entries(T))for(const tm of [30,45,60,75,90]){d.draw={};d.pf.time=tm;const s={};for(const w of ws){const e=eff(w);if(e.unavailable||e.dur>tm)bad.push(`${name} ${w} ${tm}: ${e.dur} min`);for(const x of e.ex){const g=GR[x[0]];s[g]=(s[g]||0)+x[1]}}
    for(const g of ['ch','bk','sh','ar','lg'])if(!s[g])bad.push(`${name} ${tm} min: ${g} 0`)}
  d.pf.time=60;d.draw=JSON.parse(keep);return[...new Set(bad)]});
ok('Every programme at 30/45/60/75/90 min, 40 draws each: chest, back, shoulders, arms and legs always kept, each workout within its length',!vol.length,vol.join(' | '));
const arms=await E(()=>{const d=D(),keep=JSON.stringify(d.draw||{}),o={30:99,45:99,60:99};for(let k=0;k<40;k++)for(const tm of [30,45,60]){d.draw={};d.pf.time=tm;let a=0;for(const w of ['U','L','V'])for(const x of eff(w).ex)if(GR[x[0]]==='ar')a+=x[1];o[tm]=Math.min(o[tm],a)}d.pf.time=60;d.draw=JSON.parse(keep);return o});
ok('Haut/Bas/Haut, direct arm sets per week whatever the draw: ≥ 4 at 30 min (was 0), ≥ 6 at 45 min (was 4), 12 at 60 min',arms[30]>=4&&arms[45]>=6&&arms[60]>=12,JSON.stringify(arms));
// v2026-12-07i: calves in his A/B/C (asked by Invictus; before, only in Haut/Bas/Haut or as a 75-min bonus on C)
const calf=await E(()=>{const d=D(),keep=JSON.stringify(d.draw||{}),pf={...d.pf},o={};for(const lvl of ['beg','int','adv'])for(const tm of [45,60,75]){let m=99;for(let k=0;k<20;k++){d.draw={};d.pf.time=tm;d.pf.lvl=lvl;
  m=Math.min(m,eff('C').ex.filter(x=>x[0]==='scm'||x[0]==='lpc').reduce((a,x)=>a+x[1],0))}o[lvl+tm]=m}Object.assign(d.pf,pf);d.draw=JSON.parse(keep);return o});
ok('His C (legs): calves kept from 60 min at every level, whatever the draw (was 0 below 75 min)',calf.beg60>=2&&calf.int60>=2&&calf.adv60>=2&&calf.int75>=3,JSON.stringify(calf));
// v2026-12-07m (asked by Invictus): the decline sit-up and the cable crunch with the abs (core list); the 45° back extension of his
// photo is hip extension — with the glute accessories, filed under Fessiers. All three left out on back-sensitive days
const abs=await E(()=>{const d=D(),pf={...d.pf},keep={M:JSON.stringify(S.d.M.draw||{}),F:JSON.stringify(S.d.F.draw||{})},p0=S.p;
  const r={core:['cc','dsu'].every(x=>PAT.core.includes(x))&&!PAT.core.includes('bex'),glute:PAT.gluiso.includes('bex'),
    groups:[GR.cc,GR.dsu,GR.bex,GN[GR.bex][1]].join(),names:nm('dsu')+' / '+nm('bex')};
  d.pf.back=true;r.backOut=!['cc','dsu'].some(x=>allowed('core','pl').includes(x))&&!allowed('gluiso','ckb').includes('bex');
  d.pf.back=false;d.pf.lvl='beg';r.beg=allowed('core','pl').includes('dsu')&&allowed('gluiso','ckb').includes('bex');Object.assign(d.pf,pf);
  // what actually comes out of the draw: his B (abs slot) and L (75-min glute bonus), her C (glute accessory) and Y (75-min abs bonus)
  const pf2={M:{...S.d.M.pf},F:{...S.d.F.pf}};for(const k of['M','F'])Object.assign(S.d[k].pf,{back:false,lvl:'int'}); // same settings for both, whatever earlier checks left
  const seen=(p,w,o)=>{S.p=p;const s=new Set();for(let k=0;k<80;k++){const x=draw(w,true);s.add([...x.ids,...(x.bon||[])][o])}return[...s]};
  r.hisB=seen('M','B',6);r.hisL=seen('M','L',SL.M.L.length);r.herC=seen('F','C',2);r.herY=seen('F','Y',SL.F.Y.length);
  // reps that belong to the exercise: never the 20–40 "reps" of the plank whose slot they take
  S.p='M';r.rM=[rangeFor('B',6,'dsu'),rangeFor('L',SL.M.L.length,'bex')].join('|');S.p='F';r.rF=rangeFor('Y',SL.F.Y.length,'dsu').join('-');
  for(const k of['M','F'])S.d[k].pf=pf2[k];S.d.M.draw=JSON.parse(keep.M);S.d.F.draw=JSON.parse(keep.F);S.p=p0;return r});
ok('Abs: cable crunch and decline sit-up in the core list, the 45° back extension with the glute accessories (Fessiers), not in the abs',abs.core&&abs.glute&&abs.groups==='co,co,gl,Fessiers'&&abs.names==='Relevé de buste au banc incliné / Extension lombaire au banc à 45°',JSON.stringify(abs));
ok('…all three left out on back-sensitive days, open to beginners',abs.backOut&&abs.beg,JSON.stringify(abs));
ok('…drawn where they belong: sit-up in his B abs slot and her 75-min abs bonus, back extension in his L glute bonus and her C, never in an abs slot',
  abs.hisB.includes('dsu')&&!abs.hisB.includes('bex')&&abs.herY.includes('dsu')&&!abs.herY.includes('bex')&&abs.hisL.includes('bex')&&abs.herC.includes('bex'),JSON.stringify(abs));
ok('…their own rep range (10–15), not the plank\'s 20–40 when they take its slot',abs.rM==='10,15|10,15'&&abs.rF==='10-15',abs.rM+' '+abs.rF);
// v2026-12-07m (asked by Invictus): "précise bien quand c'est un exo où je dois faire attention au dos" — every exercise that loads
// the lower back or puts it at risk when the form slips carries ⚠️ dos and one line on what to watch, wherever it is shown
const bk=await E(()=>{const d=D(),pf={...d.pf},sub={...d.sub},keep=JSON.stringify(d.draw||{}),r={};
  r.data=AX.every(id=>BK[id])&&Object.entries(BK).every(([id,x])=>id in E&&x.length===2&&x.every(s=>s.length>20))&&['lp','ulp','hp','sht','ms','dpo'].every(id=>BK[id]);
  d.pf.back=false;d.pf.lvl='int';d.sub.C0='lp';d.sub.C1='rdl';d.draw={};U.pick='C';U.tab='today';go();
  const tag=id=>!!document.querySelector(`.exl[data-planned="${id}"] .bkx`),planned=[...document.querySelectorAll('.exl[data-planned]')].map(x=>x.dataset.planned);
  r.today=planned.every(id=>tag(id)===!!BK[id])&&tag('lp')&&tag('rdl')&&planned.some(id=>!BK[id]);
  r.main=mainCard().includes('Presse à cuisses · ⚠️ dos</option>')&&mainCard().includes('>Leg curl assis</option>');
  start('C');const cards=[...document.querySelectorAll('#v .c')].filter(c=>c.querySelector('h2')),of=id=>cards.find(c=>c.querySelector('h2').textContent===nm(id));
  r.cards=cx().every((_,i)=>{const c=of(sid(i));return!!c&&!!c.querySelector('.bkw')===!!BK[sid(i)]});
  r.lp=of('lp')?.querySelector('.bkw')?.textContent||'';r.rdl=of('rdl')?.querySelector('.bkw')?.textContent||'';
  r.fit=[...document.querySelectorAll('.bkw')].every(x=>x.getBoundingClientRect().right<=x.closest('.c').getBoundingClientRect().right+0.5&&x.scrollWidth<=x.clientWidth+1);
  U.open=cx().findIndex((_,i)=>sid(i)==='rdl');go();r.guide=document.querySelectorAll('#v .bkw').length===cx().filter((_,i)=>BK[sid(i)]).length; // the guide does not repeat it
  U.open=-1;U.sw=cx().findIndex((_,i)=>sid(i)==='lp');go();
  const rows=[...document.querySelectorAll('.swp .swr')].map(x=>({id:Object.keys(E).find(k=>nm(k)===x.querySelector('span').firstChild.textContent.trim()),bk:!!x.querySelector('.bkx')}));
  r.swap=rows.length>1&&rows.every(x=>x.id&&x.bk===!!BK[x.id])&&rows.some(x=>x.bk)&&rows.some(x=>!x.bk);
  U.sw=null;showMotion('rdl');const dl=document.getElementById('movement');r.demo=dl?.querySelector('.bkw')?.textContent||'';dl?.close();dl?.remove();
  showMotion('le');const dl2=document.getElementById('movement');r.demoNone=!dl2?.querySelector('.bkw');dl2?.close();dl2?.remove();
  d.cur=null;U.tab='lib';go();const lc=id=>[...document.querySelectorAll('#ll .c')].find(c=>c.querySelector('b')?.textContent===nm(id));
  r.lib=!!lc('rdl')?.querySelector('.bkt')&&!!lc('rdl')?.querySelector('.bkw')&&!lc('le')?.querySelector('.bkt')&&lc('le')?.textContent.includes('✓ Ménage le dos');
  Object.assign(d.pf,pf);d.sub=sub;d.draw=JSON.parse(keep);U.pick=null;U.tab='today';save();go();return r});
ok('⚠️ dos: every exercise left out on back-sensitive days has its line, plus leg press, hip thrust, seated presses and pullover',bk.data,JSON.stringify(bk));
ok('…in Today\'s list next to exactly those exercises, and in the main-lift picker',bk.today&&bk.main,JSON.stringify(bk));
ok('…on the workout card, always shown, only for those; "left out on back-sensitive days" only when it is the case; inside the card on iPhone SE',
  bk.cards&&bk.lp.includes('Fesses et bas du dos collés au siège')&&!bk.lp.includes('retiré')&&bk.rdl.includes('Dos plat tout du long')&&bk.rdl.includes('(retiré les jours dos sensible)')&&bk.fit&&bk.guide,JSON.stringify(bk));
ok('…in ⇄ Changer, the demo and the library (⚠️ instead of ✓ Ménage le dos)',bk.swap&&bk.demo.includes('Dos plat')&&bk.demoNone&&bk.lib,JSON.stringify(bk));
// a pair is tried before an accessory goes: when the time is that short, the arm pair is done as a superset, not dropped
const pr=await E(()=>{const ex=[['idp',3,8,12,120,2,2,0],['lpd',3,8,12,120,2,2.5,1],['bcc',2,10,12,60,1,1,5],['oce',2,10,15,60,1,2.5,6]];return pairOne(ex,[5,6])&&ex[2][8]===1&&ex[3][8]===2&&ex[2][4]===15});
ok('pairOne(): biceps then triceps back to back, 15 s between them',pr);

// v2026-12-04f — every planned workout within its time: every programme (his A/B/C/D, Upper/Lower/Upper with E, X/Y/Z, her
// A/B/C, and since v2026-12-07h her D/X/Y/Z), every level, back-sensitive or not, hermit mode with references or not, 20 to 90 min, 4 draws each
const sweep=await E(()=>{const over=[],armsCut=[],core60=[];let n=0;const keep=JSON.stringify(S);
  for(const k of ['M','F']){S.p=k;const pf=D().pf;for(const split of (k==='M'?['abc','ulu']:['abc'])){if(split==='ulu')pf.split='ulu';else delete pf.split;
    const ws=k==='M'?(split==='ulu'?['U','L','V','E','X','Y','Z']:['A','B','C','D','X','Y','Z']):['A','B','C','D','X','Y','Z']; // Elle: D, X, Y, Z since v2026-12-07h
    for(const lvl of ['beg','int','adv'])for(const back of [false,true])for(const erm of [false,true])for(const time of [20,30,45,60,75,90]){Object.assign(pf,{lvl,back,time,erm,var:'bal'});D().rq=erm?{fdp:{w:40,r:10},idp:{w:34,r:10},lpd:{w:80,r:10},lp:{w:150,r:10}}:{};
      for(const w of ws){if(!prog()[w])continue;for(let r=0;r<4;r++){delete D().draw;const e=eff(w);n++;if(e.dur>time+0.01)over.push([k,split,lvl,back,erm,time,w,Math.round(e.dur*10)/10].join(' '));
        // his B: the trunk block goes first — never kept while his biceps or triceps lost a set; kept at 60 min
        if(k==='M'&&split==='abc'&&w==='B'){const co=e.ex.some(x=>GR[x[0]]==='co'),sets=p=>e.ex.filter(x=>PAT[p].includes(x[0])).reduce((a,x)=>a+x[1],0);
          if(co&&(sets('bi')<3||sets('tri')<3))armsCut.push([lvl,back,erm,time,sets('bi'),sets('tri')].join(' '));if(time===60&&!co&&!erm)core60.push([lvl,back].join(' '))}}}}}}
  S=JSON.parse(keep);save();return{n,over,armsCut,core60}});
ok(`Budgets: ${sweep.n} planned workouts (all programmes, levels, back on/off, hermit on/off, 20–90 min): none over its time`,sweep.n>4000&&!sweep.over.length,sweep.over.slice(0,8).join(' | '));
// (with hermit references, advanced, B is at 57–60 min: in about 1 draw in 4 the trunk block is what makes room — by design)
ok('Budgets: his B never keeps the trunk block while biceps or triceps lose a set, and keeps it at 60 min without hermit references (every level, back on/off)',!sweep.armsCut.length&&!sweep.core60.length,JSON.stringify({armsCut:sweep.armsCut.slice(0,6),core60:sweep.core60.slice(0,6)}));
ok('No errors',!errs.length,errs.join(' | '));
await ctx.close();

// ======================================================================= v2026-12-04h: nothing wider than the screen
// Seen on Invictus's iPhone 16 Plus: Profil → Mode Ermite → "Ajouter une référence" — the exercise list took the width of
// its longest name ("Pull-over haltère (allongé dans la longueur du banc)", 574 px), so the list, the reps box and the
// button went past the card and the whole page slid sideways. Swept here: every tab and every form that opens, with
// made-up data (the fixture written by 2026-12-04e), long machine and gym names, French and English, iPhone SE and 16 Plus.
{const raw=fs.readFileSync(path.join(__dirname,'fixtures','v2026-12-04e.json'),'utf8');const bad=[],herm=[];let n=0;
 for(const dev of ['iPhone SE','iPhone 16 Plus'])for(const lg of ['fr','en']){
  const D0=BR.dev(dev),vw=D0.viewport.width,c2=await b.newContext({...D0,locale:'fr-FR',timezoneId:'Europe/Paris',serviceWorkers:'block'});await c2.addInitScript(IOS);
  const q=await c2.newPage();q.setDefaultTimeout(8000);const qe=[];q.on('pageerror',e=>qe.push(e.message));
  await q.goto(url);await q.evaluate(r=>localStorage.setItem('duofit',r),raw);await q.reload();
  const longEx=await q.evaluate(lg=>{S.lg=lg;const d=D();d.gyms=[{id:'g1',n:'Salle de sport du centre-ville (sous-sol)'}];d.gym='g1';
    d.mach={m1:{ex:'ms',n:'Machine convergente très longue',g:'g1',set:'Siège cran 4, dossier cran 2, poignées hautes',inc:2.5,as:0},m2:{ex:'apu',n:'Assist',g:'g1',set:'',inc:5,as:1}};
    d.lm={'g1|ms':'m1'};save();go();return Object.keys(E).sort((a,b)=>nm(b).length-nm(a).length)[0]},lg);
  const states=[['today',{}],['plan',{}],['lib',{}],['prg',{}],['hist',{}],['set',{}],['set',{rqa:1}],['set',{mca:1}],['set',{gya:1}],['set',{gyp:1}],['set',{bk:true}],
    ['set',{asg:'m1'}],['set',{mce:'m1'}],['set',{prex:1}],['today',{off:{i:null,d:'2026-11-18',g:[]}}],['today',{wuo:1}],['today',{sw:0}],['today',{ss:0}],['today',{add:1}],
    ['today',{note:'ms'}],['today',{rf:'cur'}],['today',{tl:true}],['today',{wfe:1}],['today',{chk:'B'}],['prg',{ex:longEx}],['prg',{more:true}],['lib',{open:0}],['lib',{pick:'B'}],['hist',{ball:true}]];
  for(const [tab,u] of states){n++;
   const r=await q.evaluate(([tab,u,vw,longEx])=>{U.tab=tab;Object.assign(U,u);try{go();if(u.rqa)$('rq-ex').value=longEx}catch(e){return{err:e.message}}
     const clip=e=>{for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement)if(/auto|hidden|clip|scroll/.test(getComputedStyle(a).overflowX))return true;return false};
     const off=[...document.querySelectorAll('#v *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>vw+1&&!clip(e)}).slice(0,3)
       .map(e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+':'+Math.round(e.getBoundingClientRect().right)+' "'+(e.textContent||'').trim().slice(0,30)+'"');
     let f=null;if(u.rqa){const card=$('erm').getBoundingClientRect(),R=x=>Math.round(x.getBoundingClientRect().right);
       f={card:Math.round(card.right),list:R($('rq-ex')),reps:R($('rq-r')),btn:R(document.querySelector('.rqf>button')),x:Math.round(document.querySelector('.rqf .r>span').getBoundingClientRect().width)}}
     for(const k of Object.keys(u))delete U[k];return{doc:document.documentElement.scrollWidth-vw,off,f}},[tab,u,vw,longEx]);
   if(r.err||r.doc>0||r.off.length)bad.push(`${dev} ${lg} ${tab} ${JSON.stringify(u)}: ${r.err||''} +${r.doc}px ${r.off.join(' | ')}`);
   if(r.f)herm.push({dev,lg,...r.f})}
  if(qe.length)bad.push(`${dev} ${lg}: ${qe.slice(0,2).join(' | ')}`);await c2.close()}
 ok('Mode Ermite, "Ajouter une référence" with the longest exercise name chosen: the list, the reps box and the button stay inside the card, the "×" only takes its own width',
   herm.length===4&&herm.every(h=>h.list<=h.card&&h.reps<=h.card&&h.btn<=h.card&&h.x<40),JSON.stringify(herm));
 ok(`Nothing wider than the screen: ${n} screens (every tab, every form that opens, long machine/gym names) on iPhone SE and 16 Plus, French and English`,!bad.length,bad.slice(0,4).join(' || '))}
console.log(`\n${R.length-fails}/${R.length} passed`);
await b.close();server.close();process.exit(fails?1:0);
})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
