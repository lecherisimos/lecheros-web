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

// El navegador decodifica y presenta los cuadros. El scroll solo informa
// si el video está a la vista, nunca hace búsquedas cuadro a cuadro.
const film=document.querySelector('video');
const controls=document.querySelector('.controls');
const toggle=controls.querySelector('button');
const range=controls.querySelector('input');
const clock=controls.querySelector('output');
let visible=false;
let auto=!motion.matches && !navigator.connection?.saveData;
film.controls=false;
controls.hidden=false;
film.muted=true;

function showState(){
  const state=film.ended?'replay':film.paused?'play':'pause';
  const label={play:'Reproducir',pause:'Pausar',replay:'Volver a ver'};
  toggle.setAttribute('aria-label',label[state]+' animación');
  toggle.querySelector('use').setAttribute('href','#'+state);
}
function play(){
  if(film.ended)film.currentTime=0;
  film.play().catch(()=>{showState()});
}
function sync(){
  if(!visible || document.hidden || document.querySelector('dialog[open]')) film.pause();
  else if(auto && !film.ended) play();
}
new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=.25;
  sync();
},{threshold:[0,.25]}).observe(film);
document.addEventListener('visibilitychange',sync);
new MutationObserver(sync).observe(document.querySelector('#availability-dialog'),{attributes:true,attributeFilter:['open']});
motion.addEventListener('change',()=>{
  if(motion.matches){auto=false;film.pause();}
});
toggle.onclick=()=>{
  auto=film.paused;
  if(auto) play();
  else film.pause();
};
for(const event of ['play','pause','ended'])film.addEventListener(event,showState);
film.onended=()=>{auto=false;};
let pendingTime=null;
film.ontimeupdate=()=>{
  if(pendingTime!==null)return;
  range.value=film.currentTime;
  range.style.setProperty('--played',film.currentTime*10+'%');
  clock.textContent='0:'+String(Math.floor(film.currentTime)).padStart(2,'0')+' / 0:10';
};
// Algunos servidores de desarrollo no aceptan peticiones por rango.
// En ese caso solo al buscar se crea una copia local del MP4.
let preparing=false;
async function seek(){
  if(pendingTime===null||preparing)return;
  if(!film.readyState){
    film.preload='auto';
    return;
  }
  if(!film.seekable.length||film.seekable.end(0)===0){
    if(film.src.startsWith('blob:'))return;
    preparing=true;
    try{
      const response=await fetch(film.src);
      if(!response.ok)throw Error(response.status);
      film.src=URL.createObjectURL(await response.blob());
      if(auto)sync();
    }catch{
      pendingTime=null;
      range.disabled=true;
    }finally{
      preparing=false;
    }
    return;
  }
  film.currentTime=pendingTime;
  pendingTime=null;
}
film.addEventListener('canplay',seek);
range.oninput=()=>{
  pendingTime=Number(range.value);
  range.style.setProperty('--played',pendingTime*10+'%');
  seek();
};
film.onerror=()=>{
  controls.hidden=true;
  film.removeAttribute('controls');
};
