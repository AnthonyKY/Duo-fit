// Stability audit (Astra's 7 points), strict iPhone simulation. Each check says what it proves:
// 1 profile switch when saving fails or another tab changed the data · 2 two tabs, a tab acting on data it had not seen, storage errors
// 3 next target when the end of an exercise was lightened · 4 backup → restore keeps everything, bad / interrupted restores change nothing
// 5 body composition: a mass heavier than the weight, margins · 6 timers across lock, expiry and reload · 7 security policy in place.
const {devices}=require('playwright');const BR=require('./browser.js');const IOS=require('./iosinit.js');
const URL=process.env.URL||'http://localhost:8766/index.html';
const R=[];let fails=0;const ok=(n,c,x='')=>{const l=(c?'PASS ':'FAIL ')+n+(x?' — '+String(x).replace(/\s+/g,' ').slice(0,260):'');R.push(l);console.log(l);if(!c)fails++};
(async()=>{const b=await BR.launch();
const ctx=await b.newContext({...BR.dev('iPhone SE'),locale:'fr-FR',timezoneId:'Europe/Paris'});await ctx.addInitScript(IOS);
const T0=Date.UTC(2026,10,16,9);
// WebKit's test driver reports the background update check to this simple local server as "access control checks" when the
// simulated clock fires it; update checks are covered in WebKit by pages.js (served like GitHub Pages), so only that message is set aside
const upd=m=>/\?nocache=\d+ due to access control checks/.test(m);
const open=async()=>{const p=await ctx.newPage();p.setDefaultTimeout(8000);p.errs=[];p.on('pageerror',e=>{if(!upd(e.message))p.errs.push(e.message)});await p.clock.install({time:T0});await p.clock.pauseAt(T0+1000);await p.goto(URL);return p};
const a=await open();
const E=(p,f,x)=>p.evaluate(f,x),stored=p=>E(p,()=>JSON.parse(localStorage.getItem('duofit')));
const clean=s=>String(s||'').replace(/[  ]/g,' ');
// made-up profiles
await E(a,()=>{Object.assign(S.d.M.pf,{age:30,h:180,w:80,var:'fix',back:false,inc:{DB:2,M:5,C:2.5,SM:2.5}});Object.assign(S.d.F.pf,{age:29,h:165,w:60,var:'fix',back:false});S.d.M.hd=[{d:'2026-11-10',w:80}];save();go()});
const b2=await open(); // a second tab, same phone
const other=p=>E(p,()=>S.p==='M'?'F':'M');
const show=p=>E(p,()=>{Object.defineProperty(document,'visibilityState',{value:'visible',configurable:true});document.dispatchEvent(new Event('visibilitychange'))});
// another tab wrote the data while this one had not seen it yet (the code path a stale tab takes): written here without the
// storage event, which a page never receives for its own writes
const staleWrite=(p,day)=>E(p,day=>{const x=JSON.parse(localStorage.getItem('duofit'));x.d.M.hd.push({d:day,w:79.6});localStorage.setItem('duofit',JSON.stringify(x))},day);

// Two tabs settle: both see the same stored data and hold it in memory (a merge writes once more). Waited up to 3 s; the time it
// took is kept, and a pair that never settles is reported on its own, so a slow machine is not taken for lost data (one run
// in ≈28 failed 2 checks at once here with the older 0.8 s wait, not seen again). In CI two waits never settled at all: the
// draw of the other profile is saved by a setTimeout 0, which a paused page clock never runs — so the clocks run while waiting.
const SETTLED=[],UNSETTLED=[];const settled=async(p1,p2,label='')=>{const t0=Date.now();for(let k=0;k<300;k++){const x=await E(p1,()=>localStorage.getItem('duofit'));
  if(x===await E(p2,()=>localStorage.getItem('duofit'))&&await E(p1,()=>lastStored===localStorage.getItem('duofit')&&JSON.stringify(S)===savedBody)&&await E(p2,()=>lastStored===localStorage.getItem('duofit')&&JSON.stringify(S)===savedBody)){SETTLED.push(Date.now()-t0);return k}
  // the pages' clocks are paused: let their timers run a little, as on a phone (a draw is saved by a setTimeout 0 just after)
  await Promise.all([p1.clock.runFor(10),p2.clock.runFor(10)]);await new Promise(r=>setTimeout(r,10))}SETTLED.push(-1);
  // what is still different, to tell a slow machine from tabs that disagree
  const why=async p=>E(p,()=>{const st=localStorage.getItem('duofit'),mem=JSON.stringify(S),diff=[];let a={},b={};try{a=JSON.parse(st)}catch{}try{b=JSON.parse(savedBody||'{}')}catch{}
    for(const k of new Set([...Object.keys(a),...Object.keys(S)]))if(k!=='_w'&&JSON.stringify(a[k])!==JSON.stringify(S[k]))diff.push(k==='d'?'d.'+Object.keys(S.d||{}).filter(q=>JSON.stringify(a.d?.[q])!==JSON.stringify(S.d[q])).map(q=>q+':'+Object.keys(S.d[q]).filter(z=>JSON.stringify(a.d?.[q]?.[z])!==JSON.stringify(S.d[q][z])).join('+')).join(','):k);
    return{seen:lastStored===st,saved:mem===savedBody,hidden:document.visibilityState,memVsStored:diff.join(' ')}});
  const s1=await E(p1,()=>localStorage.getItem('duofit')),s2=await E(p2,()=>localStorage.getItem('duofit'));
  UNSETTLED.push(`${label||'?'}: storage ${s1===s2?'same':'different'} · tab1 ${JSON.stringify(await why(p1))} · tab2 ${JSON.stringify(await why(p2))}`);return -1};

// ===== 1. Profile switch =====
await E(b2,()=>{U.tab='today';go()});
await E(a,()=>{D().hd.push({d:'2026-11-12',w:79.6});save()});
// No wait: the switch is made at once, even if this tab has not received the other tab's write yet (WebKit hands it over a few
// ms later). Then the two tabs settle (a write made from data that missed the other tab's change is merged, not lost).
await E(b2,()=>switchProfile('F'));
const settle=(l='§1-7')=>settled(a,b2,l);
const k1=await settle('§1 switch');if(k1>0)console.log(`NOTE ${BR.engine}: the two tabs settled after ≈${k1*10} ms`);
let st=await stored(b2),m=await E(b2,()=>({p:S.p,hd:S.d.M.hd.length}));
ok('1. Switch right after another tab saved: that tab\'s change is kept and the switch applies',st.p==='F'&&m.p==='F'&&st.d.M.hd.length===2&&m.hd===2,JSON.stringify({st:st.p,m}));
await staleWrite(b2,'2026-11-13');
const to=await other(b2);await E(b2,t=>switchProfile(t),to);
st=await stored(b2);m=await E(b2,()=>({p:S.p,hd:S.d.M.hd.length,notice:$('notice').textContent}));
ok('1. Switch in a tab that had not seen the newest data: nothing lost, newest data loaded and said so, and the switch applies (was: tap ignored)',st.d.M.hd.length===3&&m.hd===3&&m.p===to&&st.p===to&&m.notice.includes('autre onglet'),JSON.stringify({to,st:st.p,m}));
await a.reload();await b2.reload();
const tgt=await other(a),was=(await stored(a)).p;
await E(a,()=>{window.__set=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new Error('QuotaExceededError')}});
await E(a,t=>switchProfile(t),tgt);
m=await E(a,()=>({p:S.p,warn:!$('storage-warning').hidden&&$('storage-warning').textContent}));st=await stored(a);
ok('1. Switch while the phone refuses to save: warning shown, the other profile is viewable, stored data untouched',m.p===tgt&&!!m.warn&&st.p===was&&st.d.M.hd.length===3,JSON.stringify(m));
await E(a,()=>{Storage.prototype.setItem=window.__set;save()});st=await stored(a);
ok('1. Once saving works again, storage matches the screen (profile, data) and the warning goes',st.p===tgt&&st.d.M.hd.length===3&&await E(a,()=>$('storage-warning').hidden));
await E(a,()=>switchProfile('M'));

// ===== 2. Two tabs, storage errors =====
await b2.reload();
await E(a,()=>{U.pick='A';go();begin('A');if(U.chk)start('A',0);setv(0,0,'w','40');setv(0,0,'r','10');done(0,0)});
// poll from the test side: the page's own timers are frozen by the simulated clock
let live=false;for(let i=0;i<100&&!live;i++){live=await E(b2,()=>!!S.d.M.cur&&S.d.M.cur.ex[0][0].ok===1);if(!live)await new Promise(r=>setTimeout(r,20))}
ok('2. The other tab sees the logged set at once',live);
await staleWrite(b2,'2026-11-14');await E(b2,()=>{D().ms.push({d:'2026-11-14',wa:81});save()});
st=await stored(b2);
ok('2. A tab acting on data it had not seen yet never overwrites the newer data (it reloads it and says so)',st.d.M.hd.some(h=>h.d==='2026-11-14')&&!!st.d.M.cur,JSON.stringify({hd:st.d.M.hd.map(h=>h.d),cur:!!st.d.M.cur}));
await a.reload();
await E(a,()=>{window.__set=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new Error('QuotaExceededError')}});
await E(a,()=>{setv(0,1,'w','40');setv(0,1,'r','9');done(0,1)});
m=await E(a,()=>({mem:cur().ex[0][1].ok===1,warn:!$('storage-warning').hidden}));st=await stored(a);
ok('2. Saving refused: the set stays on screen with a warning (not silently dropped)',m.mem&&m.warn&&st.d.M.cur.ex[0][1].ok!==1);
await E(a,()=>{Storage.prototype.setItem=window.__set;setv(0,2,'w','40');setv(0,2,'r','8');done(0,2)});st=await stored(a);
ok('2. Next successful save writes everything kept in memory (both sets)',st.d.M.cur.ex[0][1].ok===1&&st.d.M.cur.ex[0][2].ok===1&&await E(a,()=>$('storage-warning').hidden));
await E(a,()=>{writeSessionEnd(null);clearView();go()});

