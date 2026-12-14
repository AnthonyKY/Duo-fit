const test=require("node:test");
const assert=require("node:assert/strict");
const {harness:loadApp}=require("./session-harness.cjs");
// These progression fixtures refer to the original exercises in a fixed order.
function harness(options){
  const h=loadApp(options);
  h.run("for(const p of ['M','F']){S.d[p].pf.var='fix';S.d[p].pf.noOverhead=false}");
  return h;
}
function accept(h){h.el("action-accept").onclick()}
function setup(h){h.run("start('A');setv(0,0,'w','22,5');setv(0,0,'r','10')")}

test("all profile, language and navigation combinations render and carry correct totals",()=>{
  const h=harness();
  for(const p of ["M","F"])for(const lang of ["fr","en"])for(const tab of ["today","plan","lib","prg","hist","set"]){
    h.run(`switchProfile('${p}');S.lg='${lang}';navigate('${tab}')`);
    assert.match(h.el("v").innerHTML,/<h1>/);assert.doesNotMatch(h.el("v").innerHTML,/undefined|NaN|\(k,p\)=>/);
  }
});
test("exact decimal load, pre-filled weight, unchecked entries, double save and retained precision",()=>{
  const h=harness();setup(h);h.run("done(0,0);setv(0,1,'r','8')");
  h.tick(13700);h.run("fin()");assert.match(h.el("action-detail").textContent,/405 kg/);
  accept(h);accept(h);assert.equal(h.state().d.M.logs.length,1);
  const log=h.state().d.M.logs[0];assert.deepEqual([log.durSec,log.vol,log.sets],[13,405,2]);
  assert.equal(h.run("cur()"),null);assert.equal(h.el("tm").hidden,true);
  const back=harness({shared:h.shared});back.run("navigate('hist')");assert.match(back.el("v").innerHTML,/00:13/);
});
test("pause, manual rest, restart, expiration, and independence of each profile",()=>{
  const h=harness();h.run("start('A');manualRest(0)");h.tick(4700);h.run("toggleSessionClock()");h.tick(600000);
  assert.equal(h.run("elapsedSeconds(cur())"),4);assert.equal(h.run("restRemaining(cur().rest)"),115300);
  const b=harness({shared:h.shared,now:Date.UTC(2026,10,13,12)+604700});
  assert.equal(b.run("elapsedSeconds(cur())"),4);b.run("toggleSessionClock()");b.tick(2000);assert.equal(b.run("elapsedSeconds(cur())"),6);
  b.run("restControl('toggle');switchProfile('F');start('A');manualRest(0)");b.tick(5000);b.run("switchProfile('M')");
  assert.equal(b.run("cur().rest.end"),null);assert.equal(b.run("cur().rest.remainingMs"),113300);
  b.run("restControl('reset');restControl('toggle')");b.tick(125000);assert.equal(b.run("cur().rest.remainingMs"),0);
  b.run("abandon()");accept(b);assert.equal(b.state().d.M.cur,null);assert.ok(b.state().d.F.cur);assert.equal(b.el("tm").hidden,true);
});
test("dismiss/accept discard, all-empty session, invalid draft and cardio-only",()=>{
  const h=harness();setup(h);h.run("abandon();closeAction()");assert.ok(h.state().d.M.cur);
  h.run("abandon()");accept(h);assert.equal(h.state().d.M.logs.length,0);
  h.run("start('A');fin()");assert.match(h.el("action-detail").textContent,/uniquement/);accept(h);
  assert.equal(h.state().d.M.logs[0].sets,0);
  h.run("switchProfile('F');start('C');cur().cmv='-2';cur().cmTouched=true;fin()");assert.equal(h.el("action-dialog").open,false);
  h.run("cur().cmv='12';fin()");accept(h);assert.equal(h.state().d.F.logs[0].cardio,12);
  h.run("switchProfile('M');start('C');setv(0,0,'r','2.5');fin()");assert.equal(h.el("action-dialog").open,false);assert.ok(h.state().d.M.cur);
});
test("unchecked set remains excluded, suggested placeholders do not create extra rows",()=>{
  const h=harness();setup(h);h.run("done(0,0);done(0,0);fin()");
  assert.match(h.el("action-detail").textContent,/uniquement/);accept(h);
  assert.equal(h.state().d.M.logs[0].sets,0);
});
test("old logs and an old in-progress workout load without losing weights, notes or duration",()=>{
  const previous={logs:[{date:Date.UTC(2026,9,22,12),wk:"A",dur:52,ex:{ms:[{w:30,r:9}]},note:"Ancienne séance"}],sched:{1:"A"},bw:[78,79],sub:{},
    cur:{wk:"A",start:Date.UTC(2026,10,13,11,55),note:"Brouillon",ex:{}}};
  const h0=harness();const plan=JSON.parse(h0.run("JSON.stringify(P.M.A.ex)"));
  plan.forEach((e,i)=>previous.cur.ex[i]=Array.from({length:e[1]},()=>({w:"",r:"",ok:0})));
  previous.cur.ex[0][0]={w:31,r:8,ok:1};
  const h=harness({raw:{p:"M",lg:"fr",d:{M:previous,F:{logs:[],hd:[],sub:{},sched:{}}}}});
  h.run("navigate('hist')");assert.match(h.el("v").innerHTML,/52 min/);assert.match(h.el("v").innerHTML,/Ancienne séance/);
  h.run("navigate('today');fin()");accept(h);const p=h.state().d.M;assert.equal(p.logs.length,2);assert.deepEqual(p.logs.map(l=>l.vol),[270,248]);
  assert.equal(p.logs[1].durSec,300);assert.equal(p.hd.length,2);
});
test("deletion and imports are reversible until confirmed; invalid input cannot overwrite good data",()=>{
  const h=harness();setup(h);h.run("fin()");accept(h);const before=h.shared.get("duofit");
  h.run("deleteLog(0);closeAction()");assert.equal(h.shared.get("duofit"),before);
  h.el("jx").value='{"d":{"F":{},"M":{"logs":"wrong"}}}';h.run("restoreBackup()");assert.equal(h.shared.get("duofit"),before);
  h.run("deleteLog(0)");accept(h);assert.equal(h.state().d.M.logs.length,0);
  h.el("jx").value=before;h.run("restoreBackup()");accept(h);assert.equal(h.state().d.M.logs[0].vol,225);
});
test("out-of-space preserves draft and prevents phantom history",()=>{
  const h=harness();setup(h);h.fail(true);h.run("fin()");accept(h);
  assert.ok(h.run("cur()"));assert.equal(h.run("D().logs.length"),0);assert.equal(h.el("storage-warning").hidden,false);
  h.fail(false);h.run("fin()");accept(h);assert.equal(h.state().d.M.logs.length,1);
});
test("a stale tab cannot undo a finish, resurrect a discarded draft, or duplicate a log",()=>{
  const a=harness();setup(a);const b=harness({shared:a.shared});
  a.run("fin()");accept(a);b.run("fin()");accept(b);
  assert.equal(b.state().d.M.logs.length,1);assert.equal(b.run("cur()"),null);
  a.run("start('C')");const c=harness({shared:a.shared});a.run("abandon()");accept(a);
  c.run("setv(0,0,'w','50')");assert.equal(c.run("cur()"),null);assert.equal(a.state().d.M.logs.length,1);
});
test("daily tracking validates dates, decimal CSV and duplicates, keeping existing values",()=>{
  const h=harness();h.el("hc").value="date;poids;pas;fc;sommeil\n2026-11-10;80,2;3000;52;7,5";h.run("impH()");
  assert.deepEqual(h.state().d.M.hd,[{d:"2026-11-10",w:80.2,st:3000,hr:52,sl:7.5}]);
  h.el("hc").value="2026-11-10,,4500,,";h.run("impH()");assert.equal(h.state().d.M.hd[0].st,4500);
  for(const line of ["2026-02-30,9,9,9,9","2026-11-11,bad,,,","2026-11-14,80,,,"]){
    h.el("hc").value=line;h.run("impH()");assert.equal(h.state().d.M.hd.length,1);
  }
});
test("bodyweight, checked cardio, swapped exercises and time formatting",()=>{
  const h=harness();h.run("S.d.F.pf.var='fix';switchProfile('F');start('C');setv(4,0,'r','32');done(4,0);cdo();fin()");accept(h);
  const log=h.state().d.F.logs[0];assert.deepEqual(log.ex.pl,[{w:0,r:32}]);assert.ok(log.cardio>0);
  h.run("navigate('today');start('C');swap(0);setv(0,0,'r','8');done(0,0);fin()");accept(h);
  assert.ok(h.state().d.F.logs[1].ex.gb);assert.equal(h.run("timeText(3605)"),"1:00:05");
});
test("a partial entry is never silently discarded and a pre-entered next weight survives checking a set",()=>{
  const h=harness();setup(h);h.run("setv(0,1,'w','27,5');done(0,0);fin()");
  assert.equal(h.el("action-dialog").open,false);assert.match(h.el("notice").textContent,/sans répétitions/);
  h.run("setv(0,1,'r','8');fin()");accept(h);
  const log=h.state().d.M.logs[0];assert.deepEqual(log.ex.ms,[{w:22.5,r:10},{w:27.5,r:8}]);
});
test("history edits validate before mutation, recalculate totals, retain notes and cancel last-set removal",()=>{
  const h=harness();setup(h);h.run("fin()");accept(h);h.run("navigate('hist');U.ed=0;go()");
  const fields={r:"-2",w:"30"};
  h.run("document.querySelector=selector=>document.getElementById(selector.endsWith('[data-k=\"w\"]')?'test-w':'test-r')");
  h.el("test-w").value=fields.w;h.el("test-r").value=fields.r;h.el("edd").value="2026-11-12";h.el("edn").value="Test & <A>";
  const before=h.shared.get("duofit");
  h.run("sved()");assert.equal(h.shared.get("duofit"),before);
  h.el("test-r").value="9";h.run("sved()");assert.equal(h.state().d.M.logs[0].vol,270);assert.match(h.el("v").innerHTML,/Test &amp; &lt;A&gt;/);
  h.run("U.ed=0;go()");h.el("test-r").value="";h.run("sved();closeAction()");assert.equal(h.state().d.M.logs.length,1);
});
test("suspended or locked for longer than the rest interval, session timer catches up on return",()=>{
  const h=harness();h.run("start('B');manualRest(0)");h.tick(3300000);
  assert.equal(h.el("session-clock").textContent,"55:00");assert.equal(h.run("cur().rest.remainingMs"),0);
  const b=harness({shared:h.shared,now:Date.UTC(2026,10,13,12,56)});assert.equal(b.el("session-clock").textContent,"56:00");
});

