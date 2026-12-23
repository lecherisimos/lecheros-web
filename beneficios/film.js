// 240 cuadros del máster a 24 fps. Cada hoja tiene cuatro cuadros en 2 × 2.
function createMilkFilm(canvas, onReady) {
  let gpu = null, motion = null;
  function init(){
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches){
      gpu = createOrbitRenderer(canvas,true);
    }
    if(gpu){
      const img = new Image();
      img.src = '/beneficios/media/motion.png';
      img.decode().then(()=>{ motion=img; onReady(); }).catch(()=>{});
    }
  }
  init();
  const ctx = gpu ? null : canvas.getContext('2d');
  canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
  canvas.addEventListener('webglcontextrestored',()=>{
    gpu = createOrbitRenderer(canvas,true);
    onReady();
  });
  const sheets = new Map(), loading = new Set(), failed = new Set();
  const stills = [0,120,239].map(index=>{
    const img = new Image();
    img.onload = onReady;
    img.src = '/beneficios/media/still-'+index+'.webp';
    return img;
  });
  let wanted = [];
  // Anticipar la descarga sin decodificar más hojas ni ocupar memoria de GPU.
  const requested = new Set();
  function prefetch(id, direction){
    if(navigator.connection?.saveData) return;
    for(let i=5;i<=10;i++){
      const next=id+i*direction;
      if(next<0||next>=60||requested.has(next)) continue;
      requested.add(next);
      fetch('/beneficios/media/'+next+'.webp',{priority:'low',cache:'force-cache'})
        .then(response=>response.blob()).catch(()=>requested.delete(next));
    }
  }
  function pump(){
    for(const id of wanted){
      if(loading.size>=3) break;
      if(sheets.has(id)||loading.has(id)||failed.has(id)) continue;
      loading.add(id);
      const img=new Image();
      img.src='/beneficios/media/'+id+'.webp';
      img.decode().then(()=>{
        if(!wanted.includes(id)) return;
        sheets.set(id,img);
        // Limitar la memoria decodificada, incluso al invertir el recorrido.
        while(sheets.size>7){
          const stale=[...sheets.keys()].find(key=>!wanted.includes(key));
          gpu?.release(sheets.get(stale));
          sheets.delete(stale);
        }
        if(wanted.slice(0,3).includes(id)) onReady();
      }).catch(()=>{failed.add(id);onReady();}).finally(()=>{
        loading.delete(id);
        pump();
      });
    }
  }
  function draw(index,opacity){
    const id = Math.floor(index/4), sheet = sheets.get(id);
    if(!sheet) return false;
    sheets.delete(id);
    sheets.set(id,sheet);
    ctx.globalAlpha=opacity;
    ctx.drawImage(sheet,index%2*1280,Math.floor(index%4/2)*720,1280,720,0,0,canvas.width,canvas.height);
    ctx.globalAlpha=1;
    return true;
  }
  let drawn=-1;
  function paint(progress,direction,reduced){
    const pos=Math.min(239,progress*119.5), n=Math.floor(pos), id=Math.floor(n/4);
    // Abrir el plano durante la rotura y acercarse al vaso después.
    const wave=Math.max(0,1-Math.abs(pos-67)/40);
    const open=wave*wave*(3-2*wave);
    canvas.style.setProperty('--zoom',reduced?1:1-.17*open);
    if(!reduced){
      wanted=[0,1,-1,2,3,4].map(offset=>id+offset*direction).filter(i=>i>=0&&i<60);
      pump();
      if(sheets.has(id)) prefetch(id,direction);
      const first=sheets.get(id), second=sheets.get(Math.floor((n+1)/4));
      if(gpu && first){
        gpu.draw(first,second||first,motion,n,second?pos-n:0);
        drawn=second?pos:n;
        return;
      }
      if(!gpu && draw(n,1)){
        if(pos>n) draw(n+1,pos-n);
        drawn=n;
        return;
      }
      if(drawn>=0 && !failed.has(id)) return;
    } else wanted=[];
    const img=stills[Math.round(progress)];
    if(img.naturalWidth){
      if(gpu) gpu.draw(img,img,null,-1,0);
      else ctx.drawImage(img,0,0,canvas.width,canvas.height);
      drawn=-1;
    }
  }
  function resize(){
    if(canvas.width===1280 && canvas.height===720) return;
    canvas.width=1280;
    canvas.height=720;
    drawn=-1;
  }
  return {paint,resize,status:()=>({interpolation:drawn<0?"still":motion?"flow":"blend",frame:drawn,cached:sheets.size,failed:failed.size})};
}
