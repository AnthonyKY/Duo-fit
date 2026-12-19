const test=require('node:test');
const assert=require('node:assert/strict');
const {harness}=require('./session-harness.cjs');
const NOW=Date.UTC(2026,11,14,12);
function make(){const h=harness({now:NOW});h.run(`
  S.p='M';Object.assign(D().pf,{lvl:'adv',time:60,goal:'gain',back:true,var:'fix',split:'ulu',erm:true,
    no:['mlr','bsq','ms'],gear:['M','DB','C','SM','BB','EZ','KB'],pri:'arms+chest',priAt:Date.now()-30*864e5});
  D().sub={L0:'lp',L1:'llc'};D().rq={hmc:{w:16,r:12},fdp:{w:40,r:10}};start('V',0);
  var ci=cur().pl.findIndex(e=>e[0]==='fpl');
  for(const [k,a] of Object.entries(cur().ex))a.forEach(s=>{s.ok=+k<ci?1:0;s.w=20;s.r=12;s.touchedR=true;s.touchedW=true});
  for(let k=0;k<2;k++){cur().ex[ci][k].ok=1;cur().ex[ci+1][k].ok=1}U.gi=ci;go();
`);return h;}

test('original unequal-pair reproduction: automatic, manual and displayed rests agree',()=>{
  const h=make();h.run('done(ci,2)');assert.equal(h.run('cur().rest.totalMs'),60000);
  assert.match(h.el('v').innerHTML,/onclick="manualRest\(5\)">Repos 60 s/);
  h.run('manualRest(ci)');assert.equal(h.run('cur().rest.totalMs'),60000);
  h.run('cur().ex[ci+1][1].ok=0;setGuided(false);manualRest(ci)');
  assert.equal(h.run('cur().rest.totalMs'),15000);
  assert.match(h.el('v').innerHTML,/onclick="manualRest\(5\)">Repos 15 s/);
});

test('original remaining-time reproduction, active rest, pause and saved-session reload',()=>{
  const h=make(),before=h.run('JSON.stringify(cur().pl)');
  assert.equal(h.run('remMin()*60'),480);
  assert.equal(h.run('remainingEstimate().minutes'),8);
  assert.equal(h.run('JSON.stringify(cur().pl)'),before);
  h.run('manualRest(ci)');assert.equal(h.run('remMin()*60'),540);
  h.run('toggleSessionClock()');h.tick(30000);
  assert.equal(h.run('remMin()*60'),540);
  const saved=h.state(),r=harness({raw:saved,now:NOW+30000});
  assert.equal(r.run('remMin()*60'),540);
  assert.equal(r.run('cur().rest.totalMs'),60000);
  assert.equal(r.run('JSON.stringify(cur().pl)'),before);
  r.run('toggleSessionClock()');r.tick(10000);
  assert.equal(r.run('remMin()*60'),530);
});

test('remaining budget follows the actual round order in 192 partial equal/unequal pairs',()=>{
  const h=make();let checked=0;
  for(const [na,nb] of [[4,2],[2,4],[3,3]])for(let mask=0;mask<2**(na+nb);mask++){
    const a=Array.from({length:na},(_,i)=>!!(mask&(1<<i)));
    const b=Array.from({length:nb},(_,i)=>!!(mask&(1<<(na+i))));
    // Independent chronological model: A then B in each original round; completed sets are skipped.
    const pending=[];
    for(let i=0;i<Math.max(na,nb);i++){
      if(i<na&&!a[i])pending.push('A');
      if(i<nb&&!b[i])pending.push('B');
    }
    let expected=0;
    pending.forEach((side,i)=>{expected+=45+(side==='B'?90:pending.slice(i+1).includes('B')?15:60)});
    h.run(`cur().pl=[['fpl',${na},12,15,15,1,2.5,0,1,60],['lpn',${nb},12,15,90,1,2.5,1,2]];
      cur().ex={0:${JSON.stringify(a)}.map(ok=>({ok,w:20,r:12})),1:${JSON.stringify(b)}.map(ok=>({ok,w:20,r:12}))};
      cur().wd=null;cur().cm=0;delete cur().rest;U.gi=0;`);
    const before=h.run('JSON.stringify(cur())');
    assert.equal(h.run('remainingParts().total'),expected,JSON.stringify({na,nb,mask}));
    assert.equal(h.run('JSON.stringify(cur())'),before);
    checked++;
  }
  assert.equal(checked,192);
});

test('two completed partners cannot accidentally join the surviving members of different pairs',()=>{
  const h=make();h.run(`cur().pl=[['fpl',2,12,15,15,1,2.5,0,1,60],['lpn',2,12,15,90,1,2.5,1,2],
    ['rpd',2,12,15,15,1,2.5,2,1,60],['hmc',2,12,15,90,1,2.5,3,2]];
    cur().ex=Object.fromEntries(cur().pl.map((e,i)=>[i,[{ok:i===1||i===2},{ok:i===1||i===2}]]));`);
  assert.equal(h.run('remainingParts().total'),480); // solo A: 210, solo D: 270
});

test('pace adjustment uses the same residual work and full rests',()=>{
  const h=make();h.run(`var key=xkey(0);cur().xt={[key]:{ms:xPlan(key)*1000*1.5,at:null}};cur().xr=null;`);
  // 480 s remaining, of which 330 s work/rest and 150 s station changes.
  assert.equal(h.run('remainingEstimate().minutes'),11);
  assert.equal(h.run('remainingEstimate().timed'),true);
});

test('trimming or deleting a partner immediately restores manual and estimated solo rests',()=>{
  const h=make();h.run('cur().ex[ci+1]=[];cur().pl[ci+1][1]=0;manualRest(ci)');
  assert.equal(h.run('cur().rest.totalMs'),60000);
  assert.equal(h.run('remainingParts().total'),480);
  h.run(`const c=cur(),sets=c.pl.map((_,i)=>c.ex[i]);c.pl.splice(ci+1,1);sets.splice(ci+1,1);
    c.ex=Object.fromEntries(sets.entries());fixPairs(c.pl);manualRest(ci)`);
  assert.equal(h.run('cur().rest.totalMs'),60000);
  assert.equal(h.run('remainingParts().total'),480);
});
