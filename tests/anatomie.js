// v2026-12-16b — Anatomical movement animations: the same movements, drawn as a grey mannequin with volume,
// the muscles of the exercise in red (levels of the muscle map). Made-up data only; nothing is saved.
// 1. every animation (84 exercises + warm-ups) renders at every phase, no NaN, body parts redrawn, hair gone
// 2. the movement is unchanged: equipment, cables, pads and markers are kept exactly as motionPose draws them
// 3. muscles: the main muscle of every exercise shows in dark red; warm-ups (no map) stay grey
// 4. right place: chest on the front, glutes behind the hip, hamstrings behind the thigh, glute med on the outer hip seen from the front
// 5. the movement window: anatomical drawing, framed, play/pause/slider still work, 320 px, nothing saved, no page error
// 6. cost: well under a millisecond per frame on average
// 7. Astra's audit (#37): autoplay policy with a deterministic clock, 320 px + reduced motion + labels in both themes, glutes kept
// 8. counter-review of #37: no muscle changes side, every drawn muscle visible somewhere, safe fallback, sides cached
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
await p.goto(url);const E=(f,a)=>p.evaluate(f,a),tag=`[${dev}] `;
await E(()=>{S.p='M';U.tab='today';go()});

// ===== 1–2
const all=await E(()=>{const BODY=[MA_SKIN,MA_SHIRT,MA_PANTS,MA_FAR,MA_HAIR],bad=[],moved=[];let frames=0;
  const keep=s=>[...s.matchAll(/<(polyline|circle) [^>]*\/>/g)].map(m=>m[0]).filter(x=>!BODY.some(c=>x.includes(`stroke="${c}"`))&&!x.includes(`fill="${MA_SKIN}"`)&&!x.includes(`stroke="${MA_SHOE}"`));
  for(const id of motionIds)for(let i=0;i<=20;i++){const u=i/20,a=motionArt(id,u),raw=motionPose(id,u);frames++;
    if(a.includes('NaN')||!a.startsWith('<defs>'))bad.push(id+'@'+u+' NaN/defs');
    if(BODY.some(c=>a.includes(`stroke="${c}"`))||a.includes(`fill="${MA_SKIN}"`))bad.push(id+'@'+u+' body part left as a line');
    if(raw.includes(`stroke="${MA_SHIRT}"`)&&!a.includes('url(#maS)'))bad.push(id+'@'+u+' no mannequin');
    const k=keep(raw);if(k.some(x=>!a.includes(x)))moved.push(id+'@'+u)}
  return{n:motionIds.length,frames,bad:bad.slice(0,8),moved:moved.slice(0,8)}});
ok(tag+`1. All ${all.n} animations render at 21 phases (${all.frames} frames): no NaN, every body part redrawn, hair gone`,all.n>=109&&!all.bad.length,all.bad.join(' | '));
ok(tag+'2. Equipment, cables, pads and markers are kept exactly as the movement draws them',!all.moved.length,all.moved.join(' | '));

