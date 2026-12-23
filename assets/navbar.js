(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];

  const page = document.currentScript.dataset.page;
  const pages = [['','Inicio'],['beneficios','Beneficios'],['planes','Planes'],['rochele','Rochele']];
  const links = pages.map(([id,label]) =>
    `<a href="/${id}" ${id===page?'aria-current="page"':''}>${label}</a>`
  ).join('');
  document.currentScript.insertAdjacentHTML('afterend', `
    <div class="le-nav" role="banner">
      <a class="le-logo" href="/"><img src="/assets/isotipo.svg" alt="">Lechero</a>
      <nav aria-label="Secciones">${links}</nav>
      <button type="button" data-dialog="availability-dialog" aria-haspopup="dialog">Descargar app<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg></button>
    </div>
    <dialog id="availability-dialog" aria-labelledby="app-heading">
<button autofocus aria-label="Cerrar" class="close">×</button>
<h2 id="app-heading">Descarga Lechero</h2>
<p>Elige tu dispositivo.</p>
<div class="stores"><button aria-pressed="true" data-store="ios">iPhone</button><button aria-pressed="false" data-store="android">Android</button></div>
<p class="store-status" aria-live="polite"></p>
<a class="jump store-go" href="/rochele#demo">Probar la demo →</a></dialog>`);
  const modal = $('#availability-dialog');
  document.addEventListener('click',event=>{
    if(event.target.closest('[data-dialog="availability-dialog"]')) modal.showModal();
    if(event.target===modal){
      const box=modal.getBoundingClientRect();
      if(event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) modal.close();
    }
  });
  modal.querySelector('.close').onclick=()=>modal.close();
  modal.querySelector('.store-go').onclick=()=>modal.close();
  modal.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
  modal.addEventListener('touchmove',e=>e.stopPropagation(),{passive:true});
  const stores = {
    ios: { name: 'App Store', url: '' },
    android: { name: 'Google Play', url: '' }
  };
  function chooseStore(platform) {
    const store = stores[platform];
    for (const button of all('[data-store]')) button.setAttribute('aria-pressed', button.dataset.store === platform);
    $('.store-status').textContent = store.url
      ? 'Abre la tienda para instalar Lechero.'
      : 'Próximamente en '+store.name+'. Mientras tanto, prueba cómo funciona aquí mismo.';
    $('.store-go').href = store.url || '/rochele#demo';
    $('.store-go').textContent = store.url ? 'Abrir '+store.name+' ↗' : 'Probar la demo →';
  }
  all('[data-store]').forEach(b=>b.onclick=()=>chooseStore(b.dataset.store));
  chooseStore(/android/i.test(navigator.userAgent)?'android':'ios');

})();
