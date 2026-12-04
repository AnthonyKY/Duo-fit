// Diagnostic (not a test of the app's behaviour): does a localStorage write in one tab reach another tab of the same
// origin immediately (synchronous read), or only after a delay? And does DUOFIT's save() then overwrite it?
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const BR=require('./browser.js');const IOS=require('./iosinit.js');
const root=path.join(__dirname,'..'),base='/Duo-fit/',FILES=['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
(async()=>{
const server=http.createServer((req,res)=>{const route=new URL(req.url,'http://x').pathname,name=route===base?'index.html':route.slice(base.length);
  if(!route.startsWith(base)||!FILES.includes(name)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',name.endsWith('html')?'text/html; charset=utf-8':name.endsWith('js')?'application/javascript':name.endsWith('png')?'image/png':'application/manifest+json');
  res.end(fs.readFileSync(path.join(root,name)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+base;
const b=await BR.launch();const ctx=await b.newContext({...BR.dev('iPhone SE'),locale:'fr-FR'});await ctx.addInitScript(IOS);
const A=await ctx.newPage(),B=await ctx.newPage();await A.goto(url);await B.goto(url);
await B.evaluate(()=>{window.__ev=[];addEventListener('storage',e=>{if(e.key==='k')window.__ev.push([performance.now(),e.newValue])})});
// 1. raw localStorage: write in A, read in B at once and after short waits
const N=60,seen={t0:0,t5:0,t20:0,t100:0},evAt=[];
for(let i=0;i<N;i++){const v='v'+i;await A.evaluate(v=>localStorage.setItem('k',v),v);
  const r=await B.evaluate(async v=>{const o={};const t=performance.now();o.t0=localStorage.getItem('k')===v;await new Promise(r=>setTimeout(r,5));o.t5=localStorage.getItem('k')===v;await new Promise(r=>setTimeout(r,15));o.t20=localStorage.getItem('k')===v;await new Promise(r=>setTimeout(r,80));o.t100=localStorage.getItem('k')===v;const e=window.__ev.find(x=>x[1]===v);o.ev=e?Math.round(e[0]-t):null;return o},v);
  for(const k of Object.keys(seen))if(r[k])seen[k]++;evAt.push(r.ev)}
console.log(`RAW ${BR.engine}: B sees A's write — immediately ${seen.t0}/${N}, after 5 ms ${seen.t5}/${N}, 20 ms ${seen.t20}/${N}, 100 ms ${seen.t100}/${N}; storage event delay (ms, relative to B's first read): ${JSON.stringify(evAt.slice(0,12))}…`);
// 2. the app: A saves a weight entry, B switches profile right after — is A's entry lost?
let lost=0,kept=0;const M=30;
for(let i=0;i<M;i++){await A.evaluate(()=>{localStorage.clear()});await A.reload();await B.reload();
  await A.evaluate(()=>{S.d.M.hd=[{d:'2026-11-10',w:80}];save();go()});await B.waitForTimeout(150);await B.evaluate(()=>{const raw=localStorage.getItem('duofit');if(raw!==lastStored)reloadStored(raw)});
  await A.evaluate(()=>{D().hd.push({d:'2026-11-12',w:79.6});save()});
  await B.evaluate(()=>switchProfile(S.p==='M'?'F':'M'));await B.waitForTimeout(200);
  const st=await A.evaluate(()=>JSON.parse(localStorage.getItem('duofit')).d.M.hd.length);if(st===2)kept++;else lost++}
console.log(`APP ${BR.engine}: A's weight entry kept ${kept}/${M}, lost ${lost}/${M} (B switched profile right after A saved)`);
await b.close();server.close();process.exit(0);
})().catch(e=>{console.log('CRASH '+(e.stack||e));process.exit(1)});
