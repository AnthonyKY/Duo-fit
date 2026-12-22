// Astra's counter-audit of 22/12 (NO-GO on ef70b8c): her regression tests, kept as she wrote them (only the require path
// changes), plus function-level checks added with the fixes. Synthetic data only. PR #46 part: B6-B8, C1, C3
// (B1-B5, C2, C4: tests/audit-astra-45.test.cjs). Run: node --test tests/audit-astra-46.test.cjs
process.env.TZ='Europe/Paris';
const test=require('node:test'),assert=require('node:assert/strict');
const {harness}=require('./session-harness.cjs');
function H(now=new Date(2026,11,21,10).getTime()){
 const h=harness({now});h.run(`go=()=>{}; S.p='M';S.lg='fr';Object.assign(D().pf,{lvl:'adv',time:60,back:false,gear:['M','DB','C','BB','EZ','SM','KB'],no:[]});D().logs=[];D().cur=null;
 D().gyms=[{id:'g1',n:'Maison'},{id:'g2',n:'Hôtel'}];D().gym='g2';D().gq={g2:{db:15}};
 var e=['idp',3,8,12,120,2,2];var lg=(days,w,cp)=>({pr:[],date:Date.now()-days*864e5,wk:'A',dur:40,ex:{idp:[{w,r:10},{w,r:10},{w,r:10}]},note:'',sets:3,vol:30*w,tg:{idp:[3,8,12,2]},...(cp?{cp:{idp:cp}}:{})});`);return h;
}
function accept(h){h.el('action-accept').onclick()}
test('B6: adding period 31 must not silently delete period 1',()=>{
 const h=H();h.run(`D().vac=Array.from({length:30},(_,i)=>({a:'2026-11-'+String(i+1).padStart(2,'0'),b:'2026-11-'+String(i+1).padStart(2,'0')}));U.vacA='2026-12-01';U.vacB='2026-12-01';vacAdd()`);
 assert.equal(h.run(`D().vac.some(p=>p.a==='2026-11-01')`),true);
});
test('B7: once holiday hold ends, holiday weights are outside the trend, including DST',()=>{
 const h=H(new Date(2026,3,3,0).getTime());h.run(`D().vac=[{a:'2026-03-15',b:'2026-03-20'}];D().hd=['2026-03-20','2026-03-21','2026-03-23','2026-03-25','2026-03-29','2026-03-31','2026-04-02'].map((d,i)=>({d,w:i===0?90:80}))`);
 assert.equal(h.run(`vacHold()`),0);assert.equal(h.run(`trend().rate`),0);
});
test('B8: three holiday dates count as three across the spring clock change',()=>{
 const h=H(new Date(2026,3,6,0,30).getTime());h.run(`D().vac=[{a:'2026-03-27',b:'2026-03-29'}]`);
 assert.equal(h.run(`vacIn(Date.now()-14*864e5,Date.now()-7*864e5)`),3);
});
test('C1: holiday resumption is exactly local midnight on December 14',()=>{
 const h=H(new Date(2026,11,13,23,59,59,999).getTime());h.run(`D().vac=[{a:'2026-11-25',b:'2026-11-30'}]`);
 assert.equal(h.run(`vacHold()`),new Date(2026,11,14).getTime());
 assert.equal(h.run(`vacHold(new Date(2026,11,14).getTime())`),0);
});
test('C3: future holidays do not suspend current advice',()=>{
 const h=H();h.run(`D().vac=[{a:'2027-01-01',b:'2027-01-10'}]`);assert.equal(h.run('vacHold()'),0);
});
// ---- added with the fixes (22/12)
const T=(y,m,d,h=0,mi=0,s=0,ms=0)=>new Date(y,m,d,h,mi,s,ms).getTime();
// B6: the 31st refused (said), nothing removed, after a reload too; the same period again takes no place; an older period
// refused the same way; at load nothing valid is cut, even beyond 30
test('B6+: limit of 30 when adding only; duplicates; reload; nothing cut at load',()=>{
 const h=H();h.run(`D().vac=Array.from({length:30},(_,i)=>({a:'2026-11-'+String(i+1).padStart(2,'0'),b:'2026-11-'+String(i+1).padStart(2,'0')}));save();var msg='';notice=x=>{msg=String(x)};`);
 h.run(`U.vacA='2026-12-01';U.vacB='2026-12-01';vacAdd()`);assert.match(h.run('msg'),/30 périodes au maximum/);
 h.run(`U.vacA='2026-10-01';U.vacB='2026-10-02';vacAdd()`);assert.match(h.run('msg'),/30 périodes au maximum/);
 h.run(`U.vacA='2026-11-05';U.vacB='2026-11-05';vacAdd()`);assert.match(h.run('msg'),/déjà enregistrés/);
 assert.equal(h.run(`(()=>{const v=readState(localStorage.getItem('duofit')).d.M.vac;return v.length+'|'+v[0].a+'|'+v.at(-1).a})()`),'30|2026-11-01|2026-11-30');
 h.run(`D().vac.pop();save();U.vacA='2026-12-01';U.vacB='2026-12-03';vacAdd()`);assert.match(h.run('msg'),/Congés ajoutés/);assert.equal(h.run('D().vac.at(-1).a'),'2026-12-01');
 // a period of 92 calendar days across the autumn clock change is accepted (lengths in calendar days)
 h.run(`D().vac=[];U.vacA='2026-09-01';U.vacB='2026-12-02';vacAdd()`);assert.match(h.run('msg'),/Congés ajoutés/);
 // (written straight into the storage, as an older version or another device would)
 h.run(`var raw=JSON.parse(localStorage.getItem('duofit'));raw.d.M.vac=Array.from({length:35},(_,i)=>{const d=new Date(2025,0,1+i*3);const s=isoDay(d.getTime());return{a:s,b:s}});localStorage.setItem('duofit',JSON.stringify(raw))`);
 assert.equal(h.run(`readState(localStorage.getItem('duofit')).d.M.vac.length`),35);
});
// B7: the weigh-ins read are those of the 14 calendar days ending today — just before the bound the holiday weigh-in is
// read and the advice paused; at the bound and after, neither. Spring and autumn; in December the weeks are unchanged
const W7=`(days,first)=>{D().hd=days.map((d,i)=>({d,w:i===0?first:80}))}`;
for(const [name,vac,days,bound] of [
 ['spring',{a:'2026-03-15',b:'2026-03-20'},['2026-03-20','2026-03-21','2026-03-23','2026-03-25','2026-03-29','2026-03-31','2026-04-02'],T(2026,3,3)],
 ['autumn',{a:'2026-10-15',b:'2026-10-23'},['2026-10-23','2026-10-24','2026-10-26','2026-10-28','2026-11-01','2026-11-03','2026-11-05'],T(2026,10,6)]]){
 test(`B7+ (${name}): just before the bound, at it, just after — the pause and the weigh-ins agree`,()=>{
  for(const [dt,paused,read] of [[-1,true,true],[0,false,false],[1,false,false]]){const h=H(bound+dt);h.run(`D().vac=[${JSON.stringify(vac)}];(${W7})(${JSON.stringify(days)},90)`);
   assert.equal(h.run('vacHold()>0'),paused,`${name} ${dt}: pause`);assert.equal(h.run('trend()?.rate!==0'),read,`${name} ${dt}: holiday weigh-in read`)}
 });
}
test('B7+: outside clock changes the two weeks are the same as with 24-hour steps (10:00, 23:30, 00:30 in December)',()=>{
 for(const at of [T(2026,11,21,10),T(2026,11,21,23,30),T(2026,11,22,0,30)]){const h=H(at);
  h.run(`D().hd=Array.from({length:20},(_,i)=>({d:isoDay(Date.now()-i*864e5),w:80+i*0.1}));`);
  const old=h.run(`(()=>{const hh=D().hd.filter(x=>x.w!=null&&dms(x.d)),now=Date.now(),age=x=>(now-dms(x.d))/864e5,a=hh.filter(x=>age(x)<7),b=hh.filter(x=>age(x)>=7&&age(x)<14);const av=x=>x.reduce((s,y)=>s+y.w,0)/x.length;return JSON.stringify({rate:av(a)-av(b),now:av(a)})})()`);
  assert.equal(h.run('JSON.stringify(trend())'),old)}
});
// B8: 3 holiday dates are 3 in the week window, spring and autumn, between 00:00 and 01:00 and around; normal weeks as before
test('B8+: three dates stay three across both clock changes, between 00:00 and 01:00',()=>{
 for(const [vac,at] of [[{a:'2026-03-27',b:'2026-03-29'},T(2026,3,6,0,0)],[{a:'2026-03-27',b:'2026-03-29'},T(2026,3,6,0,30)],[{a:'2026-03-27',b:'2026-03-29'},T(2026,3,5,23,30)],
   [{a:'2026-10-23',b:'2026-10-25'},T(2026,10,1,0,30)],[{a:'2026-10-23',b:'2026-10-25'},T(2026,10,2,0,0)],[{a:'2026-10-24',b:'2026-10-26'},T(2026,10,2,0,30)]]){
  const h=H(at);h.run(`D().vac=[${JSON.stringify(vac)}]`);assert.equal(h.run('vacIn(Date.now()-14*864e5,Date.now()-7*864e5)'),3,JSON.stringify({vac,at:new Date(at).toString()}))}
 // a normal week: the 7 dates ending on the date of the window's end (as the 24-hour steps gave outside clock changes)
 const h=H(T(2026,11,21,10));h.run(`D().vac=[{a:'2026-12-07',b:'2026-12-14'}]`);assert.equal(h.run('vacIn(Date.now()-14*864e5,Date.now()-7*864e5)'),7);
 h.run(`D().vac=[{a:'2026-12-06',b:'2026-12-07'}]`);assert.equal(h.run('vacIn(Date.now()-14*864e5,Date.now()-7*864e5)'),0);
});
test('B8+: the streak — a week with 3 holiday dates across the spring change does not break it',()=>{
 const h=H(T(2026,3,6,0,30));h.run(`D().vac=[{a:'2026-03-27',b:'2026-03-29'}];var lg2=n=>({pr:[],date:Date.now()-n*864e5,wk:'A',dur:40,ex:{idp:[{w:20,r:10}]},note:'',sets:1,vol:200,tg:{}});D().logs=[lg2(16),lg2(2)];`);
 assert.equal(h.run('streak()'),2);
});
