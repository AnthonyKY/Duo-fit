// v2026-12-04a — asked by Invictus (and specified with Astra): the same exercise on another machine (busy gym, another
// gym) must not mix loads. A machine is picked on the exercise (🏷️, last choice kept per gym), added with a short name,
// an optional gym, its settings and its load step; loads, targets, records and Ermite references are per machine,
// volume per muscle stays counted together. A new machine starts from a reference set by feel (no guessed conversion);
// the progress curve converts another machine to the usual one once both were used within 6 weeks. Counterweight
// machines: less weight = harder. Data from before = "Machine non précisée".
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
for(const dev of BR.device?[BR.device]:['iPhone SE','iPhone 16 Plus']){
const ctx=await b.newContext({...BR.dev(dev),locale:'fr-FR',timezoneId:'Europe/Paris'});await ctx.addInitScript(IOS);
const p=await ctx.newPage();p.setDefaultTimeout(8000);const errs=[];p.on("pageerror",e=>errs.push(e.message+" @ "+(e.stack||"").split("\n").slice(0,4).join(" < ")));
const T0=new Date(2026,11,4,18).getTime();await p.clock.install({time:T0});await p.clock.pauseAt(T0+1000);
await p.goto(url);await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
const E=(f,a)=>p.evaluate(f,a),txt=async()=>(await p.textContent('#v')).replace(/[  ]/g,' '),tag=`[${dev}] `;
const tap=loc=>loc.evaluate(el=>el.click()),fits=()=>E(()=>document.documentElement.scrollWidth<=innerWidth);
const finish=async()=>{await E(()=>{fin()});await tap(p.locator('#action-accept'));await E(()=>{U.sum=null;go()})};
const fill=(i,w,r)=>E(([i,w,r])=>{cur().ex[i].forEach(s=>{s.w=w;s.r=r;s.ok=1})},[i,w,r]);
// made-up history (before machines): machine shoulder press 40 kg × 10
await E(()=>{const d=S.d.M;d.logs=[];d.cur=null;d.rq={};d.pf.back=false;d.pf.erm=false;d.pf.w=80;for(const k of['mach','gyms','lm','gym'])delete d[k];
  const ex={ms:[{w:40,r:10},{w:40,r:10},{w:40,r:10}]};d.logs.push({pr:[],date:Date.now()-10*864e5,wk:'A',dur:50,ex,note:'',...workoutTotals(ex),tg:{},nx:{}});S.p='M';S.lg='fr';U.tab='today';U.pick='A';save();go()});
const iMs=()=>E(()=>cx().findIndex((e,k)=>sid(k)==='ms'));

// ======================================================================= 1. nothing set up: as before
ok(tag+'1. No gym yet: no gym line on Today',!(await p.locator('.gyl').count()));
await E(()=>{start('A',0)});let i=await iMs();
// Preview a movement over an active session without modifying sets or timer timestamps.
ok(tag+'Movement poses and variant coverage',await E(()=>motionIds.every(id=>
  motionPose(id,0)!==motionPose(id,.5)&&Array.from({length:21},(_,i)=>motionPose(id,i/20)).every(svg=>!svg.includes('NaN')))
  &&motionIds.every(id=>motionBtn(id,'').includes('showMotion'))&&!motionBtn('unknown','')&&ll().includes('Voir le mouvement')));
// review of PR #21 (2026-12-07): every drawing stays in its frame; look-alike pairs are told apart — the incline machine
// press goes up and forward, the chest press straight ahead; the incline lateral raise ends forward of the shoulders, the
// rear-delt fly in a T; the dead hang has straight arms and the feet off the floor
ok(tag+'Movement drawings stay in the frame (101 positions each); lip ≠ cp, lrr ≠ crd by their path; dead hang off the floor',await E(()=>{
  const pts=s=>[...s.matchAll(/(-?[0-9.]+),(-?[0-9.]+)/g)].map(m=>[+m[1],+m[2]]);
  const inFrame=motionIds.every(id=>Array.from({length:101},(_,i)=>motionPose(id,i/100)).every(s=>pts(s).every(([x,y])=>x>=-2&&x<=322&&y>=-2&&y<=237)));
  const hand=(id,u)=>{const m=[...motionPose(id,u).matchAll(/points="([^"]*)" stroke="#f6bc91"/g)].at(-1);return m[1].split(' ').at(-1).split(',').map(Number)};
  const rise=id=>hand(id,0)[1]-hand(id,.5)[1];                       // how much the hand climbs from start to end
  const lrrFwd=hand('lrr',.5)[1]<hand('crd',.5)[1]-15;               // top view: the raise ends nearer the head than the fly
  const feet=[...motionPose('dh',.25).matchAll(/points="([^"]*)" stroke="#eef4ff"/g)].map(m=>Math.max(...m[1].split(' ').map(x=>+x.split(',')[1])));
  return inFrame&&rise('lip')>rise('cp')+25&&lrrFwd&&feet.length===2&&feet.every(y=>y<=212)}));
// second pass (2026-12-07): the ten demos still ambiguous after the first review are told apart by what they show
ok(tag+'Look-alike demos told apart: pd closes in front of a backrest, rdf opens to a T behind a chest pad; csr lever from above, tbr bar from the floor; ocr free hand stays on the thigh; clr leans away; rpd elbow fixed; obk top arm crosses over; lsw shows both directions',await E(()=>{try{
  const lines=(id,u,color)=>[...motionPose(id,u).matchAll(new RegExp('points="([^"]*)" stroke="'+color+'"','g'))].map(m=>m[1].split(' ').map(p=>p.split(',').map(Number)));
  const arm=(id,u)=>lines(id,u,'#f6bc91').at(-1),hand=(id,u)=>arm(id,u).at(-1),near=(a,b,d=.6)=>Math.hypot(a[0]-b[0],a[1]-b[1])<d;
  const pad=id=>lines(id,0,'#55edc9').find(l=>l.length===2&&l[0][1]===l[1][1]&&l[1][0]-l[0][0]>=50);
  const pdRdf=Math.abs(hand('pd',.5)[0]-160)<12&&Math.abs(hand('rdf',.5)[0]-160)>70&&pad('pd')[0][1]<118&&pad('rdf')[0][1]>118;
  const lever=(id,pv)=>{const r=[0,.15,.3,.5].map(u=>Math.hypot(hand(id,u)[0]-pv[0],hand(id,u)[1]-pv[1]));return Math.max(...r)-Math.min(...r)<.6};
  const rows=lever('csr',[268,95])&&lever('tbr',[72,208])&&motionPose('tbr',.2).includes('r="15" fill="#435e86"')&&!motionPose('csr',.2).includes('r="15"');
  const farEnd=(id,u)=>lines(id,u,'#667fa7').at(-1).at(-1);
  const oneArm=near(farEnd('ocr',0),[173,158])&&near(farEnd('ocr',.5),[173,158])&&!near(farEnd('scr',0),farEnd('scr',.5),10);
  const headX=id=>+motionPose(id,0).match(/cx="([0-9.]+)" cy="[0-9.]+" r="13"/)[1];
  const rpd=near(arm('rpd',0)[1],arm('rpd',.5)[1])&&hand('rpd',.5)[1]>arm('rpd',.5)[1][1]+25;
  const obk=hand('obk',0)[0]>190&&hand('obk',.5)[0]<100;
  const lsw=motionPose('lsw',.25).includes('points="214,66 214,219"')&&motionPose('lsw',.75).includes('points="96,40 96,219"');
  return pdRdf&&rows&&oneArm&&headX('clr')>headX('cyr')+10&&rpd&&obk&&lsw}catch(e){return false}}));
ok(tag+'Movement scrub, pause and session isolation',await E(()=>{
  const before=JSON.stringify(cur());showMotion('lp','');
  const d=document.querySelector('#movement'),slider=d.querySelector('input'),svg=d.querySelector('svg'),first=svg.innerHTML;
  slider.value=500;slider.dispatchEvent(new Event('input',{bubbles:true}));
  const valid=d.open&&d.scrollWidth<=d.clientWidth&&first!==svg.innerHTML&&d.textContent.includes('Lire');
  d.querySelector('button').click();
  return valid&&!d.open&&before===JSON.stringify(cur())
}));
ok(tag+'1. Workout: the machine press shows "Machine non précisée", its load from the history (40 kg)',(await p.locator('.mcl').first().textContent()).includes('Machine non précisée')&&await E(i=>cur().ex[i][0].w,i)===40);
ok(tag+'1. Free weights have no machine line (dumbbells weigh the same everywhere)',await E(()=>{const k=cx().findIndex((e,j)=>E[sid(j)][4]==='DB');return k<0||!document.querySelectorAll('#v > .c')[k]?.querySelector('.mcl')}));

// ======================================================================= 2. adding a machine from the exercise
await tap(p.locator('.mcb').first());
ok(tag+'2. 🏷️ opens the choice: "Machine non précisée" current, "Ajouter une machine"',(await p.locator('.mcp .mcr.on').textContent()).includes('Machine non précisée')&&await p.locator('.mcp button',{hasText:'Ajouter une machine'}).count()===1);
await tap(p.locator('.mcp button',{hasText:'Ajouter une machine'}));
await p.fill('#mc-n','Hammer <img src=x onerror="window.__pwn=1">');await p.selectOption('#mc-g','+');await p.fill('#mc-gn','Salle 2');await p.fill('#mc-s','siège 3');await p.selectOption('#mc-i','2.5');
await tap(p.locator('.mcf button',{hasText:'Enregistrer'}));
ok(tag+'2. Saved and picked for this exercise; the new gym becomes the current one',await E(()=>{const m=cur().mc.ms,x=machs()[m];return!!x&&x.ex==='ms'&&x.g===D().gym&&gymName(D().gym)==='Salle 2'&&x.set==='siège 3'&&x.inc===2.5&&x.as===0}));
ok(tag+'2. The name is shown as text, never as HTML',!(await E(()=>!!window.__pwn||!!document.querySelector('.mcl img')))&&(await p.locator('.mcl').first().textContent()).includes('Hammer <img'));
ok(tag+'2. New machine: no guessed load, "trouve la charge… elle devient ta référence ici"',await E(i=>cur().ex[i].every(s=>s.w===''),i)&&(await txt()).includes('Nouvelle machine : trouve la charge pour 8–12 reps'));
ok(tag+'2. Settings shown with the machine',(await p.locator('.mcl').first().textContent()).includes('siège 3'));
ok(tag+'2. Fits the screen',await fits());
await fill(i,30,12);await E(()=>{for(const [k,a] of Object.entries(cur().ex))a.forEach(s=>{if(!s.ok){s.w=s.w||10;s.r=10;s.ok=1}})});await finish();
ok(tag+'2. Saved workout records the machine (log.mc), old workouts untouched',await E(()=>{const L=D().logs;return L.at(-1).mc?.ms===Object.keys(machs())[0]&&L[0].mc===undefined}));
ok(tag+'2. No false "drop" or record: 30 kg on the Hammer is compared with the Hammer only',await E(()=>D().logs.at(-1).pr.every(x=>!x.includes('Développé épaules'))));
await E(()=>{navigate('hist')});
ok(tag+'2. History: the machine next to the exercise',(await txt()).includes('Développé épaules machine Hammer <img'));

// ======================================================================= 3. next time, same gym: the Hammer and its own loads
await E(()=>{navigate('today');U.pick='A';go();start('A',0)});i=await iMs();
ok(tag+'3. Next workout in Salle 2: the Hammer is picked again, 30 kg × 12 → 32.5 kg (its 2.5 kg step)',await E(i=>machs()[cur().mc.ms]?.n.startsWith('Hammer')&&cur().ex[i][0].w===32.5,i));
await tap(p.locator('.mcb').first());await tap(p.locator('.mcp .mcr',{hasText:'Machine non précisée'}));
ok(tag+'3. Back to "Machine non précisée": its own history again (40 kg), said',await E(i=>cur().ex[i][0].w===40&&cur().mc.ms==='',i)&&(await p.textContent('#notice')).includes('Machine : Machine non précisée'));
await E(i=>{cur().ex[i][0].ok=1;cur().ex[i][0].r=10},i);await tap(p.locator('.mcb').first());await tap(p.locator('.mcp .mcr',{hasText:'Hammer'}));
ok(tag+'3. Changing machine mid-exercise: the set already done keeps its load, the others take the Hammer\'s',await E(i=>cur().ex[i][0].w===40&&cur().ex[i][1].w===32.5,i));
await fill(i,32.5,10);await E(()=>{for(const [k,a] of Object.entries(cur().ex))a.forEach(s=>{if(!s.ok){s.w=s.w||10;s.r=10;s.ok=1}})});await finish();
ok(tag+'3. 32.5 kg on the Hammer is a record for the Hammer (even below the 40 kg of the other machine)',await E(()=>D().logs.at(-1).pr.some(x=>x.includes('Développé épaules machine (Hammer')&&x.includes('32,5'))),await E(()=>JSON.stringify(D().logs.at(-1).pr)));

// ======================================================================= 4. Progress: one line per machine, one curve converted
await E(()=>{U.ex='ms';navigate('prg')});let tp=await txt();
ok(tag+'4. Records: one line per machine',tp.includes('Développé épaules machine · Machine non précisée')&&tp.includes('Développé épaules machine · Hammer'));
// v2026-12-21a — changed on purpose (asked by Anthony on 21/12): one curve "Toutes (≈ indicatif)" by default, each machine's exact curve on request
ok(tag+'4. Two machines: one curve "Toutes (≈ indicatif)" by default, each machine\'s exact curve on request',tp.includes('Une seule courbe, toutes salles')&&tp.includes('Toutes (≈ indicatif)')&&tp.includes('Hammer'));
ok(tag+'4. Volume per muscle still counted together (both machines in the shoulder sets)',await E(()=>{const s=D().logs.reduce((a,l)=>a+(l.ex.ms?l.ex.ms.length:0),0);return s===9}));
ok(tag+'4. Fits the screen',await fits());

// ======================================================================= 5. gyms: each one remembers its machines
ok(tag+'5. A gym exists: Today shows it',await E(()=>{navigate('today');return!!document.querySelector('.gyl')})&&(await p.locator('.gyb').textContent()).includes('Salle 2'));
await tap(p.locator('.gyb'));await tap(p.locator('.gyp .mcr',{hasText:'Aucune salle'}));
ok(tag+'5. Other gym ("Aucune salle"): the shoulder press is back to "non précisée" there',await E(()=>!D().gym&&mDef('ms')===''));
await E(()=>{const g=D().gyms[0].id;setGym(g)});
ok(tag+'5. Back in Salle 2: the Hammer again',await E(()=>machs()[mDef('ms')]?.n.startsWith('Hammer')));

// ======================================================================= 6. Mode Ermite: a reference per machine
await E(()=>{D().pf.erm=true;rqSet('ms',45,10,'man');save()});
ok(tag+'6. A reference typed by hand goes to the machine used now (Hammer), kept apart (rqm) so older versions leave it alone',await E(()=>Object.keys(D().rqm).some(k=>k.startsWith('ms@m'))&&!Object.keys(D().rq).length));
ok(tag+'6. On the Hammer the Ermite target applies; on another machine it does not',await E(()=>{const on=!!rqSug('ms',['ms',3,8,12,120,2],'A');delete D().gym;const off=!rqSug('ms',['ms',3,8,12,120,2],'A');setGym(D().gyms[0].id);return on&&off}));
await E(()=>{navigate('set')});
ok(tag+'6. Profile: the reference names its machine',(await p.locator('#erm').textContent()).includes('Hammer'));
await E(()=>{D().pf.erm=false;D().rq={};D().rqm={};save()});

// ======================================================================= 7. counterweight machines: less weight = harder
const as=await E(()=>{const d=D(),m=newKey('m',Object.keys(machs()));d.mach={...machs(),[m]:{ex:'apu',n:'Assist',g:d.gym,set:'',inc:5,as:1}};d.lm[d.gym+'|apu']=m;
  const lg=(dd,sets)=>d.logs.push({pr:[],date:Date.now()-dd*864e5,wk:'B',dur:50,ex:{apu:sets},note:'',...workoutTotals({apu:sets}),tg:{},nx:{},mc:{apu:m}});
  lg(8,[{w:30,r:12},{w:30,r:12},{w:30,r:12}]);lg(6,[{w:25,r:9},{w:25,r:9},{w:25,r:9}]);d.logs.sort((a,b)=>a.date-b.date);save();
  const top=nextOf('apu',[{w:30,r:12},{w:30,r:12},{w:30,r:12}],['apu',3,8,12,90,2],0),hard=nextOf('apu',[{w:30,r:5},{w:30,r:5},{w:30,r:5}],['apu',3,8,12,90,2],0);
  return{top:top.w+top.k,hard:hard.w+hard.k,tip:sug('apu',['apu',3,8,12,90,2],'B').t}});
ok(tag+'7. Top of the range on the counterweight: 5 kg less assistance (30 → 25)',as.top==='25asLess',JSON.stringify(as));
ok(tag+'7. Too hard: more assistance (30 → 35)',as.hard==='35asMore',JSON.stringify(as));
ok(tag+'7. In the range (25 kg × 9): same assistance, beat the reps',as.tip.includes('Garde 25 kg'),as.tip);
await E(()=>{U.ex='apu';navigate('prg')});tp=await txt();
ok(tag+'7. Records: 30 → 25 kg of assistance shows as progress (−5)',tp.includes('Traction assistée (machine) · Assist · assistance3025−5'));
ok(tag+'7. Curve: bodyweight − assistance (80 − 25 = 55 kg moved)',await E(()=>{const l=D().logs.find(x=>x.ex.apu&&x.ex.apu[0].w===25);return !!l})&&tp.includes('Force'));

// ======================================================================= 8. Profile: machines and gyms
await E(()=>{navigate('set')});
ok(tag+'8. Profile: the machines with exercise, gym, settings, step, and how often used',(await p.locator('#machc').textContent()).includes('Développé épaules machine · Salle 2 · siège 3 · 2,5 kg')&&(await p.locator('#machc').textContent()).includes('utilisée dans 2 séances'));
ok(tag+'8. A machine used in workouts cannot be deleted (its history would lose its machine)',!(await p.locator('#machc .mcrow',{hasText:'Hammer'}).locator('button',{hasText:'Supprimer'}).count()));
await tap(p.locator('#machc .mcrow',{hasText:'Hammer'}).locator('button',{hasText:'Modifier'}));await p.fill('#mc-n','Hammer gris');await tap(p.locator('#machc .mcf button',{hasText:'Enregistrer'}));
ok(tag+'8. Renamed: the history follows',await E(()=>D().logs.filter(l=>l.mc?.ms).every(l=>machs()[l.mc.ms].n==='Hammer gris')));
await E(()=>{const d=D(),m=newKey('m',Object.keys(machs()));d.mach={...machs(),[m]:{ex:'lpd',n:'Inutilisée',g:null,set:'',inc:null,as:0}};save();go()});
await tap(p.locator('#machc .mcrow',{hasText:'Inutilisée'}).locator('button',{hasText:'Supprimer'}));
ok(tag+'8. An unused machine can be deleted',await E(()=>!Object.values(machs()).some(x=>x.n==='Inutilisée')));
ok(tag+'8. Fits the screen',await fits());

// ======================================================================= 9. stored data: checked, kept, escaped
await E(()=>{const x=JSON.parse(localStorage.getItem('duofit'));const d=x.d.M,m=Object.keys(d.mach)[0];
  d.mach['m<b>']={ex:'ms',n:'x',g:null};d.mach.mzz={ex:'idp',n:'Haltères ?'};d.mach.myy={ex:'lpd',n:'  ',g:null};d.mach.mxx={ex:'lpd',n:'OK',g:'g<i>',set:7,inc:3,as:'oui'};
  d.gyms.push({id:'bad',n:'x'},{id:'g9',n:''});d.lm['|lpd']='m<b>';d.lm['g9|ms']=m;d.lm['oops']=m;d.logs[0].mc={ms:'mnope',idp:m};d.rq={['ms@'+m]:{w:40,r:10}};d.rqm={'ms@mnope':{w:40,r:10},['ms@'+m]:{w:40,r:10},'ms@m<b>':{w:1,r:1}};
  localStorage.setItem('duofit',JSON.stringify(x))});
await p.reload();
const cl=await E(()=>{const d=D();return{mach:Object.keys(d.mach).sort().join(','),xx:JSON.stringify(d.mach.mxx),gyms:d.gyms.map(g=>g.id).join(','),lm:Object.keys(d.lm).join(','),l0:JSON.stringify(d.logs[0].mc||{}),rq:Object.keys(d.rq).length+'/'+Object.keys(d.rqm).length}});
ok(tag+'9. Reopened: bad ids, empty names, a free-weight exercise and broken links dropped; the rest kept',cl.mach.split(',').every(k=>/^m[0-9a-z]+$/.test(k))&&!cl.mach.split(',').includes('mzz')&&!cl.mach.split(',').includes('myy')&&cl.xx==='{"ex":"lpd","n":"OK","g":null,"set":"","inc":null,"as":0}'&&/^g[0-9a-z]{1,8}$/.test(cl.gyms)&&cl.gyms!=='g9'&&!cl.lm.split(',').includes('oops')&&!cl.lm.split(',').some(k=>k.split('|')[0]==='g9')&&cl.l0==='{}'&&cl.rq==='0/1',JSON.stringify(cl));
ok(tag+'9. Old workouts (before machines) all still there as "non précisée"',await E(()=>D().logs.filter(l=>l.ex.ms&&mOf(l,'ms')==='').length>=1));

// ======================================================================= 10. Elle, English
await E(()=>{S.p='F';save();navigate('set')});
ok(tag+'10. Elle has her own (empty) machines',(await p.locator('#machc').textContent()).includes('Aucune machine pour l\'instant'));
await E(()=>{S.p='M';S.lg='en';save();navigate('set')});
ok(tag+'10. English',(await p.locator('#machc').textContent()).includes('Machines and gyms'));
await E(()=>{S.lg='fr';save();go()});

// ======================================================================= 11. Astra's counter-review of 428bc2d, each case reproduced first
await E(()=>{const d=D();d.logs=[];d.cur=null;d.rq={};d.rqm={};d.pf.back=false;d.pf.erm=false;d.pf.w=80;d.hd=[];d.gyms=[{id:'g1',n:'Salle 1'}];d.gym='g1';
  d.mach={m1:{ex:'ms',n:'A',g:'g1',set:'',inc:2.5,as:0},m2:{ex:'ms',n:'B',g:'g1',set:'',inc:2.5,as:0},m3:{ex:'apu',n:'Assist',g:'g1',set:'',inc:5,as:1}};d.lm={'g1|ms':'m1','g1|apu':'m3'};U.pick='A';save();go()});
// 1. machine changed after a validated set: each set keeps the machine it was done on
await E(()=>{start('A',0);const i=cx().findIndex((e,k)=>sid(k)==='ms');const a=cur().ex[i];a[0].w=40;a[0].r=10;a[0].ok=1;mPick(i,'m2');a.slice(1).forEach(x=>{x.w=20;x.r=12;x.ok=1});
  for(const [k,b] of Object.entries(cur().ex))if(+k!==i)b.forEach(x=>{x.w=x.w||10;x.r=10;x.ok=1})});
await finish();
const mx=await E(()=>{const l=D().logs.at(-1);return{mc:l.mc.ms,ms:JSON.stringify(l.ms?.ms),onA:JSON.stringify(setsOn(l,'ms','m1').map(s=>s.w)),onB:JSON.stringify(setsOn(l,'ms','m2').map(s=>s.w)),nx:l.nx.ms?.w}});
ok(tag+'11.1 40 kg on A then 20 kg on B: the 40 kg set stays on A, the others on B (log.ms), the exercise ends on B',mx.mc==='m2'&&mx.ms==='["m1","m2","m2"]'&&mx.onA==='[40]'&&mx.onB==='[20,20]',JSON.stringify(mx));
ok(tag+'11.1 Next target from the B sets only (2 of 3 sets done there → same 20 kg, finish the sets)',mx.nx===20,mx.nx);
const nx2=await E(()=>{const c=['ms',3,8,12,120,2];D().lm['g1|ms']='m1';const a=sug('ms',c,'A').w;D().lm['g1|ms']='m2';const b=sug('ms',c,'A').w;return{a,b}});
ok(tag+'11.1 Next workout: on A → from the 40 kg set; on B → from the 20 kg sets',nx2.a===40&&nx2.b===20,JSON.stringify(nx2));
await E(()=>{navigate('hist')});
ok(tag+'11.1 History names both machines',/Développé épaules machine A B :/.test(await txt()));
// 2. counterweight: back adaptation, warm-up and added exercise make it EASIER (more assistance)
const as2=await E(()=>{const d=D(),c=['apu',3,8,12,90,2];const ex={apu:[{w:40,r:10},{w:40,r:10},{w:40,r:10}]};d.logs.push({pr:[],date:Date.now()-864e5,wk:'B',dur:50,ex,note:'',...workoutTotals(ex),tg:{},nx:{},mc:{apu:'m3'}});save();
  const base=sug('apu',c,'B').w,e9=easier('apu',40,.9),e8=easier('apu',40,.8),wu=wuSets('apu',40,60).map(x=>x[0]),wu0=wuSets('apu',0,60).map(x=>x[0]);
  d.cur=null;start('B',1);const i=cx().length;addEx('apu');const added=cur().ex[cx().length-1][0].w;d.cur=null;
  start('B',0);addEx('apu');const k=cx().length-1,before=cur().ex[k][0].w;applyBack(1);const after=cur().ex[k][0].w;d.cur=null;save();
  return{base,e9,e8,wu,wu0,added,before,after}});
ok(tag+'11.2 Back "gêne" on a counterweight: 40 kg of assistance becomes MORE (44 → 45 kg), not 35',as2.e9===45&&as2.e8===50,JSON.stringify(as2));
ok(tag+'11.2 Warm-up on a counterweight: every ramp set has more assistance than the 40 kg work sets (and 0 kg gets some)',as2.wu.length>0&&as2.wu.every(w=>w>40)&&as2.wu0.every(w=>w>0)&&as2.wu0.length>0,JSON.stringify(as2));
ok(tag+'11.2 Added during a back-adapted workout: more assistance than when added on a normal day (40 vs 35 kg)',as2.added>as2.before,JSON.stringify(as2));
ok(tag+'11.2 Back reported during the workout: the counterweight goes up',as2.after>as2.before,JSON.stringify(as2));
const rs=await E(()=>{const d=D();d.cur=null;const resist=easier('ms',40,.9);return resist});
ok(tag+'11.2 A normal machine still gets lighter (40 → 35 kg)',rs===35,rs);
// 3. the coach: less assistance at the same reps is progress
const co=await E(()=>{const e=['apu',3,8,12,90,2],now=[{w:20,r:10},{w:20,r:10},{w:20,r:10}],prev=[{w:30,r:10},{w:30,r:10},{w:30,r:10}];
  const up=coach('apu',now,e,prev,null,0).map(x=>x.x).join(' | '),down=coach('apu',prev,e,now,null,0).map(x=>x.x).join(' | ');return{up,down}});
ok(tag+'11.3 30 → 20 kg of assistance at the same reps: "better than last time", not "below"',/mieux|Mieux|au-dessus|progress|Plus/.test(co.up)&&!co.up.includes(await E(()=>t('c_down'))),JSON.stringify(co));
ok(tag+'11.3 …and 20 → 30 kg is the one called below last time',co.down.includes(await E(()=>t('c_down'))),JSON.stringify(co));
const pl=await E(()=>{const d=D();d.logs=d.logs.filter(l=>!l.ex.apu);const lg=(dd,w)=>{const ex={apu:[{w,r:10},{w,r:10},{w,r:10}]};d.logs.push({pr:[],date:Date.now()-dd*864e5,wk:'B',dur:50,ex,note:'',...workoutTotals(ex),tg:{},nx:{},mc:{apu:'m3'}})};
  lg(5,30);lg(2,20);d.logs.sort((a,b)=>a.date-b.date);save();return progLine('apu','B')});
ok(tag+'11.3 Progress line after the workout: "↑ −10 kg assistance"',pl.c==='up'&&pl.x.includes('−10'),JSON.stringify(pl));
// 4. zero assistance stays in Progress
await E(()=>{const d=D();d.logs=d.logs.filter(l=>!l.ex.apu);const ex={apu:[{w:0,r:10},{w:0,r:10}]};d.logs.push({pr:[],date:Date.now()-864e5,wk:'B',dur:50,ex,note:'',...workoutTotals(ex),tg:{},nx:{},mc:{apu:'m3'}});save();U.ex='apu';navigate('prg')});
tp=await txt();
ok(tag+'11.4 Only "0 kg × 10" on the counterweight: listed in Progress and in the records',await E(()=>[...document.querySelectorAll('#v select option')].some(o=>o.value==='apu'))&&tp.includes('Traction assistée (machine) · Assist · assistance00'),tp.slice(tp.indexOf('Progrès par exercice'),tp.indexOf('Progrès par exercice')+200));
// 6. v2026-12-21a — changed on purpose (asked by Anthony on 21/12: "une seule courbe peu importe la salle"): "Toutes" (one
// curve, the other machines converted, as an estimate) by default, each machine's exact curve one tap away; body weight of the day
await E(()=>{U.ex='ms';U.exm=null;navigate('prg')});tp=await txt();
ok(tag+'11.6 Two machines: one curve "Toutes (≈ indicatif)" by default, said to be indicative with what can bias it, and the choice A / B',await p.locator('.mcv button').count()===3&&(await p.locator('.mcv button.on').textContent())==='Toutes (≈ indicatif)'&&tp.includes('Indicatif')&&tp.includes('fatigue, répétitions ou progrès'));
await tap(p.locator('.mcv button').first());
ok(tag+'11.6 One machine tapped: its exact curve',(await txt()).includes('Courbe exacte'));
const bw=await E(()=>{const d=D();d.logs=d.logs.filter(l=>!l.ex.apu);const day=n=>isoDay(Date.now()-n*864e5);d.hd=[{d:day(30),w:90}];d.pf.w=70;
  const ex={apu:[{w:20,r:10}]};d.logs.push({pr:[],date:Date.now()-20*864e5,wk:'B',dur:50,ex,note:'',...workoutTotals(ex),tg:{},nx:{},mc:{apu:'m3'}});save();return{then:bwAt(Date.now()-20*864e5),now:bwAt(Date.now())}});
ok(tag+'11.6 Counterweight curve: body weight of that day from the weight history (90), not today\'s profile value (70)',bw.then===90,JSON.stringify(bw));
// 5. older versions: the new exercises are said to be incompatible, where they can be added
await E(()=>{navigate('set')});
ok(tag+'11.5 Profile: machines are read by older versions, assisted pull-ups/dips are not — said',(await p.locator('#machc').textContent()).includes('les tractions et dips assistés sont de nouveaux exercices'));
await E(()=>{D().pf.back=false;U.pick='B';start('B',0);U.tab='today';U.add=1;U.addg='bk';go()});
ok(tag+'11.5 "Ajouter un exercice" → Dos: the assisted pull-up marked 🆕 with the same warning',(await p.locator('.addp').textContent()).includes('🆕')&&(await p.locator('.addp').textContent()).includes('nouveaux exercices'));
await E(()=>{writeSessionEnd(null);U.add=0;go()});

// ======================================================================= 12. Astra's review of 27b0ab0: the machine goes with every set and every calculation
const setup12=()=>E(()=>{const d=D();d.cur=null;d.rq={};d.rqm={};d.pf.back=false;d.pf.erm=false;d.pf.w=80;d.hd=[];d.gyms=[{id:'g1',n:'Salle 1'}];d.gym='g1';
  d.mach={m1:{ex:'ms',n:'A',g:'g1',set:'',inc:2.5,as:0},m2:{ex:'ms',n:'B',g:'g1',set:'',inc:10,as:0},m3:{ex:'apu',n:'Assist',g:'g1',set:'',inc:5,as:1}};d.lm={'g1|ms':'m1','g1|apu':'m3'};
  const ex={ms:[{w:40,r:10},{w:20,r:10},{w:20,r:10}]};d.logs=[{pr:[],date:Date.now()-2*864e5,wk:'A',dur:50,ex,note:'',...workoutTotals(ex),tg:{ms:[3,8,12,2]},nx:{},mc:{ms:'m2'},ms:{ms:['m1','m2','m2']}}];U.pick='A';U.ed=null;save();go()});
// A1. editing a mixed workout keeps each set's machine; a removed set takes its machine with it
await setup12();await E(()=>{U.tab='hist';U.ed=D().logs.length-1;go()});
await E(()=>{document.querySelector('[data-e="ms"][data-j="2"][data-k="r"]').value='';sved()});
let ed=await E(()=>{const l=D().logs.at(-1);return{ms:JSON.stringify(l.ms?.ms),mc:l.mc?.ms,A:JSON.stringify(setsOn(l,'ms','m1').map(s=>s.w)),B:JSON.stringify(setsOn(l,'ms','m2').map(s=>s.w))}});
ok(tag+'12.A1 Editor: last set removed from [40 A, 20 B, 20 B] → [A, B]; A keeps its 40 kg, B its 20 kg',ed.ms==='["m1","m2"]'&&ed.A==='[40]'&&ed.B==='[20]',JSON.stringify(ed));
await E(()=>{U.tab='hist';U.ed=D().logs.length-1;go()});await E(()=>{document.querySelector('[data-e="ms"][data-j="0"][data-k="r"]').value='';sved()});
ed=await E(()=>{const l=D().logs.at(-1);return{ms:l.ms===undefined?'none':JSON.stringify(l.ms),mc:l.mc?.ms,A:setsOn(l,'ms','m1').length,B:JSON.stringify(setsOn(l,'ms','m2').map(s=>s.w))}});
ok(tag+'12.A1 Editor: the A set removed → only B is left, no false 40 kg on B',ed.ms==='none'&&ed.mc==='m2'&&ed.A===0&&ed.B==='[20]',JSON.stringify(ed));
// B4. editing an old workout uses ITS machine (step 2.5 kg on A), not the one picked now (B, step 10 kg)
await setup12();await E(()=>{const d=D();d.logs=[{pr:[],date:Date.now()-2*864e5,wk:'A',dur:50,ex:{ms:[{w:40,r:10},{w:40,r:10},{w:40,r:10}]},note:'',tg:{ms:[3,8,12,2]},nx:{},mc:{ms:'m1'},...workoutTotals({ms:[{w:40,r:10}]})}];d.lm['g1|ms']='m2';save();U.tab='hist';U.ed=0;go()});
await E(()=>{for(const j of [0,1,2])document.querySelector(`[data-e="ms"][data-j="${j}"][data-k="r"]`).value='12';sved()});
const b4=await E(()=>JSON.stringify(D().logs[0].nx.ms));
ok(tag+'12.B4 Corrected to 40 kg × 12 × 3 on A: target 42.5 kg × 8 (A\'s 2.5 kg step), not 40 × 13 from B\'s 10 kg',JSON.parse(b4).w===42.5&&JSON.parse(b4).r===8,b4);
// B1 + B2 + B3 + B5 + B6 in one workout
await setup12();await E(()=>{const d=D();d.logs=[{pr:[],date:Date.now()-2*864e5,wk:'A',dur:50,ex:{ms:[{w:20,r:10},{w:20,r:10},{w:20,r:10}]},note:'',...workoutTotals({ms:[{w:20,r:10}]}),tg:{},nx:{},mc:{ms:'m2'}},
  {pr:[],date:Date.now()-3*864e5,wk:'A',dur:50,ex:{ms:[{w:40,r:10},{w:40,r:10},{w:40,r:10}]},note:'',...workoutTotals({ms:[{w:40,r:10}]}),tg:{},nx:{},mc:{ms:'m1'}},
  {pr:[],date:Date.now()-4*864e5,wk:'B',dur:30,ex:{apu:[{w:30,r:8},{w:30,r:8}]},note:'',sets:2,vol:0,bw:80,tg:{},nx:{},mc:{apu:'m3'}}].sort((a,b)=>a.date-b.date);d.lm['g1|ms']='m2';delete d.lm['g1|apu'];save();start('A',1);U.tab='today';go()});
let i12=await E(()=>cx().findIndex((e,k)=>sid(k)==='ms'));
const b1=await E(i=>{const a=cur().ex[i];const onB=a[0].w;mPick(i,'m1');return{onB,onA:cur().ex[i][0].w}},i12);
ok(tag+'12.B1 "Gêne au dos" workout, machine changed to A (40 kg history): 35 kg proposed (adaptation kept), not 40',b1.onA===35,JSON.stringify(b1));
const b1b=await E(()=>{addEx('apu');const k=cx().length-1;mPick(k,'m3');return{base:sug('apu',cx()[k],cur().wk).w,now:cur().ex[k][0].w}});
ok(tag+'12.B1 Same with a counterweight machine: more assistance than the plain target (30 → 35 kg of help), not the plain 30',b1b.base===30&&b1b.now===35,JSON.stringify(b1b));
const b2=await E(i=>{const a=cur().ex[i];a[0].w=40;a[0].r=10;a[0].touchedR=true;a[0].touchedW=true;mPick(i,'m2');return{s0:[a[0].w,a[0].r,a[0].m],s1:[a[1].w,a[1].m??null]}},i12);
ok(tag+'12.B2 Set entered (40 kg × 10, not validated) then B picked: it keeps 40 × 10 on A; the empty sets take B\'s load',JSON.stringify(b2.s0)==='[40,10,"m1"]'&&b2.s1[1]===null&&b2.s1[0]!==40,JSON.stringify(b2));
const b3=await E(()=>{const n=mUses('m1');mDel('m1');return{n,still:!!machs().m1}});
ok(tag+'12.B3 A, used by a set of this workout (no history yet otherwise): counted, cannot be deleted',b3.n>=1&&b3.still,JSON.stringify(b3));
await E(i=>{const a=cur().ex[i];a[0].w=80;a[0].ok=1;a[1].w=20;a[1].r=10;a[1].ok=1;a[2].w=20;a[2].r=10;a[2].ok=1;a[0].r=10;go()},i12);
const b5=await E(i=>{const h=coachFor(i),box=document.createElement('div');box.innerHTML=h;return{boxes:box.querySelectorAll('.coach').length,txt:box.textContent}},i12);
ok(tag+'12.B5 In-workout coach: one box per machine (A, B), no "redescendu de 80 à 20"',b5.boxes===2&&b5.txt.includes('· A')&&b5.txt.includes('· B')&&!/80[^0-9].*20/.test(b5.txt.replace(/\s+/g,' ').match(/redescend[^.]*\./)?.[0]||''),b5.txt.slice(0,400));
await E(i=>{for(const [k,b] of Object.entries(cur().ex))if(+k!==i)b.forEach(x=>{x.w=x.w||10;x.r=10;x.ok=1})},i12);await finish();
const b6=await E(()=>aiPrompt(D().logs.at(-1)));
ok(tag+'12.B6 AI text: the sets grouped by machine — [A] 80 × 10 and [B] 20 × 10, 20 × 10, previous time on the same machine',/Développé épaules machine \[A\][^\n]*: 80 × 10\./.test(b6)&&/Développé épaules machine \[B\][^\n]*: 20 × 10, 20 × 10\. Dernière fois sur cette machine : 20 × 10/.test(b6),b6.split('\n').filter(x=>x.includes('Développé épaules')).join(' / '));
const b6b=await E(()=>{const id=Object.keys(E).find(x=>!isMachEx(x)&&!isBW(x)&&!isT(x)),d=D(),l=w=>({pr:[],wk:'A',dur:40,ex:{[id]:[{w,r:10}]},note:'',...workoutTotals({[id]:[{w,r:10}]}),tg:{},nx:{}});
  d.logs.push({...l(10),date:Date.now()-864e5*9},{...l(12),date:Date.now()-864e5*8});d.logs.sort((a,b)=>a.date-b.date);const x=aiPrompt(d.logs.find(q=>q.ex[id]&&q.ex[id][0].w===12));d.logs=d.logs.filter(q=>!q.ex[id]);save();return x.split('\n').find(q=>q.includes(E[id][1]))});
ok(tag+'12.B6 AI text, exercise without a machine: "Dernière fois : 10 × 10", no mention of a machine',/: 12 × 10\. Dernière fois : 10 × 10\.$/.test(b6b)&&!b6b.includes('machine'),b6b);
// A2 + A3 + A6: counterweight body weight frozen, coach without weight, tonnage
await setup12();
const a2=await E(()=>{const d=D();d.pf.w=80;d.logs=[];d.cur=null;start('B',0);addEx('apu');const k=cx().length-1;cur().ex[k].forEach(s=>{s.w=30;s.r=10;s.ok=1});for(const [j,b] of Object.entries(cur().ex))if(+j!==k)b.forEach(x=>{x.w=x.w||10;x.r=10;x.ok=1});return k});
await E(()=>{fin()});await tap(p.locator('#action-accept'));const sum12=await txt();await E(()=>{U.sum=null;go()});
ok(tag+'12.A2 End-of-workout summary for a counterweight exercise at the top of its range: "less help" next time (was a crash: text missing)',/avec 30 kg d'assistance : objectif atteint\. Prochaine fois 25 kg d'assistance \(moins d'aide\)/.test(sum12),sum12.match(/[^.]*assistance[^.]*\./g)?.join(' / ')||sum12.slice(0,300));
const a2b=await E(()=>{const d=D(),l=d.logs.at(-1),bw1=bwLog(l);d.pf.w=90;const bw2=bwLog(l);const old={pr:[],date:Date.now()-40*864e5,wk:'B',ex:{apu:[{w:30,r:10}]},mc:{apu:'m3'}};
  return{saved:l.bw,bw1,bw2,old:bwLog(old),vol:l.vol,sets:l.sets,noApu:Object.entries(l.ex).filter(([id])=>id!=='apu').reduce((a,[,v])=>a+v.reduce((x,s)=>x+s.w*s.r,0),0)}});
ok(tag+'12.A2 Body weight saved with the counterweight workout (80) and still 80 after the profile goes to 90',a2b.saved===80&&a2b.bw1===80&&a2b.bw2===80,JSON.stringify(a2b));
ok(tag+'12.A2 An old workout without a weight (no weigh-in that month): unknown, not today\'s weight',a2b.old===0,JSON.stringify(a2b));
ok(tag+'12.A6 Tonnage leaves the counterweight out (sets still counted)',a2b.vol===Math.round(a2b.noApu),JSON.stringify(a2b));
const a3=await E(()=>{const d=D();d.pf.w=0;d.hd=[];const e=['apu',3,8,12,90,2],now=[{w:20,r:10},{w:20,r:10},{w:20,r:10}],prev=[{w:30,r:10},{w:30,r:10},{w:30,r:10}];
  const up=coach('apu',now,e,prev,null,0,'m3').map(x=>x.x),down=coach('apu',prev,e,now,null,0,'m3').map(x=>x.x);d.pf.w=80;return{up,down,cu:t('c_up'),cd:t('c_down')}});
ok(tag+'12.A3 No body weight known: 30 → 20 kg of assistance = "better than last time"; 20 → 30 = "below"',a3.up.includes(a3.cu)&&a3.down.includes(a3.cd)&&!a3.up.includes(a3.cd),JSON.stringify(a3));
await E(()=>{const d=D();d.pf.w=90;d.hd=[];d.logs.push({pr:[],date:Date.now()-50*864e5,wk:'B',dur:30,ex:{apu:[{w:20,r:10}]},note:'',sets:1,vol:0,tg:{},nx:{},mc:{apu:'m3'}});d.logs.sort((a,b)=>a.date-b.date);save();U.ex='apu';U.exm=null;navigate('prg')});
ok(tag+'12.A2 Progress: the counterweight workout without a known weight is not drawn, and said so',(await txt()).includes('sans poids de corps connu ce jour-là : non tracée'));

// ======================================================================= 13. Astra's review of 17f7489: the set's own machine for "+", the copy to the next set and the back adaptation
// A: classic, step 2.5 kg, history 40 kg · B: classic, step 10 kg, no history · C: counterweight, step 5 kg, history 40 kg of help
const setup13=(m='m1')=>E(m=>{const d=D();d.cur=null;d.rq={};d.rqm={};d.pf.back=false;d.pf.erm=false;d.pf.w=80;d.hd=[];d.gyms=[{id:'g1',n:'Salle 1'}];d.gym='g1';
  d.mach={m1:{ex:'ms',n:'A',g:'g1',set:'',inc:2.5,as:0},m2:{ex:'ms',n:'B',g:'g1',set:'',inc:10,as:0},m4:{ex:'ms',n:'C',g:'g1',set:'',inc:5,as:1}};d.lm={'g1|ms':m};
  const L=(days,w,r,mc,as)=>{const ex={ms:[{w,r},{w,r},{w,r}]};return{pr:[],date:Date.now()-days*864e5,wk:'A',dur:50,ex,note:'',...workoutTotals(ex,()=>as),tg:{},nx:{},mc:{ms:mc},...(as?{bw:80}:{})}};
  d.logs=[L(5,40,9,'m4',1),L(3,40,9,'m1',0)];save();U.ed=null;go()},m);
const i13=()=>E(()=>cx().findIndex((e,k)=>sid(k)==='ms'));
// 13.1 "+" on a set kept on A after B was picked: A's step
await setup13();await E(()=>{start('A',0);U.tab='today';go()});let k13=await i13();
const p1=await E(i=>{const a=cur().ex[i],w0=a[0].w;a[0].w=40;a[0].touchedW=true;mPick(i,'m2');stp(i,0,'w',1);stp(i,1,'w',1);return{w0,s0:[a[0].w,a[0].m],s1:[a[1].w,a[1].m??null]}},k13);
ok(tag+'13.1 Planned 40 on A; 40 entered, B picked, "+" on that set: 42.5 (A\'s 2.5 kg step), not 50',p1.w0===40&&JSON.stringify(p1.s0)==='[42.5,"m1"]',JSON.stringify(p1));
ok(tag+'13.1 "+" on a set on B (empty, no history there): 10 (B\'s step)',JSON.stringify(p1.s1)==='[10,null]',JSON.stringify(p1));
// 13.2 validating a set on A does not hand its load to the next set when that one is on B
await setup13();await E(()=>{start('A',0);go()});k13=await i13();
const p2=await E(i=>{const a=cur().ex[i];a[0].w=40;a[0].r='10';a[0].touchedR=a[0].touchedW=true;mPick(i,'m2');const before=a[1].w;done(i,0);return{before,after:a[1].w,ok0:a[0].ok,m0:a[0].m}},k13);
ok(tag+'13.2 40 × 10 entered on A, B picked, then the A set validated: the next set (on B) stays empty, not 40',p2.ok0===1&&p2.m0==='m1'&&p2.before===''&&p2.after==='',JSON.stringify(p2));
await setup13();await E(()=>{start('A',0);go()});k13=await i13();
const p2b=await E(i=>{const a=cur().ex[i];a[0].w=42.5;a[0].r='10';a[0].touchedR=a[0].touchedW=true;const before=a[1].w;done(i,0);return{before,after:a[1].w}},k13);
ok(tag+'13.2 Same machine (A then A): the validated load still goes to the next set (40 → 42.5)',p2b.before===40&&p2b.after===42.5,JSON.stringify(p2b));
// 13.3 back adaptation after a machine change: each set with its own machine — never less help on the counterweight machine
await setup13('m4');await E(()=>{start('A',0);go()});k13=await i13();
const p3=await E(i=>{const a=cur().ex[i],w0=a[0].w;a[0].r='9';a[0].touchedR=true;mPick(i,'m2');const b1=a[1].w;applyBack(1);return{w0,s0:[a[0].w,a[0].m],b1,s1:a[1].w,back:cur().back}},k13);
ok(tag+'13.3 Counterweight C, 40 kg of help planned, reps only entered, B picked, then "gêne au dos": the C set goes to 45 kg of help (easier), not 30',p3.w0===40&&JSON.stringify(p3.s0)==='[45,"m4"]'&&p3.back===1,JSON.stringify(p3));
ok(tag+'13.3 …and the sets on B (classic, empty) stay empty',p3.b1===''&&p3.s1==='',JSON.stringify(p3));
await setup13();await E(()=>{start('A',0);go()});k13=await i13();
const p3b=await E(i=>{const a=cur().ex[i];a[0].w=40;a[0].touchedW=true;a[1].r='9';a[1].touchedR=true;mPick(i,'m4');applyBack(1);return{s0:a[0].w,s1:[a[1].w,a[1].m],s2:[a[2].w,a[2].m??null]}},k13);
ok(tag+'13.3 The other way (A classic kept, C counterweight picked): A\'s set with a load typed in is left as typed; A\'s set with reps only 40 → 35 (lighter); C\'s set more help (40 → 45)',
  p3b.s0===40&&JSON.stringify(p3b.s1)==='[35,"m1"]'&&JSON.stringify(p3b.s2)==='[45,null]',JSON.stringify(p3b));
// 13.4 "start the exercise again" on a "gêne au dos" day keeps the adapted load
await setup13();await E(()=>{start('A',1);go()});k13=await i13();
const p4a=await E(i=>{const a=cur().ex[i];a[0].r='9';a[0].touchedR=true;const w=a[0].w;resetEx(i);return w},k13);
await tap(p.locator('#action-accept'));
const p4=await E(i=>cur().ex[i].map(s=>s.w),k13);
ok(tag+'13.4 "Gêne au dos" workout (40 → 35 on A), exercise started again: still 35 on every set, not back to 40',p4a===35&&JSON.stringify(p4)==='[35,35,35]',JSON.stringify({p4a,p4}));
await E(()=>{D().cur=null;save();go()});

// ======================================================================= 14. Astra's review of bb79092: warm-up of the 2nd exercise, target of a linked history
await setup12();
await E(()=>{start('A',0);const c=cur();c.swp=c.swp||{};c.swp[oix(1)]='apu';c.ex[1].forEach(s=>{s.w=40});save();U.tab='today';go()});
const w14=await E(()=>({slot:slotOf(cur().wk,oix(1))?.[1],id:sid(1),m:setMachine(1,cur().ex[1][0]),h:wuHtml(1).replace(/<[^>]+>/g,' ')}));
ok(tag+'14.1 2nd exercise on a counterweight machine, 40 kg of help: warm-up 55 kg × 6 (more help, easier), not 25 kg',w14.slot==='m'&&w14.id==='apu'&&w14.m==='m3'&&w14.h.includes('55 kg × 6')&&!w14.h.includes('25 kg'),JSON.stringify(w14));
const h0=await E(()=>{cur().ex[1].forEach(s=>{s.w=0});return wuHtml(1).replace(/<[^>]+>/g,' ')});
ok(tag+'14.1 …and with 0 kg of help (body weight): warm-up with 30 kg of help, not "enter a load first"',h0.includes('30 kg × 6'),h0);
const hc=await E(()=>{const c=cur();delete c.swp[oix(1)];c.ex[1].forEach(s=>{s.w=25});return{id:sid(1),h:wuHtml(1).replace(/<[^>]+>/g,' ')}});
const wc=+((/([\d,.]+) kg × 6/.exec(hc.h)||[])[1]||'0').replace(',','.');
ok(tag+'14.1 A classic 2nd exercise keeps a lighter warm-up (25 kg → about 60 %)',wc>0&&wc<25&&wc>=13,JSON.stringify(hc));
await E(()=>{D().cur=null;save();go()});
// 14.2 old history linked by hand to a machine with a 2.5 kg step: the target is recomputed with that step
await E(()=>{const d=D();d.cur=null;d.mach={m1:{ex:'ms',n:'A',g:'g1',set:'',inc:2.5,as:0}};d.lm={'g1|ms':'m1'};const ex={ms:[{w:40,r:12},{w:40,r:12},{w:40,r:12}]};
  d.logs=[{pr:[],date:Date.now()-2*864e5,wk:'A',dur:50,ex,note:'',...workoutTotals(ex),tg:{ms:[3,8,12,2]},nx:{ms:{w:45,r:8,k:'up',n:3,lo:8,hi:12}}}];save();navigate('set');U.asg='m1';U.asx=null;go()});
const l14=await E(()=>({logs:JSON.stringify(D().logs),g0:sug('ms',['ms',3,8,12,90,2],'A').w}));
await E(()=>asgDo('m1'));await tap(p.locator('#action-accept'));
const g14=await E(()=>{const g=sug('ms',['ms',3,8,12,90,2],'A');return{w:g.w,r:g.r,nx:D().logs[0].nx.ms.w,mc:D().logs[0].mc?.ms}});
ok(tag+'14.2 40 × 12 × 3 saved without a machine (target then: 45 × 8), linked to a 2.5 kg-step machine: next target 42.5 × 8, history untouched',l14.g0===''&&g14.mc==='m1'&&g14.w===42.5&&g14.r===8&&g14.nx===45,JSON.stringify({g0:l14.g0,...g14}));
await E(()=>asgUndo('m1'));await tap(p.locator('#action-accept'));
ok(tag+'14.2 "Détacher": the workout is exactly as before (its old target included)',await E(()=>JSON.stringify(D().logs))===l14.logs);
// 15. Quick selection, unobtrusive load check and temporary history.
await setup13();await E(()=>{S.gm=false;U.tab='today';start('A',0);go()});
const k15=await i13(),weight15='#w'+k15+'_0',hint15='#mh-'+k15;
await p.fill(weight15,'52,5');await p.clock.runFor(550);
ok(tag+'15. First set gap in list mode leaves keyboard focus, entry and machine intact',await E(i=>document.activeElement?.id==='w'+i+'_0'&&cur().ex[i][0].w==='52,5'&&mNow('ms')==='m1',k15)&&(await p.textContent(hint15)).includes('40 kg')&&await fits());
await tap(p.locator(hint15+' button',{hasText:'Autre machine'}));
ok(tag+'15. Another machine shows existing choices without assigning one',await p.locator(hint15+' .mcr').count()===2&&await E(()=>mNow('ms')==='m1'));
await tap(p.locator(hint15+' .mq'));
ok(tag+'15. One tap creates and selects Machine 1 with no keyboard, carrying the typed load',await E(i=>{const x=machs()[mNow('ms')];return x.g==='g1'&&x.n==='Machine 1'&&x.hue===0&&cur().ex[i][0].w==='52,5'&&cur().ex[i][1].w===''},k15));
await tap(p.locator('.mcb').first());
ok(tag+'15. Current selection, previous working load and temporary option fit',await fits()&&(await p.textContent('.mcp')).includes('40 kg')&&(await p.textContent('.mcp')).includes('Juste aujourd’hui'));
await E(()=>{D().cur=null;U.mcp=null;S.lg='en';S.gm=true;start('A',0);go()});
ok(tag+'15. Guided mode remembers the new machine',await E(()=>mName(mNow('ms'))==='Machine 1')&&(await p.textContent('.mcb')).includes('Machine 1'));
await tap(p.locator('.mcb').first());await tap(p.locator('.mcp .mq'));
ok(tag+'15. Second quick machine is numbered and coloured separately',await E(()=>mName(mNow('ms'))==='Machine 2'&&machs()[mNow('ms')].hue===1)&&await fits());
await setup13();await E(()=>{S.lg='en';S.gm=true;U.tab='today';start('A',0);go()});
await p.fill(weight15,'48');await p.clock.runFor(550);
ok(tag+'15. Exactly 20% in English, guided mode', (await p.textContent(hint15)).includes('Different machine')&&await fits());
await tap(p.locator(hint15+' button',{hasText:'Just for today'}));
await p.fill('#r'+k15+'_0','10');await E(i=>done(i,0),k15);await finish();
ok(tag+'15. One-off kept in the log only, no target, PR or new preference',await E(()=>{const l=D().logs.at(-1);return l.mc.ms==='once'&&l.vol===480&&!l.pr.length&&!l.nx.ms&&mDef('ms')==='m1'&&Object.keys(machs()).length===3}));
await p.reload();
ok(tag+'15. After reload, next workout uses the usual machine and load',await E(()=>{start('A',0);return mNow('ms')==='m1'&&cur().ex[0][0].w===40}));
await p.fill(weight15,'60');await p.clock.runFor(550);
await tap(p.locator(hint15+' button',{hasText:'Same machine'}));
ok(tag+'15. Staying dismisses the hint and keeps the entry',await E(()=>mNow('ms')==='m1'&&cur().ex[0][0].w==='60')&&!(await p.textContent(hint15)));
ok(tag+'No errors',!errs.length,errs.join(' | '));
await ctx.close();
}
console.log(`\n${R.length-fails}/${R.length} passed`);
await b.close();server.close();process.exit(fails?1:0);
})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
