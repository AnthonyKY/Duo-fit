// Makes tests/fixtures/<version>.json: the data an earlier DUOFIT writes on the phone (and in its backup file — the same
// text), produced by that version itself through its own functions, not written by hand. Every value is made up.
// Usage: git show <commit>:index.html > /tmp/old.html && node tests/fixtures/make-old-fixture.js /tmp/old.html
// What each version gets, when it has the feature: Lui and Elle; finished workouts over three weeks (loads going up, so
// records); a "gêne au dos" workout; weigh-ins (with stress / heart rate / sleep where kept); tape measurements; Tanita
// readings (a complete one with trunk/arms/legs, a partial one); an exercise note; a pinned exercise; training days; a
// hermit-mode reference; and for Lui a workout still in progress (two sets validated, rest running, a note).
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');const BR=require('../browser.js');
const src=process.argv[2];if(!src||!fs.existsSync(src)){console.log('usage: node tests/fixtures/make-old-fixture.js <old index.html> [out.json]');process.exit(1)}
(async()=>{
const html=fs.readFileSync(src,'utf8'),ver=/const VER="([^"]+)"/.exec(html)[1];
const server=http.createServer((req,res)=>{if(new URL(req.url,'http://x').pathname!=='/Duo-fit/'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html)});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/Duo-fit/';
const b=await BR.launch(),ctx=await b.newContext({...BR.dev('iPhone SE'),locale:'fr-FR',timezoneId:'Europe/Paris',serviceWorkers:'block'});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const day=(y,m,d,h=18)=>Date.UTC(y,m-1,d,h-1);let now=day(2026,11,2,8);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);
await p.goto(url);const E=(f,a)=>p.evaluate(f,a);
const at=async t=>{now=t;await p.clock.pauseAt(t)};
// helpers that work in every version: profile switch, dialogs of the app, a set typed in the way the screen does it
await E(()=>{window.__sw=k=>{if(typeof switchProfile==='function')switchProfile(k);else{S.p=k;save();go()}};
  window.__accept=()=>{const d=document.getElementById('action-dialog');if(d&&d.open)document.getElementById('action-accept')?.click()};
  window.__typed=(i,j,w,r)=>{setv(i,j,'w',String(w));setv(i,j,'r',String(r));const s=cur().ex[i][j];s.touchedR=true;
    const we=document.getElementById(`w${i}_${j}`),re=document.getElementById(`r${i}_${j}`);if(we)we.value=String(w);if(re)re.value=String(r)};
  window.__T=id=>typeof isT==='function'&&isT(id);
  S.lg='fr';const set=(k,o)=>{const was=S.p;S.p=k;const pf=D().pf;S.p=was;for(const [x,v] of Object.entries(o))if(x in pf)pf[x]=v};
  set('M',{age:34,h:178,w:82,tw:78,goal:'recomp',act:'light',time:60,back:true});set('F',{age:31,h:165,w:61,tw:59,goal:'loss',act:'acti',time:45,back:false});
  if('gear' in S.d.M.pf&&Array.isArray(S.d.M.pf.gear))S.d.M.pf.gear=[...new Set([...S.d.M.pf.gear])];
  S.d.M.sched={1:'A',3:'B',5:'C'};S.d.F.sched={2:'A',4:'B',6:'C'};save();go()});
const workout=async(k,wk,back,load,top)=>{await E(([k,wk,back,load,top])=>{if(S.p!==k)__sw(k);start(wk,back);go();
  cx().forEach((e,i)=>{const id=sid(i),bw=isBW(id);cur().ex[i].forEach((s,j)=>{const w=bw?(+s.w||0):(+s.w>0?s.w:load),lo=+e[2]||8,hi=+e[3]||lo;
    __typed(i,j,w,top?hi:lo+1);done(i,j);go()})})},[k,wk,back,load,top]);
  now+=55*60*1000;await p.clock.pauseAt(now);await E(()=>{fin()});await E(()=>{__accept();if(typeof U!=='undefined'&&U)U.sum=null;go()})};
const plan=[[day(2026,11,2),'M','A',0,20],[day(2026,11,3),'F','A',null,8],[day(2026,11,4),'M','B',0,22],[day(2026,11,6),'M','C',1,18],[day(2026,11,6,19),'F','B',null,8],
  [day(2026,11,9),'M','A',0,22],[day(2026,11,10),'F','C',null,10],[day(2026,11,11),'M','B',0,24],[day(2026,11,13),'M','C',0,20],[day(2026,11,16),'M','A',0,24],[day(2026,11,17),'F','A',null,10]];
