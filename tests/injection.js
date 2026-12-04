// v2026-12-03b — Astra's review: a backup (or stored data) prepared by someone else must not put HTML or JavaScript in the
// page. Reproduced on 7fbaf2c: a pinned-slot key ran JavaScript when its chip was tapped in Profile, and a slot index of the
// workout in progress ran JavaScript as soon as its timer was started. Keys and indexes now only take the formats the app
// writes (slot "A3"/"U103", timer "wu"/"k3", index 0–9999, superset flag 0/1/2), and timer keys are escaped in attributes.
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
const ctx=await b.newContext({...BR.dev('iPhone SE'),locale:'fr-FR',timezoneId:'Europe/Paris'});await ctx.addInitScript(IOS);
const p=await ctx.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(url);await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
const E=(f,a)=>p.evaluate(f,a);
const pwned=()=>E(()=>!!(window.__pwn1||window.__pwn2||window.__pwn3||document.querySelector('img[src="x"],#pwn')));
// made-up data: one saved workout for Lui
await E(()=>{const d=S.d.M;d.logs=[{pr:[],date:Date.now()-864e5,wk:'A',dur:50,ex:{ms:[{w:30,r:10}]},note:'',...workoutTotals({ms:[{w:30,r:10}]}),tg:{},nx:{}}];d.cur=null;d.sub={};S.p='M';S.lg='fr';save();go()});
const restore=json=>E(j=>{navigate('set');document.getElementById('bkc')?.setAttribute('open','');$('jx').value=j;restoreBackup()},json);
const accept=async()=>{if(await E(()=>$('action-dialog').open))await E(()=>document.querySelector('#action-dialog button.p,#action-dialog [data-ok],#action-dialog button:last-of-type').click())};
const backup=f=>E(f);

// ======================================================================= 1. pinned-slot key carrying JavaScript
const b1=await backup(()=>{const x=JSON.parse(JSON.stringify(S));x.d.M.sub={"A0');window.__pwn2=1;('":'ms','B1':'csr'};return JSON.stringify(x)});
await restore(b1);await accept();
ok('1. Backup with a JavaScript slot key: restored (the rest is valid), that key dropped, the valid pin kept',await E(()=>JSON.stringify(S.d.M.sub))==='{"B1":"csr"}');
await E(()=>{navigate('set')});
for(const el of await p.locator('#varc button.chip').all())await el.evaluate(x=>x.click());
ok('1. Profile: tapping every pin runs nothing',!(await pwned()));

// ======================================================================= 2. slot index of the workout in progress carrying HTML
const before=await E(()=>localStorage.getItem('duofit'));
const b2=await backup(()=>{const x=JSON.parse(JSON.stringify(S));x.d.M.cur={wk:'A',start:Date.now()-60000,ex:{0:[{w:20,r:'',ok:0}]},pl:[['ms',1,8,12,90,2,2.5,'0"><img src=x onerror="window.__pwn1=1">']],xt:{},xr:null,xf:{},note:''};return JSON.stringify(x)});
await restore(b2);
ok('2. Backup whose workout in progress has an HTML slot index: refused ("Données invalides"), data untouched',(await p.textContent('#notice')).includes('Données invalides')&&await E(()=>localStorage.getItem('duofit'))===before&&await E(()=>S.d.M.cur===null));
const bad=[['superset flag',e=>{e[8]='<b id=pwn>'}],['original rest',e=>{e[9]='<b id=pwn>'}],['index as text',e=>{e[7]='3'}],['index too large',e=>{e[7]=10000}],['extra fields',e=>{e.push(1,2,3,4)}]];
for(const [name,f] of bad){const j=await E(src=>{const x=JSON.parse(JSON.stringify(S));x.d.M.cur={wk:'A',start:Date.now()-60000,ex:{0:[{w:20,r:'',ok:0}]},pl:[['ms',1,8,12,90,2,2.5,0]],xt:{},xr:null,note:''};
  const e=x.d.M.cur.pl[0];(new Function('e',src))(e);try{readState(JSON.stringify(x));return 'accepted'}catch{return 'refused'}},`(${f.toString()})(e)`);
  ok(`2. ${name} not in the app's format: refused`,j==='refused',j)}

