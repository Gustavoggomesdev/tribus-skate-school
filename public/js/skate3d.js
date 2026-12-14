// Skate 3D. Retorna null sem WebGL ou sem a biblioteca: a página segue normal.
window.Tribus.iniciarSkate = (hero, calmo) => {
  const canvas = document.getElementById('skate');
  try {
  const r = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .1, 100);
  const skate = new THREE.Group(); cena.add(skate);
  const mat = (color, roughness=.7, metalness=0) => new THREE.MeshStandardMaterial({color, roughness, metalness});

  const arte = document.createElement('canvas'); arte.width = 1024; arte.height = 256;
  const c = arte.getContext('2d'), tex = new THREE.CanvasTexture(arte);
  const gripCanvas = document.createElement('canvas'); gripCanvas.width = 1024; gripCanvas.height = 256;
  const gc = gripCanvas.getContext('2d'), gripTex = new THREE.CanvasTexture(gripCanvas);
  const pinta = () => {
    c.fillStyle = '#2333b8'; c.fillRect(0,0,1024,256);
    c.fillStyle = '#b4522f'; c.fillRect(170,0,60,256); c.fillStyle = '#525735'; c.fillRect(794,0,60,256);
    c.fillStyle = '#f3f2ed'; c.font = '900 170px "Big Shoulders Display", Impact';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SKATE SCHOOL',512,138);
    c.fillStyle = '#f3f2ed'; c.font = '600 24px Figtree, sans-serif'; c.fillText('TOCANTINS',512,224);
    tex.needsUpdate = true;

    gc.fillStyle = '#191a19'; gc.fillRect(0,0,1024,256);
    for (let y=4;y<256;y+=8) for (let x=4+(y%16?4:0);x<1024;x+=8) {
      gc.fillStyle = (x+y)%3 ? '#242523' : '#30312f';
      gc.fillRect(x,y,1.5,1.5);
    }
    gc.textAlign = 'center'; gc.textBaseline = 'middle';
    gc.font = '900 118px "Big Shoulders Display", Impact';
    gc.fillStyle = '#30312e'; gc.fillText('SKATE SCHOOL',516,132,920);
    gc.fillStyle = '#999a92'; gc.fillText('SKATE SCHOOL',512,128,920);
    let seed = 1701;
    const aleatorio = () => {
      seed = (seed*1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i=0;i<900;i++) {
      gc.fillStyle = i%3 ? '#242523' : '#353632';
      gc.fillRect(aleatorio()*1024,aleatorio()*256,.5+aleatorio()*1.5,.5+aleatorio());
    }
    gc.fillStyle = '#242523';
    for (let i=0;i<320;i++) {
      gc.save();
      gc.translate(60+aleatorio()*904,68+aleatorio()*120);
      gc.rotate((aleatorio()-.5)*.8);
      gc.fillRect(0,0,.7+aleatorio()*4,.4+aleatorio()*1.5);
      gc.restore();
    }
    gripTex.needsUpdate = true;
  };
  pinta();
  tex.encoding = gripTex.encoding = THREE.sRGBEncoding;

  const g = new THREE.BoxGeometry(6.6,.12,1.86,96,2,24), p = g.attributes.position;
  for (let i=0;i<p.count;i++) {
    const x = p.getX(i), z = p.getZ(i), a = Math.abs(x);
    const ponta = Math.max(0,(a-2.35)/.95), bico = Math.max(0,a-2.15);
    p.setZ(i, z*Math.sqrt(Math.max(.02,1-ponta*ponta)));
    p.setY(i, p.getY(i) + bico*bico*.38 + z*z*.14);
  }
  g.computeVertexNormals();
  const madeira = mat('#b98955',.58);
  const grip = new THREE.MeshStandardMaterial({map:gripTex,roughness:1});
  const arteDeck = new THREE.MeshStandardMaterial({map:tex,roughness:.48});
  skate.add(new THREE.Mesh(g,[madeira,madeira,grip,arteDeck,madeira,madeira]));

  const peca = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo,m); o.position.set(x,y,z); skate.add(o); return o; };
  const pecaZ = (geo, m, x, y, z) => {
    const o = peca(geo,m,x,y,z);
    o.rotation.x = Math.PI/2;
    return o;
  };
  const beam = (a, b, radius, m) => {
    const start = new THREE.Vector3(a[0],a[1],a[2]), end = new THREE.Vector3(b[0],b[1],b[2]);
    const axis = new THREE.Vector3().subVectors(end,start), length = axis.length();
    const o = new THREE.Mesh(new THREE.CylinderGeometry(radius*.82,radius,length,12),m);
    o.position.copy(start).add(end).multiplyScalar(.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
    skate.add(o);
    return o;
  };
  const metal = mat('#c0c5c6',.32,.22), metalDark = mat('#777f81',.38,.22);
  const borracha = mat('#262725',.82), bucha = mat('#725b43',.65);
  const roda = new THREE.MeshPhysicalMaterial({color:'#dedbd2',roughness:.34,clearcoat:.3,clearcoatRoughness:.4});
  const hub = mat('#b4522f',.38,.32), rolamento = mat('#d0d3d0',.3,.25);
  const perfilRoda = [
    new THREE.Vector2(.09,-.15),new THREE.Vector2(.2,-.15),new THREE.Vector2(.27,-.13),
    new THREE.Vector2(.305,-.1),new THREE.Vector2(.32,-.055),new THREE.Vector2(.32,.055),
    new THREE.Vector2(.305,.1),new THREE.Vector2(.27,.13),new THREE.Vector2(.2,.15),
    new THREE.Vector2(.09,.15)
  ];
  const rodaGeo = new THREE.LatheGeometry(perfilRoda,32);
  rodaGeo.computeVertexNormals();

  [-1.85,1.85].forEach(x => {
    const direcao = Math.sign(x);
    peca(new THREE.BoxGeometry(.68,.07,.56), metalDark, x,-.1,0);
    peca(new THREE.CylinderGeometry(.11,.14,.1,10), bucha, x,-.205,0);
    peca(new THREE.CylinderGeometry(.09,.12,.1,10), borracha, x,-.305,0);
    peca(new THREE.CylinderGeometry(.045,.045,.3,8), metal, x,-.32,0).rotation.z = direcao*.16;
    peca(new THREE.CylinderGeometry(.14,.14,.045,8), metalDark, x,-.15,direcao*.22);
    peca(new THREE.BoxGeometry(.3,.18,.28), metal, x,-.435,0);
    pecaZ(new THREE.CylinderGeometry(.12,.12,1.28,16), metal, x,-.46,0);
    pecaZ(new THREE.CylinderGeometry(.055,.055,2.04,16), rolamento, x,-.5,0);
    [-1,1].forEach(lado => {
      const z = lado*.58;
      beam([x,-.43,0],[x,-.48,z],.12,metal);
      pecaZ(new THREE.CylinderGeometry(.15,.15,.22,16), metalDark, x,-.49,lado*.62);
      const rodaMesh = peca(rodaGeo,roda,x,-.5,lado*.8);
      rodaMesh.rotation.x = Math.PI/2;
      pecaZ(new THREE.CylinderGeometry(.12,.12,.025,24), hub, x,-.5,lado*.95);
      pecaZ(new THREE.CylinderGeometry(.075,.075,.014,20), rolamento, x,-.5,lado*.97);
      pecaZ(new THREE.CylinderGeometry(.045,.045,.055,6), metal, x,-.5,lado*1.005);
    });
    [-1,1].forEach(ladoX => {
      [-1,1].forEach(ladoZ => {
        peca(new THREE.CylinderGeometry(.035,.035,.018,6), rolamento,x+ladoX*.23,.064,ladoZ*.18);
      });
    });
  });
  cena.add(new THREE.HemisphereLight('#ffffff','#55534c',.9));
  const sol = new THREE.DirectionalLight('#ffffff',.95); sol.position.set(3,4,5); cena.add(sol);
  const rebote = new THREE.DirectionalLight('#b9c5d1',.45); rebote.position.set(-4,1,-5); cena.add(rebote);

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