// ===== 3
const mus=await E(()=>{const miss=[],warm=[];
  for(const id of Object.keys(E)){const main=Object.keys(mzOf(id)).filter(z=>mzOf(id)[z]===3);if(!main.length)continue;
    const seen=Array.from({length:9},(_,i)=>motionArt(id,i/8)).some(a=>a.includes('url(#ma3)')||a.includes(MA_FARRED[3]));if(!seen)miss.push(id+':'+main.join('+'))}
  for(const id of Object.keys(WU)){const a=motionArt(id,.5);if(/url\(#ma[123]\)/.test(a)||MA_FARRED.slice(1).some(c=>a.includes(c)))warm.push(id)}
  return{miss,warm}});
ok(tag+'3. The main muscle of every exercise shows in dark red at some point of the movement',!mus.miss.length,mus.miss.join(' | '));
ok(tag+'3. Warm-ups have no muscle map: no red',!mus.warm.length,mus.warm.join(' | '));

// ===== 4 placements (centre of the red shapes relative to the body)
const place=await E(()=>{
  const shapes=(a,cls)=>[...a.matchAll(/<(path|ellipse) ([^>]*)\/>/g)].filter(m=>m[2].includes(`fill="url(#ma${cls})"`)).map(m=>{const at=m[2];if(m[1]==='ellipse')return[+at.match(/cx="([-\d.]+)"/)[1],+at.match(/cy="([-\d.]+)"/)[1]];
    const n=at.match(/d="([^"]*)"/)[1].match(/-?[\d.]+/g).map(Number);let x=0,y=0,k=0;for(let i=0;i+1<n.length;i+=2){x+=n[i];y+=n[i+1];k++}return[x/k,y/k]});
  const side=(pt,a,b)=>Math.sign((b[0]-a[0])*(pt[1]-a[1])-(b[1]-a[1])*(pt[0]-a[0]));
  const pr=(id,u)=>maParse(motionPose(id,u));
  // incline press: upper chest on the same side of the torso as the knees
  let r={};{const P=pr('idp',.5),T=P.find(x=>x.c===MA_SHIRT),L=P.find(x=>x.c===MA_PANTS),h=P.find(x=>x.k==='c'&&x.r===13);
    const a=T.p[0],b=T.p.at(-1),hip=Math.hypot(a[0]-h.x,a[1]-h.y)>Math.hypot(b[0]-h.x,b[1]-h.y)?a:b,sh=hip===a?b:a,red=shapes(motionArt('idp',.5),3);
    r.chest=red.length>0&&red.some(c=>side(c,hip,sh)===side(L.p[1],hip,sh))}
  // hip thrust: glutes (ellipse, dark red) below the hip line, i.e. on the back facing the floor (X-ray copies left out)
  {const P=pr('hp',.5),T=P.find(x=>x.c===MA_SHIRT),ys=T.p.map(p=>p[1]),el=[...motionArt('hp',.5).matchAll(/<ellipse cx="([-\d.]+)" cy="([-\d.]+)"[^>]*fill="url\(#ma3\)"[^>]*data-z=/g)].map(m=>+m[2]);
    r.glutes=el.length>0&&el.every(y=>y>=Math.min(...ys)-2)}
  // seated leg curl: hamstrings on the side the knee bends to (where the shin goes), quads never red
  {const u=.5,P=pr('slc',u),L=P.find(x=>x.c===MA_PANTS),red=shapes(motionArt('slc',u),3),Hp=L.p[0],K=L.p[1],A=L.p[2];
    r.hams=red.length>0&&red.every(c=>side(c,Hp,K)===side(A,Hp,K))}
  // assisted pull-up seen from the front: the lats show red on both flanks
  {const a=motionArt('apu',.5),red=shapes(a,3),P=pr('apu',.5),T=P.find(x=>x.c===MA_SHIRT),cx=T.p[0][0];r.lats=red.some(c=>c[0]<cx-4)&&red.some(c=>c[0]>cx+4)}
  // abductors seen from the front: glute med outside the hip joints, both sides
  {const P=pr('abd',.5),legs=P.filter(x=>x.c===MA_PANTS).map(x=>x.p[0][0]),el=[...motionArt('abd',.5).matchAll(/<ellipse cx="([-\d.]+)"[^>]*fill="url\(#ma3\)"[^>]*data-z=/g)].map(m=>+m[1]);
    r.gmed=el.length===2&&Math.min(...el)<Math.min(...legs)&&Math.max(...el)>Math.max(...legs)}
  // lateral raise seen from the front: side delts red, no front/back torso bands
  {const a=motionArt('dlr',.5);r.delts=(a.match(/<ellipse[^>]*fill="url\(#ma3\)"[^>]*data-z=/g)||[]).length===2}
  return r});
ok(tag+'4. Incline press: the upper chest is on the front of the torso (knee side)',place.chest,JSON.stringify(place));
ok(tag+'4. Hip thrust: the glutes are on the back of the hip, facing the bench',place.glutes,JSON.stringify(place));
ok(tag+'4. Seated leg curl: the hamstrings are on the side the knee bends to',place.hams,JSON.stringify(place));
ok(tag+'4. Assisted pull-up seen from the front: the lats show on both flanks',place.lats,JSON.stringify(place));
ok(tag+'4. Abductors seen from the front: the glute med on the outer side of each hip',place.gmed,JSON.stringify(place));
ok(tag+'4. Lateral raise seen from the front: both side delts in dark red',place.delts,JSON.stringify(place));

// ===== 5 the movement window
const before=await E(()=>localStorage.getItem('duofit'));
// autoplay needs animation frames: headless WebKit may not give them in time, so the check waits for them and the
// slider check below proves the drawing follows the movement either way
const win=await E(async()=>{const raf=await new Promise(r=>{let n=0;const f=()=>{if(++n>=3)r(true);else requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(()=>r(false),600)}),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  showMotion('idp','');const d=document.getElementById('movement'),svg=d.querySelector('svg'),vb=svg.getAttribute('viewBox');
  const a=svg.innerHTML;let b=a;for(let i=0;i<20&&b===a;i++){await new Promise(r=>setTimeout(r,100));b=svg.innerHTML}const sl=d.querySelector('input');sl.value='900';sl.dispatchEvent(new Event('input'));const c=svg.innerHTML;
  const r={vb:!!vb&&!vb.includes('NaN'),red:a.includes('url(#ma3)'),anim:a!==b||!raf||reduce,raf,reduce,slider:c!==b,paused:/Lire|Play/.test(d.querySelector('button')?.textContent+[...d.querySelectorAll('button')].map(x=>x.textContent).join(' '))};
  d.close();return r});
ok(tag+'5. Movement window: anatomical drawing with the chest in red, framed, animated, the slider moves it',win.vb&&win.red&&win.anim&&win.slider&&win.paused,JSON.stringify(win));
await p.setViewportSize({width:320,height:568});
const narrow=await E(async()=>{showMotion('lp','');const d=document.getElementById('movement');await new Promise(r=>setTimeout(r,150));const rect=d.querySelector('svg').getBoundingClientRect();const r={fit:rect.right<=innerWidth+1&&rect.left>=-1,wide:document.documentElement.scrollWidth<=innerWidth};d.close();return r});
ok(tag+'5. At 320 px the drawing fits and nothing overflows',narrow.fit&&narrow.wide,JSON.stringify(narrow));
ok(tag+'5. Watching movements changes nothing saved and starts nothing',await E(()=>!cur())&&await E(()=>localStorage.getItem('duofit'))===before);

// Deterministic clock for headless engines that do not deliver background frames.
await p.waitForSelector("#movement",{state:"detached"});
const playback=await E(()=>{
 const req=window.requestAnimationFrame,cancel=window.cancelAnimationFrame;
 const q=new Map();let seq=0;
 try{
  window.requestAnimationFrame=f=>{q.set(++seq,f);return seq};window.cancelAnimationFrame=k=>q.delete(k);
  showMotion('idp','');const d=document.querySelector('#movement'),btn=d.querySelectorAll('button')[1],s=d.querySelector('input');
  const idle=!q.size,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce)btn.click();
  const v=s.value;for(const [k,f] of [...q]){q.delete(k);f(performance.now()+80)}
  const moved=s.value!==v;btn.click();const paused=!q.size;btn.click();const resumed=q.size>0;
  btn.click();d.close();d.remove();return {idle,reduce,moved,paused,resumed}
 }finally{window.requestAnimationFrame=req;window.cancelAnimationFrame=cancel}
});
ok(tag+'7. Autoplay policy, frame advancement, pause and resume',playback.idle===playback.reduce&&playback.moved&&playback.paused&&playback.resumed,JSON.stringify(playback));
await p.emulateMedia({reducedMotion:'reduce'});
for(const theme of ['light','dark']){
 const audit=await E(theme=>{
 document.documentElement.dataset.theme=theme;const bad=[];
 for(const id of motionIds){showMotion(id,'');const d=document.querySelector('#movement'),s=d.querySelector('svg'),b=s.viewBox.baseVal;
 if(!/Lire|Play/.test(d.querySelectorAll('button')[1].textContent)||d.scrollWidth>d.clientWidth+1||!b.width||(!known(WU,id)&&!s.getAttribute('aria-label')))bad.push(id);
 d.close();d.remove()}return bad},theme);
 ok(tag+'7. 320px, reduced motion and labels: '+theme,!audit.length,audit.join(','))
}
await p.emulateMedia({reducedMotion:'no-preference'});
ok(tag+'7. Glutes remain present on both kickbacks, split squat and Smith hip thrust',await E(()=>['ckb','gkm','ssq','sht'].every(id=>[0,.25,.5,.75,1].every(u=>{const a=motionArt(id,u);return /<ellipse [^>]+fill="url\(#ma[23]\)"/.test(a)&&(id!=='sht'||a.includes('opacity=".23"'))}))));
// ===== 6 cost
const cost=await E(()=>{const t=performance.now();let n=0;for(const id of motionIds)for(let i=0;i<10;i++){motionArt(id,i/10);n++}return(performance.now()-t)/n});
ok(tag+`6. Drawing cost ${cost.toFixed(2)} ms per frame on average (budget 3 ms; a frame lasts 16 ms)`,cost<3,cost);
// ===== 8. Counter-review of #37 (Claude): stable sides, every drawn muscle visible, safe fallback
const flips=await E(()=>{const orig=maSide,bad=[];let log=[];window.maSide=function(a,b,r1,r2,side,t1,t2,depth,fill,z){log.push({a,side,z});return orig.apply(this,arguments)};
  try{for(const id of Object.keys(E)){const seq={};for(let i=0;i<=40;i++){log=[];motionArt(id,i/40);const n={};
      for(const c of log)if(['bi','tr','qu','ha','ca'].includes(c.z)){const k=c.z+(n[c.z]=(n[c.z]||0)+1);(seq[k]||=[]).push(c.side)}}
    for(const [k,a] of Object.entries(seq))if(a.some(v=>v!==a[0]))bad.push(id+':'+k)}}finally{window.maSide=orig}
  return bad});
ok(tag+'8. No muscle changes side during any movement (biceps, triceps, quads, hamstrings, calves, 41 phases × 84 exercises)',!flips.length,flips.join(' | '));
const hidden=await E(()=>{const host=document.createElement('div');host.style.cssText='position:fixed;left:0;top:0;width:600px;height:450px;z-index:2147483647;background:#111';document.body.appendChild(host);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('width','600');svg.setAttribute('height','450');host.appendChild(svg);const out=[];
  try{for(const id of Object.keys(E)){svg.removeAttribute('viewBox');svg.innerHTML=Array.from({length:9},(_,i)=>motionArt(id,i/8)).join('');const bb=svg.getBBox();svg.setAttribute('viewBox',[bb.x-6,bb.y-6,bb.width+12,bb.height+12].join(' '));
      const seen={},drawn={};for(let i=0;i<=8;i++){svg.innerHTML=motionArt(id,i/8);
        // probe points that are really inside the shape (isPointInFill), then ask what is on top there
        for(const el of svg.querySelectorAll('[data-z]')){const z=el.dataset.z;drawn[z]=1;if(seen[z])continue;const b=el.getBBox(),m=el.getScreenCTM();
          for(let gx=1;gx<8&&!seen[z];gx++)for(let gy=1;gy<8&&!seen[z];gy++){const pt=svg.createSVGPoint();pt.x=b.x+b.width*gx/8;pt.y=b.y+b.height*gy/8;
            if(!el.isPointInFill(pt))continue;const sp=pt.matrixTransform(m),hit=document.elementFromPoint(sp.x,sp.y);if(hit?.dataset?.z===z)seen[z]=1}}}
      // a muscle hidden by an arm or a machine must at least show through the X-ray layer
      for(const z of Object.keys(drawn))if(!seen[z]){let x=false;for(let i=0;i<=8&&!x;i++)x=motionArt(id,i/8).includes(`data-zx="${z}"`);if(!x)out.push(id+':'+z)}}}finally{host.remove()}
  return out});
ok(tag+'8. Every muscle drawn is visible at some point of its movement, directly or through the X-ray layer (adductors, obliques and the rest)',!hidden.length,hidden.join(' | '));
ok(tag+'8. Any drawing the anatomical layer cannot read falls back to the original animation, untouched',await E(()=>{const orig=motionPose;try{window.motionPose=(id,u)=>orig(id,u)+'<rect x="1" y="1" width="2" height="2"/>';return motionArt('idp',.5)===motionPose('idp',.5)}finally{window.motionPose=orig}}));
ok(tag+'8. X-ray layer: near-side muscles only, see-through for taps, markers back on top',await E(()=>{const a=motionArt('pd',.5),g=a.slice(a.indexOf('<g opacity=".5" pointer-events="none">'));return g.length>0&&/data-zx="pm"/.test(g)&&!MA_FARRED.slice(1).some(c=>g.includes(`fill="${c}"`))&&g.lastIndexOf('#ffd368')>g.indexOf('</g>')}));
ok(tag+'8. The muscle sides are read once per exercise (cached), not per frame',await E(()=>{MA_BEND.clear();motionArt('lpd',.3);const a=MA_BEND.get('lpd');motionArt('lpd',.7);return !!a&&MA_BEND.get('lpd')===a&&Object.keys(a).length>0}));
ok(tag+'No page error',!errs.length,errs.join(' | '));
await ctx.close()}
await b.close();server.close();console.log(`${R.length-fails}/${R.length} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});
