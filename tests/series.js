// v2026-12-07j — from Invictus's workout on 7 Dec (iPhone 16 Plus, guided mode):
// 1. "＋1" on every finished exercise read as "a set was added": the button now says "＋ série", the sets added by hand show
//    in amber with a +, and planned sets taken off as −n.
// 2. The exercise clock now shows the effort and stops while the rest timer counts down; the rest is shown apart and still
//    counts in the exercise's total (time planned, estimates and history unchanged).
// 3. A planned set still empty can be taken off ("dans le rush"); the app offers to put it on another exercise, same muscle
//    first, or to let it go, or to put it back. The load does not go up next time on fewer sets than planned.
// Fictional data only.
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
const p=await ctx.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
const T0=new Date(2026,11,7,19,0).getTime();await p.clock.install({time:T0});await p.clock.pauseAt(T0+1000);
await p.goto(url);await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
const E=(f,a)=>p.evaluate(f,a),tap=loc=>loc.evaluate(el=>el.click()),tag=`[${dev}] `,fits=()=>E(()=>document.documentElement.scrollWidth<=innerWidth);
const fill=(i,j,w,r)=>E(([i,j,w,r])=>{const s=cur().ex[i][j];s.w=w;s.r=String(r);s.touchedR=true;done(i,j)},[i,j,w,r]);
await E(()=>{for(const k of['M','F']){const d=S.d[k];d.logs=[];d.cur=null}S.p='M';S.lg='fr';S.gm=true;U.tab='today';save();start('A');go()});
const plan=await E(()=>cx().map((e,i)=>sid(i)+':'+GR[sid(i)]+':'+cur().ex[i].length));

