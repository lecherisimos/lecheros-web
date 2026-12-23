(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Datos de ejemplo. El saldo y la participación solo viven en esta vista.
  const phone = $('.phone'), tabs = all('.demo-tabs button');
  const [minus,plus] = all('.amount button');
  const [prev,next] = all('.demo-arrows button');
  const roles=all('.roles button');
  const initialRole=new URLSearchParams(location.search).get('rol');
  let organizer=initialRole==='organizar', step=0, units=1, target=100, delivered=false;
  function drawDemo(index) {
    const old=step;
    step=index;
    if(step<2)delivered=false;
    const role=organizer?'organizar':'participar';
    phone.dataset.role=role;
    phone.dataset.step=step;
    roles.forEach(b=>b.setAttribute('aria-pressed',b.dataset.role===role));
    $('.role-info').textContent=organizer
      ? 'Publica un premio para tu comunidad, sigue la meta y simula la entrega.'
      : 'Elige un premio, usa tus lechazos de prueba y sigue el sorteo.';
    const labels=organizer?['Crea el sorteo','Sigue la meta','Entrega el premio']
      :['Explora el feed','Elige tus lechazos','Sigue tu sorteo'];
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-pressed',step===i);
      tab.querySelector('span').textContent=labels[i];
    });
    $('.demo-arrows span').textContent=(step+1)+' / 3';
    prev.disabled=step===0;
    next.setAttribute('aria-label',step===2?'Reiniciar demo':'Paso siguiente');
    $('.phone-art svg').style.display=step===2?'none':'';
    const portrait=$('.phone-art img');
    portrait.hidden=step!==2;
    portrait.src='/artifacts/brand-kit/img/rochele-3d/'+(organizer?'unboxing':'hablando')+'.webp';
    portrait.alt=organizer?'Rochele abre el premio':'Rochele explica el sorteo';
    $('.amount').hidden=step!==(organizer?0:1);
    minus.disabled=organizer?target===50:units===1;
    plus.disabled=organizer?target===200:units===5;
    minus.setAttribute('aria-label',organizer?'Reducir meta en 10':'Quitar lechazo');
    plus.setAttribute('aria-label',organizer?'Aumentar meta en 10':'Agregar lechazo');
    $('.amount output').textContent=organizer?target+' lechazos':units===1?'1 lechazo':units+' lechazos';
    const goal=organizer?target:100;
    const total=organizer?[0,target*.8,target][step]:step===2?80+units:80;
    $('.meter span').style.width=(total/goal*100)+'%';
    $('.goal').textContent=organizer&&step===0?'Crear sorteo · Borrador':total+' de '+goal+' lechazos';
    const titles=organizer?['Audífonos inalámbricos','Tu sorteo está activo',delivered?'¡Entrega confirmada!':'Premio por entregar']
      :['Audífonos inalámbricos','¿Cuántos quieres usar?','¡Ya participas!'];
    const descriptions=organizer?[
      'Elige la meta de tu sorteo de prueba.',
      'Faltan '+(goal-total)+' lechazos. Comparte el avance con tu comunidad mientras se llena el vaso.',
      delivered?'Valeria confirmó que recibió los audífonos. En un sorteo real, ahora cobrarías en soles.':
        'Valeria ganó los audífonos. Coordina la entrega y espera su confirmación para cobrar.'
    ]:[
      'Encuentra un premio que te guste en tu feed.',
      'Tienes 5 lechazos de prueba.',
      (units===1?'Tu número es 81.':'Tus números van del 81 al '+total+'.')+' Cuando se llene el vaso, sigue el sorteo en vivo.'
    ];
    const actions=organizer?['Simular publicación','Simular meta y sorteo',delivered?'Reiniciar demo ↻':'Simular entrega y confirmación']
      :['Elegir premio','Simular participación','Reiniciar demo ↻'];
    $('.phone-body h3').textContent=titles[step];
    $('.phone-body p').textContent=descriptions[step];
    $('.phone-next').textContent=actions[step];
    if (!reduced.matches && step!==old) {
      const content=$('.phone-body');
      content.getAnimations().forEach(animation=>animation.cancel());
      content.animate([{opacity:.5,translate:'0 7px'},{opacity:1,translate:'0 0'}],
        {duration:320,easing:'cubic-bezier(.22,1,.36,1)'});
    }
  }
  function advance() {
    if(step===2){units=1;target=100;delivered=false;}
    drawDemo((step+1)%3);
  }
  roles.forEach(button=>button.onclick=()=>{
    if(button.dataset.role===phone.dataset.role)return;
    organizer=button.dataset.role==='organizar';
    delivered=false;
    const url=new URL(location.href);
    url.searchParams.set('rol',button.dataset.role);
    url.hash='demo';
    history.replaceState(null,'',url);
    drawDemo(0);
  });
  function adjust(delta){
    if(organizer)target=Math.max(50,Math.min(200,target+10*delta));
    else units=Math.max(1,Math.min(5,units+delta));
    delivered=false;
    drawDemo(step);
  }
  minus.onclick=()=>adjust(-1);
  plus.onclick=()=>adjust(1);
  tabs.forEach((b,i)=>b.onclick=()=>{
    drawDemo(i);
    if (innerWidth<=820 && phone.getBoundingClientRect().bottom>innerHeight) {
      phone.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
    }
  });
  prev.onclick=()=>drawDemo(Math.max(0,step-1));
  next.onclick=advance;
  $('.phone-next').onclick=()=>{
    if(organizer && step===2 && !delivered){
      delivered=true;
      drawDemo(step);
    }else advance();
  };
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
