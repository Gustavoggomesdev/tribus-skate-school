window.Tribus.iniciarWhatsApp = () => {
  const {whatsapp, mensagem} = window.Tribus.config;
  const numero = whatsapp.replace(/\D/g, '');
  if (!numero) console.warn('Tribus: configure o número em js/config.js');
  document.querySelectorAll('[data-zap]').forEach(a => {
    a.href = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(a.dataset.zap || mensagem);
    a.target = '_blank'; a.rel = 'noopener';
  });
};
