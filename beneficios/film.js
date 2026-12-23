const buttons = document.querySelectorAll('[data-role]');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

function selectRole(role) {
  for (const button of buttons) {
    button.setAttribute('aria-pressed',button.dataset.role===role);
  }
  for (const block of document.querySelectorAll('[data-copy]')) {
    block.hidden=block.dataset.copy!==role;
  }
}
for (const button of buttons) {
  button.addEventListener('click',()=>selectRole(button.dataset.role));
}
if(new URLSearchParams(location.search).get('rol')==='participar') selectRole('participar');

import {openFrames} from './frames.js';

const video=document.querySelector('video');
const journey=document.querySelector('.journey');
const panel=journey.querySelector('.benefits');
const controls=journey.querySelector('.controls');
const toggle=controls.querySelector('button');
const range=controls.querySelector('input');
const output=controls.querySelector('output');
const articles=journey.querySelectorAll('article');
let frames, fallback=false, pending=0, start=0, distance=1;
let current=0, direction=1, scene=-1, last=0, playing=false;
const clamp=n=>Math.min(1,Math.max(0,n));

function progress(){return clamp((scrollY-start)/distance);}
function go(p){window.scrollTo({top:start+p*distance,behavior:'instant'});}
function schedule(){
  if(!pending)pending=requestAnimationFrame(update);
}
function stop(){
  playing=false;
  schedule();
}
const film=panel.querySelector('.film');
const milk=panel.querySelector('.milk');
const finale=panel.querySelector('.finale');
const labels=finale.querySelectorAll('span');
const title=panel.querySelector('h1');
const choice=panel.querySelector('.choice');
const demos=panel.querySelectorAll('.demo');
let layout,cut=false;
function measure(){
  start=journey.offsetTop-document.querySelector('.le-nav').offsetHeight;
  distance=Math.max(1,journey.offsetHeight-panel.offsetHeight);
  const box=(film.querySelector('canvas')||video).getBoundingClientRect();
  const bounds=panel.getBoundingClientRect();
  const ring=finale.querySelector('.orbit').getBoundingClientRect();
  layout={x:box.left-bounds.left+box.width*460/960,y:box.top-bounds.top+box.height*526/800,
    w:box.width*400/960,endX:bounds.width/2,endY:ring.top-bounds.top+ring.height/2,endW:ring.width*.59};
  schedule();
}

