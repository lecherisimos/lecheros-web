import {buildCarton} from './carton.js';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
// Sin WebGL, conservar la imagen estática, el scroll nativo y la demo.
const canvas = document.createElement('canvas');
const webgl = canvas.getContext('webgl2',{alpha:true,antialias:true});
if(webgl) await startRochele();

async function startRochele(){
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let reduced = motionPreference.matches;
const touch = matchMedia('(pointer: coarse)').matches;
let mobile = innerWidth<=600 || innerHeight<=520;
let width = innerWidth, height = innerHeight;
const colors = ['#fed766','#6883ba','#cd2d76','#f5d3e3','#b0e298','#3d3b8e'];
const moods = ['Con actitud','Con tu gente','Con curiosidad','Con buena leche'];
const backgrounds = ['#fed766','#f5d3e3','#b0e298','#c5d3ef'];
const assets = ['/assets/inicio/media/mascot-malote-3.webp','/artifacts/brand-kit/img/rochele-3d/selfie.webp','/artifacts/brand-kit/img/rochele-3d/hablando.webp','/artifacts/brand-kit/img/rochele-3d/ganaste.webp'];
const wheel = document.querySelector('.wheel');
const finalBubbles=document.querySelector('.allBulles');finalBubbles.textContent='';const bubbleSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');bubbleSvg.setAttribute('viewBox','0 0 1400 600');bubbleSvg.setAttribute('preserveAspectRatio','none');[[120,140,22],[260,420,10],[400,90,14],[540,500,26],[700,200,9],[860,460,18],[980,110,12],[1120,380,24],[1260,180,10],[1330,520,16],[620,330,7],[200,300,13]].forEach(([horizontal,vertical,radius])=>{const circle=document.createElementNS('http://www.w3.org/2000/svg','circle');circle.setAttribute('cx',horizontal);circle.setAttribute('cy',vertical);circle.setAttribute('r',radius);circle.setAttribute('fill','none');circle.setAttribute('stroke','#2c2a66');circle.setAttribute('stroke-width','1.5');bubbleSvg.append(circle);});finalBubbles.append(bubbleSvg);
for (let index = 0; index < 8; index++) {
  const step = document.createElement('div'); step.className = 'step'; step.style.transform = `rotate(${45*index}deg)`;
  step.innerHTML = `<div class="stepChild"><div class="half left"><div class="art"><img src="${assets[index%4]}" alt=""></div></div><div class="half right"><div class="art"><img src="${assets[(index+1)%4]}" alt=""></div></div></div>`; wheel.append(step);
}
document.querySelectorAll('.rainbow').forEach(block => {
  [...block.childNodes].forEach(node => { if (node.nodeType !== Node.TEXT_NODE) return; const fragment = document.createDocumentFragment(); [...node.textContent].forEach((letter,index) => { const span = document.createElement('span');span.textContent = letter === ' ' ? '\u00a0' : letter;span.style.color = colors[index%6];fragment.append(span); });node.replaceWith(fragment); });
});
gsap.registerPlugin(ScrollTrigger);
let lenis;
const lenisTick = time => lenis?.raf(time*1000);
function configureLenis(){gsap.ticker.remove(lenisTick);lenis?.destroy();lenis=undefined;if(!touch&&!reduced){lenis=new Lenis({lerp:.12});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(lenisTick);gsap.ticker.lagSmoothing(0);}}
configureLenis();lenis?.stop();
const demoSection=document.querySelector("#demo");
const renderer = new THREE.WebGLRenderer({canvas,context:webgl,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,touch?1.5:2));renderer.toneMapping = THREE.ACESFilmicToneMapping;renderer.outputColorSpace = THREE.SRGBColorSpace;
function canvasSize(){
  if(mobile) return Math.min(width*.9,height*.92);
  return Math.min(900,height*.82,Math.max(650,width/2));
}
let size=canvasSize();
renderer.setSize(size,size);
const scene = new THREE.Scene();
const environment = new THREE.PMREMGenerator(renderer);scene.environment = environment.fromScene(new RoomEnvironment(),.04).texture;
scene.add(new THREE.AmbientLight(0xffffff,.45));const light = new THREE.DirectionalLight(0xffffff,.6);light.position.set(-30,40,60);scene.add(light);
const camera = new THREE.PerspectiveCamera(40,1,1,200);camera.position.set(0,width<650?.6:0,width<650?70:84);
const group = new THREE.Group(), groupMouse = new THREE.Group(), carton = new THREE.Group();scene.add(group);group.add(groupMouse);groupMouse.add(carton);
const printGroup=new THREE.Group();
carton.add(printGroup);
printGroup.rotation.set(.065,-.29,-.035);
const {body,labels,side,sideTextures,cap,capMaterial,pivot}=await buildCarton(printGroup,renderer,backgrounds);
const stripe=document.createElement('canvas');stripe.width=64;stripe.height=512;const context=stripe.getContext('2d');context.fillStyle='#fed766';context.fillRect(0,0,64,512);context.strokeStyle='#3d3b8e';context.lineWidth=24;for(let offset=-64;offset<600;offset+=64){context.beginPath();context.moveTo(0,offset);context.lineTo(64,offset+64);context.stroke();}const stripeTexture=new THREE.CanvasTexture(stripe);stripeTexture.wrapT=THREE.RepeatWrapping;stripeTexture.repeat.y=3;stripeTexture.colorSpace=THREE.SRGBColorSpace;const strawGroup=new THREE.Group();strawGroup.rotation.z=-.32;pivot.add(strawGroup);const straw=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,18,24),new THREE.MeshStandardMaterial({map:stripeTexture}));straw.position.y=6;strawGroup.add(straw);const open={p:0};
document.querySelector('.mainCanvas').append(renderer.domElement);document.querySelector('.fallback').hidden=true;document.body.classList.add('enhanced');
// El giro se anima en ráfagas. En reposo basta el último cuadro en móvil.
let renderedPose='';
renderer.domElement.addEventListener('webglcontextrestored',()=>{renderedPose='';});
gsap.ticker.add(()=>{
  if(document.hidden||scrollY>=(mobile?Math.max(560,height):demoSection.offsetTop))return;
  if(touch&&mobile){
    const pose=[size,current,group.rotation.y,carton.rotation.y,carton.position.x,open.p].join('/');
    if(renderedPose===pose)return;
    renderedPose=pose;
  }
  cap.position.y=1.65+9*open.p;cap.rotation.y=1.2*Math.PI*open.p;capMaterial.opacity=Math.max(0,1-1.6*open.p);cap.visible=capMaterial.opacity>.01;strawGroup.visible=open.p>.02;strawGroup.scale.y=Math.max(.001,open.p);renderer.render(scene,camera);});
