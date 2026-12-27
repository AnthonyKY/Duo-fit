// Astra's audits of PR #47 (27/12): her four regression tests (NO-GO on 091cec6), then her two reproductions and her search over
// the exclusions (GO with two reservations on 9d89c0c), as she wrote them (only the require path changes, and the search ends
// with an assertion). Made-up data only. The journeys R1-R4 are in tests/sans-materiel.js §5.
const test=require('node:test'),assert=require('node:assert/strict');
const {harness}=require('./session-harness.cjs');
function H(){const h=harness({now:new Date(2026,11,27,10).getTime()});h.run(`go=()=>{};S.p='M';S.lg='fr';Object.assign(D().pf,{lvl:'adv',time:60,back:false,gear:[],no:[],var:'fix',split:'ulu'});D().logs=[];D().cur=null;D().draw={};`);return h}
test('R1: self-resisted curl budget includes 4 s up + 4 s down on both sides',()=>{const h=H();assert.equal(h.run(`setSeconds(['scu',2,8,12,45,2,0])`),192)});
test('R2: room add panel never offers pike push-ups to a beginner, including fixed selection',()=>{const h=H();h.run(`D().pf.lvl='beg';openHome(25);start(freePlan().wk,0);U.add=1;U.addg='sh'`);assert.equal(h.run(`addPanel().includes("addEx('pik')")`),false)});
test('R3: entering room mode does not initialize or change programme draws',()=>{const h=H();h.run(`openHome(25)`);assert.equal(h.run(`JSON.stringify(D().draw)`),'{}')});
test('R4: excluding floor push-ups uses another allowed push or explicitly marks full-body plan unavailable',()=>{const h=H();h.run(`D().pf.no=['pup'];openHome(25)`);assert.equal(h.run(`freePlan().unavailable||freePlan().ex.some(e=>['kpu','cpu','pik'].includes(e[0]))`),true)});
// ---- on 9d89c0c
test('R1 remaining: partial room workout respects selected 15 minutes',()=>{
 const h=harness();h.run(`go=()=>{};S.p='M';Object.assign(D().pf,{lvl:'beg',time:60,back:false,gear:[],no:['pup','kpu','elb','prn'],var:'fix',split:'ulu'});D().logs=[];D().cur=null;D().draw={};openHome(15);hmSet('v',1);`);
 const r=JSON.parse(h.run(`JSON.stringify({dur:freePlan().dur,seconds:freePlan().timing.total,budget:freePlan().budget,rows:U.free.rows})`));assert.ok(r.seconds<=r.budget*60,JSON.stringify(r));
});
test('R5: room add estimate equals the added remaining duration',()=>{
 const h=harness();h.run(`go=()=>{};S.p='M';Object.assign(D().pf,{lvl:'adv',time:60,back:false,gear:[],no:[],var:'fix',split:'ulu'});D().logs=[];D().cur=null;D().draw={};openHome(15);start(freePlan().wk,0);`);
 const r=JSON.parse(h.run(`JSON.stringify((()=>{const before=remainingParts().total,shown=addTime('scu');addEx('scu');return {shown,actual:remainingParts().total-before}})())`));
 assert.equal(r.shown,r.actual,JSON.stringify(r));
});
// v2026-12-27b: her nine exercises written out (her code read the first three families, which now hold 18 exercises)
test('Astra, search: 12,288 exclusions — allowed exercises, no duplicate, families covered, time chosen never exceeded',()=>{
 const h=harness();h.run(`go=()=>{};D().logs=[];D().cur=null;D().draw={};`);
 const r=JSON.parse(h.run(`JSON.stringify((()=>{const bad=[];let n=0;const core=['pup','cpu','kpu','pik','tsq','sls','wst','elb','prn'];for(const p of ['M','F'])for(const lvl of ['beg','adv'])for(let mask=0;mask<2**core.length;mask++){S.p=p;Object.assign(D().pf,{lvl,time:60,back:false,gear:[],no:core.filter((x,i)=>mask&(1<<i)),var:'fix',split:'ulu'});for(const min of HM_MIN)for(const v of [0,1]){openHome(min);hmSet('v',v);const f=freePlan(),rows=U.free.rows,ids=rows.map(x=>x.id);n++;if(ids.some(id=>!hmOk(id))||new Set(ids).size!==ids.length||f.dur>min||hmMiss(rows).some(k=>HM_FAM[k].some(hmOk)))bad.push({p,lvl,mask,min,v,ids,dur:f.dur});U.free=null;}}return {n,bad,fail:bad.length}})())`));
 assert.equal(r.n,12288);assert.equal(r.fail,0,JSON.stringify(r.bad.slice(0,5)));
});