// ===== 3. Next target with lighter sets at the end =====
const target=async(sets)=>clean(await E(a,(sets)=>{S.lg='fr';const e=['lpd',3,8,12,90,2,5],o=nextOf('lpd',sets.map(([w,r])=>({w,r})),e,0);return nxTarget('lpd',o)+' | '+nxText('lpd',o)},sets));
let t=await target([[40,12],[40,12],[35,12]]);
ok('3. 40×12, 40×12 then 35×12: working load stays 40 kg (was: 35 kg next time)',t.startsWith('40 kg · 12 reps × 3')&&t.includes("Fin d'exercice allégée à 35 kg : ta charge de travail reste 40 kg"),t);
t=await target([[40,12],[40,10],[35,8]]);
ok('3. 40×12, 40×10 then 35×8: stays 40 kg, aim 11 reps (was: 35 kg)',t.startsWith('40 kg · 11 reps × 3'),t);
for(const [sets,exp,why] of [[[[40,12],[42.5,10],[42.5,9]],'42,5 kg · 10 reps × 3','load raised during the exercise'],[[[45,6],[40,10],[40,10]],'40 kg · 11 reps × 3','first set too heavy'],
  [[[40,7],[35,9],[35,9]],'35 kg · 10 reps × 3','heavier set below the range'],[[[40,12],[45,10],[40,12]],'40 kg · 12 reps × 3','one heavier set in the middle'],[[[40,12],[40,12],[40,12]],'42,5 kg · 8 reps × 3','all at the top']]){
  t=await target(sets);ok(`3. Unchanged when ${why}: ${exp}`,t.startsWith(exp),t)}