if(!touch){const follow=[gsap.quickTo(groupMouse.position,'x',{duration:.6,ease:'power3'}),gsap.quickTo(groupMouse.position,'y',{duration:.6,ease:'power3'}),gsap.quickTo(groupMouse.rotation,'y',{duration:.6,ease:'power3'}),gsap.quickTo(groupMouse.rotation,'x',{duration:.6,ease:'power3'}),gsap.quickTo(groupMouse.rotation,'z',{duration:.6,ease:'power3'})];addEventListener('mousemove',event=>{if(reduced)return;follow[0](2*(event.clientX/width-.5));follow[1](-4*(event.clientY/height-.5));follow[2]((event.clientX/width-.5)/2);follow[3]((event.clientY/height-.5)*Math.PI/12);follow[4]((event.clientX/width-.5)/10);});}
let current=0,stepIndex=0,rotationHome=0,busy=false,paused=reduced,autoplay;
let userPaused=false;
const swayTweens=[];
function idle(){swayTweens.splice(0).forEach(tween=>tween.kill());if(touch||reduced||scrollY>height*.15)return;const active=wheel.children[((stepIndex%8)+8)%8];active.querySelectorAll('.art').forEach((art,index)=>swayTweens.push(gsap.to(art,{rotation:index?13.6:-10.4,scale:1.015,duration:index?2.3:2.1,repeat:-1,yoyo:true,ease:'sine.inOut'})));}
const pillText=document.querySelector('.pill span');
const pillObserver=new MutationObserver(()=>{if(reduced)return;gsap.fromTo(pillText,{autoAlpha:0},{autoAlpha:1,duration:.2,delay:.2});});pillObserver.observe(pillText,{childList:true});
const moodObserver=new MutationObserver(()=>idle());moodObserver.observe(document.body,{attributes:true,attributeFilter:['data-flavour']});
let previousPillWidth=document.querySelector('.pill').getBoundingClientRect().width;
const morphObserver=new MutationObserver(()=>{const pill=document.querySelector('.pill');gsap.set(pill,{width:'auto'});const targetWidth=pill.getBoundingClientRect().width;if(!reduced)gsap.fromTo(pill,{width:previousPillWidth},{width:targetWidth,duration:.5,ease:'power4.inOut',onComplete:()=>gsap.set(pill,{width:'auto'})});previousPillWidth=targetWidth;});morphObserver.observe(pillText,{childList:true});
addEventListener('scroll',()=>{if(scrollY>height*.15)swayTweens.splice(0).forEach(tween=>tween.kill());else if(!swayTweens.length)idle();},{passive:true});
const status=document.querySelector('.status');
function schedule(wait=6){autoplay?.kill();if(!paused&&!reduced)autoplay=gsap.delayedCall(wait,()=>{if(!document.hidden&&!busy&&scrollY<height*.15)change(1);else schedule();});}
let queued=0;
function change(direction){
  if(busy){queued=direction;return;}
  current=(current+direction+4)%4;
  rotationHome-=45*direction;
  stepIndex+=direction;
  document.body.dataset.flavour=current;
  document.documentElement.style.setProperty('--hero',backgrounds[current]);
  pillText.textContent=moods[current];
  status.textContent=(current+1)+' de 4';
  const applyPrint=()=>{
    body.material[4]=body.material[5]=labels[current];
    side.map=sideTextures[current];
  };
  if(reduced){
    applyPrint();
    gsap.set(wheel,{rotation:rotationHome});
    return;
  }
  busy=true;
  autoplay?.kill();
  // La cara delantera se actualiza de espaldas. La trasera conserva su
  // impresión hasta quedar oculta al final del giro.
  const phase={t:0};
  let changed=false;
  const spinTimeline=gsap.timeline({onComplete:()=>{
    carton.rotation.set(0,0,0);
    carton.position.set(0,0,0);
    applyPrint();
    busy=false;
    if(queued){const next=queued;queued=0;change(next);}
    else schedule();
  }});
  spinTimeline.to(phase,{t:1,duration:1.08,ease:'sine.inOut',onUpdate:()=>{
    const t=phase.t,lift=Math.sin(Math.PI*t);
    carton.rotation.y=direction*2*Math.PI*t;
    carton.rotation.z=-direction*.075*Math.sin(2*Math.PI*t);
    carton.position.y=lift*1.05;
    carton.position.x=-direction*.68*lift;
    if(!changed&&t>.45){
      body.material[4]=labels[current];
      side.map=sideTextures[current];changed=true;
    }
  }},0).to(wheel,{rotation:rotationHome,duration:1.08,ease:'power1.inOut'},0);
}
document.querySelector('.heroNext').onclick=()=>change(1);document.querySelector('.heroPrev').onclick=()=>change(-1);document.querySelector('.sliderNav').onkeydown=event=>{if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();change(event.key==='ArrowRight'?1:-1);}};document.querySelector('.pause').onclick=event=>{userPaused=!userPaused;paused=reduced||userPaused;event.currentTarget.textContent=paused?'▶':'Ⅱ';event.currentTarget.setAttribute('aria-label',paused?'Reanudar cambio automático':'Pausar cambio automático');schedule();};
let touchStart;
document.addEventListener('touchcancel',()=>{touchStart=null;},{passive:true});
const hero = document.querySelector('.part1');
hero.addEventListener('touchstart',event=>{touchStart=event.touches.length===1?event.touches[0]:null;},{passive:true});
hero.addEventListener('touchend',event=>{
  if(!touchStart)return;
  const dx=event.changedTouches[0].clientX-touchStart.clientX;
  const dy=event.changedTouches[0].clientY-touchStart.clientY;
  if(Math.abs(dx)>Math.max(45,Math.abs(dy)*1.5))change(dx<0?1:-1);
  touchStart=null;
},{passive:true});
document.querySelector('.try-demo').onclick=event=>{
  event.preventDefault();
  history.replaceState(null,'','#demo');
  if(lenis)lenis.scrollTo(demoSection,{duration:.9,force:true});
  else demoSection.scrollIntoView({behavior:reduced?'instant':'smooth'});
};
const angles=[0,25,50,75,100,130];
function bubbles(){if(width<=768||reduced)return;const point=new THREE.Vector3(0,4,0);pivot.localToWorld(point);point.project(camera);const bounds=renderer.domElement.getBoundingClientRect();for(let index=0;index<9;index++){const bubble=document.createElement('i');bubble.className='bubble';const radius=4+index%6*2;bubble.style.cssText=`width:${radius*2}px;height:${radius*2}px;left:${bounds.left+(point.x+1)*bounds.width/2}px;top:${bounds.top+(1-point.y)*bounds.height/2}px`;document.querySelector('.bubbles').append(bubble);gsap.fromTo(bubble,{opacity:0,scale:.3},{opacity:1,scale:1,x:(index-4)*20,y:-90-index*24,duration:1.1+index*.1,delay:.1+.08*index,ease:'power2.out',onComplete:()=>gsap.to(bubble,{opacity:0,duration:.35,onComplete:()=>bubble.remove()})});}}
let scrollContext;
function configureScroll(){scrollContext?.revert();scrollContext=gsap.context(()=>{
if(!mobile&&!reduced)document.querySelectorAll('.cercle').forEach((element,index)=>gsap.set(element,{rotation:angles[index]}));
if(!reduced&&!mobile){const scroll={trigger:'.part1',start:'top top',end:'bottom bottom',scrub:.24};gsap.timeline({scrollTrigger:scroll,defaults:{ease:'power1.inOut'}}).to(group.rotation,{x:1.12*Math.PI,y:-Math.PI,z:-Math.PI},0).to(renderer.domElement,{y:Math.min(.58*size+(height-size)/2,.5*height-.1*size)},0).to(group.position,{z:20},0).to(camera.position,{y:8},0);gsap.to('.half.left',{xPercent:-50,yPercent:-80,rotation:-20,ease:'none',scrollTrigger:scroll});gsap.to('.half.right',{xPercent:50,yPercent:-80,rotation:20,ease:'none',scrollTrigger:scroll});gsap.to('.hero-heading',{opacity:0,scrollTrigger:{...scroll,end:'+=500'}});gsap.to('.pillWrap',{yPercent:260,duration:.4,scrollTrigger:{trigger:'.part1',start:()=>`${height} top`,toggleActions:'play none reverse none'}});gsap.to('.arrows',{xPercent:140,duration:.4,scrollTrigger:{trigger:'.part1',start:()=>`${height} top`,toggleActions:'play none reverse none'}});gsap.from('.arc',{scaleY:0,ease:'none',scrollTrigger:{trigger:'.sectionCercle',start:`top bottom-=${.06*width}`,end:'top top',scrub:.24}});gsap.timeline({scrollTrigger:{trigger:'.sectionCercle',start:'top top',end:`+=${2.25*width}`,scrub:.24,pin:true,anticipatePin:1,onEnter:()=>{gsap.to(open,{p:1,duration:.7,delay:.1,ease:'power2.out'});bubbles();},onLeaveBack:()=>gsap.to(open,{p:0,duration:.5,delay:.1,ease:'power4.in'}),onToggle:self=>document.querySelector('.sectionCercle').classList.toggle('active',self.isActive)}}).to('.ring',{rotation:-130,duration:1,ease:'none'},0).to(printGroup.rotation,{y:2*Math.PI-.29,duration:1,ease:'power1.inOut'},0).fromTo('.allBulles',{xPercent:20},{xPercent:0,duration:.5,ease:'power1.out'},.5);ScrollTrigger.create({trigger:'#demo',start:'top bottom',onEnter:()=>gsap.to('.mainCanvas',{autoAlpha:0,duration:.2}),onLeaveBack:()=>gsap.to('.mainCanvas',{autoAlpha:1,duration:.2})});}
if(mobile&&!reduced){document.querySelectorAll('.data').forEach((card,index)=>gsap.fromTo(card,{yPercent:14,x:0,rotation:index%2?2:-2},{yPercent:0,x:0,rotation:0,scrollTrigger:{trigger:card,start:'top bottom',end:'top 55%',scrub:.16}}));ScrollTrigger.create({trigger:'.sectionCercle',start:'top bottom',end:'bottom top',onToggle:self=>document.querySelector('.sectionCercle').classList.toggle('active',self.isActive)});}
});}
configureScroll();
addEventListener('scroll',()=>{
  document.body.classList.toggle('reading',scrollY>height*.4);
  document.body.classList.toggle('in-demo',demoSection.getBoundingClientRect().top<innerHeight*.5);},{passive:true});