for(const [t,k,wk,back,load] of plan){await at(t);await workout(k,wk,back,load,t<day(2026,11,12))}
await at(day(2026,11,18,9));
const feat=await E(()=>{__sw('M');const d=D(),f={};
  mergeH([{d:'2026-11-03',w:82.4,st:3,hr:62,sl:7},{d:'2026-11-10',w:81.9,st:2,hr:60,sl:7.5},{d:'2026-11-17',w:81.5,st:null,hr:null,sl:6.5}]);
  if(Array.isArray(d.ms)&&typeof MK!=='undefined'){const m=(dd,v)=>Object.fromEntries([['d',dd],...MK.map((k,i)=>[k,k==='bf'?null:v+i])]);d.ms.push(m('2026-11-03',36),m('2026-11-17',37));f.ms=1}
  if(typeof cleanBody==='function'){d.body=cleanBody([{id:'b1',d:'2026-11-03',when:'fast',weight:82.4,fatKg:16.1,fatPct:19.5,muscleKg:62.8,musclePct:76.2,bmr:1850,trunkMuscle:33.1,trunkFat:21,leftArmMuscle:3.6,leftArmFat:15,rightArmMuscle:3.7,rightArmFat:14.8,leftLegMuscle:11,leftLegFat:17.2,rightLegMuscle:11.1,rightLegFat:17},
    {id:'b2',d:'2026-11-13',when:'after',weight:82,fatPct:19.1,note:'après la séance C'}]);f.body=d.body.length}
  const x=Object.keys(d.logs.at(-1).ex).find(id=>!isBW(id)&&!__T(id));
  if(d.notes&&typeof d.notes==='object'){d.notes[x]='banc incliné 30°, réglage 4';f.notes=1}
  if(typeof rqSug==='function'){const top=Math.max(...d.logs.flatMap(l=>(l.ex[x]||[]).map(q=>q.w)));d.rq={[x]:{w:top+6,r:10}};d.pf.erm=true;f.rq=1}
  const alt=Object.keys(E).find(y=>y!==prog().A.ex[0][0]&&!isBW(y)&&!__T(y)&&E[y]);if(d.sub){d.sub.A0=alt;f.sub=1}
  save();__sw('F');mergeH([{d:'2026-11-04',w:61.2,st:2,hr:66,sl:8},{d:'2026-11-11',w:60.8,st:4,hr:68,sl:6}]);
  if(typeof cleanBody==='function')D().body=cleanBody([{id:'f1',d:'2026-11-04',when:'before',weight:61.2,fatKg:16.5,fatPct:27,muscleKg:42.1,musclePct:68.8,bmr:1320}]);
  save();__sw('M');go();return f});
// Lui: the workout in progress when the update arrives — two sets validated (rest running), a note
await at(day(2026,11,18,18));
await E(()=>{start('A',0);go();const s=cur().ex[0],w=+s[0].w>0?s[0].w:24;__typed(0,0,w,9);done(0,0);go();__typed(0,1,w,8);done(0,1);go();
  cur().note='séance coupée par la mise à jour';save();go()});
now+=30*1000;await p.clock.pauseAt(now);
await E(()=>{if('bk' in S){S.bk={at:Date.now()-3*864e5,snz:null}};save()});
// reopened, then saved once by that version: the file is exactly what it keeps on the phone (and what its backup holds)
await p.reload();await E(()=>{if(typeof lastStored!=='undefined')lastStored=localStorage.getItem('duofit');localStorage.setItem('duofit',JSON.stringify(S))});
const st=JSON.parse(await E(()=>localStorage.getItem('duofit')));
const sum=k=>({logs:st.d[k].logs.length,hd:st.d[k].hd.length,ms:st.d[k].ms?.length,body:st.d[k].body?.length,cur:!!st.d[k].cur,rq:Object.keys(st.d[k].rq||{}).length,notes:Object.keys(st.d[k].notes||{}).length});
const out=process.argv[3]||path.join(__dirname,`v${ver}.json`);fs.writeFileSync(out,JSON.stringify(st,null,1)+'\n');
console.log(JSON.stringify({ver,file:path.relative(process.cwd(),out),feat,M:sum('M'),F:sum('F'),p:st.p,errs}));
await b.close();server.close();process.exit(errs.length?1:0)})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
