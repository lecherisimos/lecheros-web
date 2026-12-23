// Run against a local static server without compression, in fresh Chrome contexts.
const {chromium}=require('playwright');
const origin=process.env.SITE||'http://localhost:4177/';
const failures=[];
async function test(browser,path,width,limit){
  const mobile=width<800;
  const page=await browser.newPage({viewport:{width,height:mobile?844:800},
    isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1});
  const name=(path||'inicio')+' '+width;
  function check(ok,message){if(!ok)failures.push(name+' '+message)}
  page.on('response',r=>check(r.status()<400,r.status()+' '+r.url()));
  page.on('pageerror',e=>check(false,e.message));
  await page.addInitScript(()=>{
    window.metrics={triangles:0,frames:[],long:[]};
    new PerformanceObserver(list=>metrics.long.push(...list.getEntries().map(e=>e.duration))).observe({type:'longtask'});
    const gl=WebGL2RenderingContext.prototype,draw=gl.drawElements;
    gl.drawElements=function(mode,n,...args){
      if(mode===this.TRIANGLES)metrics.triangles+=n/3;
      return draw.call(this,mode,n,...args);
    };
    const ctx=CanvasRenderingContext2D.prototype,paint=ctx.drawImage;
    ctx.drawImage=function(img,...args){
      const result=paint.call(this,img,...args);
      if(window.VideoFrame&&img instanceof VideoFrame)metrics.frames.push([performance.now(),img.timestamp]);
      return result;
    };
  });
  await page.goto(origin+path,{waitUntil:'load'});
  await page.waitForTimeout(2200);
  const stats=await page.evaluate(()=>{
    const all=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')];
    return {kb:Math.round(all.reduce((s,r)=>s+r.decodedBodySize,0)/1024),
      n:all.length,worstTask:Math.round(Math.max(0,...metrics.long)),urls:all.map(r=>r.name),
      overflow:document.documentElement.scrollWidth-innerWidth};
  });
  const {urls,...report}=stats;
  check(!stats.overflow,'desbordamiento horizontal');
  check(stats.kb<=limit,'excede '+limit+' KiB');
  if(!path){
    check(!urls.some(u=>u.includes('4k.mp4')),'descarga 4K automática');
    check(!urls.some(u=>u.includes('avatar-')),'galería anticipada');
    await page.evaluate(()=>scrollTo(0,innerHeight*.53));
    await page.waitForTimeout(1250);
    check(await page.evaluate(m=>!!document.querySelector(m?'canvas.hero-still':'.scene-on .scene canvas'),mobile),'sin animación de inicio');
    if(!mobile)await page.waitForSelector('.detail.sharp',{timeout:6000});
    await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
    await page.waitForFunction(()=>document.querySelector('.track img').naturalWidth>0,null,{timeout:6000});
  }else if(path==='beneficios'){
    const result=await page.evaluate(async()=>{
      const distance=document.querySelector('.journey').offsetHeight-document.querySelector('.benefits').offsetHeight;
      const sleep=ms=>new Promise(r=>setTimeout(r,ms));
      const start=performance.now();
      let t=start;
      while(t-start<1800){t=await new Promise(requestAnimationFrame);scrollTo(0,distance*Math.min(1,(t-start)/1800))}
      await sleep(650);
      const end=document.querySelector('.milk').style.opacity==='1'&&document.querySelectorAll('.orbit span').length===5;
      const draws=metrics.frames.length;
      scrollTo(0,0);await sleep(850);
      return {end,draws,reverse:metrics.frames.at(-1)?.[1]===0};
    });
    Object.assign(report,result);
    check(result.end&&result.reverse&&result.draws>=40,'recorrido incompleto o entrecortado');
  }else if(path==='planes'){
    await page.waitForFunction(()=>window.planesState?.ready,null,{timeout:15000});
    report.triangles=await page.evaluate(async()=>{
      await new Promise(requestAnimationFrame);metrics.triangles=0;await new Promise(requestAnimationFrame);return metrics.triangles;
    });
    check(report.triangles>0&&report.triangles<100000,'presupuesto de triángulos');
    check(await page.evaluate(()=>planesState.bottleCount===3),'faltan planes');
    await page.evaluate(()=>document.querySelector('#pause-motion').click());
    await page.waitForTimeout(450);
    await page.evaluate(()=>metrics.triangles=0);
    await page.waitForTimeout(350);
    check(await page.evaluate(()=>metrics.triangles===0),'sigue dibujando en pausa');
    await page.evaluate(()=>document.querySelector('#next').click());
    await page.waitForFunction(()=>planesState.selected!==1,null,{timeout:5000});
    await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
    await page.waitForFunction(()=>planesState.bottleCount>3,null,{timeout:8000});
  }else{
    check(await page.evaluate(()=>!!window.mooState?.().webgl),'sin escena 3D');
    check(await page.evaluate(()=>!!document.querySelector('#demo')),'sin demo');
  }
  console.log(name,JSON.stringify(report));
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    for(const row of [['',1440,1350],['',390,850],['beneficios',390,1250],['beneficios',1440,2300],['planes',390,950],['rochele',390,1700]]){
      if(process.env.ONLY&&!process.env.ONLY.includes(row[0]||'inicio'))continue;
      try{await test(browser,...row)}catch(e){failures.push(row.join(' ')+': '+e.message)}
    }
  }finally{await browser.close()}
  if(failures.length){console.error(failures.join('\n'));process.exitCode=1}
})();
