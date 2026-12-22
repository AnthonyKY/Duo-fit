// Astra's counter-audit of 22/12 (NO-GO on ef70b8c): her regression tests, kept as she wrote them (only the require path
// changes), plus function-level checks added with the fixes. Synthetic data only. PR #45 part: B1-B5, C2, C4
// (B6-B8, C1, C3: tests/audit-astra-46.test.cjs). Run: node --test tests/audit-astra-45.test.cjs
process.env.TZ='Europe/Paris';
const test=require('node:test'),assert=require('node:assert/strict');
const {harness}=require('./session-harness.cjs');
function H(now=new Date(2026,11,21,10).getTime()){
 const h=harness({now});h.run(`go=()=>{}; S.p='M';S.lg='fr';Object.assign(D().pf,{lvl:'adv',time:60,back:false,gear:['M','DB','C','BB','EZ','SM','KB'],no:[]});D().logs=[];D().cur=null;
 D().gyms=[{id:'g1',n:'Maison'},{id:'g2',n:'Hôtel'}];D().gym='g2';D().gq={g2:{db:15}};
 var e=['idp',3,8,12,120,2,2];var lg=(days,w,cp)=>({pr:[],date:Date.now()-days*864e5,wk:'A',dur:40,ex:{idp:[{w,r:10},{w,r:10},{w,r:10}]},note:'',sets:3,vol:30*w,tg:{idp:[3,8,12,2]},...(cp?{cp:{idp:cp}}:{})});`);return h;
}
function accept(h){h.el('action-accept').onclick()}
test('B1: a history correction above its old cap must remain a valid reference',()=>{
 const h=H();h.run(`D().logs=[lg(5,15,15)];U.ed=0;document.querySelector=s=>({value:s.includes('data-k="w"')?'24':'10'});`);
 h.el('edd').value='2026-12-16';h.el('edn').value='synthetic correction';h.run(`sved();D().gym='g1'`);
 assert.equal(h.run(`last('idp',0,'A')?.ex.idp[0].w`),24);
});
test('B2: per-set rep placeholders agree with the capped-load instruction',()=>{
 const h=H();h.run(`D().logs=[lg(40,24)]`);
 assert.equal(h.run(`tgr('idp',e,0,'A')`),h.run(`sug('idp',e,'A').r`));
});
test('B3: editing a gym limit after the sets must not erase the session cap',()=>{
 const h=H();h.run(`D().logs=[lg(5,24)];openFree();U.free.rows=[];freeAdd('idp');start(freePlan().wk,0);cur().ex[0].forEach(s=>{s.w=15;s.r=12;s.ok=1;s.touchedR=true});gqNum('g2','db','30');fin()`);accept(h);
 assert.equal(h.run(`D().logs.at(-1).cp?.idp`),15);
});
test('B4a: a run placed after lifting must not move to the first running card',()=>{
 const h=H();h.run(`openFree();U.free.rows=[{cd:'ro',min:10},{id:'idp',n:2},{cd:'rt',min:20}];start(freePlan().wk,0)`);
 assert.equal(h.run(`caCard(true).includes('Course sur tapis')`),false);
});
test('B4b: repeating a run-first custom workout preserves that order',()=>{
 const h=H();h.run(`openFree();U.free.rows=[];freeAddCa('ro');freeAdd('idp');start(freePlan().wk,0);caOk(0);cur().ex[0].forEach(s=>{s.w=10;s.r=10;s.ok=1;s.touchedR=true});fin()`);accept(h);
 h.run(`openFree();repeatFree()`);assert.equal(h.run(`U.free.rows[0].cd`),'ro');
});
test('B5: capped sessions are excluded even when there are no other sessions',()=>{
 const h=H();h.run(`D().logs=[lg(10,15,15),lg(5,15,15)];U.per=0;U.ex='idp';var captured=[];lc=p=>{captured.push(p);return 'chart'};prg()`);
 assert.equal(h.run(`captured[0]?.length||0`),0);
});
test('C2: using the heaviest dumbbell for a hard in-range session alone does not set cp',()=>{
 const h=H();h.run(`D().logs=[lg(5,12)];openFree();U.free.rows=[];freeAdd('idp');start(freePlan().wk,0);cur().ex[0].forEach(s=>{s.w=15;s.r=8;s.ok=1;s.touchedR=true});fin()`);accept(h);
 assert.equal(h.run(`D().logs.at(-1).cp?.idp`),undefined);
});
test('C4: per-gym changes do not change the other gym equipment',()=>{
 const h=H();h.run(`D().gq={g2:{gear:['DB'],no:['idp'],db:15}}`);
 assert.equal(h.run(`eligible('idp','idp')`),false);h.run(`D().gym='g1'`);assert.equal(h.run(`eligible('idp','idp')`),true);
});
// ---- added with the fixes (22/12)
// B1: a note-only edit keeps the mark; corrected reps are judged with that day's context (rule B goes, rule A stays); an
// exercise removed takes its mark and context; a stale mark from an older version follows the sets at load
const edit=(h,f)=>h.run(`U.ed=D().logs.length-1;document.querySelector=s=>{const m=s.match(/data-e="(\\w+)"\\]\\[data-j="(\\d+)"\\]\\[data-k="(\\w)"/);const l=D().logs[U.ed],x=l.ex[m[1]][+m[2]];return{value:String((${f})(m[1],+m[2],m[3],x))}};`);
const hotel=(h,w,r)=>{h.run(`openFree();U.free.rows=[];freeAdd('idp');start(freePlan().wk,0);cur().ex[0].forEach(s=>{s.w=${w};s.r=${r};s.ok=1;s.touchedR=true});fin()`);accept(h)};
test('B1+: note-only edit keeps the mark; reps corrected — rule B goes, rule A stays; removed exercise; load reconciliation',()=>{
 let h=H();h.run(`D().logs=[lg(20,24)]`);hotel(h,15,10);assert.equal(h.run(`D().logs.at(-1).cp?.idp`),15);
 edit(h,`(id,j,k,x)=>k==='w'?x.w:x.r`);h.el('edd').value='2026-12-21';h.el('edn').value='note only';h.run(`sved()`);assert.equal(h.run(`D().logs.at(-1).cp?.idp`),15);
 edit(h,`(id,j,k,x)=>k==='w'?x.w:8`);h.el('edd').value='2026-12-21';h.run(`sved()`);assert.equal(h.run(`D().logs.at(-1).cp?.idp`),15); // rule A: 26 kg was due
 edit(h,`(id,j,k,x)=>k==='w'?x.w:''`);h.el('edd').value='2026-12-21';h.run(`sved()`);accept(h);assert.equal(h.run(`JSON.stringify([D().logs.length,D().logs.at(-1).cp??null,D().logs.at(-1).cpc??null])`),'[1,null,null]'); // only idp: the workout goes
 h=H();h.run(`D().logs=[lg(20,12,0)];D().logs[0].ex.idp.forEach(s=>s.r=8)`);hotel(h,15,16);assert.equal(h.run(`D().logs.at(-1).cp?.idp`),15); // rule B
 edit(h,`(id,j,k,x)=>k==='w'?x.w:10`);h.el('edd').value='2026-12-21';h.run(`sved()`);assert.equal(h.run(`D().logs.at(-1).cp?.idp`),undefined);
 h=H();h.run(`var l=lg(1,24,15);l.ex.idp.forEach(s=>s.w=24);D().logs=[l];save();var raw=JSON.parse(localStorage.getItem('duofit'));raw.d.M.logs[0].cp={idp:15};localStorage.setItem('duofit',JSON.stringify(raw))`);
 assert.equal(h.run(`JSON.stringify(readState(localStorage.getItem('duofit')).d.M.logs[0].cp??null)`),'null');
});
// B3: the cap snapshot survives a reload (validated on load) and a gym deletion
test('B3+: gym deleted before finishing keeps the session cap; a cap added mid-session is not applied',()=>{
 let h=H();h.run(`D().logs=[lg(5,24)];openFree();U.free.rows=[];freeAdd('idp');start(freePlan().wk,0);cur().ex[0].forEach(s=>{s.w=15;s.r=12;s.ok=1;s.touchedR=true});gymDel('g2');fin()`);accept(h);
 assert.equal(h.run(`D().logs.at(-1).cp?.idp`),15);
 h=H();h.run(`D().gq={};D().logs=[lg(5,24)];openFree();U.free.rows=[];freeAdd('idp');start(freePlan().wk,0);cur().ex[0].forEach(s=>{s.w=15;s.r=12;s.ok=1;s.touchedR=true});D().gq={g2:{db:15}};fin()`);accept(h);
 assert.equal(h.run(`D().logs.at(-1).cp?.idp`),undefined);
});
