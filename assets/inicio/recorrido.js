// Preparar el movimiento fuera del navegador evita subir texturas de 4 MP
// al primer gesto. Las hojas originales quedan como respaldo sin WebCodecs.
function sequence(surface,name){
  let decoder, pending=false, failed=!window.VideoDecoder, generation=0;
  let previous=0, direction=1;
  function draw(progress){
    if(failed)return null;
    if(!pending){
      pending=true;
      const token=generation;
      const fallback=()=>{if(token===generation)failed=true};
      const src='/assets/inicio/media/'+name+'.mp4';
      const input=firstWalk?.src===src?firstWalk:{src};
      firstWalk=null;
      import('/beneficios/frames.js?v=3').then(({openFrames})=>
        openFrames(input,()=>{},fallback,surface)
      ).then(result=>{
        if(token!==generation)result.close();
        else decoder=result;
      }).catch(fallback);
    }
    if(progress!==previous)direction=progress>previous?1:-1;
    previous=progress;
    return decoder?.draw(progress,direction)??false;
  }
  function close(){
    if(!pending)return;
    generation++;
    decoder?.close();
    decoder=null;
    pending=false;
  }
  return {draw,close};
}

// Una hoja WebP agrupa 16 recortes consecutivos de 480 × 540.
// El MP4 aporta el detalle al detenerse, sin depender de búsquedas durante el giro.
function recorridoRochele(canvas, source) {

  const clip=sequence(canvas,'giro');
  const sheets = new Map();
  const movie = document.createElement('video');
  movie.muted = true;
  movie.playsInline = true;
  // Una URL de blob permite búsquedas exactas incluso en servidores sin HTTP Range.
  let objectURL, request;
  function loadMovie() {
    if (request || objectURL || failed) return;
    const controller = new AbortController();
    request = controller;
    fetch('/assets/inicio/media/detalle.mp4', { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error(response.statusText);
        return response.blob();
      })
      .then(blob => {
        if (controller.signal.aborted) return;
        objectURL = URL.createObjectURL(blob);
        movie.src = objectURL;
      })
      .catch(() => { if (!controller.signal.aborted) failed = true; })
      .finally(() => { if (request === controller) request = null; });
  }

  const last = 239;
  let painted = '', desired = -1, settled = 0, failed = false;
  movie.addEventListener('error', () => { failed = true; });

  const clamp = n => Math.min(1, Math.max(0, n));
  const ease = n => clamp(n)**2 * (3-2*clamp(n));
  const layer = canvas.parentElement;
  const detail = layer.querySelector('.detail');
  let renderer, ctx, lastSize, lastDetail = -1;
  let generation = 0, loading = 0;
  const queue = new Set();
  const cover = new Image();
  let center=-1, moved=false;

  // Priorizar el tramo solicitado. Cargar el resto de dos en dos para evitar
  // volver a decodificar las hojas al invertir el desplazamiento.
  function pump() {
    while (loading < 2 && queue.size) {
      const id = queue.values().next().value;
      const token = generation;
      queue.delete(id);
      loading++;
      sheets.set(id,null);
      const img = new Image();
      img.src = '/assets/inicio/media/scroll/' + (id === 'motion' ? 'motion.png' : id+'.webp');
      img.decode().then(() => {
        if (token !== generation) return;
        if (!sheets.has(id)) return;
        sheets.set(id,img);
        if (renderer && window.requestIdleCallback) {
          requestIdleCallback(() => {
            if (token === generation && sheets.get(id)===img) renderer?.warm(img);
          });
        }
      }).catch(() => {
        // Si una hoja falla se mantiene la toma más cercana y el MP4 en reposo.
      }).finally(() => {
        if (token !== generation) return;
        loading--;
        pump();
      });
    }
  }
  // Conserva hasta cinco hojas en la GPU. El mapa se usa solo al desplazarse.
  function prepare(index,active) {
    if(index===center && (!active || moved))return;
    const dir=index<center?-1:1;
    moved ||= active;
    center=index;
    const wanted=moved?[index,index+dir,index-dir,index+2*dir,index-2*dir]:[index];
    if(renderer && moved && !navigator.connection?.saveData)wanted.splice(2,0,'motion');
    for(const [id,img] of sheets){
      if(!wanted.includes(id)){
        if(img)renderer?.release(img);
        sheets.delete(id);
      }
    }
    queue.clear();
    for(const id of wanted){
      if((id==='motion'||(id>=0&&id<15))&&!sheets.has(id))queue.add(id);
    }
    pump();
  }

  function place(t) {
    const width = innerWidth, height = innerHeight;
    const pull = ease((t-.066)/.326), pan = ease((t-.68)/.215);
    const h = Math.min(height*.805,width*.69)*(1-pull) + Math.min(height*.84,width*.83)*pull;
    const x = width*(.728-.438*pull+.405*pan) - h*4/9;
    const y = (height-h)*.64*(1-pull)+(height-h)*.47*pull;
    layer.style.transform = 'translate3d('+x+'px,'+y+'px,0) scale('+(h/1080)+')';
  }
  function draw2D(image,n,opacity) {
    ctx.globalAlpha = opacity;
    ctx.drawImage(image,n%4*480,Math.floor(n%16/4)*540,480,540,0,0,canvas.width,canvas.height);
  }
  let previousPosition=-1, previousSize='';
  function drawSheets(position,target,n,size){
    if (renderer === undefined) {
      renderer = createOrbitRenderer(canvas);
      if (!renderer) ctx=canvas.getContext('2d');
    }
    prepare(Math.floor(n/16),position>0 || target>0);
    const base=Math.floor(position);
    let first=sheets.get(Math.floor(base/16));
    let second=sheets.get(Math.floor(Math.ceil(position)/16));
    const map=sheets.get('motion');
    const key=[position.toFixed(3),size,!!map,!!first,!!second].join(':');
    if (key!==painted && (first || second)) {
      const start=first ? base : base+1;
      const mix=first && second ? position-base : 0;
      first ||= second;
      second ||= first;
      if (renderer) renderer.draw(first,second,map,start,mix);
      else {
        draw2D(first,start,1);
        if (mix) draw2D(second,start+1,mix);
      }
      painted=key;
      document.body.classList.add('scene-on');
    }
  }
  function render(position, target) {
    const n = Math.round(position), now = performance.now();
    const size = innerWidth+'x'+innerHeight;
    if (lastDetail>=0 && Math.abs(position-target)>.03) {
      detail.classList.remove('sharp');
      lastDetail = -1;
      settled = now + 160;
    }
    if (n!==desired || lastSize!==size) {
      settled = now+160;
      desired=n;
      lastSize=size;
      lastDetail=-1;
      detail.classList.remove('sharp');
    }
    if (!cover.src)cover.src='/assets/inicio/media/entrada.webp';
    const updated=clip.draw(position/last);
    if(lastDetail===n && position===target)return;
    if(position!==previousPosition || previousSize!==size){
      place(position/last);
      previousPosition=position;
      previousSize=size;
    }
    if(updated===null)drawSheets(position,target,n,size);
    else if(updated)document.body.classList.add('scene-on');
    if (failed || now<settled || Math.abs(position-target)>.03 || lastDetail===n) return;
    if(n===0 && cover.naturalWidth){
      place(0);
      detail.getContext('2d').drawImage(cover,0,0);
      detail.classList.add('sharp');
      lastDetail=0;
      document.body.classList.add('scene-on');
      return;
    }
    if(n===0 || navigator.connection?.saveData)return;
    // No competir con la secuencia durante las pausas breves del gesto.
    if(!objectURL && now<settled+500)return;
    loadMovie();
    if (movie.readyState<1 || movie.seeking) return;
    const time=(n+.25)/24;
    if (Math.abs(movie.currentTime-time)>.015) { movie.currentTime=time; return; }
    if (movie.readyState<2) return;
    place(position/last);
    detail.getContext('2d').drawImage(movie,0,0,detail.width,detail.height);
    detail.classList.add('sharp');
    lastDetail=n;
    document.body.classList.add('scene-on');
  }

  function reset() {
    clip.close();
    painted = '';
    document.body.classList.remove('scene-on');
    generation++;
    center=-1; moved=false;
    loading=0;
    lastDetail=-1;
    desired=-1;
    queue.clear();
    renderer?.clear();
    detail.classList.remove("sharp");
    sheets.clear();
    request?.abort();
    request = null;
    if (objectURL) URL.revokeObjectURL(objectURL);
    objectURL = null;
    if (movie.src) { movie.removeAttribute('src'); movie.load(); }
    failed = false;
  }
  return {render, reset, last, source};
}

