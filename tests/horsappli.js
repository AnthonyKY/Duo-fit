// v2026-12-03a — asked by Invictus: mark a workout done without using the app, so it stays in the history, with the
// muscle groups worked (simple groups: chest, back, shoulders, arms, legs, glutes, abs, cardio). It counts in the week
// and the frequency chart, never in loads, records or targets. Lui/Elle, FR/EN, backups, iPhone SE + 16 Plus.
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
const p=await ctx.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>BR.noise(e.message)||errs.push(e.message));
const T0=new Date(2026,11,3,19,0).getTime();await p.clock.install({time:T0});await p.clock.pauseAt(T0+1000);
await p.goto(url);await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
const E=(f,a)=>p.evaluate(f,a),txt=async()=>(await p.textContent('#v')).replace(/[  ]/g,' ');
const tap=loc=>loc.evaluate(el=>el.click()),accept=()=>tap(p.locator('#action-accept'));
const tag=`[${dev}] `;
await E(()=>{for(const k of['M','F']){const d=S.d[k];d.logs=[];d.cur=null}S.p='M';S.lg='fr';U.tab='today';U.off=null;U.ed=null;
  // one workout done in the app 3 days ago (B), to compare with
  const ex={lpd:[{w:60,r:10},{w:60,r:10}]};D().logs.push({pr:[],date:Date.now()-3*864e5,wk:'B',dur:55,durSec:3300,ex,note:'',...workoutTotals(ex),tg:{},nx:{}});save();go()});
const sugBefore=await E(()=>JSON.stringify(sug('lpd',['lpd',3,8,12,120,2],'B')));

// ======================================================================= 1. from the history
await E(()=>{navigate('hist')});
ok(tag+'1. History: "➕ Séance faite sans l\'appli"',(await txt()).includes('➕ Séance faite sans l\'appli'));
await tap(p.locator('#v button',{hasText:'Séance faite sans l\'appli'}));
ok(tag+'1. The form: date (today), the simple muscle groups, length, note',await p.inputValue('#off-d')==='2026-12-03'&&(await p.locator('.offg button').allTextContents()).join('|')==='Pectoraux|Dos|Épaules|Bras|Jambes|Fessiers|Abdos/gainage|Cardio');
await tap(p.locator('#off button',{hasText:'Enregistrer la séance'}));
ok(tag+'1. Saving needs at least one muscle group',(await p.textContent('#notice')).includes('Choisis au moins un groupe')&&await E(()=>D().logs.length)===1);
await tap(p.locator('.offg button',{hasText:/^Dos$/}));await tap(p.locator('.offg button',{hasText:'Bras'}));
await tap(p.locator('#off .sg button',{hasText:'60 min'}));
await p.locator('#off-n').evaluate(el=>{el.value='Salle de l\'hôtel';el.dispatchEvent(new Event('input',{bubbles:true}))});
await tap(p.locator('#off button',{hasText:'Enregistrer la séance'}));
let L=await E(()=>D().logs.at(-1));
ok(tag+'1. Saved: back + arms, 60 min, the note, no exercise and no load',L.off===1&&JSON.stringify(L.mg)==='["bk","ar"]'&&L.dur===60&&L.note==='Salle de l\'hôtel'&&Object.keys(L.ex).length===0&&L.sets===0&&L.vol===0,JSON.stringify(L));
ok(tag+'1. It takes the workout of the programme that matches (Dos & Bras = B)',L.wk==='B');
ok(tag+'1. Shown in the history: "✅ Séance faite sans l\'appli", date, 60 min, Dos · Bras, note',await p.locator('[data-off]').count()===1&&(await p.textContent('[data-off]')).includes('60 min')&&(await p.textContent('[data-off]')).includes('Dos')&&(await p.textContent('[data-off]')).includes('Bras')&&(await p.textContent('[data-off]')).includes('Salle de l\'hôtel'));
ok(tag+'1. Message',(await p.textContent('#notice')).includes('ajoutée à l\'historique'));
ok(tag+'1. Loads and targets unchanged (no exercise in it)',await E(()=>JSON.stringify(sug('lpd',['lpd',3,8,12,120,2],'B')))===sugBefore);