const intro=document.querySelector('#intro');let introTimeline,started=false;
function entrance(){if(started)return;started=true;intro.hidden=true;
if(touch){
  document.body.classList.remove('locked');
  if(!reduced){
    gsap.from(group.rotation,{y:-1.1,duration:.86,ease:'power2.out'});
    gsap.from('.mainCanvas',{y:height*.09,duration:.78,ease:'power3.out'});
    gsap.from('.step:first-child .art',{scale:.6,opacity:0,duration:.55,ease:'power2.out'});
    schedule(5);
  }
  gsap.set('#wipe',{opacity:0});
  return;
}
gsap.to('#wipe',{opacity:0,duration:.25});if(reduced){lenis?.start();return;}gsap.from(group.rotation,{x:.15,y:-1.25,z:.08,duration:1,delay:.04,ease:'power2.out'});gsap.from('.mainCanvas',{y:height*.18,duration:1,delay:.04,ease:'power2.out',onComplete:()=>{document.body.classList.remove('locked');lenis?.start();schedule(5);}});gsap.from('.step:first-child .left',{xPercent:-100,rotation:-40,duration:1.2,delay:.08,ease:'power2.out'});gsap.from('.step:first-child .right',{xPercent:100,rotation:40,duration:1.2,delay:.08,ease:'power2.out'});gsap.from('.arrows',{opacity:0,y:12,duration:.55,delay:.24,ease:'power2.out'});gsap.from('.pillWrap',{opacity:0,y:12,duration:.55,delay:.24,ease:'power2.out'});}
if(location.hash){started=true;gsap.set("#wipe",{opacity:0});lenis?.start();schedule();}else if(reduced)entrance();else{document.body.classList.add('locked');intro.hidden=false;await document.fonts.ready;const letters=[...document.querySelectorAll('.debut span')];gsap.set(letters,{scale:.8,color:'#f9f9f9'});introTimeline=gsap.timeline().timeScale(touch?4.5:3.4);letters.forEach((letter,index)=>{const time=.8+.07*index;introTimeline.to(letter,{scale:1,duration:.6,ease:'power2.out'},time);[...colors,'#2c2a66'].forEach((color,offset)=>introTimeline.set(letter,{color},time+.07*offset));});introTimeline.from('.sideTags span',{autoAlpha:0,yPercent:100,duration:1,stagger:.1,ease:'power2.out'},1.7);for(let index=0;index<12;index++){const spark=document.createElement('span');spark.textContent=index%3===0?'✦':'○';spark.style.cssText=`left:${10+(index*29)%80}%;top:${10+(index*37)%80}%`;document.querySelector('.sparkles').append(spark);introTimeline.from(spark,{y:200,rotation:index*57,scale:.5,opacity:0,duration:1.5,ease:'power2.out'},2+.1*index);}[[.5,1.05,1.1],[.15,1,.55],[.85,1.02,.6],[.32,.78,.45],[.7,.8,.5],[.05,.6,.4],[.95,.55,.42],[.5,.5,.9],[.25,.3,.5],[.78,.25,.55],[.5,.05,.7]].forEach(([left,top,scale],index)=>{const flood=document.createElement('div');flood.className='flood';const diameter=Math.hypot(width,height)*scale;flood.style.cssText=`left:${left*100}%;top:${top*100}%;width:${diameter}px;height:${diameter}px`;document.querySelector('#wipe').append(flood);introTimeline.to(flood,{scale:1,duration:.55,ease:'power3.out'},3.4+.035*index);});introTimeline.call(entrance,[],4.3);document.querySelector('#skip-intro').onclick=()=>{introTimeline.kill();entrance();};}
window.mooState=()=>({current,busy,paused,userPaused,open:open.p,ring:gsap.getProperty('.ring','rotation'),mouseZ:groupMouse.rotation.z,cartonY:carton.rotation.y,touch,reduced,webgl:!!renderer,scrollTriggers:ScrollTrigger.getAll().length});
let resizeTimer;
addEventListener('resize',()=>{
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(()=>{
    if(width===innerWidth && Math.abs(innerHeight-height)<120) return;
    const demoActive=location.hash==='#demo' && document.body.classList.contains('in-demo');
    width=innerWidth;height=innerHeight;mobile=width<=600||height<=520;
    size=canvasSize();
    renderedPose='';
    renderer.setSize(size,size);
    camera.position.z=width<650?70:84;
    updateMotionPreference();
    if(demoActive)window.scrollTo({top:demoSection.offsetTop,behavior:'instant'});
  },160);
});

