// Makes tests/fixtures/main-2026-11-25a.json: the data the version on main (DUOFIT 2026-11-25a, the one in use) writes
// on the phone, produced by that version itself — not written by hand. Every value is made up (no real person's data).
// Usage: git show <main commit>:index.html > /tmp/main.html && node tests/fixtures/make-main-fixture.js /tmp/main.html
// Contents: Lui and Elle; finished workouts over three weeks (Lui with a "gêne au dos" workout and a record); weigh-ins with
// stress / heart rate / sleep; tape measurements; Tanita readings (a complete one with trunk/arms/legs, a partial one after a
// workout); a hermit-mode reference; a note on an exercise; a pinned exercise; training days; and, for Lui, a workout still in
// progress (two sets validated, the rest timer running, a note) — what a phone holds when the update arrives mid-workout.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');const BR=require('../browser.js');
const src=process.argv[2];if(!src||!fs.existsSync(src)){console.log('usage: node tests/fixtures/make-main-fixture.js <main index.html>');process.exit(1)}
(async()=>{
const html=fs.readFileSync(src,'utf8'),ver=/const VER="([^"]+)"/.exec(html)[1];
const server=http.createServer((req,res)=>{if(new URL(req.url,'http://x').pathname!=='/Duo-fit/'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html)});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/Duo-fit/';
const b=await BR.launch(),ctx=await b.newContext({...BR.dev('iPhone SE'),locale:'fr-FR',timezoneId:'Europe/Paris',serviceWorkers:'block'});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const day=(y,m,d,h=18)=>Date.UTC(y,m-1,d,h-1);let now=day(2026,11,2,8);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);
await p.goto(url);const E=(f,a)=>p.evaluate(f,a);
const at=async t=>{now=t;await p.clock.pauseAt(t)};
await E(()=>{S.lg='fr';
  Object.assign(S.d.M.pf,{age:34,h:178,w:82,tw:78,goal:'recomp',act:'light',time:60,back:true,var:'fix',gear:['DB','M','C','SM','BB','EZ','KB'],inc:{DB:2,M:5,C:2.5,SM:2.5,BB:2.5,EZ:2.5,KB:4}});
  Object.assign(S.d.F.pf,{age:31,h:165,w:61,tw:59,goal:'loss',act:'acti',time:45,back:false,var:'fix'});
  S.d.M.sched={1:'A',3:'B',5:'C'};S.d.F.sched={2:'A',4:'B',6:'C'};save();go()});
// one workout, the way the app is used: start, the planned load (or a made-up one) × the bottom of the range + 1, validate, finish
const workout=async(p_,wk,back,load,top)=>{await E(([p_,wk,back,load,top])=>{if(S.p!==p_)switchProfile(p_);start(wk,back);
  cx().forEach((e,i)=>{const id=sid(i),bw=isBW(id);cur().ex[i].forEach((s,j)=>{if(!bw&&!(+s.w>0))s.w=load;s.r=String(top?e[3]:e[2]+1);s.touchedR=true;done(i,j)})});go()},[p_,wk,back,load,top]);
  now+=55*60*1000;await p.clock.pauseAt(now);await E(()=>{fin()});await E(()=>{const b=document.getElementById('action-accept');if(document.getElementById('action-dialog').open)b.click()});await E(()=>{U.sum=null;go()})};
const plan=[[day(2026,11,2),'M','A',0,20],[day(2026,11,3),'F','A',null,8],[day(2026,11,4),'M','B',0,22],[day(2026,11,6),'M','C',1,18],[day(2026,11,6,19),'F','B',null,8],
  [day(2026,11,9),'M','A',0,22],[day(2026,11,10),'F','C',null,10],[day(2026,11,11),'M','B',0,24],[day(2026,11,13),'M','C',0,20],[day(2026,11,16),'M','A',0,24],[day(2026,11,17),'F','A',null,10]];