for(const field of ['cur().cm','cur().wd.m','D().logs[0].plan']){
  test('reject markup in imported '+field,()=>{
    const h=harness();
    h.run("start('A',0);D().logs.push({date:Date.now(),wk:'A',ex:{},clock:10})");
    h.run(field+"='<img data-test>'");
    assert.throws(()=>h.run("readState(JSON.stringify(S))"));
  });
}
test('outside workout editor cannot overwrite the other profile',()=>{
  const h=harness();
  h.run("S.d.F.logs.push({wk:'A',date:Date.now(),ex:{},note:'original',vol:0,sets:0});offOpen('A');offSave();offEdit(0);switchProfile('F');offSave()");
  assert.equal(h.run("D().logs[0].note"),'original');
});
test('mixed assisted and ordinary sets keep their tonnage across reload',()=>{
  const h=harness();
  assert.equal(h.run("D().mach={m1:{ex:'ms',n:'Demo',as:1}};D().logs.push({wk:'A',date:Date.now(),ex:{ms:[{w:10,r:5},{w:20,r:5}]},ms:{ms:['','m1']},mc:{ms:'m1'}});readState(JSON.stringify(S)).d.M.logs[0].vol"),50);
});

test('weekly direct sets stay within the current profile and calendar week',()=>{
  const h=harness();
  const view=h.run(`D().logs.push({date:Date.now(),wk:'B',ex:{idc:[{w:12,r:8},{w:12,r:8}]}},
    {date:wk(Date.now())-1,wk:'B',ex:{idc:[{w:10,r:8}]}});
    weeklyFocus()`);
  assert.match(view,/Biceps · 2 \/ /);
  h.run("switchProfile('F')");
  const her=h.run('weeklyFocus()');
  assert.match(her,/Fessiers · 0 \/ /);assert.match(her,/Jambes · 0 \/ /);assert.doesNotMatch(her,/Biceps/);
});
test('remaining estimate uses only completed timed blocks',()=>{
  const h=harness();
  h.run("start('B',0);const key=xkey(0);cur().xt[key]={ms:xPlan(key)*1300,at:null}");
  assert.equal(h.run('remainingEstimate().timed'),false);
  h.run("for(const i of xIdx(key))for(const s of cur().ex[i])s.ok=1");
  assert.equal(h.run('remainingEstimate().timed'),true);
  assert.ok(h.run('remainingEstimate().minutes>=Math.ceil(remMin())'));
});
test('a body reading id carrying markup is renamed on import, the reading kept',()=>{
  const h=harness();
  const out=h.run(`D().body=[{id:'"><img data-test>',d:'2026-11-03',when:'fast',weight:82},{id:"x';alert(1);'",d:'2026-11-04',when:'fast',weight:81.5},{id:'b1k2',d:'2026-11-05',when:'fast',weight:81}];
    JSON.stringify(readState(JSON.stringify(S)).d.M.body.map(b=>b.id+'|'+b.weight))`);
  assert.equal(out,JSON.stringify(['b-2026-11-03-0|82','b-2026-11-04-1|81.5','b1k2|81']));
});
test('a superset panel or a pre-workout choice left open does not follow to the other profile',()=>{
  const h=harness();
  h.run("start('A',0);U.ss=1;U.prex=1;U.pa='bike';U.pe='hard';U.pm=2;switchProfile('F')");
  assert.equal(h.run("JSON.stringify([U.ss,U.prex,U.pa,U.pe,U.pm])"),JSON.stringify([null,0,null,null,null]));
});
test('an exercise added after one was removed does not take over its timer',()=>{
  const h=harness();
  h.run("start('A',0);addEx('bcc');{const i=cx().length-1,k=xkey(i);xTap(i);cur().xt[k].ms=95000;cur().xt[k].at=null;removeEx(i)}addEx('pal')");
  assert.equal(h.run("(()=>{const k=xkey(cx().length-1);return String(!!(cur().xt&&cur().xt[k]&&cur().xt[k].ms>0))})()"),'false');
});

