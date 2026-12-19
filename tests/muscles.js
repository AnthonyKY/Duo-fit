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
// 10. Astra's review of #33 (draw never touched, chest portions, recovery, progress inputs, accessibility, 320 px)
// 11. counter-review of #34: short legends with the method folded, units kept with their numbers, pullover upper chest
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
    lg:m=>['qu','ha','ad','ca'].some(z=>m[z]===3),gl:m=>m.gl===3||m.gm===3,co:m=>m.ab===3||m.ob===3,ar:m=>m.bi===3||m.tr===3||m.fa===3}; // v2026-12-18c: forearm exercises are arm exercises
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
ok(tag+'7. 20 h after 3 main sets the upper chest is within the window, ≈ 52 h to go',rc.pu>.6&&rc.pu<.8&&rc.dpu.includes('il y a 20\u202fh')&&rc.dpu.includes('récupération estimée dans ≈\u202f52\u202fh'),JSON.stringify(rc));
ok(tag+'7. 80 h after, the lats are outside the window',rc.la===0&&rc.dla.includes('Aucune série comptée ces 3 derniers jours'),rc.dla);
ok(tag+'7. A workout without the app counts as an estimate on the groups ticked',rc.gl>0&&rc.dgl.includes('il y a 10\u202fh')&&rc.s.includes('En récupération (estimation)')&&rc.s.includes('Fessiers'),rc.dgl+' / '+rc.s);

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
ok(tag+'8. Chest press going up (first two 41 → last two 47 kg): middle chest green, +14,6 %',Math.round(pr.t.fdp.pct)===15&&pr.pm.includes('+14,6\u202f%')&&/rgb\(\d+,1[5-7]\d,/.test(pr.fpm),JSON.stringify(pr.t.fdp)+' '+pr.pm+' '+pr.fpm);
ok(tag+'8. Leg press going down: quads amber, listed under "En baisse"',pr.t.lp.pct<-2.5&&pr.qu.includes('Presse à cuisses −')&&pr.s.includes('En baisse : Quadriceps')&&/^rgb\(2[0-3]\d,1[3-5]\d,/.test(pr.fqu),pr.s+' '+pr.fqu);
ok(tag+'8. Fewer than 3 workouts: not enough (mid back has only the 2 rows)',pr.t.csr===null&&pr.tm.includes('Pas assez de séances'),pr.tm);
ok(tag+'8. Counterweight machine left out (less assistance is better, not a drop)',pr.t.apu===null,JSON.stringify(pr.t.apu));
ok(tag+'8. Steady shoulder press counts ±0 % in the front delts (with the chest press as secondary)',Math.abs(pr.t.ms.pct)<.01&&pr.da.includes('Développé épaules machine ±0\u202f%')&&pr.da.includes('Développé couché haltères +14,6\u202f%'),pr.da);
await reset();await add(24*20,'C',{lp:S3(100,12,12,12)},{ms:{lp:['once','once','once']}});await add(24*12,'C',{lp:S3(100,12,12,12)},{ms:{lp:['once','once','once']}});await add(24*2,'C',{lp:S3(140,12,12,12)},{ms:{lp:['once','once','once']}});
ok(tag+'8. "Juste aujourd’hui" machines are left out of the trend',await E(()=>mzTrend('lp',D().logs)===null));

// ===== 9. read-only, English, Elle, layout
await reset();
for(const [h,w] of [[24*20,40],[24*10,44],[24*1,48]])await add(h,'A',{fdp:S3(w,10,10,10),lp:S3(100,12,12,12)});
const saved=await E(()=>{save();return localStorage.getItem('duofit')});
await E(()=>{U.tab='today';U.pick='A';go();for(const b of document.querySelectorAll('.mzb'))b.click();const d=document.querySelector('details.mzp');d.open=true;
  for(const m of['s','r']){mzMode('pv',m);for(const z of Object.keys(MZN)){const el=document.querySelector(`#mz-pv path[data-z="${z}"]`);if(el)mzTap({target:el},'pv')}}
  navigate('prg');for(const m of['w','r','p']){mzMode('pg',m);for(const z of Object.keys(MZN)){const el=document.querySelector(`#mz-pg path[data-z="${z}"]`);if(el)mzTap({target:el},'pg')}}
  navigate('lib');for(const b of [...document.querySelectorAll('#ll .mzb')])b.click()});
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
// ===== 10. Review of #33. Storage calls as well as end state, including stale draw and deferred saves.
await reset();
await E(()=>{U.pick='A';go()});
await p.clock.runFor(50);
await E(()=>{D().draw={};draw.pend=0;
  window.spy33={set:Storage.prototype.setItem,remove:Storage.prototype.removeItem,clear:Storage.prototype.clear,writes:0,raw:JSON.stringify(localStorage)};
  for(const [k,fn] of [['setItem','set'],['removeItem','remove'],['clear','clear']])Storage.prototype[k]=function(...args){spy33.writes++;return spy33[fn].apply(this,args)};
  const d=document.querySelector('details.mzp');d.open=true;
  for(const m of ['r','s'])mzMode('pv',m);
  for(const b of document.querySelectorAll('#preview .mzb'))b.click();
  for(const key of Object.keys(MZN))mzChoose('pv',key);
});
await p.clock.runFor(50);
const rw=await E(()=>{const a=spy33;Object.assign(Storage.prototype,{setItem:a.set,removeItem:a.remove,clear:a.clear});delete window.spy33;
  return [a.writes,a.raw===JSON.stringify(localStorage),Object.keys(D().draw).length,draw.pend]});
ok(tag+'10. Map interaction never draws, schedules or performs a write',rw[0]===0&&rw[1]&&!rw[2]&&!rw[3],JSON.stringify(rw));
ok(tag+'10. Hip extension, low-elbow row and DB pullover follow the described variants',await E(()=>mzOf('bex').ha===3&&mzOf('bex').lb===2&&mzOf('sdr').la===3&&mzOf('sdr').tm===2&&mzOf('dpo').pm===3&&mzOf('dpo').la===3&&mzOf('dpo').pu===2&&mzOf('dpo').tr===2));
await reset();
await add(2,'A',{cfh:S3(20,10,10,10)},{free:1});await add(168,'A',{idp:[[20,10]]});await add(-1,'A',{idp:[[20,10]]});
await add(2,'B',{},{off:1,mg:['ch']});
const pec=await E(()=>{const w=mzWeek();return [w.t('pu'),w.t('pm'),w.t('pb'),w.d('pm')]});
ok(tag+'10. Free session, rolling 7-day boundary, future ignored and distinct chest intensities',pec[0]===0&&pec[1]===1.5/20&&pec[2]===3/20,JSON.stringify(pec));
ok(tag+'10. Weighted detail shows half credit, chest total and excluded off-app sets together',pec[3].includes('3 séries × ½')&&pec[3].includes('Pectoraux au total : 3')&&pec[3].includes('non comptées'),pec[3]);
await reset();
await add(48,'C',{le:[[30,8]]});await add(65,'A',{idp:S3(30,8,8,8)});await add(0,'C',{slc:[[20,8]]});
const rec33=await E(()=>{const a=mzRecovery();return [a.d('qu'),a.t('qu'),a.d('pu'),a.sum(),a.d('ha')]});
ok(tag+'10. Expired 40-hour estimate preserves a session 48 h ago',!rec33[1]&&rec33[0].includes('48\u202fh')&&rec33[0].includes('récupération estimée atteinte'),rec33[0]);
ok(tag+'10. Active 7-hour remainder in summary and detail',rec33[2].includes('7\u202fh')&&rec33[3].includes('Pecs (haut)'),rec33[3]);
ok(tag+'10. Recent workout is less than an hour old',rec33[4].includes('&lt;\u202f1\u202fh'),rec33[4]);
await reset();
const trend33=await E(()=>{
  const log=(days,w,m='m1',extra={})=>({date:Date.now()-days*864e5,ex:{lp:[{w,r:10}]},mc:{lp:m},...extra});
  const base=[log(21,100),log(14,100),log(7,105,'m1',{free:1})],short=[1,2,3,4].map(d=>log(d,200,'m2'));
  const all=[...short,...base,log(-1,180),log(5,45,'m1',{back:1}),log(6,140,'m1',{ex:{lp:[{w:140,r:10,add:1}]}})];
  const chosen=mzTrend('lp',all),only=mzTrend('lp',base.concat(all.slice(-3)));
  D().logs=base;const up=mzProgress();D().logs=[...base.slice(0,2),log(7,95)];const dn=mzProgress();
  D().logs=[];return [chosen,only,up.sum(),dn.sum(),mzTrend('lp',short),mzTrend('lp',[...base,log(1,150,'m1',{back:2})])];
});
ok(tag+'10. Most-used eligible machine, unsorted input, 14 days inclusive',trend33[0]?.n===3&&Math.abs(trend33[0].pct-2.5)<1e-8&&!trend33[4],JSON.stringify(trend33));
ok(tag+'10. Back adjustments, future and extra sets excluded, free workout counted',trend33[1]?.n===3&&trend33[5]?.n===3&&Math.abs(trend33[1].pct-2.5)<1e-8,JSON.stringify(trend33));
ok(tag+'10. Both exact thresholds have a sign and consistent precision',trend33[2].includes('Quadriceps +2,5\u202f%')&&trend33[3].includes('Quadriceps −2,5\u202f%'),trend33.slice(2,4).join(' / '));
await reset();
ok(tag+'10. Bodyweight + external load and timed holds cannot yield a comparable 1RM',await E(()=>['bex','pl'].every(id=>mzTrend(id,[20,10,1].map(d=>({date:Date.now()-d*864e5,ex:{[id]:[{w:d,r:10}]}})))===null)));
ok(tag+'10. In a split session only sets on the chosen machine enter its 1RM',await E(()=>{
  const a=[20,10,1].map(d=>({date:Date.now()-d*864e5,ms:{lp:['m1',d===1?'m2':'once']},ex:{lp:[{w:50,r:10},{w:100+d,r:10}]}}));
  const result=mzTrend('lp',a);return result?.n===3&&result.pct===0}));
const themes=await E(()=>{S.p='F';D().pf.split='ulu';D().pf.flex=0;D().pf.gearSeen=true;const res=[];
  for(const theme of ['light','dark'])for(const w of ['U','L','V']){
    U.tab='today';U.pick=w;U.mzo=false;go();document.documentElement.dataset.theme=theme;
    const c=document.querySelector('#preview button.p.w'),d=document.querySelector('details.mzp');
    c.scrollIntoView({block:'center',behavior:'instant'});const r=c.getBoundingClientRect();
    const seen=c.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    res.push([theme,w,seen,!d.open&&d.getBoundingClientRect().top>=r.bottom,document.documentElement.scrollWidth<=innerWidth,
      JSON.stringify([...document.querySelectorAll('.exl[data-planned]')].map(e=>e.dataset.planned))===JSON.stringify(eff(w).ex.map(e=>e[0])),
      getComputedStyle(document.documentElement).getPropertyValue('--cd')]);
  }return res});
ok(tag+'10. Elle U/L/V on both themes: actual exercises, start reachable above collapsed map',themes.every(x=>x.slice(2,6).every(Boolean))&&themes[0][6]!==themes[3][6],JSON.stringify(themes));
await E(()=>{navigate('prg');const select=document.querySelector('#mz-pg .mzsel');select.focus();select.value='tm';select.dispatchEvent(new Event('input',{bubbles:true}))});
ok(tag+'10. All 22 regions have an accessible alternative, focus survives selection',await E(()=>{const q=document.querySelector('#mz-pg .mzsel');return q===document.activeElement&&q.options.length===23&&q.getAttribute('aria-label')&&q.value==='tm'&&document.querySelector('#mz-pg .mzdt').textContent.includes(mzName('tm'))}));
const stamp=Date.now();
const cost=await E(()=>{navigate('lib');const buttons=[...document.querySelectorAll('#ll .mzb')];const h=document.getElementById('ll').offsetHeight;
  const paths=document.querySelectorAll('#ll .mzb path').length;
  return {h,paths,n:buttons.length,named:buttons.every(b=>b.getAttribute('aria-label')&&document.getElementById(b.getAttribute('aria-controls'))),roles:['en','fr'].every(l=>{S.lg=l;buttons[0].click();const el=document.querySelector('#ll .mzd');const valid=el?.getAttribute('aria-label')===(l==='en'?'Main':'Principal');buttons[0].click();return valid})}});
console.log('Library render + layout + 2 toggles (host ms): '+(Date.now()-stamp));
ok(tag+'10. Library path budget and named controls, translated levels',cost.n>=84&&cost.h>0&&cost.paths<=cost.n*24&&cost.named&&cost.roles,JSON.stringify(cost));
await p.setViewportSize({width:320,height:568});
const narrow33=await E(()=>{
  const bad=[];for(const lang of ['fr','en']){
    S.lg=lang;U.mzx=null;U.mzo=false;U.tab='today';U.pick='L';go();
    const d=document.querySelector('details.mzp');d.open=true;
    for(const mode of ['s','r']){mzMode('pv',mode);mzChoose('pv','tm');if(document.documentElement.scrollWidth>innerWidth)bad.push(lang+mode)}
    navigate('prg');for(const mode of ['p','w','r']){mzMode('pg',mode);mzChoose('pg','tm');if(document.documentElement.scrollWidth>innerWidth)bad.push(lang+mode)}
    navigate('lib');document.getElementById('mzb-lb-tbr').click();if(document.documentElement.scrollWidth>innerWidth)bad.push(lang+'lib')
  }return bad});
ok(tag+'10. 320 px: no overflow with expanded maps in FR and EN',!narrow33.length,JSON.stringify(narrow33));
// ===== 11. Counter-review of #34 (Claude): short legends with the method folded, units never split from their number, pullover
await p.setViewportSize({width:430,height:932});
await reset();
for(const [h,w] of [[24*20,40],[24*10,44],[24*1,48]])await add(h,'A',{fdp:S3(w,10,10,10),idp:S3(w-10,10,10,10)});
const leg=await E(()=>{const out=[];for(const lang of ['fr','en']){S.lg=lang;U.mzh=false;U.mzs={};
  U.tab='today';U.pick='A';go();document.querySelector('details.mzp').open=true;
  for(const [ctx,ms] of [['pv',['s','r']],['pg',['w','r','p']]]){if(ctx==='pg')navigate('prg');
    for(const m of ms){mzMode(ctx,m);const box=document.querySelector(`#mz-${ctx} .mzlg`),how=box.querySelector('details.mzhow'),short=box.cloneNode(true);short.querySelector('details')?.remove();
      const all=[document.getElementById('mz-'+ctx).textContent];for(const z of Object.keys(MZN)){mzChoose(ctx,z);all.push(document.querySelector(`#mz-${ctx} .mzdt`).textContent)}mzChoose(ctx,'');
      out.push({lang,ctx,m,short:short.textContent.trim().length,how:!!how&&!how.open&&how.textContent.length>40,
        split:all.filter(t=>lang==='fr'?/\d %|\d h\b|≈ \d/.test(t):/\d %|\d h\b|≈ \d/.test(t)).map(t=>t.slice(0,120))})}}}
  S.lg='fr';go();return out});
ok(tag+'11. Every mode: a short legend (≤ 110 characters) and the method folded, closed at first, FR and EN',leg.length===10&&leg.every(x=>x.short<=110&&x.how),JSON.stringify(leg.filter(x=>x.short>110||!x.how)));
ok(tag+'11. A number never wraps away from its unit (%, h, ≈) in any legend, summary or muscle detail',leg.every(x=>!x.split.length),JSON.stringify(leg.filter(x=>x.split.length)).slice(0,600));
ok(tag+'11. The method stays open while switching mode once the user opened it',await E(()=>{navigate('prg');mzMode('pg','w');const d=document.querySelector('#mz-pg details.mzhow');d.open=true;d.dispatchEvent(new Event('toggle'));
  mzMode('pg','p');const o=document.querySelector('#mz-pg details.mzhow').open;U.mzh=false;return o&&U.mzh===false}));
ok(tag+'11. Recovery wording says "estimated" and never claims a measured recovery',await E(()=>{const r=mzRecovery(),t=Object.keys(MZN).map(z=>r.d(z)).join(' ')+r.sum()+r.lg+r.how;return /estimée|estimation/.test(t)&&!/fin du repère|fenêtre terminée|Fenêtre en cours/.test(t)}));
ok(tag+'11. Pullover: middle chest and lats main, triceps and upper chest secondary',await E(()=>{const m=mzOf('dpo');return m.pm===3&&m.la===3&&m.tr===2&&m.pb===2&&m.pu===2}));
// ===== 12. Final audit. Synthetic sessions only. See Pezarat-Correia et al. (2020), slight elbow flexion.
await reset();
await add(39.5,'C',{le:[[30,8]]});await add(1,'B',{dpo:S3(20,10,10,10)});
const edge=await E(()=>{const a=mzRecovery(),w=mzWeek();return [a.d('qu'),a.fill('qu'),a.fill('ca'),a.sum(),w.t('pu'),w.d('pu')]});
ok(tag+'12. A muscle with 30 min left is distinct from grey and has only one approximation',edge[1]!==edge[2]&&edge[3].includes('Quadriceps')&&edge[0].includes('39\u202fh')&&edge[0].includes('dans &lt;\u202f1\u202fh')&&!edge[0].includes('≈'),JSON.stringify(edge));
ok(tag+'12. Three pullovers give 1.5 upper-chest sets and three whole-chest sets',edge[4]===1.5/20&&edge[5].includes('Pectoraux au total : 3'),edge[5]);
await reset();await add(50,'C',{le:S3(30,8,8,8)});await add(1,'C',{le:[[30,8]]});
ok(tag+'12. Overlapping sessions use latest end without adding hours',await E(()=>{const r=mzRecovery();return r.d('qu').includes('≈\u202f39\u202fh')&&Math.abs(r.t('qu')-.325)<1e-8}));
await reset();await add(40,'C',{le:[[30,8]]});
ok(tag+'12. At exactly 40 h one set is grey, no longer in recovery',await E(()=>{const r=mzRecovery();return !r.t('qu')&&r.fill('qu')===r.fill('ca')&&!r.sum().includes('Quadriceps')}));
await reset();
for(const width of [320,430]){
  await p.setViewportSize({width,height:width===320?568:739});
  const grid=await E(()=>{let n=0,initial=0;const bad=[];
    for(const profile of ['M','F'])for(const lang of ['fr','en'])for(const theme of ['light','dark'])for(const sp of ['abc','ulu']){
      S.p=profile;S.lg=lang;Object.assign(D().pf,{split:sp,flex:0,gearSeen:true,var:'fix',time:60});
      for(const w of (sp==='abc'?['A','B','C']:['U','L','V'])){
        U.tab='today';U.pick=w;U.mzo=false;U.mzx=null;go();document.documentElement.dataset.theme=theme;
        const btn=document.querySelector('#preview button.p.w'),d=document.querySelector('details.mzp');
        const key=[profile,lang,theme,sp,w].join('/');
        if(!btn||!d){bad.push(key+' missing');continue}
        scrollTo({top:0,behavior:'instant'});const r0=btn.getBoundingClientRect();
        if(r0.top>=0&&r0.bottom<=innerHeight&&btn.contains(document.elementFromPoint(r0.x+r0.width/2,r0.y+r0.height/2)))initial++;
        btn.scrollIntoView({block:'center',behavior:'instant'});const r=btn.getBoundingClientRect();
        if(!btn.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||d.open||d.getBoundingClientRect().top<r.bottom||
           !btn.getAttribute('onclick').includes("'"+w+"'")||document.documentElement.scrollWidth>innerWidth)bad.push(key);
        n++;
      }
    }return {n,bad,initial}});
  ok(tag+'12. Start reachable after scrolling, both profiles, splits, languages and themes at '+width,grid.n===48&&!grid.bad.length,JSON.stringify(grid));
}
ok(tag+'No page error',!errs.length,errs.join(' | '));
await ctx.close()}
await b.close();server.close();console.log(`${R.length-fails}/${R.length} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});