for(const [t,p_,wk,back,load] of plan){await at(t);await workout(p_,wk,back,load,t<day(2026,11,12));if(process.env.V)console.log('done',p_,wk,new Date(t).toISOString())}
await at(day(2026,11,18,9));
await E(()=>{switchProfile('M');
  mergeH([{d:'2026-11-03',w:82.4,st:3,hr:62,sl:7},{d:'2026-11-10',w:81.9,st:2,hr:60,sl:7.5},{d:'2026-11-17',w:81.5,st:null,hr:null,sl:6.5}]);
  D().ms.push({d:'2026-11-03',wa:88,hi:98,ch:104,sh:120,ar:36,th:58,bf:null},{d:'2026-11-17',wa:87,hi:97.5,ch:104.5,sh:121,ar:36.5,th:58,bf:null});
  D().body=cleanBody([{id:'b1',d:'2026-11-03',when:'fast',weight:82.4,fatKg:16.1,fatPct:19.5,muscleKg:62.8,musclePct:76.2,bmr:1850,trunkMuscle:33.1,trunkFat:21,leftArmMuscle:3.6,leftArmFat:15,rightArmMuscle:3.7,rightArmFat:14.8,leftLegMuscle:11,leftLegFat:17.2,rightLegMuscle:11.1,rightLegFat:17},
    {id:'b2',d:'2026-11-13',when:'after',weight:82,fatPct:19.1,note:'après la séance C'}]);
  const x=Object.keys(D().logs.at(-1).ex).find(id=>!isBW(id)&&!isT(id)),top=Math.max(...D().logs.flatMap(l=>(l.ex[x]||[]).map(q=>q.w)));D().rq={[x]:{w:top+6,r:10}};D().pf.erm=true;D().notes={[x]:'banc incliné 30°, réglage 4'};
  save();switchProfile('F');mergeH([{d:'2026-11-04',w:61.2,st:2,hr:66,sl:8},{d:'2026-11-11',w:60.8,st:4,hr:68,sl:6}]);
  D().body=cleanBody([{id:'f1',d:'2026-11-04',when:'before',weight:61.2,fatKg:16.5,fatPct:27,muscleKg:42.1,musclePct:68.8,bmr:1320}]);save();switchProfile('M');go()});
const pin=await E(()=>{const k='A0',e=prog().A.ex[0];const alt=Object.keys(E).find(x=>x!==e[0]&&E[x]&&!isBW(x)&&!isT(x));D().sub[k]=alt;save();return k+'→'+alt});
// Lui: the workout in progress when the update arrives — two sets validated (the rest timer of the second one running), a note
await at(day(2026,11,18,18));
await E(()=>{start('A',0);const s=cur().ex[0];s[0].w=s[0].w||24;s[0].r='9';s[0].touchedR=true;done(0,0);s[1].w=s[1].w||24;s[1].r='8';s[1].touchedR=true;done(0,1);cur().note='séance coupée par la mise à jour';save();go()});
now+=30*1000;await p.clock.pauseAt(now);
await E(()=>{S.bk={at:Date.now()-3*864e5,snz:null};save()});
// reopened, then saved once by that version: the file is exactly what it keeps on the phone
await p.reload();await E(()=>{lastStored=localStorage.getItem('duofit');localStorage.setItem('duofit',JSON.stringify(S))});const raw=await E(()=>localStorage.getItem('duofit'));const st=JSON.parse(raw);
const sum=k=>({logs:st.d[k].logs.length,hd:st.d[k].hd.length,ms:st.d[k].ms.length,body:st.d[k].body.length,cur:!!st.d[k].cur,rq:Object.keys(st.d[k].rq||{}).length,notes:Object.keys(st.d[k].notes||{}).length});
const out=path.join(__dirname,`main-${ver}.json`);fs.writeFileSync(out,JSON.stringify(st,null,1)+'\n');
console.log(JSON.stringify({ver,file:path.relative(process.cwd(),out),pin,M:sum('M'),F:sum('F'),p:st.p,errs}));
await b.close();server.close();process.exit(errs.length?1:0)})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
