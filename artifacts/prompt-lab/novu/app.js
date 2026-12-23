(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stores = {
    ios: { name: 'App Store', url: '' },
    android: { name: 'Google Play', url: '' }
  };
  function chooseStore(platform) {
    const store = stores[platform];
    for (const button of all('[data-store]')) button.setAttribute('aria-pressed', button.dataset.store === platform);
    $('.store-status').textContent = store.url
      ? 'Abre la tienda para instalar Lecheros.'
      : 'Próximamente en '+store.name+'. Mientras tanto, prueba cómo funciona aquí mismo.';
    $('.store-go').href = store.url || '../moo-moo/#demo';
    $('.store-go').textContent = store.url ? 'Abrir '+store.name+' ↗' : 'Probar la demo →';
  }
  all('[data-store]').forEach(b=>b.onclick=()=>chooseStore(b.dataset.store));
  chooseStore(/android/i.test(navigator.userAgent)?'android':'ios');

})();