// end to end: finish such a workout, the next one is pre-filled at 40 kg
await E(a,()=>{S.d.M.logs=[];U.tab='today';U.pick='A';go();start('A',0);for(const [j,[w,r]] of [[40,12],[40,12],[35,12]].entries()){setv(0,j,'w',String(w));setv(0,j,'r',String(r));done(0,j)}fin()});
await E(a,()=>{const f=pendingAction;closeAction();if(f)f()});
const pre=await E(a,()=>{U.sum=null;start('A',0);const w=cur().ex[0][0].w;writeSessionEnd(null);clearView();go();return w});
ok('3. Next workout pre-filled at 40 kg after a lightened last set',pre===40,pre);

// ===== 4. Backup → restore =====
await E(a,()=>{D().body.push({id:'b1',d:'2026-11-14',when:'after',weight:78,fatPct:13.3,note:'x'});setNote(Object.keys(E)[0],'siège 4');switchProfile('F');U.pick='B';go();begin('B');if(U.chk)start('B',0);setv(0,0,'w','12');setv(0,0,'r','12');done(0,0);switchProfile('M')});
const rt=await E(a,()=>{const raw=JSON.stringify(S),st=readState(raw),diff=[];const cmp=(x,y,p)=>{if(JSON.stringify(x)===JSON.stringify(y))return;if(x&&y&&typeof x==='object'&&typeof y==='object'){for(const k of new Set([...Object.keys(x),...Object.keys(y)]))cmp(x[k],y[k],p+'.'+k)}else diff.push(p)};cmp(JSON.parse(raw),JSON.parse(JSON.stringify(st)),'S');return diff});
ok('4. Backup → restore keeps every field of both profiles (sessions, session in progress, tracking, readings, notes)',rt.length===0,rt.join(' '));
const before=await E(a,()=>localStorage.getItem('duofit'));
await E(a,()=>{U.tab='set';go();$('jx').value='{"p":"M","d":{"M":{"logs":"oops"}}}';restoreBackup()});
ok('4. A damaged backup is refused, nothing changes',(await E(a,()=>$('notice').textContent)).includes('Données invalides')&&(await E(a,()=>localStorage.getItem('duofit')))===before);
await E(a,(raw)=>{const x=JSON.parse(raw);x.d.M.logs=[];$('jx').value=JSON.stringify(x);restoreBackup()},before);
await E(a,()=>{window.__set=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new Error('QuotaExceededError')};const f=pendingAction;closeAction();f()});
m=await E(a,()=>({logs:S.d.M.logs.length,warn:!$('storage-warning').hidden||$('notice').textContent.includes('Import annulé')}));
await E(a,()=>{Storage.prototype.setItem=window.__set});
ok('4. Restore interrupted by a storage error (no room even for the copy of the current data): the phone keeps its current data (memory and storage) and says so',m.logs===1&&m.warn&&(await E(a,()=>localStorage.getItem('duofit')))===before,JSON.stringify(m));