test("repeat B outside the suggested week, preview from fixed days, leave the plan unchanged",()=>{
  const h=loadApp();
  for(const p of ["M","F"]){
    h.run(`switchProfile('${p}');D().pf.flex=0;setSplit('ulu');navigate('plan')`);
    assert.match(h.el("v").innerHTML,/data-day="V"/);
    const before=h.run('JSON.stringify([D().sched,D().wf,D().sub])');
    h.run("D().pf.flex=1;D().wf={[wkIso(Date.now())]:1};chooseDay('B')");
    assert.equal(h.run('U.pick==="B"&&!cur()&&split()==="ulu"&&wkPlan().n===1'),true);
    h.run("delete D().wf;D().pf.flex=0;chooseDay('B')");
    assert.equal(h.run('JSON.stringify([D().sched,D().wf,D().sub])'),before);
    assert.equal(h.run('base3().join("")'),"ULV");
    assert.equal(h.run('toSplit("D")'),"E");
    assert.match(h.el("v").innerHTML,/B · ABC/);
    assert.match(h.el("v").innerHTML,/B · Bas/);
    assert.equal(h.run('coverW(["A","B","C"],[{wk:"B",ex:{}},{wk:"B",ex:{}}]).size'),1);
  }
});

test("free workout respects exclusions and check-in, resumes, logs, repeats and stays on its profile",()=>{
  let h=loadApp();
  h.run(`D().pf.back=true;openFree();freeAdd("rdl");freeAdd("lp");freeAdd("lp");freeAdd("lpd");freeEdit(1,"up");freeEdit(0,1);begin(freePlan().wk)`);
  assert.equal(h.run('!!U.chk&&!cur()&&U.free.rows.length===2'),true);
  h.run("start(U.chk,1)");
  assert.equal(h.run('cur().free===1&&cur().back===1&&cur().ex[0].length===3&&sid(0)==="lpd"&&sid(1)==="lp"'),true);
  h=loadApp({raw:h.state()});
  assert.match(h.el("v").innerHTML,/Séance libre/);
  h.run(`setv(0,0,'w','20');setv(0,0,'r','10');done(0,0);fin()`);accept(h);
  assert.equal(h.state().d.M.logs.at(-1).free,1);
  h.run("navigate('hist')");assert.match(h.el("v").innerHTML,/Séance libre/);
  h.run("navigate('today');openFree();repeatFree()");
  assert.equal(h.run('U.free.rows.length===1&&U.free.rows[0].id==="lpd"&&U.free.rows[0].n===1'),true);
  h.run("switchProfile('F')");assert.equal(h.run("!U.free&&!cur()"),true);
});

