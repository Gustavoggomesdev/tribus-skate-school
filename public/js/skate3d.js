// Skate 3D. Retorna null sem WebGL ou sem a biblioteca: a página segue normal.
window.Tribus.iniciarSkate = (hero, calmo) => {
  const canvas = document.getElementById('skate');
  try {
  const r = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .1, 100);
  const skate = new THREE.Group(); cena.add(skate);
  const mat = (color, roughness=.7) => new THREE.MeshStandardMaterial({color, roughness});

  const arte = document.createElement('canvas'); arte.width = 1024; arte.height = 256;
  const c = arte.getContext('2d'), tex = new THREE.CanvasTexture(arte);
  const pinta = () => {
    c.fillStyle = '#2333b8'; c.fillRect(0,0,1024,256);
    c.fillStyle = '#b4522f'; c.fillRect(170,0,60,256); c.fillStyle = '#525735'; c.fillRect(794,0,60,256);
    c.fillStyle = '#f3f2ed'; c.font = '900 170px "Big Shoulders Display", Impact';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TRIBUS',512,138);
    tex.needsUpdate = true;
  };
  pinta();

  const g = new THREE.BoxGeometry(6.4,.1,1.6,80,1,16), p = g.attributes.position;
  for (let i=0;i<p.count;i++) {
    const x = p.getX(i), z = p.getZ(i), a = Math.abs(x);
    const ponta = Math.max(0,(a-2.4)/.8), bico = Math.max(0,a-2.1);
    p.setZ(i, z*Math.sqrt(Math.max(.02,1-ponta*ponta)));
    p.setY(i, p.getY(i) + bico*bico*.36 + z*z*.12);
  }
  g.computeVertexNormals();
  const madeira = mat('#c99a63');
  skate.add(new THREE.Mesh(g,[madeira,madeira,mat('#161615',1),new THREE.MeshStandardMaterial({map:tex,roughness:.5}),madeira,madeira]));

  const peca = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo,m); o.position.set(x,y,z); skate.add(o); return o; };
  const metal = mat('#b9bbb8',.35), roda = mat('#f3f2ed',.45), miolo = mat('#c99a63');
  [-1.85,1.85].forEach(x => {
    peca(new THREE.BoxGeometry(.55,.3,.45), metal, x,-.2,0);
    peca(new THREE.CylinderGeometry(.09,.09,1.6,16), metal, x,-.38,0).rotation.x = Math.PI/2;
    [-.75,.75].forEach(z => {
      peca(new THREE.CylinderGeometry(.27,.27,.3,32), roda, x,-.38,z).rotation.x = Math.PI/2;
      peca(new THREE.CylinderGeometry(.1,.1,.32,16), miolo, x,-.38,z).rotation.x = Math.PI/2;
    });
  });
  cena.add(new THREE.HemisphereLight('#ffffff','#55534c',.9));
  const sol = new THREE.DirectionalLight('#ffffff',.7); sol.position.set(3,4,5); cena.add(sol);

  let visivel = true, ultimo = null, L = 0, A = 0;
  const desenha = (forcar) => {
    const t = calmo.matches ? 0 : Math.min(1, scrollY / hero.offsetHeight);
    if (!forcar && (!visivel || t === ultimo)) return;
    ultimo = t;
    // gira no eixo do shape, como um flip conduzido pela rolagem
    skate.rotation.set(1.15 + t*Math.PI*4, -.25 + t*.7, .22 - t*.5);
    r.render(cena, cam);
  };
  const ajusta = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === L && h === A)) return;
    L = w; A = h; r.setSize(w,h,false); cam.aspect = w/h; cam.position.z = Math.max(10, 11.5/cam.aspect);
    cam.updateProjectionMatrix(); desenha(true);
  };
  if ('ResizeObserver' in window) new ResizeObserver(ajusta).observe(canvas); else addEventListener('resize', ajusta);
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) desenha(true); }).observe(hero);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); canvas.style.visibility = 'hidden'; });
  canvas.addEventListener('webglcontextrestored', () => { canvas.style.visibility = ''; pinta(); desenha(true); });
  ajusta();
  if (document.fonts) document.fonts.load('900 170px "Big Shoulders Display"').then(() => { pinta(); desenha(true); });
  return desenha;
  } catch (e) { canvas.remove(); return null; }
};