// ===== 5. Body composition =====
const calc=(r,hd)=>E(a,([r,hd])=>{const x=bDerive({d:'2026-11-15',...r},{h:180,sex:'m'},hd);return{ffm:x.ffm,bmr:x.bmrEst,ffmi:x.ffmi,clash:!!x.clash,line:bLiveLine(x).replace(/[\u00a0\u202f]/g,' ')}},[r,hd]);
let c5=await calc({fatKg:75},[{d:'2026-11-15',w:70}]);
ok('5. Weigh-in 70 kg + 75 kg of fat: no negative fat-free mass, no metabolism, flagged (was: −5 kg and a metabolism)',c5.clash&&c5.ffm==null&&c5.bmr==null&&c5.ffmi==null&&c5.line.includes('75 kg > poids 70 kg (pesée du jour)'),JSON.stringify(c5));
c5=await calc({weight:70,muscleKg:72});
ok('5. Muscle heavier than the weight: same, nothing computed from it',c5.clash&&c5.ffm==null&&c5.line.includes('Masse musculaire 72 kg > poids 70 kg'),JSON.stringify(c5));
c5=await calc({fatKg:11.2,fatPct:15.5,muscleKg:58});
ok('5. Bone from a weight rebuilt from fat kg + %: its margin is shown (≈ 3,1 kg (±0,6))',c5.line.includes('Os (estimé) ≈ 3,1 kg (±0,6)'),c5.line);
c5=await calc({weight:72.4,fatPct:15.5,muscleKg:58});
ok('5. Normal reading unchanged (fat-free mass ≈ 61,2 kg, bone ≈ 3,2 kg without margin, BMI 22,3)',c5.line.includes('Masse maigre ≈ 61,2 kg')&&c5.line.includes('Os (estimé) ≈ 3,2 kg ·')&&c5.line.includes('IMC 22,3'),c5.line);

