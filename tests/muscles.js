// v2026-12-15a — Muscle map: which muscles each exercise works (A: exercise card, B: session thumbnails),
// the map of a workout, the last 7 days and recovery (C) and the progress map (D). Made-up data only.
// 1. every exercise has a map: valid muscles, levels 1–3, at least one main muscle, coherent with its group
// 2. chest split: incline presses and low-to-high flies = upper chest; flat presses = middle; dips and high-to-low = lower
// 3. Séance: one thumbnail per planned exercise; tapping opens its map and list, tapping again closes; one open at a time
// 4. Exercices: a thumbnail on every card, the map opens there too; the ⓘ card of a workout in progress shows the map
// 5. the map of the workout: planned sets, main 1 / secondary ½; tap a muscle for the exercises
// 6. last 7 days: only the 7 days, only sets done, helping muscles not counted, chest counted once per set, off-app noted
// 7. recovery: tired after a workout, recovered after the window, off-app workout estimated
// 8. progress: up / down / steady per muscle, not enough workouts, counterweight and one-off machines left out
// 9. read-only: showing and tapping every map changes nothing saved; English labels; Elle; no overflow, no page error
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const R=[];let fails=0;const ok=(n,c,x='')=>{const l=(c?'PASS ':'FAIL ')+n+(x?' — '+String(x).slice(0,500):'');R.push(l);console.log(l);if(!c)fails++};
(async()=>{
const server=http.createServer((req,res)=>{const route=new URL(req.url,'http://x').pathname,name=route===base?'index.html':route.slice(base.length);
  if(!route.startsWith(base)||!FILES.includes(name)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',name.endsWith('html')?'text/html; charset=utf-8':name.endsWith('js')?'application/javascript':name.endsWith('png')?'image/png':'application/manifest+json');
  res.end(fs.readFileSync(path.join(root,name)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+base;
const b=await BR.launch();
for(const dev of BR.device?[BR.device]:['iPhone 16 Plus']){
const ctx=await b.newContext({...BR.dev(dev),locale:'fr-FR',timezoneId:'Europe/Paris'});await ctx.addInitScript(IOS);
const p=await ctx.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
const T0=new Date(2026,11,15,18).getTime();await p.clock.install({time:T0});await p.clock.pauseAt(T0+1000);
await p.goto(url);
const E=(f,a)=>p.evaluate(f,a),tag=`[${dev}] `,tap=loc=>loc.evaluate(el=>el.click());
const reset=(o={})=>E(o=>{const d=S.d.M;d.logs=[];d.cur=null;d.rq={};d.draw={};d.sub={};for(const k of['mach','gyms','lm','gym'])delete d[k];
  Object.assign(d.pf,{back:false,erm:false,lvl:'int',time:60,gearSeen:true,var:'fix',flex:0,gear:['M','DB','C','SM','BB','EZ','KB']});d.sched={1:'A',3:'B',5:'C'};Object.assign(d,o.d||{});
  S.p='M';S.lg='fr';U.tab='today';U.pick=null;U.free=null;U.draft=null;U.chooser=false;U.mzx=null;U.mzm={};U.mzs={};U.mzo=false;U.per=12;save();go()},o);
// hours ago (not days) so recovery can be checked to the hour; ex = {id:[[w,r],…]}
const add=(hours,wk,ex,extra={})=>E(([hours,wk,ex,extra])=>{const x={};for(const [id,a] of Object.entries(ex))x[id]=a.map(([w,r])=>({w,r}));
  D().logs.push({pr:[],date:Date.now()-hours*36e5,wk,dur:50,ex:x,note:'',...workoutTotals(x),tg:{},...extra});D().logs.sort((a,b)=>a.date-b.date);save()},[hours,wk,ex,extra]);
const S3=(w,...r)=>r.map(x=>[w,x]);

// ===== 1. data
const data=await E(()=>{const bad=[],ids=Object.keys(E);
  const want={ch:m=>Math.max(m.pu||0,m.pm||0,m.pb||0)>=2,bk:m=>(m.la||0)>=2||(m.tm||0)>=2,sh:m=>[m.da,m.dl,m.dp].includes(3),
    lg:m=>['qu','ha','ad','ca'].some(z=>m[z]===3),gl:m=>m.gl===3||m.gm===3,co:m=>m.ab===3||m.ob===3,ar:m=>m.bi===3||m.tr===3};
  for(const id of ids){const raw=MZ[id];if(!raw){bad.push(id+': no map');continue}
    for(const part of raw.split(' '))if(!/^[a-z]{2}[123]$/.test(part)||!MZN[part.slice(0,2)])bad.push(id+': '+part);
    const m=mzOf(id);if(!Object.values(m).includes(3))bad.push(id+': no main muscle');if(GR[id]&&want[GR[id]]&&!want[GR[id]](m))bad.push(id+': not coherent with group '+GR[id])}
  for(const id of Object.keys(MZ))if(!E[id])bad.push(id+': unknown exercise');
  return{n:ids.length,bad}});
ok(tag+`1. All ${data.n} exercises have a valid map with a main muscle, coherent with their group`,data.n>=84&&!data.bad.length,data.bad.join(' | '));
const chest=await E(()=>({up:['idp','lip','sip','ibb','cfl'].every(id=>mzOf(id).pu===3),mid:['cp','fdp','bbp','pd','dbf'].every(id=>mzOf(id).pm===3),
  low:['adp','cfh'].every(id=>mzOf(id).pb===3),zones:Object.keys(MZN).length}));
ok(tag+'2. Chest split: incline and low-to-high = upper, flat = middle, dips and high-to-low = lower',chest.up&&chest.mid&&chest.low&&chest.zones===22,JSON.stringify(chest));

// ===== 3. Séance thumbnails
await reset();
const before=await E(()=>localStorage.getItem('duofit'));
await E(()=>{U.pick='A';go()});
const rows=await E(()=>[...document.querySelectorAll('.exl[data-planned]')].map(r=>({id:r.dataset.planned,thumb:!!r.querySelector('button.mzb svg path'),exp:r.querySelector('.mzb')?.getAttribute('aria-expanded')})));
ok(tag+'3. One thumbnail per planned exercise, closed at first',rows.length>=4&&rows.every(r=>r.thumb&&r.exp==='false'),JSON.stringify(rows));
const first=rows[0].id,second=rows[1].id;
await tap(p.locator(`#mzb-pv-${first}`));
let z=await E(([a])=>{const box=document.getElementById('mzx-pv-'+a);return{open:!!box.querySelector('.mzz svg'),txt:box.textContent,exp:document.getElementById('mzb-pv-'+a).getAttribute('aria-expanded'),main:Object.keys(mzOf(a)).filter(k=>mzOf(a)[k]===3).map(mzName)}},[first]);
ok(tag+'3. Tapping it opens the full map with each muscle and its level',z.open&&z.exp==='true'&&z.main.every(n=>z.txt.includes(n))&&z.txt.includes('●●●')&&z.txt.includes('principal'),JSON.stringify(z));
await tap(p.locator(`#mzb-pv-${second}`));
z=await E(([a,b])=>({a:document.getElementById('mzx-pv-'+a).innerHTML,b:!!document.getElementById('mzx-pv-'+b).querySelector('.mzz'),ea:document.getElementById('mzb-pv-'+a).getAttribute('aria-expanded')}),[first,second]);
ok(tag+'3. Opening another closes the first (one at a time)',z.a===''&&z.b&&z.ea==='false',JSON.stringify(z));
await tap(p.locator(`#mzb-pv-${second}`));
ok(tag+'3. Tapping again closes it',await E(([b])=>document.getElementById('mzx-pv-'+b).innerHTML===''&&U.mzx===null,[second]));
ok(tag+'3. The workout can still be started from the same screen (nothing started by the map)',await E(()=>!cur()&&!!document.querySelector('#preview button.p.w')));

// ===== 4. library and workout card
await E(()=>{navigate('lib')});
const lib=await E(()=>({cards:document.querySelectorAll('#ll .c').length,thumbs:document.querySelectorAll('#ll .c .mzb svg').length}));
ok(tag+'4. Exercices: a thumbnail on every card',lib.cards>=84&&lib.thumbs===lib.cards,JSON.stringify(lib));
await tap(p.locator('#mzb-lb-idp'));
ok(tag+'4. Exercices: the map opens on the card (incliné haltères: Pecs (haut) first, main)',await E(()=>{const r=document.querySelector('#mzx-lb-idp .mzl div');return!!r&&r.textContent.startsWith('Pecs (haut)')&&r.querySelector('.mzd').textContent==='●●●'}));
await E(()=>{U.tab='today';U.pick='A';go();start('A');U.open=0;go()});
ok(tag+'4. Workout in progress: the ⓘ card shows the full map of that exercise',await E(()=>{const id=sid(0),box=document.querySelector('.mzz');return!!box&&Object.keys(mzOf(id)).every(k=>box.textContent.includes(mzName(k)))}));
await E(()=>{D().cur=null;U.open=-1;save();go()});

// ===== 5. map of the workout
await reset();
const ses=await E(()=>{U.pick='A';go();const ex=eff('A').ex,s={};for(const e of ex){const m=mzOf(e[0]);for(const k in m)s[k]=(s[k]||0)+e[1]*MZ_WT[m[k]]}
  const top=Object.keys(s).sort((a,b)=>s[b]-s[a])[0];const d=document.querySelector('details.mzp');d.open=true;d.dispatchEvent(new Event('toggle'));
  const txt=document.getElementById('mz-pv').textContent;mzTap({target:document.querySelector(`#mz-pv path[data-z="${top}"]`)},'pv');
  const det=document.querySelector('#mz-pv .mzdt').textContent;return{top,name:mzName(top),val:s[top],txt,det,ex:ex.filter(e=>mzOf(e[0])[top]).map(e=>nm(e[0]))}});
ok(tag+'5. The map of the workout names the muscle worked most, with its planned sets',ses.txt.includes('Le plus sollicité : '+ses.name)&&ses.txt.includes(String(ses.val).replace('.',',')),JSON.stringify({top:ses.top,val:ses.val,txt:ses.txt.slice(0,300)}));
ok(tag+'5. Tapping that muscle lists every exercise of the workout that works it',ses.ex.every(n=>ses.det.includes(n))&&ses.det.includes(ses.name),ses.det);
// a real tap on the drawing (not a simulated event): Safari must find the muscle from the touched shape
await E(()=>{U.mzs.pv=null;mzRe('pv')});
const shape=p.locator('#mz-pv path[data-z="la"]').first();await shape.scrollIntoViewIfNeeded();const bb=await shape.boundingBox();
await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);
const real=await E(()=>({sel:U.mzs.pv,txt:document.querySelector('#mz-pv .mzdt').textContent}));
await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);
const again=await E(()=>U.mzs.pv);
ok(tag+'5. A real tap on the lats selects them and shows their detail; a second tap clears it',real.sel==='la'&&real.txt.startsWith('Grand dorsal')&&again===null,JSON.stringify(real)+' '+again);

// ===== 6. last 7 days
await reset();
await add(24*8,'A',{idp:S3(30,10,10,10)});                       // 8 days ago: outside
await add(30,'A',{idp:[[30,10],[30,10],[30,0]],ms:S3(30,10,10,10),cfh:S3(20,12,12,12)});  // one set at 0 reps: not done
await add(20,'C',{},{off:1,mg:['lg']});                            // done without the app
const wk=await E(()=>{navigate('prg');U.mzm.pg='w';mzRe('pg');const s=document.getElementById('mz-pg').textContent;
  mzTap({target:document.querySelector('#mz-pg path[data-z="pu"]')},'pg');const pu=document.querySelector('#mz-pg .mzdt').textContent;
  mzTap({target:document.querySelector('#mz-pg path[data-z="da"]')},'pg');const da=document.querySelector('#mz-pg .mzdt').textContent;
  mzTap({target:document.querySelector('#mz-pg path[data-z="qu"]')},'pg');const qu=document.querySelector('#mz-pg .mzdt').textContent;U.mzs.pg=null;mzRe('pg');
  return{s,pu,da,qu}});
// upper chest: idp 2 sets done ×1 = 2; ms helps (level 1) = 0; cfh helps (level 1) = 0 → 2. Whole chest: idp 2 + cfh 3 (lower chest main) = 5
ok(tag+'6. Upper chest = 2 sets (7 days only, a 0-rep set and helping muscles not counted)',wk.pu.startsWith('Pecs (haut)2 séries (7 jours)'),wk.pu);
ok(tag+'6. The whole chest counts each set once: 5 sets, below the mark of 10',wk.pu.includes('Pectoraux au total : 5 · sous le repère de 10'),wk.pu);
// front delts: ms main 3 sets ×1 + idp secondary 2 sets ×½ = 4; cfh helps = 0
ok(tag+'6. Front delts = 4 sets (main 1, secondary ½)',wk.da.includes('4 séries (7 jours)')&&wk.da.includes('Développé épaules machine · 3 séries'),wk.da);
ok(tag+'6. A workout without the app is not counted but said',wk.qu.startsWith('Quadriceps0 séries')&&wk.s.includes('1 séance(s) faite(s) sans l’appli'),wk.s+' / '+wk.qu);

// ===== 7. recovery
await reset();
await add(20,'A',{idp:S3(30,10,10,10)});   // upper chest: 3 main sets → tired for 72 h → ≈ 52 h left
await add(80,'B',{lpd:S3(55,10,10,10)});   // lats: 80 h ago → recovered
await add(10,'C',{},{off:1,mg:['gl']});    // glutes: off-app estimate (2 sets → 56 h)
const rc=await E(()=>{navigate('prg');U.mzm.pg='r';mzRe('pg');const s=document.getElementById('mz-pg').textContent,r=mzRecovery(),
  det=z=>{mzTap({target:document.querySelector(`#mz-pg path[data-z="${z}"]`)},'pg');const t=document.querySelector('#mz-pg .mzdt').textContent;U.mzs.pg=null;return t};
  return{s,pu:r.t('pu'),la:r.t('la'),gl:r.t('gl'),dpu:det('pu'),dla:det('la'),dgl:det('gl')}});
ok(tag+'7. 20 h after 3 main sets the upper chest is still tired, ≈ 52 h to go',rc.pu>.6&&rc.pu<.8&&rc.dpu.includes('il y a 20 h')&&rc.dpu.includes('≈ récupéré dans 52 h'),JSON.stringify(rc));
ok(tag+'7. 80 h after, the lats are recovered (no fatigue left)',rc.la===0&&rc.dla.includes('Pas de fatigue estimée'),rc.dla);
ok(tag+'7. A workout without the app counts as an estimate on the groups ticked',rc.gl>0&&rc.dgl.includes('il y a 10 h')&&rc.s.includes('Encore fatigués')&&rc.s.includes('Fessiers'),rc.dgl+' / '+rc.s);

// ===== 8. progress
await reset();
for(const [h,w] of [[24*30,40],[24*23,42],[24*16,44],[24*9,46],[24*2,48]])await add(h,'A',{fdp:S3(w,10,10,10)});        // chest press up
for(const [h,w] of [[24*29,100],[24*22,100],[24*15,96],[24*8,90],[24*1,88]])await add(h,'C',{lp:S3(w,12,12,12)});        // leg press down
for(const [h,w] of [[24*28,30],[24*21,30],[24*14,30],[24*7,30]])await add(h,'A',{ms:S3(w,10,10,10)});                     // shoulder press steady
for(const [h,w] of [[24*27,40],[24*6,50]])await add(h,'B',{csr:S3(w,10,10,10)});                                          // only 2 workouts
for(const [h,w] of [[24*26,40],[24*19,30],[24*12,20]])await add(h,'B',{apu:S3(w,8,8,8)});                                 // counterweight
const pr=await E(()=>{navigate('prg');U.mzm.pg='p';mzRe('pg');const L=D().logs.filter(l=>inP(l.date));
  const t=Object.fromEntries(['fdp','lp','ms','csr','apu'].map(id=>[id,mzTrend(id,L)]));const s=document.getElementById('mz-pg').textContent;
  const det=z=>{mzTap({target:document.querySelector(`#mz-pg path[data-z="${z}"]`)},'pg');const x=document.querySelector('#mz-pg .mzdt').textContent;U.mzs.pg=null;return x};
  const fill=mzProgress().fill;return{t,s,pm:det('pm'),qu:det('qu'),tm:det('tm'),da:det('da'),fpm:fill('pm'),fqu:fill('qu'),fda:fill('da')}});
ok(tag+'8. Chest press going up (first two 41 → last two 47 kg): middle chest green, +15 %',Math.round(pr.t.fdp.pct)===15&&pr.pm.includes('+15 %')&&/rgb\(\d+,1[5-7]\d,/.test(pr.fpm),JSON.stringify(pr.t.fdp)+' '+pr.pm+' '+pr.fpm);
ok(tag+'8. Leg press going down: quads amber, listed under "En baisse"',pr.t.lp.pct<-2.5&&pr.qu.includes('Presse à cuisses −')&&pr.s.includes('En baisse : Quadriceps')&&/^rgb\(2[0-3]\d,1[3-5]\d,/.test(pr.fqu),pr.s+' '+pr.fqu);
ok(tag+'8. Fewer than 3 workouts: not enough (mid back has only the 2 rows)',pr.t.csr===null&&pr.tm.includes('Pas assez de séances'),pr.tm);
ok(tag+'8. Counterweight machine left out (less assistance is better, not a drop)',pr.t.apu===null,JSON.stringify(pr.t.apu));
ok(tag+'8. Steady shoulder press counts ±0 % in the front delts (with the chest press as secondary)',Math.abs(pr.t.ms.pct)<.01&&pr.da.includes('Développé épaules machine ±0 %')&&pr.da.includes('Développé couché haltères +15 %'),pr.da);
await reset();await add(24*20,'C',{lp:S3(100,12,12,12)},{ms:{lp:['once','once','once']}});await add(24*12,'C',{lp:S3(100,12,12,12)},{ms:{lp:['once','once','once']}});await add(24*2,'C',{lp:S3(140,12,12,12)},{ms:{lp:['once','once','once']}});
ok(tag+'8. "Juste aujourd’hui" machines are left out of the trend',await E(()=>mzTrend('lp',D().logs)===null));

// ===== 9. read-only, English, Elle, layout
await reset();
for(const [h,w] of [[24*20,40],[24*10,44],[24*1,48]])await add(h,'A',{fdp:S3(w,10,10,10),lp:S3(100,12,12,12)});
const saved=await E(()=>{save();return localStorage.getItem('duofit')});
await E(()=>{U.tab='today';U.pick='A';go();for(const b of document.querySelectorAll('.mzb'))b.click();const d=document.querySelector('details.mzp');d.open=true;
  for(const m of['s','r']){mzMode('pv',m);for(const z of Object.keys(MZN)){const el=document.querySelector(`#mz-pv path[data-z="${z}"]`);if(el)mzTap({target:el},'pv')}}
  navigate('prg');for(const m of['w','r','p']){mzMode('pg',m);for(const z of Object.keys(MZN)){const el=document.querySelector(`#mz-pg path[data-z="${z}"]`);if(el)mzTap({target:el},'pg')}}
  navigate('lib');for(const b of [...document.querySelectorAll('#ll .mzb')].slice(0,10))b.click()});
ok(tag+'9. Showing and tapping every map changes nothing saved',await E(()=>localStorage.getItem('duofit'))===saved);
ok(tag+'9. Opening the app with maps did not touch the original store either',await E(()=>{const s=JSON.parse(localStorage.getItem('duofit'));return Array.isArray(s.d.M.logs)&&!JSON.stringify(s).includes('"mz')}));
const en=await E(()=>{S.lg='en';U.mzs={};navigate('prg');U.mzm.pg='w';mzRe('pg');const t=document.querySelector('.mzc').textContent;const all=[];
  for(const m of['w','r','p']){U.mzs.pg=null;mzMode('pg',m);all.push(document.getElementById('mz-pg').textContent);for(const z of Object.keys(MZN)){U.mzs.pg=z;mzRe('pg');all.push(document.getElementById('mz-pg').textContent)}}
  U.tab='today';U.pick='A';go();const d=document.querySelector('details.mzp');d.open=true;
  for(const m of['s','r']){U.mzs.pv=null;mzMode('pv',m);all.push(document.getElementById('mz-pv').textContent);for(const z of Object.keys(MZN)){U.mzs.pv=z;mzRe('pv');all.push(document.getElementById('mz-pv').textContent)}}
  document.querySelector('.exl[data-planned] .mzb').click();all.push(document.querySelector('.mzx:not(:empty)').textContent+document.querySelector('details.mzp summary').textContent);
  const r=document.querySelector('.exl[data-planned] .mzb').getAttribute('aria-label');U.mzs={};U.mzx=null;S.lg='fr';go();
  const fr=/séries|séance|muscle le plus|Touche|Pecs|Fessiers|Récup|Progrès|derniers|principal|secondaire|estimé|Travaillé|aucun|Encore|En hausse|En baisse|Pas assez|sans l’appli/;
  return{t,r,bad:all.filter(x=>fr.test(x)||/\S :/.test(x)).map(x=>x.slice(0,160))}});
ok(tag+'9. English: every mode and every muscle detail in English, English colons ("x:" not "x :")',en.t.includes('Muscle map')&&en.t.includes('Last 7 days')&&en.t.includes('Tap a muscle')&&en.r.startsWith('Muscles worked')&&!en.bad.length,JSON.stringify(en.bad).slice(0,500));
const elle=await E(()=>{S.p='F';U.tab='today';U.pick='A';go();const n=document.querySelectorAll('.exl[data-planned] .mzb').length,rows=document.querySelectorAll('.exl[data-planned]').length;
  navigate('prg');const card=!!document.querySelector('#mz-pg svg');S.p='M';go();return{n,rows,card}});
ok(tag+'9. Elle: thumbnails on her workout and her own map in Progrès',elle.n===elle.rows&&elle.rows>0&&elle.card,JSON.stringify(elle));
const wide=await E(()=>{const r=[];for(const t of ['today','prg','lib']){navigate(t);if(t==='today'){const d=document.querySelector('details.mzp');if(d)d.open=true;const b=document.querySelector('.mzb');b&&b.click()}r.push(document.documentElement.scrollWidth<=innerWidth)}return r});
ok(tag+'9. No horizontal overflow on Séance, Progrès, Exercices with the maps open',wide.every(Boolean),JSON.stringify(wide));
ok(tag+'No page error',!errs.length,errs.join(' | '));
await ctx.close()}
await b.close();server.close();console.log(`${R.length-fails}/${R.length} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});