// ======================================================================= 3. timer keys carrying HTML: dropped, the workout still opens
const b3=await backup(()=>{const x=JSON.parse(JSON.stringify(S));x.d.M.cur={wk:'A',start:Date.now()-60000,ex:{0:[{w:20,r:'',ok:0}],1:[{w:20,r:'',ok:0}]},pl:[['ms',1,8,12,90,2,2.5,0],['idp',1,8,12,90,2,2,1]],
  xt:{'k0':{ms:1000,at:null},'"><img src=x onerror="window.__pwn3=1">':{ms:5,at:null}},xr:'"><img src=x onerror="window.__pwn3=1">',xf:{'<b id=pwn>':1,'k1':1},rk:'"><b id=pwn>',swp:{'<i>':'idp','1':'cp'},note:''};return JSON.stringify(x)});
await restore(b3);await accept();
ok('3. Timer, swap and ramp keys not in the app\'s format: dropped, the rest kept',await E(()=>{const c=S.d.M.cur;return!!c&&JSON.stringify(Object.keys(c.xt))==='["k0"]'&&c.xr===null&&JSON.stringify(Object.keys(c.xf))==='["k1"]'&&c.rk===undefined&&JSON.stringify(c.swp)==='{"1":"cp"}'}));
await E(()=>{U.tab='today';go();xTap(0);go();xTap(1);go()});
ok('3. Workout shown and its timers started: nothing injected',!(await pwned())&&await p.locator('[data-xk="k0"]').count()>=1);

// ======================================================================= 4. what the app writes itself still goes through
const legit=await E(()=>{const x=JSON.parse(JSON.stringify(S));x.d.M.sub={A0:'ms',U103:'idp',B2:'csr'};
  x.d.M.cur={wk:'A',start:Date.now()-60000,ex:{0:[{w:20,r:'',ok:0}],1:[{w:20,r:'',ok:0}],2:[{w:8,r:'',ok:0}],3:[{w:8,r:'',ok:0}]},
    pl:[['ms',1,8,12,90,2,2.5,0],['idp',1,8,12,90,2,2,100],['clr',1,12,20,15,1,1.25,2,1,60],['rpd',1,10,15,60,1,2.5,203,2,60]],
    xt:{wu:{ms:60000,at:null},k0:{ms:1000,at:null},k100:{ms:0,at:null},k2:{ms:0,at:null}},xr:'k0',xf:{k203:1},rk:'k0',swp:{'0':'dsp','100':'ibb'},note:''};
  try{const s=readState(JSON.stringify(x)),c=s.d.M.cur;return JSON.stringify({sub:Object.keys(s.d.M.sub),pl:c.pl.map(e=>[e[7],e[8]??null]),xt:Object.keys(c.xt),xr:c.xr,xf:Object.keys(c.xf),rk:c.rk,swp:c.swp})}catch(e){return 'refused '+e.message}});
ok('4. The app\'s own formats kept: slots A0/U103, indexes 0–203, supersets 1/2, timers wu/k0/k100, swaps',legit===JSON.stringify({sub:['A0','U103','B2'],pl:[[0,null],[100,null],[2,1],[203,2]],xt:['wu','k0','k100','k2'],xr:'k0',xf:['k203'],rk:'k0',swp:{'0':'dsp','100':'ibb'}}),legit);

// ======================================================================= 5. the same through the phone's storage (reopening the app)
await E(()=>{const x=JSON.parse(localStorage.getItem('duofit'));x.d.M.sub["A1\"><img src=x onerror=\"window.__pwn2=1\">"]='ms';localStorage.setItem('duofit',JSON.stringify(x))});
await p.reload();await E(()=>{navigate('set')});
ok('5. Reopened with an HTML slot key in storage: dropped, nothing injected',!(await pwned())&&await E(()=>Object.keys(S.d.M.sub).every(k=>/^[A-Z]\d{1,4}$/.test(k))));
ok('No errors',!errs.length,errs.join(' | '));
await ctx.close();
console.log(`\n${R.length-fails}/${R.length} passed`);
await b.close();server.close();process.exit(fails?1:0);
})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