// Contorno del vaso en el último cuadro de recorrido.mp4 (960 × 800).
function isolate(){
  const source=film.querySelector('canvas')||video;
  if(source===video && (video.seeking||video.currentTime<9.7||video.readyState<2))return;
  if(source!==video && !frames?.atEnd())return;
  const ctx=milk.getContext('2d');
  ctx.save();
  ctx.translate(-260,-291);
  ctx.clip(new Path2D('M263 308 C264 292 656 292 658 308 L595 728 Q591 758 459 758 Q337 758 328 728 Z'));
  ctx.drawImage(source,0,0,960,800);
  // El borde y el pie son traslúcidos sobre el nuevo fondo.
  ctx.globalCompositeOperation='destination-in';
  const alpha=ctx.createLinearGradient(0,300,0,754);
  for(const [t,a] of [[0,.85],[.05,.45],[.19,.35],[.25,1],[.85,1],[.92,.52],[1,.78]])
    alpha.addColorStop(t,'rgba(0,0,0,'+a+')');
  ctx.fillStyle=alpha;
  ctx.fillRect(260,291,400,470);
  ctx.restore();
  cut=true;
}
function ease(a,b){
  const t=clamp((current-a)/(b-a));
  return t*t*(3-2*t);
}
function render(){
  const end=ease(.731,.835);
  const fade=1-ease(.63,.70);
  const next=current<.22?0:current<.45?1:2;
  if(next!==scene){
    scene=next;
    articles.forEach((a,i)=>a.classList.toggle('current',i%3===scene));
  }
  title.style.opacity=1-ease(.185,.217);
  choice.style.opacity=fade;
  choice.inert=fade<.5;
  articles.forEach(a=>a.style.opacity=a.classList.contains('current')?fade:0);
  journey.classList.toggle('done',current>.75);
  demos.forEach(a=>{
    a.style.opacity=current>.75?ease(.9,.96):fade;
    a.inert=current>.67&&current<.93;
  });
  if(current>=.68&&!cut)isolate();
  film.style.opacity=1-ease(.69,.741);
  milk.style.opacity=cut?ease(.68,.715):0;
  if(current>=.68){
    const {x,y,w,endX,endY,endW}=layout;
    milk.style.left='0';
    milk.style.top='0';
    milk.style.transform='translate3d('+(x+(endX-x)*end-200)+'px,'+(y+(endY-y)*end-235)+'px,0) rotate('+(-9*end)+'deg) scale('+((w+(endW-w)*end)/400)+')';
  }
  finale.style.opacity=ease(.75,.835);
  labels.forEach((el,i)=>{
    const p=ease(.78+i*.029,.84+i*.029);
    el.style.opacity=p;
    el.style.transform='translateY('+((1-p)*16)+'px)';
  });
}
function update(time){
  pending=0;
  if(!journey.classList.contains('scrub'))return;
  const dt=last?Math.min(64,time-last):16;
  last=time;
  const before=current;
  if(playing){
    current=clamp(current+dt/15000);
    go(current);
    if(current>=1)playing=false;
  }else{
    const target=progress();
    current+=(target-current)*(1-Math.exp(-dt/78));
    if(Math.abs(target-current)<.0005)current=target;
  }
  if(before!==current)direction=current>before?1:-1;
  const fraction=clamp(current/.68);
  frames?.draw(fraction,direction);
  if(fallback && !video.seeking && video.readyState>=1){
    const target=Math.min(479/48,fraction*10);
    if(Math.abs(video.currentTime-target)>.01)video.currentTime=target;
  }
  render();
  range.value=current*10;
  range.setAttribute('aria-valuetext',Math.round(current*100)+'%');
  range.style.setProperty('--played',current*100+'%');
  const state=playing?'pause':current>=.999?'replay':'play';
  if(toggle.dataset.state!==state){
    toggle.dataset.state=state;
    toggle.setAttribute('aria-label',({pause:'Pausar',play:'Reproducir',replay:'Volver a ver'})[state]+' animación');
    toggle.querySelector('use').setAttribute('href','#'+state);
    output.textContent=state==='replay'?'Sube ↑':playing?'Pausar':'Desliza ↓';
  }
  if(playing||Math.abs(current-progress())>.0005)schedule();
  else last=0;
}

function nativeSeek(){
  if(fallback||!journey.classList.contains('scrub'))return;
  fallback=true;
  video.preload='auto';
  video.onloadeddata=video.onseeked=schedule;
  video.load();
}
function standardVideo(){
  journey.classList.remove('scrub','done');
  for(const el of [title,choice,film,...articles,...demos]){
    el.style.opacity='';
    el.inert=false;
  }
  frames?.close();
  controls.hidden=true;
  video.controls=true;
  video.hidden=false;
  playing=false;
}
function init(){
  if(motion.matches||navigator.connection?.saveData)return;
  if(matchMedia('(max-width: 600px), (max-height: 520px)').matches){
    video.src='/beneficios/media/movil.mp4';
    video.width=576;
    video.height=480;
  }
  video.controls=false;
  controls.hidden=false;
  journey.classList.add('scrub');
  measure();
  new ResizeObserver(measure).observe(panel);
  window.addEventListener('resize',measure);
  window.addEventListener('scroll',schedule,{passive:true});
  for(const event of ['touchstart','pointerdown','wheel','keydown']){
    window.addEventListener(event,e=>{
      if(playing && !toggle.contains(e.target))stop();
    },{passive:true});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  range.oninput=()=>{
    playing=false;
    const next=Number(range.value)/10;
    direction=next<current?-1:1;
    current=next;
    go(current);
    schedule();
  };
  toggle.onclick=()=>{
    if(playing)return stop();
    if(current>=.999)current=0;
    playing=true;
    last=0;
    schedule();
  };
  video.onerror=standardVideo;
  openFrames(video,schedule,nativeSeek).then(result=>{
    if(!journey.classList.contains('scrub'))return result.close();
    frames=result;
    schedule();
  }).catch(nativeSeek);
}
motion.addEventListener('change',()=>{
  if(motion.matches)standardVideo();
  else location.reload();
});
init();
