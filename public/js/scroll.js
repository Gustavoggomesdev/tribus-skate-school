// Um único quadro por rolagem: primeiro todas as leituras, depois as escritas.
window.Tribus.iniciarScroll = (hero, calmo, desenha) => {
  const $ = s => [...document.querySelectorAll(s)];
  const zap = document.querySelector('.zap'), tira = document.querySelector('.tira'), fita = document.querySelector('.fita div');
  const fotos = $('[data-par]'), palavras = $('[data-dx]'), traco = document.getElementById('traco');
  const videoScroll = document.querySelector('.video-scroll');
  const limita = v => Math.max(-1, Math.min(1, v));
  const pos = b => (b.top + b.height/2 - innerHeight/2) / innerHeight;
  const caixa = el => el.getBoundingClientRect();
  const slides = [...tira.querySelectorAll('figure')];
  const indicadores = document.createElement('div');
  indicadores.className = 'tira-pontos';
  indicadores.setAttribute('role','group');
  indicadores.setAttribute('aria-label','Navegação das imagens');
  const pontos = slides.map((_, i) => {
    const ponto = document.createElement('button');
    ponto.type = 'button';
    ponto.className = 'tira-ponto';
    ponto.setAttribute('aria-label','Mostrar imagem ' + (i+1));
    ponto.setAttribute('aria-current',i === 0 ? 'true' : 'false');
    indicadores.append(ponto);
    return ponto;
  });
  tira.after(indicadores);
  let slideAtual = 0, autoplay = null, retomar = null, sincronizar = null, animacao = null, observadorVideo = null;
  let tiraVisivel = !('IntersectionObserver' in window);
  const pararAutoplay = () => { clearInterval(autoplay); autoplay = null; };
  const pararTransicao = () => {
    if (animacao !== null) cancelAnimationFrame(animacao);
    animacao = null;
    tira.classList.remove('animando');
  };
  const atualizaIndicadores = () => pontos.forEach((ponto, i) => {
    ponto.setAttribute('aria-current',i === slideAtual ? 'true' : 'false');
    slides[i].classList.toggle('ativo',i === slideAtual);
  });
  atualizaIndicadores();
  const posicaoSlide = slide => {
    const r = caixa(slides[slide]), t = caixa(tira);
    const centro = tira.scrollLeft + r.left + r.width/2 - (t.left + tira.clientWidth/2);
    return Math.max(0, Math.min(tira.scrollWidth - tira.clientWidth, centro));
  };
  const deslocaParaSlide = slide => {
    pararTransicao();
    const inicio = tira.scrollLeft, destino = posicaoSlide(slide), duracao = innerWidth <= 760 ? 1700 : 1400;
    if (calmo.matches || Math.abs(destino - inicio) < 1) {
      tira.scrollLeft = destino;
      return;
    }
    tira.classList.add('animando');
    const comeco = performance.now();
    const anima = agora => {
      const progresso = Math.min(1,(agora-comeco)/duracao);
      const suave = progresso < .5
        ? 4*progresso*progresso*progresso
        : 1-Math.pow(-2*progresso+2,3)/2;
      tira.scrollLeft = inicio + (destino-inicio)*suave;
      if (progresso < 1) animacao = requestAnimationFrame(anima);
      else pararTransicao();
    };
    animacao = requestAnimationFrame(anima);
  };
  const sincronizaSlide = () => {
    let distancia = Infinity;
    slides.forEach((_, i) => {
      const d = Math.abs(posicaoSlide(i) - tira.scrollLeft);
      if (d < distancia) { distancia = d; slideAtual = i; }
    });
    atualizaIndicadores();
  };
  const avancaSlide = () => {
    slideAtual = (slideAtual + 1) % slides.length;
    atualizaIndicadores();
    if (slideAtual === 0) {
      pararTransicao();
      tira.scrollLeft = 0;
    } else deslocaParaSlide(slideAtual);
  };
  const iniciaAutoplay = () => {
    if (!autoplay && tiraVisivel && !calmo.matches && !document.hidden)
      autoplay = setInterval(avancaSlide,4000);
  };
  const pausaManual = () => {
    pararAutoplay();
    pararTransicao();
    clearTimeout(retomar);
    retomar = setTimeout(iniciaAutoplay,4000);
  };
  pontos.forEach((ponto, i) => ponto.addEventListener('click', () => {
    pausaManual();
    slideAtual = i;
    atualizaIndicadores();
    deslocaParaSlide(i);
  }));
  ['pointerdown','touchstart','keydown','focusin'].forEach(t => tira.addEventListener(t, pausaManual, {passive:true}));
  tira.addEventListener('wheel', e => {
    if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) pausaManual();
  }, {passive:true});
  tira.addEventListener('scroll', () => {
    clearTimeout(sincronizar);
    sincronizar = setTimeout(sincronizaSlide,150);
  }, {passive:true});
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pararAutoplay();
      pararTransicao();
    } else iniciaAutoplay();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      tiraVisivel = e.isIntersecting;
      if (tiraVisivel) iniciaAutoplay();
      else {
        pararAutoplay();
        pararTransicao();
      }
    }).observe(tira);
  } else iniciaAutoplay();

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
    const rampa = pos(caixa(traco.ownerSVGElement));
    if (videoScroll && videoScroll.readyState >= 2 && Number.isFinite(videoScroll.duration)) {
      const r = caixa(videoScroll.parentElement);
      const progresso = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height)));
      const tempo = progresso * videoScroll.duration;
      let disponivel = false;
      for (let i = 0; i < videoScroll.seekable.length; i++) {
        if (tempo >= videoScroll.seekable.start(i) && tempo <= videoScroll.seekable.end(i)) {
          disponivel = true;
          break;
        }
      }
      if (disponivel && Math.abs(videoScroll.currentTime - tempo) > 1 / 60)
        videoScroll.currentTime = tempo;
    }
    const meia = fita.offsetWidth/2;
    const amp = Math.min(60, innerWidth*.04);
    fotos.forEach((el, i) => el.style.transform = 'translateY(' + f[i]*-6 + '%)');
    palavras.forEach((el, i) => el.style.setProperty('--dx', p[i]*amp*el.dataset.dx + 'px'));
    traco.style.setProperty('--traco', Math.max(0, Math.min(1, rampa*2)));
    if (meia) fita.style.transform = 'translateX(' + -(y*.25 % meia) + 'px)';
  };
  const pede = () => { if (!pendente) { pendente = true; requestAnimationFrame(quadro); } };
  const carregaVideo = () => {
    if (!videoScroll || videoScroll.preload === 'auto') return;
    videoScroll.preload = 'auto';
    videoScroll.load();
  };
  const observaVideo = () => {
    if (!videoScroll || calmo.matches || videoScroll.preload === 'auto') return;
    if ('IntersectionObserver' in window) {
      observadorVideo = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        carregaVideo();
        observadorVideo.disconnect();
        observadorVideo = null;
      }, {rootMargin:innerHeight + 'px 0px'});
      observadorVideo.observe(videoScroll);
    } else carregaVideo();
  };
  ['loadedmetadata','loadeddata','canplay','progress','seeked'].forEach(evento => videoScroll?.addEventListener(evento, pede));
  addEventListener('scroll', pede, {passive:true});
  addEventListener('resize', pede, {passive:true});
  calmo.addEventListener?.('change', () => {
    if (calmo.matches) {
      pararAutoplay();
      pararTransicao();
      observadorVideo?.disconnect();
      observadorVideo = null;
      if (videoScroll && videoScroll.readyState >= 1) videoScroll.currentTime = 0;
      [...fotos, fita].forEach(el => el.style.transform = '');
      palavras.forEach(el => el.style.removeProperty('--dx'));
      traco.style.removeProperty('--traco');
      $('.rev').forEach(el => el.classList.remove('rev'));
      if (desenha) desenha(true);
    } else {
      iniciaAutoplay();
      observaVideo();
    }
    pede();
  });
  observaVideo();
  pede();
};