function machineSession(){
  const h=harness();
  h.run(`const d=D();d.gyms=[{id:"g1",n:"North"},{id:"g2",n:"South"}];d.gym="g1";
    d.logs=[{date:Date.now()-864e5,wk:"A",ex:{ms:[{w:80,r:8}]},pr:[],note:"",dur:4}];
    start("A",0);var i=cx().findIndex((e,j)=>sid(j)==="ms")`);
  assert.equal(h.run('cur().ex[i][0].w'),"");
  return h;
}
function saveFirst(h,w){
  h.run("setv(i,0,'w',"+w+");setv(i,0,'r',9);done(i,0);fin()");accept(h);h.tick(60000)
}
test("a first machine is saved only for work done, and suggestions stay in each gym",()=>{
  const h=machineSession();
  assert.equal(h.run('Object.keys(machs()).length'),0);
  saveFirst(h,40);
  assert.equal(h.run('Object.keys(machs()).length'),1);
  h.run("setGym('g2');start('A',0)");
  assert.equal(h.run('cur().ex[i][0].w'),"");
  saveFirst(h,25);
  const reopened=harness({raw:h.state()});
  assert.equal(reopened.run('mLabel(mDef("ms"))'),"Machine 1 · South");
  assert.equal(reopened.run('start("A",0);cur().ex[0][0].w'),25);
  assert.equal(reopened.run('D().cur=null;setGym("g1");start("A",0);cur().ex[0][0].w'),40);
  assert.equal(reopened.run('mDef("idp")'),"");
  assert.equal(reopened.run('Object.keys(machs()).length'),2);
  assert.equal(reopened.run('mOf(D().logs[0],"ms")'),"")
});
test("temporary sets survive reload and count towards volume only, even when repeated",()=>{
  const h=machineSession();saveFirst(h,40);
  for(const w of [65,90]){
    h.run("start('A',0);setv(i,0,'w',"+w+");mPick(i,'once',true)");
    assert.equal(h.run('mNow("ms")'),"once");
    assert.equal(h.run('cur().ex[i][0].w'),w);
    saveFirst(h,w);
    const l=h.state().d.M.logs.at(-1);
    assert.deepEqual([l.mc.ms,l.vol,l.sets,l.pr,l.nx],["once",w*9,1,[],{}]);
    assert.match(h.run('workoutSummary()'),/Juste aujourd’hui/);
  }
  const r=harness({raw:h.state()});
  assert.equal(r.run('last("ms",0,"A","once")'),undefined);
  assert.equal(r.run('Object.keys(machs()).length'),1);
  assert.equal(r.run('asgCands("ms").length'),1);
  assert.doesNotMatch(r.run("prg()"),/Juste aujourd’hui/);
  assert.equal(r.run('start("A",0);cur().ex[0][0].w'),40)
});
test("first set hint uses the adjusted target, respects an explicit choice and keeps the entry",()=>{
  const h=machineSession();saveFirst(h,50);
  h.run("start('A',2);var ref=cur().ex[i][0].w;setv(i,0,'w',ref)");
  assert.equal(h.run('mGap(i)'),undefined);
  assert.equal(h.run('setv(i,0,"w",ref*1.19);mGap(i)'),undefined);
  assert.equal(h.run('setv(i,0,"w",ref*.8);mGap(i)'),h.run('ref'));
  h.run('setv(i,0,"r","11");mQuick(i,true)');
  assert.equal(h.run('mName(mNow("ms"))'),"Machine 2");
  assert.equal(h.run('cur().ex[i][0].w'),h.run('ref*.8'));
  assert.equal(h.run('cur().ex[i][0].r'),"11");
  assert.equal(h.run('mGap(i)'),undefined);
  assert.equal(h.run('cur().ex[i][1].w'),"")
});
test("mixed temporary and regular sets remain associated across resume and completion",()=>{
  const h=machineSession();
  h.run('setv(i,0,"w",30);setv(i,0,"r",8);done(i,0);mPick(i,"once");setv(i,1,"w",60);setv(i,1,"r",8)');
  const r=harness({raw:h.state()});r.run('done(0,1);fin()');accept(r);
  const l=r.state().d.M.logs.at(-1);
  assert.equal(l.ms.ms[1],"once");assert.equal(l.vol,720);
  assert.equal(r.run('last("ms").ms.ms[0]===mDef("ms")'),true);
  assert.equal(r.run('start("A",0);cur().ex[0][0].w'),30);
});
test("a one-off counterweight keeps assistance semantics after reload",()=>{
  const h=machineSession();
  h.run('mQuick(i);machs()[mNow("ms")].as=1;mPick(i,mOnce("ms"))');
  saveFirst(h,20);
  const r=harness({raw:h.state()});
  assert.equal(r.run('D().logs.at(-1).vol'),0);
  assert.equal(r.run('D().logs.at(-1).mc.ms'),"onceAs");
  assert.equal(r.run('D().logs.at(-1).sets'),1);
  assert.equal(r.run('Object.keys(D().logs.at(-1).nx).length'),0)
});
test("adding a set after moving to another machine starts on the new machine",()=>{
  const h=machineSession();
  h.run('mQuick(i);var a=cur().ex[i];a.forEach(s=>Object.assign(s,{ok:1,w:40,r:8}));mPick(i,"once");addSet(i)');
  assert.equal(h.run('setMachine(i,a.at(-1))'),"once");
  assert.equal(h.run('a.at(-1).w'),"");
  assert.equal(h.run('a[0].w'),40);
  assert.equal(h.run('setMachine(i,a[0])'),h.run('mDef("ms")'))
});
test("a failed finish does not persist a pending machine and retry makes a single one",()=>{
  const h=machineSession();
  h.run('setv(i,0,"w",30);setv(i,0,"r",8);fin()');h.fail(true);accept(h);
  assert.equal(h.run('Object.keys(machs()).length'),0);
  assert.equal(h.run('mNow("ms")'),"g1");
  h.fail(false);h.run('fin()');accept(h);
  assert.equal(h.run('Object.keys(machs()).length'),1);
  assert.equal(h.run('D().logs.at(-1).mc.ms'),h.run('mDef("ms")'))
});
test("colour, cue and machine selection are scoped to a profile and restored safely",()=>{
  const h=machineSession();
  h.run('mQuick(i);var x=machs()[mNow("ms")];x.set="<b>3</b>";x.hue=4;save()');
  const r=harness({raw:h.state()});
  assert.match(r.run('mLine(0)'),/🩷 Machine 1/);
  assert.match(r.run('mLine(0)'),/&lt;b&gt;3&lt;\/b&gt;/);
  assert.equal(r.run('switchProfile("F");Object.keys(machs()).length'),0);
  const old=h.state();old.d.M.mach[old.d.M.cur.mc.ms].hue=42;
  old.d.M.lm['g1|ms']='once';
  assert.equal(harness({raw:old}).run('Object.values(machs())[0].hue'),undefined);
  assert.equal(harness({raw:old}).run('D().lm["g1|ms"]'),undefined)
});
test("creating a gym mid-exercise preserves the earlier unspecified machine",()=>{
  const h=harness();
  h.run('start("A",0);setv(0,0,"w",35);setv(0,0,"r",10);done(0,0)');
  for(const [k,v] of Object.entries({n:"Red",g:"+",gn:"West",i:"5"}))h.el("mc-"+k).value=v;
  h.run('mAdd(0);setv(0,1,"w",60);setv(0,1,"r",8);fin()');accept(h);
  const l=h.state().d.M.logs.at(-1);
  assert.deepEqual(l.ms.ms,["",l.mc.ms]);
  assert.equal(h.run('mName(mDef("ms"))'),"Red")
});