// ===================================================================== 1. the plan list says what the buttons do
await fill(1,0,30,10);await fill(1,1,30,10);await fill(1,2,30,10);
await E(()=>{restControl('stop');U.gi=0;go()});
let row=await p.locator('.plr').nth(1).textContent();
ok(tag+'1. A finished exercise offers "＋ série" (a button), not a bare "＋1"',row.includes('＋ série')&&!/＋1\b/.test(row),row);
ok(tag+'1. Nothing marks it as added: its 3 planned sets are plain dots',(await p.locator('.plr').nth(1).locator('.dots').innerHTML())==='●●●');
await tap(p.locator('.plr').nth(1).locator('button',{hasText:'＋ série'}));
ok(tag+'1. A set added by hand shows in amber with a +',(await p.locator('.plr').nth(1).locator('.dots .dadd').count())===1&&(await p.locator('.plr').nth(1).locator('.dots').textContent())==='●●●+○');
await E(()=>{const a=cur().ex[1];a.pop();U.gi=0;save();go()});
// ===================================================================== 2. the effort clock stops during the rest
await E(()=>{xRun(xkey(0));save();go()});
await p.clock.runFor(40000);
await fill(0,0,20,10);
const rest0=await E(()=>Math.round(cur().rest.totalMs/1000));
await p.clock.runFor(30000);
let st=await E(()=>{const k=xkey(0);return{eff:Math.round(xEffort(k)/1000),rest:Math.round(xRest(k)/1000),tot:Math.round(xMs(k)/1000),chip:document.querySelector(`[data-xk="${k}"] .xv`)?.textContent,sub:document.querySelector(`[data-xs="${k}"]`)?.textContent}});
ok(tag+'2. During the rest the exercise clock stays at the effort (0:40), the rest is counted apart',st.eff===40&&st.rest===30&&st.tot===70,JSON.stringify(st));
await p.clock.runFor(2000);await E(()=>{tick()});
st=await E(()=>{const k=xkey(0);return{chip:document.querySelector(`[data-xk="${k}"] .xv`)?.textContent,sub:document.querySelector(`[data-xs="${k}"]`)?.textContent}});
ok(tag+'2. On screen: 0:40, then "repos 0:32 · total 1:12 / … prévu"',st.chip==='0:40'&&/repos 0:3\d · total 1:1\d \/ \d+:\d\d prévu/.test(st.sub),JSON.stringify(st));
await p.clock.runFor(rest0*1000+20000);await E(()=>{tick()});
st=await E(()=>{const k=xkey(0);return{eff:Math.round(xEffort(k)/1000),rest:Math.round(xRest(k)/1000),tot:Math.round(xMs(k)/1000)}});
ok(tag+'2. After the rest ends, the effort counts again (the rest stops at its planned end)',st.rest===rest0&&st.eff===40+Math.round(st.tot-rest0-40)&&st.eff>40,JSON.stringify(st)+' rest '+rest0);
// session paused during a rest: nothing counts, then it resumes
await fill(0,1,20,10);const a1=await E(()=>{const k=xkey(0);return[xEffort(k),xRest(k)]});
await E(()=>{toggleSessionClock()});await p.clock.runFor(50000);
const a2=await E(()=>{const k=xkey(0);return[xEffort(k),xRest(k)]});
ok(tag+'2. Workout paused during a rest: neither the effort nor the rest counts',a2[0]===a1[0]&&a2[1]===a1[1],JSON.stringify([a1,a2]));
await E(()=>{toggleSessionClock()});await p.clock.runFor(10000);
const a3=await E(()=>{const k=xkey(0);return[xEffort(k),xRest(k)]});
ok(tag+'2. Resumed: the rest counts again, the effort still waits',Math.round((a3[1]-a2[1])/1000)===10&&a3[0]===a2[0],JSON.stringify([a2,a3]));
// rest stopped early: the effort clock starts again at once
await E(()=>{restControl('stop')});await p.clock.runFor(5000);
const a4=await E(()=>{const k=xkey(0);return[xEffort(k),xRest(k)]});
ok(tag+'2. Rest stopped by hand: the effort counts from that moment',Math.round((a4[0]-a3[0])/1000)===5&&a4[1]===a3[1],JSON.stringify([a3,a4]));
// reopened during a rest: the same numbers
await fill(0,2,20,10);await p.clock.runFor(15000);const b1=await E(()=>{const k=xkey(0);return[Math.round(xEffort(k)/1000),Math.round(xRest(k)/1000)]});
await p.reload();await E(()=>{go()});
const b2=await E(()=>{const k=xkey(0);return[Math.round(xEffort(k)/1000),Math.round(xRest(k)/1000)]});
ok(tag+'2. Reopened during a rest: effort and rest as before',JSON.stringify(b1)===JSON.stringify(b2),JSON.stringify([b1,b2]));
await E(()=>{restControl('stop')});
ok(tag+'2. The total (effort + rest) still feeds the time left and the history',await E(()=>{const k=xkey(0);return Math.abs(xMs(k)-(xEffort(k)+xRest(k)))<5}));
// ===================================================================== 3. −1 on a planned set, then compensate or let go
const i2=await E(()=>cx().findIndex((e,i)=>i>1&&cur().ex[i].length>=3&&!isT(sid(i))));
await E(i=>{U.gi=i;go()},i2);
ok(tag+'3. Current exercise: "− 1 série" offered on a planned set',await p.locator('.tools button',{hasText:'− 1 série'}).count()>=1);
const n0=await E(i=>cur().ex[i].length,i2);
await tap(p.locator('.tools button',{hasText:'− 1 série'}).first());
let card=await p.locator('.compc').textContent().catch(()=>'');
ok(tag+'3. Taken off, and the app asks: compensate on another exercise (same muscle first) or let it go',await E(i=>cur().ex[i].length,i2)===n0-1&&card.includes('Une série retirée sur')&&card.includes('Laisser tomber')&&card.includes('Remettre la série'),card);
const same=await E(i=>{const k=compTo(i)[0];return k!=null&&GR[sid(k)]===GR[sid(i)]},i2);
ok(tag+'3. First choice: an exercise of the same muscle when there is one',same||!(await E(i=>cx().some((e,k)=>k!==i&&GR[sid(k)]===GR[sid(i)]),i2)));
ok(tag+'3. Fits the screen',await fits());
const tgt=await E(i=>compTo(i)[0],i2),nt=await E(k=>cur().ex[k].length,tgt),gi=await E(()=>U.gi);
await tap(p.locator('.compc button').first());
st=await E(([k,i])=>({n:cur().ex[k].length,add:cur().ex[k].at(-1).add,card:!!document.querySelector('.compc'),gi:U.gi,cut:cur().cut}),[tgt,i2]);
ok(tag+'3. One tap: +1 set on that exercise (as an added set), the exercise in progress stays on screen',st.n===nt+1&&st.add===1&&!st.card&&st.gi===gi,JSON.stringify(st));
const dots=await p.locator('.plr').nth(i2).locator('.dots').textContent();
ok(tag+'3. The plan list shows the set taken off (−1)',dots.endsWith('−1'),dots);
// let it go
await tap(p.locator('.tools button',{hasText:'− 1 série'}).first());
await tap(p.locator('.compc button',{hasText:'Laisser tomber'}));
ok(tag+'3. "Laisser tomber": the set is gone, nothing added elsewhere',await E(i=>cur().cut[i],i2)===2&&!(await p.locator('.compc').count()));
// put it back
const n1=await E(i=>cur().ex[i].length,i2);
if(await p.locator('.tools button',{hasText:'− 1 série'}).count()){await tap(p.locator('.tools button',{hasText:'− 1 série'}).first());
  await tap(p.locator('.compc button',{hasText:'Remettre la série'}));
  ok(tag+'3. "Remettre la série": back as it was',await E(i=>cur().ex[i].length,i2)===n1&&await E(i=>cur().cut[i],i2)===2)}
