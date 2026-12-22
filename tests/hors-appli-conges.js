// v2026-12-21a — asked by Anthony on 21/12:
// A. a workout done without the app can say, if he remembers, how many exercises, sets per exercise and reps on average
//    (each optional). Shown in the history; its sets (exercises × sets) count as an estimate (≈) in the sets per muscle.
// B. holidays (start and end): yellow on the calendar (a workout on such a day: full yellow box); a week of holidays
//    without a workout does not break the streak; the calorie advice waits 14 days after them.
// C. going back: v2026-12-19a and the rollback copy v2026-12-18r open these data and keep them when they save.
// Made-up data only.
// The times this test computes (new Date(y, m, d, h…)) must be in the page's time zone (timezoneId below), whatever the zone of
// the machine running it: the CI runs in UTC (found 21/12: the bound tests were one hour off there, right where run locally)
process.env.TZ='Europe/Paris';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{execFileSync}=require('node:child_process');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const REFS={'19a':'3d07647','18r':'2f4c1b5'};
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
async function open({ver=null,lang='fr',width=null,time=MON}={}){serve=ver;const ctx=await b.newContext({...dev,...(width?{viewport:{width,height:800}}:{}),locale:lang==='fr'?'fr-FR':'en-GB',timezoneId:'Europe/Paris',serviceWorkers:'block'});
  await ctx.addInitScript(IOS);const p=await ctx.newPage();p.setDefaultTimeout(15000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.clock.install({time});await p.clock.pauseAt(time+1000);await p.goto(url);await p.waitForFunction(()=>typeof go==='function');p.ctx=ctx;return p}
const E=(p,f,a)=>p.evaluate(f,a);
const SETUP=lang=>{S.p='M';S.lg=lang||'fr';const d=D();d.logs=[];d.cur=null;d.hd=[];delete d.vac;Object.assign(d.pf,{lvl:'adv',time:60,goal:'gain',back:false,var:'fix',split:'ulu',erm:false});save()};
const day=n=>`Date.now()-${n}*864e5`;

// ===================================================================== A. details of a workout done without the app
for(const lang of ['fr','en']){const p=await open({lang,width:320});await E(p,SETUP,lang);
 const fr=lang==='fr';
 await E(p,()=>{offOpen();go()});
 for(const g of fr?['Pectoraux','Bras']:['Chest','Arms']){await p.locator('.offg button',{hasText:g}).first().click()}
 await p.fill('#off-qx','4');await p.fill('#off-qs','0');
 const bad=await E(p,()=>({inv:document.getElementById('off-qs').getAttribute('aria-invalid'),x:document.getElementById('off-q-x').textContent,wide:document.documentElement.scrollWidth<=document.documentElement.clientWidth}));
 await p.locator('#off button.p').click();await p.waitForTimeout(100);
 const n0=await E(p,()=>D().logs.length);
 ok(tag+`A. ${lang} — Valeur invalide (0 série) : signalée sous les champs, séance non enregistrée ; rien ne dépasse à 320 px`,bad.inv==='true'&&bad.x.length>10&&n0===0&&bad.wide,JSON.stringify({bad,n0}));
 await p.fill('#off-qs','3');await p.fill('#off-qr','10');await p.locator('#off button.p').click();await p.waitForTimeout(150);
 const a=await E(p,()=>{const l=D().logs.at(-1);return{oq:JSON.stringify(l?.oq),mg:l?.mg,h:document.querySelector('.history-entry.off')?.textContent.replace(/\s+/g,' ')||''}});
 ok(tag+`A. ${lang} — Exercices 4, séries 3, reps 10 : enregistrés avec la séance et affichés dans l'historique`,a.oq==='{"x":4,"s":3,"r":10}'&&(fr?a.h.includes('4 exercices · 3 séries par exercice · ≈ 10 reps (≈ 12 séries)'):a.h.includes('4 exercises · 3 sets per exercise · ≈ 10 reps (≈ 12 sets)')),JSON.stringify(a));
 if(fr){
  // edit: the values come back; cleared → no details (optional)
  await E(p,()=>offEdit(0));const pre=await E(p,()=>['x','s','r'].map(k=>document.getElementById('off-q'+k).value).join(','));
  for(const k of ['x','s','r'])await p.fill('#off-q'+k,'');await p.locator('#off button.p').click();await p.waitForTimeout(150);
  const cl=await E(p,()=>({oq:D().logs[0].oq??null,n:D().logs.length}));
  ok(tag+'A. Modifier : valeurs reprises ; tout effacé → séance gardée sans détail (facultatif)',pre==='4,3,10'&&cl.oq===null&&cl.n===1,JSON.stringify({pre,cl}));
  // only some values: kept as given, no sets estimate without both exercises and sets
  await E(p,()=>{offEdit(0)});await p.fill('#off-qr','12');await p.locator('#off button.p').click();await p.waitForTimeout(150);
  const pa=await E(p,()=>({oq:JSON.stringify(D().logs[0].oq),n:offSets(D().logs[0])}));
  ok(tag+'A. Seulement les reps : gardées, pas d\'estimation de séries',pa.oq==='{"r":12}'&&pa.n===0,JSON.stringify(pa));
 }
 ok(tag+`A. ${lang} — Aucune erreur de page`,!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// the sets per muscle: an estimate, said; a workout without details is still not counted
{const p=await open();await E(p,SETUP);
 const r=await E(p,()=>{const d=D(),now=Date.now(),mk=(n,mg,oq)=>({pr:[],date:now-n*864e5,wk:'U',ex:{},off:1,mg,dur:0,note:'',tg:{},nx:{},...workoutTotals({}),...(oq?{oq}:{})});
   d.logs=[mk(2,['ch','ar'],{x:4,s:3,r:10})];save();const w=mzWeek(),o={pu:w.d('pu').replace(/<[^>]+>/g,' '),bi:w.d('bi').replace(/<[^>]+>/g,' '),sum:w.sum().replace(/<[^>]+>/g,' ')};
   U.tab='prg';go();const v=document.getElementById('v').textContent;const i=v.indexOf('Séries par muscle');o.prg=v.slice(i,i+400);
   d.logs=[mk(2,['ch','ar'])];const w2=mzWeek();o.pu2=w2.d('pu').replace(/<[^>]+>/g,' ');d.logs=[];return o});
 ok(tag+'A. Séries par muscle (carte du corps) : pectoraux ≈ 6, dont « Hors appli · ≈ » et la note d\'estimation',/Pectoraux au total : 6/.test(r.pu)&&/Hors appli · ≈ 4,5 séries \(estimation\)/.test(r.pu)&&/^≈ 4,5 séries/.test(r.pu.trim())&&/comptée\(s\) en estimation/.test(r.pu),r.pu);
 ok(tag+'A. Biceps ≈ 3 (bras : 6 séries réparties entre curl et triceps)',/^≈ 3 séries/.test(r.bi.trim()),r.bi);
 ok(tag+'A. Progrès → séries par groupe : « ≈ 6 » pour pectoraux et bras, et l\'explication',/Pectoraux.{0,20}≈ 6/.test(r.prg)&&/Bras.{0,20}≈ 6/.test(r.prg)&&r.prg.includes('séries estimées'),r.prg);
 ok(tag+'A. Sans détail : comme avant, séries inconnues non comptées',/séries inconnues, non comptées/.test(r.pu2)&&!/Hors appli/.test(r.pu2),r.pu2);
 // the estimate is read only by the sets per muscle: recovery, the programme of the week and the Progress tiles are the same
 // with or without the details (asked by Astra, 21/12)
 const nl=await E(p,()=>{const d=D(),now=Date.now(),mk=oq=>({pr:[],date:now-2*864e5,wk:'U',ex:{},off:1,mg:['ch','ar'],dur:45,note:'',tg:{},nx:{},...workoutTotals({}),...(oq?{oq}:{})}),
   look=()=>{const rc=mzRecovery(),W=priWeek();U.tab='prg';go();const tiles=[...document.querySelectorAll('#v .tl')].map(x=>x.textContent).join('|');
     return JSON.stringify({rc:Object.keys(rc).sort().map(k=>[k,typeof rc[k]==='function'?String(rc[k]('pu')).replace(/<[^>]+>/g,''):rc[k]]),plans:W.ws.map(w=>W.plans[w].ex),tiles})};
   d.logs=[mk(null)];save();const a=look();d.logs=[mk({x:4,s:3,r:10})];save();const b=look();d.logs=[];save();return{same:a===b,len:a.length,tiles:JSON.parse(a).tiles}});
 ok(tag+'A. Avec ou sans détail : récupération, programme de la semaine et tuiles de Progrès identiques (l\'estimation ne sert qu\'aux séries par muscle)',nl.same&&nl.len>100&&nl.tiles.split('|').length>=3,JSON.stringify(nl));
 // load checks
 await E(p,()=>{const raw=JSON.parse(localStorage.getItem('duofit')),now=Date.now();raw.d.M.logs=[
   {pr:[],date:now-864e5,wk:'U',ex:{},off:1,mg:['ch'],dur:0,note:'',tg:{},nx:{},sets:0,vol:0,oq:{x:4,s:'3',r:0}},
   {pr:[],date:now-2*864e5,wk:'U',ex:{},off:1,mg:['bk'],dur:0,note:'',tg:{},nx:{},sets:0,vol:0,oq:{x:99,s:2.5}},
   {pr:[],date:now-3*864e5,wk:'U',ex:{idp:[{w:20,r:10}]},note:'',tg:{},nx:{},sets:1,vol:200,oq:{x:4}}];localStorage.setItem('duofit',JSON.stringify(raw))});
 await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const ld=await E(p,()=>D().logs.map(l=>JSON.stringify(l.oq??null)).join(' | '));
 ok(tag+'A. Au chargement : valeurs valides gardées, invalides retirées, rien sur une séance de l\'appli',ld==='null | {"x":4,"s":3} | null'||ld==='null | null | {"x":4,"s":3}',ld);
 ok(tag+'A. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== B. holidays
for(const lang of ['fr','en']){const p=await open({lang,width:320});await E(p,SETUP,lang);const fr=lang==='fr';
 // a workout every week except the one of 7 to 14 days ago
 await E(p,()=>{const d=D(),now=Date.now(),lg=n=>({pr:[],date:now-n*864e5,wk:'U',dur:40,ex:{idp:[{w:20,r:10}]},note:'',...workoutTotals({idp:[{w:20,r:10}]}),tg:{}});d.logs=[lg(30),lg(23),lg(16),lg(2)];save();U.tab='hist';go()});
 const s0=await E(p,()=>streak());
 await p.locator('.vacb').click();
 // wrong: end before start → refused
 await p.fill('#vac-a','2026-12-12');await p.fill('#vac-b','2026-12-05');await p.locator('#vacf button.p').click();await p.waitForTimeout(100);
 const r0=await E(p,()=>D().vac??null);
 await p.fill('#vac-a','2026-12-05');await p.fill('#vac-b','2026-12-12');await p.locator('#vacf button.p').click();await p.waitForTimeout(150);
 const r=await E(p,()=>{const o={vac:JSON.stringify(D().vac),s1:streak()};U.calM=null;go();const c=document.querySelector('.calc');o.va=c.querySelectorAll('.cd.va').length;o.leg=c.textContent;
   o.aria=c.querySelector('.cd.va')?.getAttribute('aria-label')||'';o.wide=document.documentElement.scrollWidth<=document.documentElement.clientWidth;
   o.bg=getComputedStyle(c.querySelector('.cd.va')).backgroundColor;return o});
 ok(tag+`B. ${lang} — Fin avant début : refusé ; congés du 5 au 12 décembre ajoutés`,r0===null&&r.vac==='[{"a":"2026-12-05","b":"2026-12-12"}]',JSON.stringify({r0,vac:r.vac}));
 ok(tag+`B. ${lang} — Calendrier : 8 jours en jaune, légende, lecteur d'écran « ${fr?'Congés':'Holidays'} », rien ne dépasse à 320 px`,r.va===8&&r.leg.includes(fr?'jaune : congés':'yellow: holidays')&&r.aria.includes(fr?'Congés':'Holidays')&&r.wide&&/rgba?\(245, 180, 40/.test(r.bg),JSON.stringify(r));
 ok(tag+`B. ${lang} — Série de semaines : la semaine de congés sans séance ne la casse plus (1 → 4)`,s0===1&&r.s1===4,JSON.stringify({s0,s1:r.s1}));
 if(fr){
  // a workout during the holidays: full yellow box
  const y=await E(p,()=>{const d=D(),l={pr:[],date:new Date(2026,11,8,18).getTime(),wk:'U',dur:40,ex:{idp:[{w:15,r:12}]},note:'',...workoutTotals({idp:[{w:15,r:12}]}),tg:{}};d.logs.push(l);d.logs.sort((a,b)=>a.date-b.date);save();go();
    const c=[...document.querySelectorAll('.calc .cd.va.on')].find(x=>x.querySelector('span')?.textContent==='8');return{n:document.querySelectorAll('.calc .cd.va.on').length,bg:c?getComputedStyle(c).backgroundColor:'',txt:c?.textContent||''}});
  // the 5th already had a workout (16 days before the 21st): the 8th is the second one
  ok(tag+'B. Séance pendant les congés : case jaune pleine avec sa lettre',y.n===2&&/rgb\(245, 180, 40\)/.test(y.bg)&&y.txt==='8H1',JSON.stringify(y));
  // more than 92 days → refused; delete
  await p.fill('#vac-a','2026-01-01');await p.fill('#vac-b','2026-06-30');await p.locator('#vacf button.p').click();await p.waitForTimeout(100);
  const n2=await E(p,()=>D().vac.length);
  await p.locator('#vacf .mcrow button').first().click();await p.waitForTimeout(100);const dl=await E(p,()=>D().vac??null);
  ok(tag+'B. Plus de 92 jours : refusé ; Supprimer retire la période',n2===1&&dl===null,JSON.stringify({n2,dl}));
  // the calorie advice: paused until 14 days after holidays touching its 2 weeks of weigh-ins, then back
  const ad=await E(p,()=>{const d=D();Object.assign(d.pf,{age:35,h:180,w:80,goal:'loss'});d.hd=[];const now=Date.now();for(let i=0;i<14;i++)d.hd.push({d:isoDay(now-i*864e5),w:80+(i<7?1:0)});
    d.vac=[{a:isoDay(now-12*864e5),b:isoDay(now-6*864e5)}];save();const a=advice(nut());U.tab='set';go();const txt=document.getElementById('v').textContent,shown=fd(a.hold);
    d.vac=[{a:isoDay(now-40*864e5),b:isoDay(now-20*864e5)}];const b2=advice(nut());return{hold:a.hold?isoDay(a.hold):null,d:a.d,txt:/Congés : conseil en pause, il reprend le 29 déc\. à 0 h/.test(txt)&&txt.includes('il reprend le '+shown+' à 0 h'),apply:/Appliquer/.test(txt),d2:b2.d,h2:b2.hold||0}});
  ok(tag+'B. Conseil calories : en pause, reprise le 14e jour après la fin des congés (date affichée = date calculée, pas de bouton Appliquer), puis de retour',ad.hold==='2026-12-29'&&ad.d===0&&ad.txt&&!ad.apply&&ad.d2!==0&&ad.h2===0,JSON.stringify(ad));
  // load checks
  await E(p,()=>{const raw=JSON.parse(localStorage.getItem('duofit'));raw.d.M.vac=[{a:'2026-12-20',b:'2026-12-24'},{a:'2026-02-30',b:'2026-03-02'},{a:'2026-08-10',b:'2026-08-01'},{a:'2026-01-01',b:'2026-12-31'},{a:'2026-07-01',b:'2026-07-10'},{a:'2026-12-20',b:'2026-12-24'},'x'];localStorage.setItem('duofit',JSON.stringify(raw))});
  await p.reload();await p.waitForFunction(()=>typeof go==='function');
  const lv=await E(p,()=>JSON.stringify(D().vac));
  ok(tag+'B. Au chargement : vraies dates, début avant fin, 92 jours au plus, sans doublon, triées',lv==='[{"a":"2026-07-01","b":"2026-07-10"},{"a":"2026-12-20","b":"2026-12-24"}]',lv);
 }
 ok(tag+`B. ${lang} — Aucune erreur de page`,!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// B2. the pause and its date, one bound (asked by Astra, 21/12). Defined: from the first day of the holidays until 00:00, local
// time, on the 14th day after the last one; the text shows that same time. Holidays ending on 30 November → back on
// 14 December at 0:00. Just before, at the bound, just after; Astra's reproduction (14 December, 10:00); a summer-time change
{const T=(y,m,d,h=0,mi=0,se=0,ms=0)=>new Date(y,m,d,h,mi,se,ms).getTime();
 const p=await open({time:T(2026,11,13,23,59,59,999)-1000});await E(p,SETUP);
 const look=()=>E(p,()=>{const d=D(),n=nut(),a=advice(n);U.tab='set';go();const v=document.getElementById('v').textContent;
   return{now:Date.now(),hold:vacHold(),ah:a.hold||0,d:a.d,shown:a.hold?fd(a.hold):'',txt:(v.match(/🏖[^(]*/)||[''])[0].trim(),apply:/Appliquer/.test(v),from:isoDay(Date.now()-13*864e5)}});
 await E(p,()=>{const d=D();Object.assign(d.pf,{age:35,h:180,w:80,goal:'loss'});d.hd=[];const now=Date.now();for(let i=0;i<28;i++)d.hd.push({d:isoDay(now-i*864e5),w:80+(i<7?1:0)});
   d.vac=[{a:'2026-11-20',b:'2026-11-30'}];save()});
 const b4=await look();
 await p.clock.setFixedTime(T(2026,11,14));const at=await look();
 await p.clock.setFixedTime(T(2026,11,14,0,0,0,1));const af=await look();
 await p.clock.setFixedTime(T(2026,11,14,10));const rp=await look();
 ok(tag+'B2. Le 13 déc. à 23 h 59 min 59,999 s : en pause, reprise calculée = 14 déc. à 0 h, et le texte affiche cette même date',
   b4.now===T(2026,11,13,23,59,59,999)&&b4.hold===T(2026,11,14)&&b4.ah===b4.hold&&b4.d===0&&b4.shown==='14 déc.'&&b4.txt.includes('il reprend le 14 déc. à 0 h')&&!b4.apply,JSON.stringify(b4));
 ok(tag+'B2. Le 14 déc. à 0 h pile (la borne) : conseil de retour ; ses 14 jours de pesées commencent le 1er déc., après les congés',at.hold===0&&at.ah===0&&!at.txt&&at.d!==0&&at.from==='2026-12-01',JSON.stringify(at));
 ok(tag+'B2. Juste après (0 h + 1 ms) et à 10 h (reproduction d\'Astra) : conseil de retour',af.hold===0&&af.d!==0&&rp.hold===0&&rp.d!==0&&!rp.txt,JSON.stringify({af,rp}));
 const st=await E(p,([a,b,c,dd])=>{const d=D(),o={};
   // holidays not started yet: no pause; started today: pause
   d.vac=[{a:'2026-12-20',b:'2026-12-27'}];o.fut=vacHold(new Date(2026,11,19,23,59).getTime());o.day1=vacHold(new Date(2026,11,20,0,0).getTime())===new Date(2027,0,10).getTime();
   // summer time (29 March 2026 in Paris) inside the pause: back on 3 April at 0:00 local time
   d.vac=[{a:'2026-03-14',b:'2026-03-20'}];o.dst=[vacHold(a)===b,vacHold(b),vacHold(c)];o.len=(b-new Date(2026,2,20).getTime())/36e5;
   // two periods: the later end wins
   d.vac=[{a:'2026-11-01',b:'2026-11-08'},{a:'2026-11-20',b:'2026-11-30'}];o.two=vacHold(dd)===new Date(2026,11,14).getTime();d.vac=[];return o},[T(2026,3,2,23,59,59,999),T(2026,3,3),T(2026,3,3,0,0,0,1),T(2026,10,25)]);
 ok(tag+'B2. Congés pas encore commencés : pas de pause ; premier jour : pause jusqu\'au 14e jour après la fin',st.fut===0&&st.day1,JSON.stringify(st));
 ok(tag+'B2. Passage à l\'heure d\'été pendant la pause : reprise le 3 avril à 0 h heure locale (juste avant : pause ; à la borne et après : non)',st.dst[0]&&st.dst[1]===0&&st.dst[2]===0&&st.len===14*24-1,JSON.stringify(st));
 ok(tag+'B2. Deux périodes : la fin la plus tardive décide',st.two,JSON.stringify(st));
 ok(tag+'B2. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== B3. Astra's counter-audit (22/12): B6 to B8, as journeys
// B6 — 30 periods: the 31st is refused with a message and nothing is removed (after a reload too); the same period again is
// said already saved; after deleting one, adding works. FR/EN
for(const lang of ['fr','en']){const p=await open({lang,width:320});await E(p,SETUP,lang);const fr=lang==='fr';
 await E(p,()=>{D().vac=Array.from({length:30},(_,i)=>({a:'2026-11-'+String(i+1).padStart(2,'0'),b:'2026-11-'+String(i+1).padStart(2,'0')}));save();U.tab='hist';U.vac=1;go()});
 const add=async(a,b)=>{await p.fill('#vac-a',a);await p.fill('#vac-b',b);await p.locator('#vacf button.p').click();await p.waitForTimeout(120);
   return E(p,()=>({n:D().vac.length,first:D().vac[0].a,last:D().vac.at(-1).a,msg:document.getElementById('notice')?.textContent||'',rows:document.querySelectorAll('#vacf .mcrow').length}))};
 const r1=await add('2026-12-01','2026-12-01'),r2=await add('2026-10-01','2026-10-02'),r3=await add('2026-11-05','2026-11-05');
 await p.reload();await p.waitForFunction(()=>typeof go==='function');const rl=await E(p,()=>({n:D().vac.length,first:D().vac[0].a}));
 await E(p,()=>{U.tab='hist';U.vac=1;go()});await p.locator('#vacf .mcrow button').first().click();await p.waitForTimeout(100);const r4=await add('2026-12-01','2026-12-03');
 ok(tag+`B3. ${lang} — B6 : 31e période refusée avec le message « ${fr?'30 périodes au maximum':'30 periods at most'} », rien de retiré (1er novembre toujours là, 30 lignes), aussi après rechargement`,
   r1.n===30&&r1.first==='2026-11-01'&&r1.last==='2026-11-30'&&r1.rows===30&&(fr?/30 périodes au maximum.*rien n'a été retiré/:/30 periods at most.*nothing was removed/).test(r1.msg)&&r2.n===30&&r2.first==='2026-11-01'&&rl.n===30&&rl.first==='2026-11-01',JSON.stringify({r1,r2,rl}));
 ok(tag+`B3. ${lang} — B6 : même période déjà enregistrée — dit, aucune place prise ; après une suppression, l'ajout passe`,r3.n===30&&(fr?/déjà enregistrés/:/already saved/).test(r3.msg)&&r4.n===30&&r4.last==='2026-12-01'&&r4.first==='2026-11-02',JSON.stringify({r3,r4}));
 ok(tag+`B3. ${lang} — B6 : aucune erreur de page`,!p.errs.length,p.errs.join(' | '));await p.ctx.close()}
// B7 — spring clock change: holidays 15-20 March, weigh-ins of 20 March (90 kg) then 80 kg. Just before 3 April 0:00: paused
// (said) and that weigh-in still in the two weeks; at 0:00 and after: advice back, the holiday weigh-in out (change 0 kg)
{const T=(y,m,d,h=0,mi=0,se=0,ms=0)=>new Date(y,m,d,h,mi,se,ms).getTime();const bound=T(2026,3,3);
 const p=await open({time:bound-1-1000});await E(p,SETUP);
 await E(p,()=>{const d=D();Object.assign(d.pf,{age:35,h:180,w:80,goal:'maint'});d.vac=[{a:'2026-03-15',b:'2026-03-20'}];
   d.hd=['2026-03-20','2026-03-21','2026-03-23','2026-03-25','2026-03-29','2026-03-31','2026-04-02'].map((x,i)=>({d:x,w:i===0?90:80}));save()});
 const look=()=>E(p,()=>{const tr=trend();U.tab='set';go();const v=document.getElementById('v').textContent;return{now:Date.now(),hold:vacHold(),rate:tr?.rate,pause:/Congés : conseil en pause, il reprend le 3 avr\. à 0 h/.test(v)}});
 const b4=await look();await p.clock.setFixedTime(bound);const at=await look();await p.clock.setFixedTime(bound+1);const af=await look();
 ok(tag+'B3. B7 — Le 2 avril à 23:59:59,999 (heure d\'été) : conseil en pause, dit, la pesée de congés encore dans les deux semaines',b4.now===bound-1&&b4.hold===bound&&b4.pause&&b4.rate!==0,JSON.stringify(b4));
 ok(tag+'B3. B7 — Le 3 avril à 0 h pile et 1 ms après : conseil de retour, pesée du 20 mars hors des deux semaines (variation 0 kg)',at.hold===0&&!at.pause&&at.rate===0&&af.hold===0&&af.rate===0,JSON.stringify({at,af}));
 ok(tag+'B3. B7 — Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}
// B8 — holidays 27-29 March, the 6 April at 00:30 (after the spring change): that week of holidays does not break the streak
{const p=await open({time:new Date(2026,3,6,0,30).getTime()-1000});await E(p,SETUP);
 const r=await E(p,()=>{const d=D(),lg=n=>({pr:[],date:Date.now()-n*864e5,wk:'U',dur:40,ex:{idp:[{w:20,r:10}]},note:'',...workoutTotals({idp:[{w:20,r:10}]}),tg:{}});
   d.logs=[lg(16),lg(2)];d.vac=[{a:'2026-03-27',b:'2026-03-29'}];save();U.tab='today';go();const v=document.getElementById('v').textContent;
   const o={n:vacIn(Date.now()-14*864e5,Date.now()-7*864e5),s:streak(),ui:/🔥 2 /.test(v)};d.vac=[{a:'2026-03-28',b:'2026-03-29'}];o.two=streak();return o});
 ok(tag+'B3. B8 — 6 avril 00:30, congés du 27 au 29 mars : 3 jours comptés, la série reste à 2 semaines (affichée) ; avec 2 jours seulement elle se casse',r.n===3&&r.s===2&&r.ui&&r.two===1,JSON.stringify(r));
 ok(tag+'B3. B8 — Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

// ===================================================================== C. going back to v2026-12-19a or the rollback copy
{const p=await open();await E(p,SETUP);
 await E(p,()=>{const d=D(),now=Date.now();d.logs=[{pr:[],date:now-864e5,wk:'U',ex:{},off:1,mg:['ch','ar'],dur:45,note:'hôtel',tg:{},nx:{},...workoutTotals({}),oq:{x:4,s:3,r:10}}];
   d.vac=[{a:'2026-12-05',b:'2026-12-12'}];save()});
 await p.reload();await p.waitForFunction(()=>typeof go==='function');await E(p,()=>save());
 const m=JSON.parse(await E(p,()=>localStorage.getItem('duofit')));
 for(const ver of ['19a','18r']){serve=ver;await p.reload();await p.waitForTimeout(800);
   const r=await E(p,()=>{const ill=/illisible|could not be read/i.test(document.body.innerText);if(ill)return{VER,ill};
     // the older version edits the workout done without the app and saves it
     offEdit(0);offSave();save();const o=JSON.parse(localStorage.getItem('duofit'));return{VER,ill,oq:JSON.stringify(o.d.M.logs[0].oq),vac:JSON.stringify(o.d.M.vac),n:o.d.M.logs.length}});
   ok(tag+`C. v${ver==='19a'?'2026-12-19a':'2026-12-18r (copie de retour)'} : ouvre ces données, garde le détail de la séance hors appli (même modifiée là-bas) et les congés`,
     !r.ill&&r.oq===JSON.stringify(m.d.M.logs[0].oq)&&r.vac===JSON.stringify(m.d.M.vac)&&r.n===1,JSON.stringify(r))}
 serve=null;await p.reload();await p.waitForFunction(()=>typeof go==='function');
 const back=await E(p,()=>({oq:JSON.stringify(D().logs[0].oq),vac:JSON.stringify(D().vac)}));
 ok(tag+'C. Retour à cette version : tout est là',back.oq==='{"x":4,"s":3,"r":10}'&&back.vac==='[{"a":"2026-12-05","b":"2026-12-12"}]',JSON.stringify(back));
 ok(tag+'C. Aucune erreur de page',!p.errs.length,p.errs.join(' | '));await p.ctx.close()}

await b.close();server.close();console.log(`${R.length-fails}/${R.length} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});
