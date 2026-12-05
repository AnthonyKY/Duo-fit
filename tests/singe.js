// Random actions during a workout ("singe" = monkey), added on 2026-12-05 after Invictus asked for "no more bug left".
// Fixed seeds, so a failure replays the same way. Each workout gets random taps among everything the workout screen offers:
// validate / un-validate a set, "Machine occupée", jump to an exercise from the list, "Remplacer", superset and split,
// "Il me reste X min", add / remove an exercise, timed holds (start, stop, cancel), reset an exercise, guided / list view,
// profile switch, pause, rest, back-pain level, the exercise timer, and a reload now and then. After every action:
//   - the workout rows and their sets match (keys 0..n-1), no row without sets;
//   - a running hold sits on a timed exercise, on a set that exists and is not validated;
//   - the exercise timer and the guided position point to existing rows; supersets are whole (start followed by end);
//   - an exercise never has more than 10 sets; the screen shows no "undefined" or "NaN".
// At the end the workout is finished: the log holds exactly the validated sets. No page error anywhere.
// It found, the day it was written: a hold left on the wrong exercise after a reorder, "Remplacer" breaking a superset and
// keeping the old range, "Valider la série" during a hold leaving the hold running (fixed in v2026-12-05b). Extra sets (＋ / − 1
// série) were added to the actions the same day.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const R=[];let fails=0;const ok=(n,c,x='')=>{const l=(c?'PASS ':'FAIL ')+n+(x?' — '+String(x).slice(0,600):'');R.push(l);console.log(l);if(!c)fails++};
const SEEDS=+process.env.SINGE_SEEDS||30,STEPS=+process.env.SINGE_STEPS||70;
(async()=>{
const server=http.createServer((req,res)=>{const route=new URL(req.url,'http://x').pathname,name=route===base?'index.html':route.slice(base.length);
  if(!route.startsWith(base)||!FILES.includes(name)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',name.endsWith('html')?'text/html; charset=utf-8':name.endsWith('js')?'application/javascript':name.endsWith('png')?'image/png':'application/manifest+json');
  res.end(fs.readFileSync(path.join(root,name)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+base;
const b=await BR.launch();const bad=[],fin=[],shown=[],pageErr=[];let acts=0;const seen={};
for(let seed=1;seed<=SEEDS;seed++){
 const ctx=await b.newContext({...BR.dev(seed%2?'iPhone SE':'iPhone 16 Plus'),locale:'fr-FR',timezoneId:'Europe/Paris',serviceWorkers:'block'});await ctx.addInitScript(IOS);
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{errs.push('native dialog: '+d.message());d.dismiss()});await p.goto(url);
 await p.evaluate(seed=>{S.p=seed%3?'M':'F';S.lg=seed%5===1?'en':'fr';const d=D();d.pf.erm=seed%4===0;d.pf.back=seed%5===0;d.pf.time=[45,60,75,90][seed%4];d.cur=null;save();
   const ws=Object.keys(prog()).filter(w=>prog()[w]?.ex);start(ws[seed%ws.length],seed%7===0?1:0);U.tab='today';go()},seed);
 for(let s=0;s<STEPS;s++){
  if(s%17===16){await p.reload();await p.evaluate(()=>{U.tab='today';go()})}
  const r=await p.evaluate(([seed,st])=>{if(!window.__r){let x=seed*7919+st;window.__r=()=>{x=(x*1103515245+12345)%2147483648;return x/2147483648}}const R=n=>Math.floor(__r()*n),c=cur();if(!c)return{done:true};const n=cx().length,i=R(n);let a;
   const idle=(k)=>cur().ex[k].findIndex(x=>!x.ok);
   const pick=R(26);
   try{
    if(pick<=3){a='done';const j=idle(i);if(j>=0){const id=sid(i);setv(i,j,'w',isBW(id)?'':String(10+R(40)));setv(i,j,'r',String(5+R(10)));cur().ex[i][j].touchedR=true;done(i,j)}}
    else if(pick===4){a='busy';busy(i)}
    else if(pick===5){a='jump';U.gi=i;go()}
    else if(pick===6){a='swap';const id=sid(i),o=Object.keys(E).filter(x=>x!==id&&eligible(x,id));if(o.length)swapTo(i,o[R(o.length)])}
    else if(pick===7){a='pair';const k=R(n);pairWith(i,k)}
    else if(pick===8){a='unpair';unpair(i)}
    else if(pick===9){a='timeLeft';timeLeft([15,20,30,45][R(4)])}
    else if(pick===10){a='add';const o=Object.keys(E).filter(x=>eligible(x,x));addEx(o[R(o.length)])}
    else if(pick===11){a='remove';removeEx(i)}
    else if(pick===12){a='hold';const t=cx().map((_,k)=>k).filter(k=>isT(sid(k))&&idle(k)>=0);if(t.length){const k=t[R(t.length)];holdStart(k,idle(k))}}
    else if(pick===14){a='undo';const k=cur().ex[i].findIndex(x=>x.ok);if(k>=0)done(i,k)}
    else if(pick===15){a='reset';resetEx(i)}
    else if(pick===16){a='view';setGuided(!isGuided())}
    else if(pick===17){a='profile';const was=S.p;switchProfile(was==='M'?'F':'M');if(!cur()&&R(2)){const ws=Object.keys(prog()).filter(w=>prog()[w]?.ex);start(ws[R(ws.length)],0)}if(R(3))switchProfile(was)}
    else if(pick===18){a='pause';toggleSessionClock()}
    else if(pick===19){a='rest';manualRest(i)}
    else if(pick===20){a='back';applyBack(R(3))}
    else if(pick===21){a='xTap';xTap(i)}
    else if(pick===22){a='xStop';xStop()}
    else if(pick===23){a='addSet';addSet(i)}
    else if(pick===24){a='dropSet';dropSet(i)}
    else{a='holdEnd';const h=cur().hold;if(h){if(R(2)){holdGo();cur().hold.t0-=15000;holdStop()}else holdCancel()}}
   }catch(e){return{a,err:e.message}}
   // invariants
   const c2=cur();if(!c2)return{a,done:true};const pl=cx(),keys=Object.keys(c2.ex).map(Number).sort((x,y)=>x-y),pb=[];
   if(keys.length!==pl.length||keys.some((k,q)=>k!==q))pb.push(`ex keys ${keys} vs ${pl.length} rows`);
   pl.forEach((e,k)=>{if(!Array.isArray(c2.ex[k]))pb.push(`row ${k} without sets`);else if(!c2.ex[k].length)pb.push(`row ${k} with 0 sets`)});
   const h=c2.hold;if(h){if(!pl[h.i])pb.push(`hold on missing row ${h.i}`);else{if(!isT(sid(h.i)))pb.push(`hold on a non-timed exercise ${sid(h.i)}`);if(!c2.ex[h.i][h.j])pb.push('hold on a missing set');else if(c2.ex[h.i][h.j].ok)pb.push('hold on a validated set')}}
   if(c2.xr&&!xIdx(c2.xr).length)pb.push('exercise timer on no exercise '+c2.xr);
   pl.forEach((e,k)=>{if(c2.ex[k]&&c2.ex[k].length>10)pb.push(`row ${k} with ${c2.ex[k].length} sets`)});
   if(U.gi!=null&&!(U.gi<pl.length))pb.push(`U.gi ${U.gi} ≥ ${pl.length}`);
   pl.forEach((e,k)=>{if(e[8]===1&&pl[k+1]?.[8]!==2)pb.push(`pair start ${k} without partner`);if(e[8]===2&&pl[k-1]?.[8]!==1)pb.push(`pair end ${k} without start`)});
   go();const vt=document.getElementById('v').innerText;if(!vt.length)pb.push('empty screen');const bad=vt.match(/[^\n]{0,40}\b(undefined|NaN)\b[^\n]{0,20}/);if(bad)pb.push('shown: '+bad[0]);
   return{a,pb}},[seed,s]);
  acts++;if(r.a)seen[r.a]=(seen[r.a]||0)+1;
  if(r.err)bad.push(`seed ${seed} step ${s} ${r.a}: ${r.err}`);
  if(r.pb&&r.pb.length){const sh=r.pb.filter(x=>x.startsWith('shown:')),other=r.pb.filter(x=>!x.startsWith('shown:'));if(sh.length)shown.push(`seed ${seed} step ${s} ${r.a}: ${sh[0]}`);if(other.length)bad.push(`seed ${seed} step ${s} ${r.a}: ${other.join('; ')}`)}
  if(r.done)break}
 const f=await p.evaluate(()=>{const c=cur();if(!c)return null;const okn=Object.values(c.ex).flat().filter(x=>x.ok).length;fin();const acc=document.getElementById('action-accept');if(acc&&document.getElementById('action-dialog')?.open)acc.click();
   const l=D().logs.at(-1);return{okn,logged:l?Object.values(l.ex).flat().length:0,cur:!!cur()}});
 if(f&&f.okn>0&&(f.cur||f.logged!==f.okn))fin.push(`seed ${seed}: ${JSON.stringify(f)}`);
 if(errs.length)pageErr.push(`seed ${seed}: ${[...new Set(errs)].slice(0,2).join(' | ')}`);
 await ctx.close()}
const kinds=Object.keys(seen).length;
ok(`${SEEDS} random workouts, ${acts} actions of ${kinds} kinds (fixed seeds): the workout stays consistent after every action`,!bad.length&&kinds>=20,bad.slice(0,5).join(' || ')||JSON.stringify(seen));
ok('Nothing shown as "undefined" or "NaN" on the workout screen',!shown.length,shown.slice(0,3).join(' || '));
ok('Every workout finished logs exactly the sets validated',!fin.length,fin.slice(0,3).join(' || '));
ok('No page errors, no native dialogs',!pageErr.length,pageErr.slice(0,3).join(' || '));
console.log(`\n${R.length-fails}/${R.length} passed`);await b.close();server.close();process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