else ok(tag+'3. One set left: it cannot be taken off',n1===1);
// an added set comes off without a question
await E(k=>{U.gi=k;go()},tgt);
const hasDrop=await p.locator('.tools button',{hasText:'− 1 série'}).count();
if(hasDrop){const n2=await E(k=>cur().ex[k].length,tgt);await tap(p.locator('.tools button',{hasText:'− 1 série'}).first());
  ok(tag+'3. An added set comes off without the question',await E(k=>cur().ex[k].length,tgt)===n2-1&&!(await p.locator('.compc').count()))}
// next time: fewer sets than planned → the load does not go up
const v=await E(i=>{const e=cx()[i],id=sid(i);const sets=[{w:40,r:12},{w:40,r:12}];return nextOf(id,sets,e,0).k},i2);
ok(tag+'3. Fewer sets than planned, all at the top: the load stays ("partial"), it goes up on the full count',v==='partial',v);
// reopened: kept and checked
await E(()=>{const x=JSON.parse(localStorage.getItem('duofit'));x.d.M.cur.cut={'2':1,'x':3,'4':-2};localStorage.setItem('duofit',JSON.stringify(x))});await p.reload();
ok(tag+'3. Reopened: what was taken off kept, bad entries removed',await E(()=>JSON.stringify(cur().cut))==='{"2":1}');
await E(()=>{S.lg='en';go()});
ok(tag+'English',await E(()=>t('xSub')('0:30','1:10','9:00').includes('rest 0:30 · total 1:10 / 9:00 planned')&&t('compQ').includes('make up for it')&&t('setOne')==='set'));
await E(()=>{S.lg='fr';go()});
for(const guided of [false,true]){
  const anchor=await E(g=>{
    S.gm=g;D().pf.erm=false;const i=cx().length-2;
    U.gi=i;cur().ex[i]=Array.from({length:3},()=>({w:10,r:"",ok:0}));go();
    const tools=()=>document.querySelector('[data-sets="'+i+'"]');
    tools().scrollIntoView({block:"center"});const y=tools().getBoundingClientRect().top;
    tools().querySelector('[onclick^="dropSet"]').click();
    const top=tools().getBoundingClientRect().top,inPlace=tools().nextElementSibling?.classList.contains('compc');
    document.querySelector('.compc button[onclick^="compUndo"]').click();
    return {y,top,final:tools().getBoundingClientRect().top,inPlace,scrollY,n:cur().ex[i].length}
  },guided);
  ok(tag+'4. −1 and undo stay by this exercise, guided='+guided,anchor.inPlace&&anchor.n===3&&anchor.scrollY>0&&Math.abs(anchor.y-anchor.top)<3&&Math.abs(anchor.y-anchor.final)<3,JSON.stringify(anchor));
}
ok(tag+'No errors, no native dialogs',!errs.length&&await E(()=>window.__nd.length===0),errs.join(' | '));
await ctx.close();
}
console.log(`\n${R.length-fails}/${R.length} passed`);
await b.close();server.close();process.exit(fails?1:0);
})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