// ===== 6. Timers: lock, expiry, reload =====
await E(a,()=>{U.tab='today';U.pick='A';go();start('A',0);xRun(xkey(0));setv(0,0,'w','40');setv(0,0,'r','10');done(0,0)});
await E(a,()=>{Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'))});
await a.clock.runFor(180e3);await show(a);await a.waitForLoadState('networkidle'); // coming back also checks for an update: let that request finish before reloading
let tm=await E(a,()=>({rest:Math.round(restRemaining(cur().rest)/1000),x:Math.floor(xMs(xkey(0))/1000),run:cur().xr===xkey(0),sess:$('session-clock').textContent}));
ok('6. Locked 3 min during a 2-min rest: rest over, exercise timer 3:00 and still running, session 3:00',tm.rest===0&&tm.x===180&&tm.run&&tm.sess==='03:00',JSON.stringify(tm));
await E(a,()=>{setv(0,1,'w','40');setv(0,1,'r','10');done(0,1)});await a.clock.runFor(30e3);
await a.reload();await a.clock.runFor(1e3);
tm=await E(a,()=>({rest:Math.round(restRemaining(cur().rest)/1000),x:Math.floor(xMs(xkey(0))/1000),clock:$('rest-clock')&&$('rest-clock').textContent}));
ok('6. App reloaded in the middle of a rest: 1:29 left, exercise timer kept (3:31)',tm.rest===89&&tm.x===211&&tm.clock==='01:29',JSON.stringify(tm));
await a.clock.runFor(120e3);tm=await E(a,()=>({rest:Math.round(restRemaining(cur().rest)/1000)}));
ok('6. …and that rest still ends on time',tm.rest===0);
await E(a,()=>{writeSessionEnd(null);clearView();go()});

// ===== 7. Security policy =====
ok('7. Security policy present; nothing blocked anywhere in this suite',await E(a,()=>!!document.querySelector('meta[http-equiv="Content-Security-Policy"]')));
// ===== 8. Two tabs writing at the same instant (no wait at all) — what check 1 does not prove =====
// 20 times: a tab adds a weigh-in and, in the same instant, the other tab switches profile (both write from the same data;
// before the fix 9 in 20 weigh-ins were lost in Chromium too). Each time, both changes must be kept, whichever write lands last.
{const c2=await b.newContext({...BR.dev('iPhone SE'),locale:'fr-FR',timezoneId:'Europe/Paris'});await c2.addInitScript(IOS);
 const op=async()=>{const p=await c2.newPage();p.errs=[];p.on('pageerror',e=>{if(!upd(e.message))p.errs.push(e.message)});await p.clock.install({time:T0});await p.clock.pauseAt(T0+1000);await p.goto(URL);return p};
 const x1=await op();await E(x1,()=>{S.d.M.hd=[];S.p='M';save();go()});const x2=await op();let lost=0,sw=0;const N=20;
 for(let i=0;i<N;i++){const day=`2026-10-${String(i+1).padStart(2,'0')}`;
   await Promise.all([E(x1,d=>{S.d.M.hd.push({d,w:80});save()},day),E(x2,()=>switchProfile(S.p==='M'?'F':'M'))]);
   // settled: both tabs see the same stored data (a merge writes once more)
   await new Promise(r=>setTimeout(r,15));await settled(x1,x2,'§8 write '+i);
   const st=await E(x1,()=>JSON.parse(localStorage.getItem('duofit')));if(!st.d.M.hd.some(h=>h.d===day))lost++;if(st.p!==(i%2?'M':'F'))sw++}
 ok(`8. ${N} writes in the same instant in two tabs: no weigh-in lost, every profile switch kept`,lost===0&&sw===0,`${lost}/${N} weigh-ins lost, ${sw} switches lost`);
 ok('8. Both tabs end with the same data in memory and in storage',await E(x1,()=>lastStored)===await E(x2,()=>lastStored)&&await E(x1,()=>JSON.stringify(S)===savedBody)&&await E(x2,()=>JSON.stringify(S)===savedBody));
 ok('8. No page errors in the two tabs',!x1.errs.length&&!x2.errs.length,[...x1.errs,...x2.errs].join(' | '));await c2.close()}
// ===== 9. Astra's review of bb79092: what a merge keeps, and what it says =====
{const u=await E(a,()=>{const cf=()=>({lost:0,kept:0}),out={};const L=(date,note)=>({pr:[],date,wk:'A',dur:40,ex:{ms:[{w:40,r:10}]},note,sets:1,vol:400});
  let c=cf(),r=merge3({logs:[L(1,''),L(2,'')]},{logs:[L(2,'')]},{logs:[L(1,'corrigée'),L(2,'')]},c);out.delEdit=JSON.stringify([r.logs.map(l=>l.date+':'+l.note),c]);
  c=cf();r=merge3({logs:[L(1,''),L(2,'')]},{logs:[L(2,'')]},{logs:[L(1,''),L(2,'')]},c);out.delKeep=JSON.stringify([r.logs.map(l=>l.date),c]);
  c=cf();r=merge3({ms:[{d:'2026-11-01',wa:80}]},{ms:[{d:'2026-11-01',wa:81}]},{ms:[]},c);out.msDelEdit=JSON.stringify([r.ms,c]);
  c=cf();r=merge3({hd:[]},{hd:[{d:'2026-11-01',w:80}]},{hd:[{d:'2026-11-02',w:81}]},c);out.hdTwo=JSON.stringify([r.hd.map(h=>h.d),c]);
  c=cf();r=merge3({hd:[]},{hd:[{d:'2026-11-01',w:80}]},{hd:[{d:'2026-11-01',w:81}]},c);out.hdSame=JSON.stringify([r.hd,c]);
  const e=()=>[{w:'',r:''},{w:'',r:''},{w:'',r:''}];
  c=cf();r=merge3(e(),[{w:20,r:''},{w:'',r:''},{w:'',r:''}],[{w:'',r:''},{w:30,r:''},{w:'',r:''}],c);out.sets=JSON.stringify([r.map(x=>x.w),c]);
  c=cf();r=merge3(e(),[...e(),{w:'',r:''}],[{w:25,r:''},{w:'',r:''},{w:'',r:''}],c);out.setsLen=JSON.stringify([r.length,r[0].w,c]);
  return out});
 ok('9. Rule: a workout deleted in one tab and corrected in the other is kept (corrected) and the notice says so',u.delEdit==='[["1:corrigée","2:"],{"lost":0,"kept":1}]',u.delEdit);
 ok('9. Rule: deleted in one tab, untouched in the other → deleted',u.delKeep==='[[2],{"lost":0,"kept":0}]',u.delKeep);
 ok('9. Rule: same for measurements (deleted vs changed → changed kept, said)',u.msDelEdit==='[[{"d":"2026-11-01","wa":81}],{"lost":0,"kept":1}]',u.msDelEdit);
 ok('9. Rule: two weigh-ins on different days → both; on the same day with two weights → the later, counted as lost',u.hdTwo==='[["2026-11-01","2026-11-02"],{"lost":0,"kept":0}]'&&u.hdSame==='[[{"d":"2026-11-01","w":81}],{"lost":1,"kept":0}]',u.hdTwo+' '+u.hdSame);
 ok('9. Rule: sets of an exercise merged position by position (20 kg on set 1 here, 30 kg on set 2 there → both)',u.sets==='[[20,30,""],{"lost":0,"kept":0}]',u.sets);
 ok('9. Rule: a set added here while another is typed there → the later write, counted as lost (never announced as clean)',u.setsLen==='[3,25,{"lost":1,"kept":0}]',u.setsLen);
 // the same, through the app, in two tabs writing in the same instant
 const c3=await b.newContext({...BR.dev('iPhone SE'),locale:'fr-FR',timezoneId:'Europe/Paris'});await c3.addInitScript(IOS);
 const op=async()=>{const p=await c3.newPage();p.errs=[];p.on('pageerror',e=>{if(!upd(e.message))p.errs.push(e.message)});await p.clock.install({time:T0});await p.clock.pauseAt(T0+1000);await p.goto(URL);return p};
 const y1=await op();await E(y1,()=>{S.p='M';D().cur=null;D().mach={};D().gyms=[];D().lm={};save();start('A',0);U.tab='today';go()});const y2=await op();await E(y2,()=>{U.tab='today';go()});
 const settle=(l='§9')=>settled(y1,y2,l);
 const notes=()=>Promise.all([y1,y2].map(p=>E(p,()=>{const n=$('notice').textContent;$('notice').textContent='';return n})));
 await settle('§9 start');let both=0,clean=0,bad=0;const N=10;
 for(let i=0;i<N;i++){const k=await E(y1,()=>cx().findIndex((e,j)=>!isBW(sid(j))));await notes();
   await Promise.all([E(y1,({k,i})=>{cur().ex[k][0].w=20+i;save()},{k,i}),E(y2,({k,i})=>{cur().ex[k][1].w=60+i;save()},{k,i})]);await settle('§9 different sets '+i);
   const st=await E(y1,k=>cur().ex[k].map(x=>x.w),k),n=await notes();if(st[0]===20+i&&st[1]===60+i)both++;if(n.some(x=>x.includes('les deux modifications sont gardées'))&&!(st[0]===20+i&&st[1]===60+i))bad++}
 ok(`9. Two tabs, same instant, different sets of the same exercise (${N}×): both loads kept every time`,both===N,both+'/'+N);
 let lostSaid=0,raced=0;
 for(let i=0;i<N;i++){const k=await E(y1,()=>cx().findIndex((e,j)=>!isBW(sid(j))));await notes();
   await Promise.all([E(y1,({k,i})=>{cur().ex[k][2].w=100+i;save()},{k,i}),E(y2,({k,i})=>{cur().ex[k][2].w=200+i;save()},{k,i})]);await settle('§9 same set '+i);
   const n=await notes();if(n.some(x=>x.includes('Deux onglets ont modifié les mêmes données')))lostSaid++;if(n.some(x=>x.includes('les deux modifications sont gardées')))bad++;if(n.some(x=>x))raced++}
 ok(`9. Same set typed in both tabs at once: the later load stays, never announced as "both kept" (${lostSaid} merges said so)`,bad===0,bad+' wrong notices');
 // two tabs each create a machine in the same instant: two machines, two ids
 const k=await E(y1,()=>cx().findIndex((e,j)=>sid(j)==='ms'));
 if(k>=0){await Promise.all([y1,y2].map((p,n)=>E(p,({k,n})=>{U.mcp=k;U.mca=1;go();$('mc-n').value='Machine '+(n?'B':'A');mAdd(k)},{k,n})));await settle('§9 two machines');
   const ms=await E(y1,()=>Object.entries(machs()).map(([m,x])=>m+':'+x.n));
   ok('9. Two tabs create a machine in the same instant: both machines kept, each with its own id',ms.length===2&&ms.some(x=>x.endsWith(':Machine A'))&&ms.some(x=>x.endsWith(':Machine B'))&&new Set(ms.map(x=>x.split(':')[0])).size===2,JSON.stringify(ms))}
 const keys=await E(y1,()=>{const a=[];for(let i=0;i<500;i++)a.push(newKey('m',a));return{n:new Set(a).size,ok:a.every(k=>MID.test(k))}});
 ok('9. 500 new machine ids: all different, all in the stored format',keys.n===500&&keys.ok,JSON.stringify(keys));
 ok('9. No page errors in the two tabs',!y1.errs.length&&!y2.errs.length,[...y1.errs,...y2.errs].join(' | '));await c3.close()}
// ===== 10. Astra's review of a546564: an exercise moved in one tab ("Machine occupée") while a load is typed in the other =====
{const c4=await b.newContext({...BR.dev('iPhone SE'),locale:'fr-FR',timezoneId:'Europe/Paris'});await c4.addInitScript(IOS);
 const op=async()=>{const p=await c4.newPage();p.errs=[];p.on('pageerror',e=>{if(!upd(e.message))p.errs.push(e.message)});await p.clock.install({time:T0});await p.clock.pauseAt(T0+1000);await p.goto(URL);return p};
 const z1=await op();
 // rules, on the app's own workouts (busy(), swap) — both orders of the two writes
 const u=await E(z1,()=>{S.p='M';const d=D();d.cur=null;d.mach={};d.lm={};save();start('A',0);const cl=x=>JSON.parse(JSON.stringify(x)),c=()=>D().cur,res={};
   const i=cx().findIndex((e,k)=>sid(k)==='ms'),b=cl(c());busy(i);const moved=cl(c());D().cur=cl(b);cur().ex[i][0].w=55;cur().ex[i][0].touchedW=true;const typed55=cl(c());
   const look=(r)=>{const ks=plOf(r).map((e,k)=>exKey(r,k)),at=ks.findIndex(k=>k.endsWith(':ms'));return{last:at===ks.length-1,ms:r.ex[at][0].w,other:Object.entries(r.ex).filter(([k])=>+k!==at).some(([,a])=>a.some(q=>q.w===55))}};
   let cf={lost:0,kept:0};res.a={...look(mergeCur(b,moved,typed55,cf)),cf:{...cf}};
   cf={lost:0,kept:0};res.b={...look(mergeCur(b,typed55,moved,cf)),cf:{...cf}};
   D().cur=cl(b);const o=oix(i);cur().swp={...(cur().swp||{}),[o]:'dsp'};cur().ex[i]=cur().ex[i].map(()=>({w:'',r:'',ok:0}));const swapped=cl(c());
   cf={lost:0,kept:0};const r=mergeCur(b,swapped,typed55,cf);res.c={on:exKey(r,i),w:r.ex[i].map(q=>q.w),lost:r.lost,cf:{...cf}};
   D().cur=cl(b);busy(0);const m0=cl(c());D().cur=cl(b);busy(1);const m1=cl(c());cf={lost:0,kept:0};const r2=mergeCur(b,m0,m1,cf);res.d={same:JSON.stringify(r2.pl)===JSON.stringify(m1.pl),cf:{...cf}};
   D().cur=r;save();U.tab='today';go();res.card=document.querySelector('.lostc')?.textContent||'';D().cur=null;save();return res});
 ok('10. Rule: exercise moved here, 55 kg typed there on its old place → 55 kg stays on the shoulder press (now last), on no other exercise; nothing reported lost',u.a.last&&u.a.ms===55&&!u.a.other&&u.a.cf.lost===0,JSON.stringify(u.a));
 ok('10. …the other order of the two writes: same result',u.b.last&&u.b.ms===55&&!u.b.other&&u.b.cf.lost===0,JSON.stringify(u.b));
 ok('10. Exercise replaced here, 55 kg typed there on the old one → never put on the new exercise: kept aside, said',/:dsp$/.test(u.c.on)&&u.c.w.every(w=>w==='')&&JSON.stringify(u.c.lost)==='[{"id":"ms","sets":[{"w":55,"r":""}]}]'&&u.c.cf.lost===1,JSON.stringify(u.c));
 ok('10. …and shown on top of the workout, to copy back',u.card.includes('Saisie d\'un autre onglet à recopier')&&u.card.includes('55 kg'),u.card);
 ok('10. Order changed differently in both tabs: the later order stays, reported (not "both kept")',u.d.same&&u.d.cf.lost>=1,JSON.stringify(u.d));
 // through the app, two tabs writing in the same instant, both roles (the load is typed on the shoulder press as that tab shows it)
 await E(z1,()=>{start('A',0);U.tab='today';go()});const z2=await op();await E(z2,()=>{U.tab='today';go()});
 const settle=(l='§10')=>settled(z1,z2,l);
 await settle('§10 start');let good=0,wrongNote=0;const N=6;
 for(let n=0;n<N;n++){const [mv,ty]=n%2?[z2,z1]:[z1,z2];
   await E(z1,()=>{D().cur=null;save();start('A',0);go()});await settle('§10 new workout '+n);const i=await E(z1,()=>cx().findIndex((e,k)=>sid(k)==='ms'));
   await Promise.all([E(mv,i=>{busy(i)},i),E(ty,w=>{const k=cx().findIndex((e,j)=>sid(j)==='ms');cur().ex[k][0].w=w;cur().ex[k][0].touchedW=true;save()},55+n)]);await settle('§10 busy vs typed '+n);
   const r=await E(z1,w=>{const at=cx().findIndex((e,k)=>sid(k)==='ms');return{ms:cur().ex[at][0].w,else:Object.entries(cur().ex).some(([k,a])=>+k!==at&&a.some(q=>q.w===w)),note:$('notice').textContent}},55+n);
   if(r.ms===55+n&&!r.else)good++;if(r.else&&/les deux modifications sont gardées/.test(r.note))wrongNote++}
 ok(`10. Two tabs, same instant, "Machine occupée" in one and a load typed in the other (${N}×, both roles): the load always stays on its exercise`,good===N&&wrongNote===0,good+'/'+N);
 ok('10. No page errors',!z1.errs.length&&!z2.errs.length,[...z1.errs,...z2.errs].join(' | '));await c4.close()}
ok('No native dialogs, blocked requests or page errors',!a.errs.length&&!b2.errs.length&&await E(a,()=>window.__nd.length===0)&&await E(b2,()=>window.__nd.length===0),[...a.errs,...b2.errs].join(' | '));
{const ok2=SETTLED.filter(x=>x>=0);ok(`Two tabs always settle after a write (${SETTLED.length} times, slowest ${Math.max(0,...ok2)} ms, wait up to 3 s)`,SETTLED.length>0&&ok2.length===SETTLED.length,`${SETTLED.length-ok2.length} never settled: `+UNSETTLED.join(' || '))}
console.log(`\n${R.length-fails}/${R.length} passed`);await b.close();process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e.message);process.exit(2)});
