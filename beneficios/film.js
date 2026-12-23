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
function measure(){
  const bar=document.querySelector('.le-nav').offsetHeight;
  let overflow=Math.max(0,panel.offsetHeight+bar-innerHeight);
  // En formato vertical corto, dejar pasar el título antes de fijar el vaso.
  const player=video.parentElement;
  if(overflow>10 && player.offsetTop>100 && innerWidth<=820){
    overflow=Math.max(overflow,player.offsetTop-10);
  }
  panel.style.setProperty('--pin',(bar-overflow)+'px');
  start=journey.offsetTop-bar;
  distance=Math.max(1,journey.offsetHeight-panel.offsetHeight+overflow);
  schedule();
}

function update(time){
  pending=0;
  if(!journey.classList.contains('scrub'))return;
  const dt=last?Math.min(64,time-last):16;
  last=time;
  const before=current;
  if(playing){
    current=clamp(current+dt/10000);
    go(current);
    if(current>=1)playing=false;
  }else{
    const target=progress();
    current+=(target-current)*(1-Math.exp(-dt/78));
    if(Math.abs(target-current)<.0005)current=target;
  }
  if(before!==current)direction=current>before?1:-1;
  frames?.draw(current,direction);
  if(fallback && !video.seeking && video.readyState>=1){
    const target=Math.min(479/48,current*10);
    if(Math.abs(video.currentTime-target)>.01)video.currentTime=target;
  }
  const next=current<.31?0:current<.68?1:2;
  if(next!==scene){
    scene=next;
    articles.forEach((a,i)=>a.classList.toggle('current',i%3===scene));
  }
  range.value=current*10;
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
  journey.classList.remove('scrub');
  frames?.close();
  controls.hidden=true;
  video.controls=true;
  video.hidden=false;
  playing=false;
}
function init(){
  if(motion.matches||navigator.connection?.saveData)return;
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