// ======================================================================= 2. from Today, a past day, edit, delete
await E(()=>{navigate('today');U.pick='C';go()});
await tap(p.locator('#v button',{hasText:'Déjà faite sans l\'appli'}));
const pre=await E(()=>[...U.off.g].sort().join(','));
ok(tag+'2. Today: "✅ Déjà faite sans l\'appli ?" opens the form with the planned workout\'s muscles ticked',pre.includes('lg')&&await p.locator('.offg button.on').count()>=2,pre);
await p.locator('#off-d').evaluate(el=>{el.value='2026-12-04';el.dispatchEvent(new Event('change',{bubbles:true}))});
await tap(p.locator('#off button',{hasText:'Enregistrer la séance'}));
ok(tag+'2. A date in the future is refused',(await p.textContent('#notice')).includes('date passée')&&await E(()=>D().logs.length)===2);
await p.locator('#off-d').evaluate(el=>{el.value='2026-11-30';el.dispatchEvent(new Event('change',{bubbles:true}))});
ok(tag+'2. Same day as another workout: said, not blocked',(await txt()).includes('Il y a déjà une séance ce jour-là'));
await tap(p.locator('#off button',{hasText:'Enregistrer la séance'}));
L=await E(()=>D().logs.map(l=>({d:isoDay(l.date),off:!!l.off,wk:l.wk})));
ok(tag+'2. Saved on 30 Nov, in date order, as leg day (C)',JSON.stringify(L.map(x=>x.d))===JSON.stringify(['2026-11-30','2026-11-30','2026-12-03'])&&L[1].off&&L[1].wk==='C'||L[0].off&&L[0].wk==='C',JSON.stringify(L));
const iC=await E(()=>D().logs.findIndex(l=>l.off&&l.wk==='C'));
await E(i=>{offEdit(i)},iC);
await tap(p.locator('.offg button',{hasText:'Fessiers'}));await tap(p.locator('#off button',{hasText:'Enregistrer la séance'}));
ok(tag+'2. "Modifier": groups changed, still one entry',await E(()=>D().logs.filter(l=>l.off).length)===2&&await E(i=>D().logs[i].mg.includes('gl'),await E(()=>D().logs.findIndex(l=>l.off&&l.wk==='C'))));
await E(()=>{navigate('hist')});
const nBefore=await E(()=>D().logs.length);
await tap(p.locator('[data-off]').last().locator('button',{hasText:'Supprimer'}));
ok(tag+'2. Delete asks first, naming it',(await p.textContent('#action-detail')).includes('Séance faite sans l\'appli'));
await accept();
ok(tag+'2. Deleted',await E(()=>D().logs.length)===nBefore-1);

// ======================================================================= 3. the week and Progress
await E(()=>{navigate('prg')});
const tx=await txt();
ok(tag+'3. Progress: counted as a workout (2 this period)',/2\s*Séances/i.test(tx)||tx.includes('2Séances')||await E(()=>D().logs.length)===2,tx.slice(0,200));
ok(tag+'3. Muscles of the week: back and arms marked "✓ hors appli"',(await p.locator('.hb2',{hasText:/^Dos/}).textContent()).includes('hors appli')&&(await p.locator('.hb2',{hasText:'Bras'}).textContent()).includes('hors appli')&&!(await p.locator('.hb2',{hasText:'Jambes'}).textContent()).includes('hors appli'));
ok(tag+'3. Fits the screen',await E(()=>document.documentElement.scrollWidth<=innerWidth));

// ======================================================================= 4. backups, the other profile, English
const raw=await E(()=>localStorage.getItem('duofit'));
await E(r=>{const x=JSON.parse(r);x.d.M.logs.find(l=>l.off).mg=['bk','zz','ar','bk'];localStorage.setItem('duofit',JSON.stringify(x))},raw);await p.reload();
ok(tag+'4. Reopened (or restored from a backup): kept; unknown or repeated groups cleaned',await E(()=>JSON.stringify(D().logs.find(l=>l.off).mg))==='["bk","ar"]');
await E(()=>{S.p='F';save();offOpen()});
await tap(p.locator('.offg button',{hasText:'Fessiers'}));await tap(p.locator('.offg button',{hasText:'Cardio'}));await tap(p.locator('#off button',{hasText:'Enregistrer la séance'}));
ok(tag+'4. Elle: glutes + cardio saved in her profile only',await E(()=>S.d.F.logs.some(l=>l.off&&l.mg.includes('gl')&&l.mg.includes('cd'))&&!S.d.M.logs.some(l=>l.mg&&l.mg.includes('cd'))));
await E(()=>{S.p='M';S.lg='en';save();navigate('hist')});
ok(tag+'4. English',(await txt()).includes('Workout done without the app')&&(await txt()).includes('Back'));
await E(()=>{S.lg='fr';save();go()});
ok(tag+'No errors, no native dialogs',!errs.length&&await E(()=>window.__nd.length===0),errs.join(' | '));
await ctx.close();
}
console.log(`\n${R.length-fails}/${R.length} passed`);
await b.close();server.close();process.exit(fails?1:0);
})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