function updateMotionPreference(){
  const anchor=scrollY>height?document.querySelector('#story'):document.querySelector('#top');
  const previousTop=anchor.getBoundingClientRect().top;
  reduced=motionPreference.matches;
  scrollContext?.revert();
  gsap.globalTimeline.getChildren(true,true,true).forEach(animation=>animation.kill());
  swayTweens.splice(0).forEach(tween=>tween.kill());
  document.querySelector('.bubbles').replaceChildren();
  configureLenis();
  busy=false;queued=0;paused=reduced||userPaused;open.p=0;
  group.rotation.set(0,0,0);group.position.set(0,0,0);
  groupMouse.rotation.set(0,0,0);groupMouse.position.set(0,0,0);
  carton.rotation.set(0,0,0);carton.position.set(0,0,0);
  camera.position.y=width<650?.6:0;
  body.material[4]=labels[current];body.material[5]=labels[current];
  side.map=sideTextures[current];side.color.set('white');side.needsUpdate=true;
  gsap.set([renderer.domElement,'.mainCanvas','.arrows','.pillWrap','.half','.art','.data','.hero-heading','.ring','.cercle','.allBulles'],{clearProps:'transform,opacity,visibility'});
  gsap.set(wheel,{rotation:rotationHome});
  gsap.set('.arc',{scaleY:1});
  document.querySelector('.pill').style.width='';
  gsap.set(pillText,{autoAlpha:1});
  document.body.classList.remove('locked');
  intro.hidden=true;started=true;
  gsap.set('#wipe',{opacity:0});
  document.querySelector('.sectionCercle').classList.remove('active');
  const pauseButton=document.querySelector('.pause');
  pauseButton.disabled=reduced;
  pauseButton.textContent=paused?'▶':'Ⅱ';
  pauseButton.setAttribute('aria-label',reduced?'Cambio automático desactivado por movimiento reducido':paused?'Reanudar cambio automático':'Pausar cambio automático');
  configureScroll();ScrollTrigger.refresh();
  const restoredScroll=scrollY+anchor.getBoundingClientRect().top-previousTop;
  if(lenis)lenis.scrollTo(restoredScroll,{immediate:true});else window.scrollTo({top:restoredScroll,behavior:'instant'});
  if(!reduced){schedule();idle();}
}
motionPreference.addEventListener('change',updateMotionPreference);
document.querySelector('.pause').disabled=reduced;
if(reduced!==motionPreference.matches)updateMotionPreference();

}
