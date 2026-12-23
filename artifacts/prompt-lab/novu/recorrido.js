// Una hoja WebP agrupa nueve fotogramas consecutivos de 1280 × 720.
// El MP4 aporta el detalle al detenerse, sin depender de búsquedas durante el giro.
function recorridoRochele(canvas, source) {
  const ctx = canvas.getContext('2d');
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
    fetch(source, { signal: controller.signal })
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

  function sheet(index) {
    if (index < 0 || index > Math.floor(last / 9)) return;
    let entry = sheets.get(index);
    if (!entry) {
      const image = new Image();
      entry = { image, ready: false };
      image.decoding = 'async';
      image.src = 'media/scroll/' + index + '.webp';
      image.decode().then(() => { entry.ready = true; }).catch(() => {});
    }
    sheets.delete(index);
    sheets.set(index, entry);
    if (sheets.size > 4) sheets.delete(sheets.keys().next().value);
    return entry.ready ? entry.image : null;
  }

  const clamp = n => Math.min(1, Math.max(0, n));
  function ease(t) {
    const x = clamp(t);
    return x*x*(3-2*x);
  }

  // Extiende solo el fondo del estudio para dejar sitio al texto y a la marca.
  function draw(image, frame, t) {
    const width = canvas.width, height = canvas.height;
    const pull = ease((t-.11)/.39), pan = ease((t-.68)/.215);
    const h = Math.round(Math.min(height*1.13,width*.97)*(1-pull) + Math.min(height*.84,width*.83)*pull);
    const w = Math.round(h*16/9);
    const x = Math.round(width*(.5-.21*pull+.405*pan)-w/2);
    const y = Math.round(Math.min(height*.29,width*.191)*(1-pull)+(height-h)*.47*pull);
    const video = image === movie;
    const sw = video ? movie.videoWidth : 1280, sh = video ? movie.videoHeight : 720;
    const sx = video ? 0 : (frame%3)*sw, sy = video ? 0 : Math.floor(frame%9/3)*sh;
    function strip(left, size, dx, dw) {
      if (dw <= 0) return;
      ctx.drawImage(image,left,sy,size,sh,dx,y,dw,h);
      if (y > 0) ctx.drawImage(image,left,sy,size,2,dx,0,dw,y);
      if (y+h < height) ctx.drawImage(image,left,sy+sh-2,size,2,dx,y+h,dw,height-y-h);
    }
    strip(sx,sw,x,w);
    strip(sx,2,0,x);
    strip(sx+sw-2,2,x+w,width-x-w);
  }

  function render(position, target) {
    const n = Math.round(position), now = performance.now();
    if (n !== desired) { desired = n; settled = now+150; }
    const index = Math.floor(n/9);
    const image = sheet(index);
    const dir = target < position ? -1 : 1;
    sheet(index+dir);
    if (n%9 < 2 || n%9 > 6) sheet(index-dir);
    let high = false;
    if (!failed && now >= settled && Math.abs(position-target) < .05) {
      loadMovie();
      if (movie.readyState >= 1 && !movie.seeking) {
        const time = (n+.25)/24;
        if (Math.abs(movie.currentTime-time) > .015) movie.currentTime = time;
        else high = movie.readyState >= 2;
      }
    }
    if (!high && !image) return;
    const base = Math.floor(position);
    const blend = high ? 0 : Math.round((position-base)*100)/100;
    const left = blend ? sheet(Math.floor(base/9)) : null;
    const right = blend ? sheet(Math.floor((base+1)/9)) : null;
    const interpolate = left && right;
    const key = [high,n,interpolate ? position.toFixed(2) : '',canvas.width,canvas.height].join(':');
    if (painted === key) return;
    if (interpolate) {
      draw(left,base,position/last);
      ctx.globalAlpha = blend;
      draw(right,base+1,position/last);
      ctx.globalAlpha = 1;
    } else {
      draw(high ? movie : image,n,n/last);
    }
    painted = key;
    document.body.classList.add('scene-on');
  }

  function reset() {
    painted = '';
    document.body.classList.remove('scene-on');
    sheets.clear();
    request?.abort();
    request = null;
    if (objectURL) URL.revokeObjectURL(objectURL);
    objectURL = null;
    if (movie.src) { movie.removeAttribute('src'); movie.load(); }
    failed = false;
  }
  return {render, reset, last, get source() { return objectURL || source; }};
}
