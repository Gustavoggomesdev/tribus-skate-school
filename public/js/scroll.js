// Um único quadro por rolagem: primeiro todas as leituras, depois as escritas.
window.Tribus.iniciarScroll = (hero, calmo, desenha) => {
  const $ = s => [...document.querySelectorAll(s)];
  const zap = document.querySelector('.zap'), tira = document.querySelector('.tira'), fita = document.querySelector('.fita div');
  const fotos = $('[data-par]'), palavras = $('[data-dx]'), traco = document.getElementById('traco');
  const limita = v => Math.max(-1, Math.min(1, v));
  const pos = b => (b.top + b.height/2 - innerHeight/2) / innerHeight;
  const caixa = el => el.getBoundingClientRect();

  // Interação manual na galeria encerra o movimento automático
  let manual = false;
  const assume = () => { manual = true; };
  ['pointerdown','touchstart','keydown','focusin'].forEach(t => tira.addEventListener(t, assume, {passive:true}));
  tira.addEventListener('wheel', e => { if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) assume(); }, {passive:true});

  if ('IntersectionObserver' in window) {
    const ver = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('v'); ver.unobserve(e.target); } }), {rootMargin:'0px 0px -15% 0px'});
    $('.sobre .foto,.pilha .foto,.larga').forEach(el => { if (!calmo.matches) el.classList.add('rev'); ver.observe(el); });
    $('.linha').forEach(el => ver.observe(el));
  } else $('.linha').forEach(el => el.classList.add('v'));

  let pendente = false;
  const quadro = () => {
    pendente = false;
    const y = scrollY, alto = hero.offsetHeight;
    zap.classList.toggle('on', y > alto*.8);
    if (desenha) desenha();
    if (calmo.matches) return;
    const f = fotos.map(el => limita(pos(caixa(el.parentElement))));
    const p = palavras.map(el => limita(pos(caixa(el.parentElement))));
    const rampa = pos(caixa(traco.ownerSVGElement)), t = caixa(tira);
    const meia = fita.offsetWidth/2, sobra = tira.scrollWidth - tira.clientWidth;
    const amp = Math.min(60, innerWidth*.04);
    fotos.forEach((el, i) => el.style.transform = 'translateY(' + f[i]*-6 + '%)');
    palavras.forEach((el, i) => el.style.setProperty('--dx', p[i]*amp*el.dataset.dx + 'px'));
    traco.style.setProperty('--traco', Math.max(0, Math.min(1, rampa*2)));
    if (meia) fita.style.transform = 'translateX(' + -(y*.25 % meia) + 'px)';
    if (!manual && innerWidth > 760 && t.top < innerHeight && t.bottom > 0)
      tira.scrollLeft = (innerHeight - t.top) / (innerHeight + t.height) * sobra;
  };
  const pede = () => { if (!pendente) { pendente = true; requestAnimationFrame(quadro); } };
  addEventListener('scroll', pede, {passive:true});
  addEventListener('resize', pede, {passive:true});
  calmo.addEventListener?.('change', () => {
    if (calmo.matches) {
      [...fotos, fita].forEach(el => el.style.transform = '');
      palavras.forEach(el => el.style.removeProperty('--dx'));
      traco.style.removeProperty('--traco');
      $('.rev').forEach(el => el.classList.remove('rev'));
      if (desenha) desenha(true);
    }
    pede();
  });
  pede();
};
