// Astra's audit of PR #48 (27/12, NO-GO on 8f987ac): her four tests, as she wrote them (only the way v2026-12-27a is loaded
// changes). Made-up data only. The journeys B1-B4 are in tests/chambre-variantes.js §5, 7 and 8.
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
const {harness}=require('./session-harness.cjs');
// v2026-12-27a (81854a2), read from git into a folder of its own
const old=fs.mkdtempSync(path.join(os.tmpdir(),'duofit-27a-'));fs.mkdirSync(path.join(old,'tests'));
fs.writeFileSync(path.join(old,'index.html'),execFileSync('git',['show','81854a2:index.html'],{cwd:path.join(__dirname,'..'),maxBuffer:64<<20}));
fs.copyFileSync(path.join(__dirname,'session-harness.cjs'),path.join(old,'tests','session-harness.cjs'));
const {harness:oldHarness}=require(path.join(old,'tests','session-harness.cjs'));
const now=new Date(2026,11,23,12).getTime();
function H(){const h=harness({now});h.run(`go=()=>{};S.p='M';S.lg='fr';Object.assign(D().pf,{lvl:'int',time:60,back:false,gear:[],hmg:['c','s'],no:[],var:'fix',split:'ulu',flex:1});D().logs=[];D().cur=null;D().draw={};D().wf={'2026-12-21':3};`);return h}
function J(h,s){return JSON.parse(h.run(`JSON.stringify(${s})`))}
test('B1: two counted upper workouts identify two distinct covered planned workouts',()=>{
 const h=H(),r=J(h,`(()=>{const ex={pup:[{w:0,r:10}],elb:[{w:0,r:10}]};D().logs=[2,1].map(n=>({date:Date.now()-n*864e5,wk:'A',free:1,hm:3,hc:1,ex}));return {covered:[...coverW(wkPlan().tpl,D().logs)],labels:D().logs.map(l=>hmCovers(l))}})()`);
 assert.equal(new Set(r.labels).size,r.covered.length,JSON.stringify(r));
});
test('B2: old-exercise-only upper room workout survives 27b -> 27a -> 27b without changing week accounting',()=>{
 const a=H();a.run(`D().logs=[{date:Date.now(),wk:'A',free:1,hm:3,ex:{pup:[{w:0,r:10}],elb:[{w:0,r:10}]},dur:20,pr:[],note:'',tg:{}}];save()`);
 const before=J(a,`({hm:D().logs[0].hm,done:wkPlan().done.length})`);
 const old=oldHarness({now,raw:a.state()});old.run(`D().pf.age=31;save()`);
 const back=harness({now,raw:old.state()}),after=J(back,`({hm:D().logs[0].hm,done:wkPlan().done.length})`);
 assert.deepEqual(after,before);
});
test('B3: externally loaded backpack row follows back adaptation on start and mid-session',()=>{
 const h=H(),r=J(h,`(()=>{D().logs=[{date:Date.now()-864e5,wk:'A',free:1,hm:3,ex:{bpr:[{w:12,r:10},{w:12,r:10}]},nx:{bpr:{w:12,r:11,k:'keep',n:2,lo:8,hi:15}}}];const e=['bpr',2,8,15,45,1,1];const one=startW('bpr',e,'A',1),two=startW('bpr',e,'A',2);openHome(25);U.free.rows=[{id:'bpr',n:2}];start(freePlan().wk,0);const before=cur().ex[0][0].w;applyBack(1);return {one,two,before,after:cur().ex[0][0].w,expected1:easier('bpr',12,.9),expected2:easier('bpr',12,.8)}})()`);
 assert.deepEqual([r.one,r.two,r.after],[r.expected1,r.expected2,r.expected1],JSON.stringify(r));
});
test('B4: partially completed four-set workout does not automatically advance the variant',()=>{
 const h=H(),r=J(h,`(()=>{const ex={pup:[{w:0,r:20},{w:0,r:20}]};D().logs=[{date:Date.now()-864e5,wk:'A',free:1,hm:1,ex,tg:{pup:[4,8,20,1]},nx:{pup:{w:0,r:20,k:'partial',n:4,lo:8,hi:20}}}];return {rung:hmRung('pup',0),next:nextOf('pup',ex.pup,['pup',4,8,20,45,1,0],0).k}})()`);
 assert.equal(r.rung,'pup',JSON.stringify(r));
});
// ---- her second audit (NO-GO on 279cc55): C1 and C2, as she wrote them, in a block of their own (same helper names)
{
function H(lvl='adv'){const h=harness({now:new Date(2026,11,27,10).getTime()});h.run(`go=()=>{};S.p='M';S.lg='fr';Object.assign(D().pf,{lvl:'${lvl}',time:60,back:false,gear:[],hmg:['s'],no:[],var:'fix',split:'ulu'});D().logs=[];D().cur=null;D().draw={};`);return h}
test('C1: invalid maximum must not silently restore an unrestricted 13 kg prescription',()=>{const h=H();const r=JSON.parse(h.run(`JSON.stringify((()=>{D().logs=[{date:Date.now()-864e5,wk:'A',free:1,hm:3,ex:{bpr:[{w:12,r:15},{w:12,r:15}]},tg:{bpr:[2,8,15,1]},nx:{bpr:{w:13,r:8,k:'up',n:2,lo:8,hi:15}}}];openHome(25);U.free.rows=[{id:'bpr',n:2}];hmKg('4');hmKg('4 kg');begin(freePlan().wk);return{cap:U.free?.hm?.kg??cur()?.cq?.bpr??null,started:!!cur(),w:cur()?.ex[0][0].w}})())`));assert.ok(!r.started||r.w<=4,JSON.stringify(r))});
test('C2: bag slow-descent instruction must be reflected in the time budget',()=>{const h=H('beg');const r=JSON.parse(h.run(`JSON.stringify((()=>{openHome(25);hmSet('v',2);hmKg('4');const p=freePlan();const delta=p.ex.filter(e=>BAG.has(e[0])&&sug(e[0],e,p.wk).t.includes('descente en 5 s')).reduce((n,e)=>n+e[1]*e[3]*(BOTH_SIDES.has(e[0])?2:1),0);return {total:p.timing.total,lower:p.timing.total+delta,budget:p.budget*60}})())`));assert.ok(r.lower<=r.budget,JSON.stringify(r))});
}