// En móvil, el primer gesto recorre la entrada de Rochele. Solo se descargan
// los primeros dos segundos del vídeo, sin cargar el máster 4K.
function mobileWalk(poster){
  const surface=document.createElement('canvas');
  surface.width=480;surface.height=540;
  surface.className=poster.className;
  surface.setAttribute('role','img');
  surface.setAttribute('aria-label',poster.alt);
  const ctx=surface.getContext('2d',{alpha:false});
  const clip=sequence(surface,'pasos');
  const sheets=[];
  let position=0,painted=-1;
  function load(id){
    if(id>2||sheets[id]!==undefined)return;
    const image=new Image();
    sheets[id]=null;
    image.src='/assets/inicio/media/scroll/'+id+'.webp';
    image.decode().then(()=>{sheets[id]=image}).catch(()=>{});
  }
  function draw(index,alpha){
    ctx.globalAlpha=alpha;
    ctx.drawImage(sheets[index>>4],index%4*480,(index>>2)%4*540,480,540,0,0,480,540);
  }
  return (enabled,delta)=>{
    if(!enabled||navigator.connection?.saveData){
      clip.close();
      if(surface.isConnected)surface.replaceWith(poster);
      return;
    }
    if(scrollY>innerHeight*1.25)return;

    const target=47*Math.max(0,Math.min(1,scrollY/(innerHeight*.82)));
    const remaining=target-position;
    position+=Math.sign(remaining)*Math.min(Math.abs(remaining)*(1-Math.exp(-delta/85)),delta*.085);
    if(Math.abs(position-target)<.01)position=target;
    const updated=clip.draw(position/47);
    if(updated!==null){
      if(updated&&!surface.isConnected)poster.replaceWith(surface);
      return;
    }
    load(0);
    if(scrollY>0){load(1);load(2)}
    if(position===painted&&surface.isConnected)return;
    const frame=Math.floor(position);
    if(!sheets[frame>>4]||!sheets[Math.ceil(position)>>4])return;
    draw(frame,1);
    if(frame<position)draw(frame+1,position-frame);
    painted=position;
    if(!surface.isConnected)poster.replaceWith(surface);
  };
}
