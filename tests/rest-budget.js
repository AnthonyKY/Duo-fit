// Regressions from Astra's counter-audit: real UI, fake data, frozen clock, both browser engines.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const BR=require('./browser.js');
const NOW=Date.UTC(2026,11,14,12),root=path.join(__dirname,'..');
const files=new Set(['index.html','sw.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']);
let checks=0;
function eq(actual,expected,label){assert.deepEqual(actual,expected,label);checks++;console.log('PASS '+label)}
function setup({lang,theme,guided}){
  S.p='M';S.lg=lang;S.th=theme;th();
  Object.assign(D().pf,{lvl:'adv',time:60,goal:'gain',back:true,var:'fix',split:'ulu',erm:true,
    no:['mlr','bsq','ms'],gear:['M','DB','C','SM','BB','EZ','KB'],pri:'arms+chest',priAt:Date.now()-30*864e5});
  D().sub={L0:'lp',L1:'llc'};D().rq={hmc:{w:16,r:12},fdp:{w:40,r:10}};start('V',0);
  const c=cur(),i=c.pl.findIndex(e=>e[0]==='fpl');
  for(const [k,a] of Object.entries(c.ex))a.forEach(s=>{s.ok=+k<i?1:0;s.w=20;s.r=12;s.touchedR=true;s.touchedW=true});
  for(let j=0;j<2;j++){c.ex[i][j].ok=1;c.ex[i+1][j].ok=1}
  U.gi=i;setGuided(guided);return i;
}
(async()=>{
  const server=http.createServer((req,res)=>{
    const name=new URL(req.url,'http://local').pathname.slice(1)||'index.html';
    if(!files.has(name)){res.writeHead(404);res.end();return}
    res.setHeader('Content-Type',name.endsWith('.html')?'text/html; charset=utf-8':name.endsWith('.js')?'application/javascript':name.endsWith('.png')?'image/png':'application/manifest+json');
    res.end(fs.readFileSync(path.join(root,name)));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await BR.launch();
  try{
    for(const lang of ['fr','en'])for(const theme of ['light','dark'])for(const guided of [true,false]){
      const label=`${BR.engine} ${lang}/${theme}/${guided?'guided':'list'} 320px`;
      const ctx=await browser.newContext({...BR.dev('iPhone 16 Plus'),viewport:{width:320,height:739},locale:lang,serviceWorkers:'block'});
      try{
        const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
        await page.clock.install({time:NOW});await page.clock.pauseAt(NOW+1000);
        await page.goto('http://127.0.0.1:'+server.address().port+'/');
        const i=await page.evaluate(setup,{lang,theme,guided});
        eq(await page.getAttribute('html','data-theme'),theme,label+' theme applied');
        eq(await page.evaluate(()=>remMin()*60),480,label+' remaining estimate = 8 min');
        eq(await page.evaluate(()=>remainingEstimate().minutes),8,label+' displayed estimate = 8 min');
        const button=page.locator(`[onclick="manualRest(${i})"]`);
        eq(await button.textContent(),(lang==='fr'?'Repos':'Rest')+' 60 s',label+' button says 60 s');
        if(!guided)eq((await button.getAttribute('aria-label')).endsWith('60 s'),true,label+' accessible name says 60 s');
        await button.click();
        eq(await page.evaluate(()=>cur().rest.totalMs),60000,label+' manual click starts 60 s');
        await page.evaluate(()=>toggleSessionClock());await page.clock.fastForward(30000);
        eq(await page.evaluate(()=>restRemaining(cur().rest)),60000,label+' pause freezes rest');
        await page.reload();
        eq(await page.evaluate(()=>({ms:cur().rest.totalMs,left:remMin()*60})),{ms:60000,left:540},label+' reload keeps pause and estimate');
        await page.evaluate(()=>toggleSessionClock());await page.clock.fastForward(10000);
        eq(await page.evaluate(()=>restRemaining(cur().rest)),50000,label+' resume counts once');
        await page.evaluate(i=>{U.gi=i;go()},i);
        await page.locator(`[onclick="done(${i},2)"]`).click();
        eq(await page.evaluate(()=>cur().rest.totalMs),60000,label+' automatic rest agrees');
        eq(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,label+' no horizontal overflow');
        eq(errors,[],label+' no page error');
      }finally{await ctx.close()}
    }
    console.log(`${checks}/${checks} passed`);
  }finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
})().catch(error=>{console.error('CRASH',error);process.exitCode=1});
