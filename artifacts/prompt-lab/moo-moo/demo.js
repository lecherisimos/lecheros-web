(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Datos de ejemplo. El saldo y la participación solo viven en esta vista.
  const phone = $('.phone'), tabs = all('.demo-tabs button');
  const [minus,plus] = all('.amount button');
  const [prev,next] = all('.demo-arrows button');
  let step=0, units=1;
  function drawDemo(index) {
    const old = step;
    step = index;
    phone.dataset.step=step;
    tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',step===i));
    $('.demo-arrows span').textContent = (step+1)+' / 3';
    prev.disabled = step===0;
    $('.phone-art svg').style.display = step===2?'none':'';
    $('.phone-art img').hidden = step!==2;
    $('.amount').hidden = step!==1;
    minus.disabled = units===1;
    plus.disabled = units===5;
    $('.amount output').textContent = units===1?'1 lechazo':units+' lechazos';
    const total = step===2?80+units:80;
    $('.meter span').style.width = total+'%';
    $('.goal').textContent = total+' de 100 lechazos';
    $('.phone-body h3').textContent = ['Audífonos inalámbricos','¿Cuántos quieres usar?','¡Ya participas!'][step];
    $('.phone-body p').textContent = [
      'Encuentra un premio que te guste en tu feed.',
      'Tienes 5 lechazos de prueba.',
      (units===1?'Tu número es 81.':'Tus números van del 81 al '+total+'.')+' Cuando se llene el vaso, sigue el sorteo en vivo.'
    ][step];
    $('.phone-next').textContent = ['Elegir premio','Simular participación','Reiniciar demo ↻'][step];
    if (!reduced.matches && step!==old) {
      $('.phone-body').animate([{opacity:.3,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:230});
    }
  }
  function advance() {
    if (step===2) units=1;
    drawDemo((step+1)%3);
  }
  minus.onclick=()=>{ units=Math.max(1,units-1);drawDemo(step); };
  plus.onclick=()=>{ units=Math.min(5,units+1);drawDemo(step); };
  tabs.forEach((b,i)=>b.onclick=()=>{
    drawDemo(i);
    if (innerWidth<=820 && phone.getBoundingClientRect().bottom>innerHeight) {
      phone.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
    }
  });
  prev.onclick=()=>drawDemo(Math.max(0,step-1));
  next.onclick=$('.phone-next').onclick=advance;
  let start;
  phone.addEventListener('pointerdown',e=>{
    if (e.target.closest('button')) return;
    start=e.clientX;
    phone.setPointerCapture(e.pointerId);
  });
  phone.addEventListener('pointerup',e=>{
    if(start!==undefined && Math.abs(e.clientX-start)>48) {
      drawDemo(Math.max(0,Math.min(2,step+Math.sign(start-e.clientX))));
    }
    start=undefined;
  });
  phone.onpointercancel=()=>start=undefined;
  drawDemo(0);

  const demo=document.getElementById('demo');
  function showDemo() {
    if(location.hash==='#demo') window.scrollTo({top:demo.getBoundingClientRect().top+scrollY,behavior:'instant'});
  }
  window.addEventListener('load',async ()=>{
    if(location.hash!=='#demo') return;
    await document.fonts.ready;
    requestAnimationFrame(()=>requestAnimationFrame(showDemo));
  });
  window.addEventListener('hashchange',showDemo);
})();