function hermit(){
  const h=harness();
  h.run(`D().pf.erm=true;rqSet("fdp",40,10);
    const press=["fdp",3,8,12,120,2], goal=()=>sug("fdp",press,"A"),
      logPress=(w,rs,back=0)=>D().logs.push({date:Date.now(),wk:"A",ex:{fdp:rs.map(r=>({w,r}))},pr:[],note:"",dur:4,back})`);
  return h;
}
test("Hermit: one extra rep total, the coach and the saved sets agree, then a single notch",()=>{
  const h=hermit();
  h.run('logPress(40,[10,10,10]);U.pick="A";go()');
  assert.match(h.el("v").innerHTML,/🎯 40 kg · 11 \/ 10 \/ 10 reps/);
  h.run('start("A",0);var i=cx().findIndex(e=>e[0]==="fdp")');
  assert.ok(h.run('i>=0 && cx()[i][4]>=120'));
  assert.equal(h.run('goal().goal'),'40 kg · 11 / 10 / 10 reps');
  h.run('done(i,0);done(i,1);done(i,2)');
  assert.equal(h.run('cur().ex[i].map(s=>s.r).join()'),'11,10,10');
  assert.match(h.run('coachFor(i)'),/11 \/ 11 \/ 10/);
  h.run('fin()');accept(h);
  assert.equal(h.run('U.sum.nx[0].n'),h.run('goal().goal'));
  assert.equal(h.run('U.sum.nx[0].co[0].tg'),h.run('goal().goal'));
  const restored=harness({shared:h.shared});
  assert.equal(restored.run('nextLine("fdp",["fdp",3,8,12,120,2],"A")'),'40 kg · 11 / 11 / 10 reps');
  h.run('logPress(40,[12,12,11])');
  assert.equal(h.run('goal().goal'),'40 kg · 3 × 12 reps');
  h.run('logPress(40,[12,12,12])');
  assert.equal(h.run('goal().goal'),'42 kg · 3 × 8 reps');
  assert.match(h.run('rqRows()'),/105 %/);
  h.run('logPress(42,[8,8,8])');
  assert.equal(h.run('goal().goal'),'42 kg · 9 / 8 / 8 reps');
  assert.equal(h.run('D().rq.fdp.w'),40);
  h.run('D().pf.erm=false');assert.equal(h.run('goal().rs'),undefined)
});
test("Hermit: historical best, added sets, misses, partial and mixed loads cannot drive a jump",()=>{
  const h=hermit();
  h.run('logPress(44,[10,10,10]);logPress(40,[9,9,9])');h.tick(5000);
  h.run('rqSet("fdp",40,10,"hist");D().logs.at(-1).ex.fdp.push({w:60,r:12,add:1})');
  assert.equal(h.run('rqState("fdp").done'),false);
  h.run('logPress(40,[10,10,10]);logPress(40,[12,12])');
  assert.equal(h.run('goal().w'),40);
  h.run('logPress(40,[12,12,12]);D().logs.at(-1).ex.fdp[1].w=36');
  assert.equal(h.run('goal().w'),40);
  h.run('logPress(40,[10,9,7])');
  // v2026-12-14a (Claude review): consolidating keeps the reps already done (10 / 9) and brings the short set to 8
  assert.equal(h.run('goal().goal'),'40 kg · 10 / 9 / 8 reps');
  h.run('logPress(40,[6,6,6])');
  assert.equal(h.run('goal().w'),36);
  assert.equal(h.run('rqState("fdp").done'),true)
});
test("Hermit: back adjustments before and during a workout skip a planned load increase",()=>{
  for(const mid of [true,false]){
    const h=hermit();h.run('logPress(40,[12,12,12]);start("A",'+(mid?0:1)+');var i=cx().findIndex(e=>e[0]==="fdp")');
    if(mid)h.run('applyBack(1)');
    assert.equal(h.run('cur().ex[i][0].w'),36);
    assert.equal(h.run('tgr("fdp",press,0,"A")'),8);
    assert.match(h.run('goal().t'),/Dos sensible/);
  }
  const h=hermit();
  h.run('logPress(40,[10,10,10]);logPress(36,[12,12,12],1)');
  // v2026-12-14a (Claude review): the lightened back day is not the base; the next normal day holds the load from before
  assert.equal(h.run('goal().w'),40);assert.equal(h.run('goal().r'),10)
});
test("Hermit: a large step is bridged gradually, no forced jump, stagnation prompts a recovery check",()=>{
  const h=hermit();
  h.run('rqSet("fdp",10,10);logPress(10,[12,12,12])');
  assert.equal(h.run('goal().goal'),'10 kg · 13 / 12 / 12 reps');
  h.run('logPress(10,[15,15,15])');
  assert.equal(h.run('goal().w'),10);
  assert.match(h.run('goal().t'),/plus petit/);
  h.run('logPress(10,[10,9,9]);logPress(10,[10,9,9])');
  assert.doesNotMatch(h.run('goal().t'),/récupération/);
  h.run('logPress(10,[10,9,9])');
  assert.match(h.run('goal().t'),/récupération/);
  h.run('S.lg="en"');assert.match(h.run('goal().t'),/recovery/);
});
test("Hermit: a mixed-machine day does not share the milestone, reps or load step",()=>{
  const h=machineSession();
  h.run(`D().pf.erm=true;mQuick(i);const ma=mNow("ms");machs()[ma].inc=2.5;
    rqSet("ms",40,10);mQuick(i);const mb=mNow("ms");rqSet("ms",40,10);
    D().logs.push({date:Date.now(),wk:"A",ex:{ms:[{w:40,r:12},{w:40,r:12},{w:30,r:10}]},
    ms:{ms:[ma,ma,mb]},mc:{ms:mb},pr:[],note:"",dur:4})`);
  assert.equal(h.run('rqState("ms",ma).done'),true);
  assert.equal(h.run('rqState("ms",mb).done'),false);
  assert.equal(h.run('rqSug("ms",["ms",2,8,12,120,1],"A",ma).w'),42.5);
  assert.equal(h.run('rqSug("ms",["ms",3,8,12,120,1],"A",ma).w'),40);
  h.run('machs()[ma].as=1');assert.equal(h.run('rqState("ms",ma)'),null)
});
test("Hermit: long references require the actual reps at the same weight but accept a stronger equivalent",()=>{
  const h=hermit();
  h.run('rqSet("fdp",40,20);logPress(40,[15,15,15])');
  assert.equal(h.run('rqState("fdp").done'),false);
  h.run('logPress(44,[12,12,12])');
  assert.equal(h.run('rqState("fdp").done'),true);
  assert.equal(h.run('goal().goal'),'46 kg · 3 × 8 reps');
  h.run('logPress(44,[8,8,8])');
  assert.equal(h.run('goal().goal'),'44 kg · 9 / 8 / 8 reps');
});
test("Hermit: changing the increment to more than the load cannot force a heavier target",()=>{
  const h=hermit();
  h.run('rqSet("fdp",2,10);logPress(2,[12,12,12]);D().pf.inc={DB:5}');
  assert.equal(h.run('goal().w'),2);
  assert.match(h.run('goal().t'),/plus petit/);
  assert.equal(h.run('startW("fdp",press,"A",1)'),2)
});

