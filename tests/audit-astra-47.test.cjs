// Astra's audit of PR #47 (27/12, NO-GO on 091cec6): her four regression tests, as she wrote them (only the require path
// changes). Made-up data only. The journeys R1-R4 are in tests/sans-materiel.js §5.
const test=require('node:test'),assert=require('node:assert/strict');
const {harness}=require('./session-harness.cjs');
function H(){const h=harness({now:new Date(2026,11,27,10).getTime()});h.run(`go=()=>{};S.p='M';S.lg='fr';Object.assign(D().pf,{lvl:'adv',time:60,back:false,gear:[],no:[],var:'fix',split:'ulu'});D().logs=[];D().cur=null;D().draw={};`);return h}
test('R1: self-resisted curl budget includes 4 s up + 4 s down on both sides',()=>{const h=H();assert.equal(h.run(`setSeconds(['scu',2,8,12,45,2,0])`),192)});
test('R2: room add panel never offers pike push-ups to a beginner, including fixed selection',()=>{const h=H();h.run(`D().pf.lvl='beg';openHome(25);start(freePlan().wk,0);U.add=1;U.addg='sh'`);assert.equal(h.run(`addPanel().includes("addEx('pik')")`),false)});
test('R3: entering room mode does not initialize or change programme draws',()=>{const h=H();h.run(`openHome(25)`);assert.equal(h.run(`JSON.stringify(D().draw)`),'{}')});
test('R4: excluding floor push-ups uses another allowed push or explicitly marks full-body plan unavailable',()=>{const h=H();h.run(`D().pf.no=['pup'];openHome(25)`);assert.equal(h.run(`freePlan().unavailable||freePlan().ex.some(e=>['kpu','cpu','pik'].includes(e[0]))`),true)});
