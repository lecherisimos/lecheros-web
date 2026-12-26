// Measure gaps between actual canvas updates, including a cold first gesture.
const {chromium}=require('playwright');
const origin=process.env.SITE||'http://127.0.0.1:4177/';
async function run(browser,width,path){
  const mobile=width<800;
  const page=await browser.newPage({viewport:{width,height:mobile?844:800},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:2});
  try{
    const cdp=await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:Number(process.env.LATENCY||70),downloadThroughput:1e6,uploadThroughput:5e5});
    page.on('pageerror',e=>console.error(e.message));
    await page.addInitScript(()=>{
      window.draws=[];
      for(const [proto,key] of [[WebGL2RenderingContext.prototype,'drawArrays'],[CanvasRenderingContext2D.prototype,'drawImage']]){
        const original=proto[key];
        proto[key]=function(...args){
          const result=original.apply(this,args);
          if(!this.canvas.matches('.detail,.milk'))draws.push(performance.now());
          return result;
        };
      }
    });
    await page.goto(origin+path,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.draws.length>0||document.querySelector(".detail.sharp"),null,{timeout:12000});
    await page.waitForTimeout(180);
    const result=await page.evaluate(async({mobile,path})=>{
      const h=s=>document.querySelector(s).offsetHeight;
      const distance=path?(h('.journey')-h('.benefits'))*.66:mobile?innerHeight*.80:(h('.stage')-innerHeight)*.84;
      const duration=mobile&&!path?1100:2850;
      const report=[];
      for(const reverse of [false,true]){
        const start=performance.now();
        draws.length=0;
        let t=start;
        while(t<start+duration){
          t=await new Promise(requestAnimationFrame);
          const progress=Math.max(0,Math.min(1,(t-start)/duration));
          scrollTo(0,distance*(reverse?1-progress:progress));
        }
        const samples=[start,...draws,performance.now()];
        const gaps=samples.slice(1).map((v,i)=>v-samples[i]).filter(n=>n>=4).sort((a,b)=>a-b);
        report.push({updates:gaps.length-1,p95:Math.round(gaps[Math.floor(gaps.length*.95)]),max:Math.round(gaps.at(-1))});
        await new Promise(r=>setTimeout(r,500));
      }
      return report;
    },{mobile,path});
    console.log(path||'inicio',width,result);
    if(result.some(s=>s.max>120||s.p95>45))process.exitCode=1;
  }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'});
 try{for(const path of ['','beneficios'])for(const width of [1440,390])await run(browser,width,path)}
 finally{await browser.close()}
})();
