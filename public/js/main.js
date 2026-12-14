(() => {
  const {iniciarWhatsApp, iniciarSkate, iniciarScroll} = window.Tribus;
  const hero = document.querySelector('.hero'), calmo = matchMedia('(prefers-reduced-motion: reduce)');
  iniciarWhatsApp();
  iniciarScroll(hero, calmo, iniciarSkate(hero, calmo));
})();
