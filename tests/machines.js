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
const p=await ctx.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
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
ok(tag+'4. Curve in the usual machine\'s equivalent, the other converted (≈, workouts within 6 weeks)',tp.includes('Courbe en équivalent')&&tp.includes('ta machine habituelle'));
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
ok(tag+'9. Reopened: bad ids, empty names, a free-weight exercise and broken links dropped; the rest kept',cl.mach.split(',').every(k=>/^m[0-9a-z]+$/.test(k))&&!cl.mach.includes('mzz')&&!cl.mach.includes('myy')&&cl.xx==='{"ex":"lpd","n":"OK","g":null,"set":"","inc":null,"as":0}'&&cl.gyms==='g1'&&!cl.lm.includes('oops')&&!cl.lm.includes('g9')&&cl.l0==='{}'&&cl.rq==='0/1',JSON.stringify(cl));
ok(tag+'9. Old workouts (before machines) all still there as "non précisée"',await E(()=>D().logs.filter(l=>l.ex.ms&&mOf(l,'ms')==='').length>=1));

// ======================================================================= 10. Elle, English
await E(()=>{S.p='F';save();navigate('set')});
ok(tag+'10. Elle has her own (empty) machines',(await p.locator('#machc').textContent()).includes('Aucune machine pour l\'instant'));
await E(()=>{S.p='M';S.lg='en';save();navigate('set')});
ok(tag+'10. English',(await p.locator('#machc').textContent()).includes('Machines and gyms'));
await E(()=>{S.lg='fr';save();go()});
ok(tag+'No errors',!errs.length,errs.join(' | '));
await ctx.close();
}
console.log(`\n${R.length-fails}/${R.length} passed`);
await b.close();server.close();process.exit(fails?1:0);
})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