// #31 counter-review: use synthetic backups, including the exact bytes on disk.
function oldGym(){
  const h=harness();return JSON.parse(h.run(`Object.assign(D(),{gym:"g1",gyms:[{id:"g1",n:"North"},{id:"g2",n:"South"}],
    logs:[{wk:"C",date:Date.now()-864e5,pr:[],note:"",dur:4,ex:{lp:[{w:100,r:10}]}}]});JSON.stringify(S)`))
}
test("legacy gym: copy before migrating a marked store",()=>{
  const h=harness(),raw=h.run("pack("+JSON.stringify(JSON.stringify(oldGym()))+",null)").replace(/"v":"[^"]+"/,'"v":"2026-12-13b"');
  const r=harness({shared:new Map([["duofit",raw]])});
  assert.equal(r.run('copyOf("maj")?.raw===lastStored'),false);
  assert.equal(r.run('copyOf("maj")?.from'),"2026-12-13b");
  assert.ok(r.run('copyOf("maj").raw')===raw);
  assert.equal(r.run('mDef("lp")'),"")
});
test("legacy gym: import applies before switching to another gym",()=>{
  const h=harness();h.run("restoreBackup("+JSON.stringify(JSON.stringify(oldGym()))+")");accept(h);
  h.run('setGym("g2")');assert.equal(h.run('mDef("lp")'),"g2");
  assert.equal(h.run('D().lm["g1|lp"]'),"")
});
test("legacy gym: a real machine without a last choice beats unnamed history",()=>{
  const raw=oldGym();raw.d.M.mach={m1:{ex:"lp",n:"Blue",g:"g1",inc:5}};
  assert.equal(harness({raw}).run('mDef("lp")'),"m1")
});
test("legacy gym: selecting the first gym works independently per exercise",()=>{
  const raw=oldGym();delete raw.d.M.gym;raw.d.M.lm={"g2|ms":""};
  const h=harness({raw});h.run('setGym("g1")');
  assert.equal(h.run('mDef("lp")'),"");h.run('setGym("g2")');assert.equal(h.run('mDef("lp")'),"g2")
});
test("legacy gym: deleting the original gym does not reassign its history",()=>{
  const h=harness({raw:oldGym()});h.run('gymDel("g1");setGym("g2")');
  assert.equal(harness({shared:h.shared}).run('mDef("lp")'),"g2")
});
test("legacy gym: resume then discard a draft before binding",()=>{
  const raw=oldGym(),h=harness();h.run('start("A",0)');raw.d.M.cur=h.state().d.M.cur;
  const r=harness({raw});assert.equal(r.run('D().lm?.["g1|lp"]'),undefined);
  r.run("abandon()");accept(r);assert.equal(r.run('mDef("lp")'),"")
});
test("return: after 28 days the load is based on actual sets, not an untested increase",()=>{
  const h=hermit();h.run('logPress(40,[12,12,12])');h.tick(28*864e5);
  assert.equal(h.run("goal().w"),36)
});
test("return: the smallest load never turns into zero",()=>{
  const h=hermit();h.run('D().pf.erm=false;logPress(2,[9,9,9])');h.tick(35*864e5);
  assert.equal(h.run("goal().w"),2)
});
test("return: untested load cannot rise on a coarse increment after a break",()=>{
  const h=hermit();h.run('D().pf.erm=false;logPress(6,[15,15,15]);D().pf.inc.DB=2');h.tick(35*864e5);
  assert.equal(h.run("goal().w"),4)
});
test("Hermit: short free workout does not earn an increase during reconquest",()=>{
  const h=hermit();h.run('logPress(34,[10,10]);D().logs.at(-1).free=1');
  assert.equal(h.run("goal().w"),34)
});
test("Hermit: one miss after a light day is not two misses",()=>{
  const h=hermit();h.run('logPress(42,[10,10,10]);logPress(36,[7,7,7],1);logPress(42,[6,6,6])');
  assert.equal(h.run("goal().w"),40)
});
test("Hermit: an increase in today's rep range lightens a previously successful heavy load",()=>{
  const h=hermit();h.run('logPress(46,[6,6,6]);D().logs.at(-1).tg={fdp:[3,5,8,2]}');
  assert.equal(h.run("goal().w"),40)
});
test("ordinary: the previous day met its own range, so only one notch after a miss",()=>{
  const h=hermit();h.run('D().pf.erm=false;logPress(46,[6,6,6]);D().logs.at(-1).tg={fdp:[3,5,8,2]};logPress(42,[6,6,6]);D().logs.at(-1).nx={fdp:{w:40,r:8,k:"heavy",lo:8,hi:12}}');
  assert.equal(h.run("goal().w"),40)
});
test("ordinary: a second miss ignores an added low-load set",()=>{
  const h=hermit();h.run('D().pf.erm=false;logPress(42,[6,6,6]);logPress(40,[6,6,6]);const l=D().logs.at(-1);l.ex.fdp.push({w:10,r:20,add:1});l.nx={fdp:{w:38,r:8,k:"heavy",lo:8,hi:12}}');
  assert.equal(h.run("goal().w"),36)
});
test("back day: coach, summary and next normal workout agree",()=>{
  const h=hermit();h.run('logPress(40,[10,10,10]);start("A",1);var i=cx().findIndex(e=>e[0]==="fdp");done(i,0);done(i,1);done(i,2);fin()');accept(h);
  assert.equal(h.run('U.sum.nx[0].n'),h.run('goal().goal'));
  assert.equal(h.run('U.sum.nx[0].co[0].tg'),h.run('goal().goal'))
});
test("back day: switching from 5–8 to 12–15 cannot prescribe twelve reps at the old five-rep load",()=>{
  const h=hermit();h.run('logPress(50,[5,5,5]);D().logs[0].tg={fdp:[3,5,8,2]};logPress(40,[6,6,6],2)');
  assert.equal(h.run('sug("fdp",["fdp",3,12,15,120,1],"A").w'),44);
  assert.equal(h.run('sug("fdp",["fdp",3,12,15,120,1],"A").r'),12)
});
test("legacy logs: the first miss works without a stored nx, including after reload",()=>{
  const h=hermit();h.run('D().pf.erm=false;logPress(42,[6,6,6]);save()');
  assert.equal(harness({shared:h.shared}).run('sug("fdp",["fdp",3,8,12,120,2],"A").w'),40)
});
test("Hermit: one miss early in reconquest agrees with nextOf and takes one step off",()=>{
  const h=hermit();h.run('rqSet("fdp",60,10);logPress(42,[6,6,6])');
  assert.equal(h.run('goal().w'),40);assert.equal(h.run('goal().r'),8)
});
function assistedReturn(){
  const h=harness();h.run(`D().pf.w=80;D().pf.inc={M:5};
    const pull=["apu",3,8,12,120,2],addPull=(w,back)=>D().logs.push({date:Date.now(),wk:"A",ex:{apu:[1,2,3].map(()=>({w,r:9}))},pr:[],note:"",dur:4,back})`);return h
}
test("counterweight: two light days use the same normal baseline",()=>{
  const h=assistedReturn();h.run("addPull(40,0);addPull(45,1)");
  assert.equal(h.run('startW("apu",pull,"A",1)'),45);
  assert.equal(h.run('sug("apu",pull,"A").w'),40)
});
test("counterweight: recovery from a break increases help even from zero",()=>{
  const h=assistedReturn();h.run("addPull(0,0)");h.tick(28*864e5);
  assert.equal(h.run('sug("apu",pull,"A").w'),10);
  assert.match(h.run('sug("apu",pull,"A").t'),/assistance/)
});
