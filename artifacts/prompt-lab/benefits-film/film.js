// 240 cuadros del máster a 24 fps. Cada hoja tiene cuatro cuadros en 2 × 2.
function createMilkFilm(canvas, onReady) {
  const ctx = canvas.getContext('2d');
  const sheets = new Map(), loading = new Set(), failed = new Set();
  const stills = [0,120,239].map(index=>{
    const img = new Image();
    img.onload = onReady;
    img.src = 'media/still-'+index+'.webp';
    return img;
  });
  let wanted = [];
  function pump(){
    for(const id of wanted){
      if(loading.size>=3) break;
      if(sheets.has(id)||loading.has(id)||failed.has(id)) continue;
      loading.add(id);
      const img=new Image();
      img.src='media/'+id+'.webp';
      img.decode().then(()=>{
        sheets.set(id,img);
        // Limitar la memoria decodificada, incluso al invertir el recorrido.
        while(sheets.size>7) sheets.delete(sheets.keys().next().value);
        if(wanted.includes(id)) onReady();
      }).catch(()=>failed.add(id)).finally(()=>{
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
    const open=Math.max(0,1-Math.abs(pos-67)/34);
    canvas.style.setProperty('--shot-width',(reduced?166:196-40*open)+'vw');
    if(!reduced){
      wanted=[0,1,-1,2,3,4].map(offset=>id+offset*direction).filter(i=>i>=0&&i<60);
      pump();
      if(draw(n,1)){
        if(pos>n) draw(n+1,pos-n);
        drawn=n;
        return;
      }
      if(drawn>=0 && Math.abs(n-drawn)<24) return;
    } else wanted=[];
    const img=stills[Math.round(progress)];
    if(img.naturalWidth){
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      drawn=-1;
    }
  }
  function resize(){
    canvas.width=1280;
    canvas.height=720;
    drawn=-1;
  }
  return {paint,resize,status:()=>({frame:drawn,cached:sheets.size,failed:failed.size})};
}
