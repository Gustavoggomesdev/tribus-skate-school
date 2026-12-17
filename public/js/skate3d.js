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
  const logo = new Image();
  const pinta = () => {
    c.fillStyle = '#1c278d'; c.fillRect(0,0,1024,256);
    if (logo.complete && logo.naturalWidth) c.drawImage(logo, 362, 1, 300, 250);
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
    // grão da lixa
    for (let i=0;i<9000;i++) {
      gc.fillStyle = i%12 ? (i%2 ? '#2b2c2a' : '#111211') : '#60625d';
      gc.fillRect(aleatorio()*1024,aleatorio()*256,.6+aleatorio()*1.2,.6+aleatorio());
    }
    gripTex.needsUpdate = true;
  };
  logo.onload = () => { pinta(); desenha(true); };
  logo.src = 'assets/logo.png';
  pinta();
  tex.encoding = gripTex.encoding = THREE.sRGBEncoding;

  // lâminas de madeira aparentes na borda do shape
  const laminas = document.createElement('canvas'); laminas.width = 8; laminas.height = 64;
  const lc = laminas.getContext('2d');
  ['#d9b47e','#a8764a','#d9b47e','#7d3f2c','#d9b47e','#a8764a','#d9b47e'].forEach((cor,i) => {
    lc.fillStyle = cor; lc.fillRect(0,i*64/7,8,64/7+1);
  });
  const laminasTex = new THREE.CanvasTexture(laminas);
  laminasTex.encoding = THREE.sRGBEncoding;

  /* ---------- shape ---------- */
  const MEIO = 3.5, LARG = 1.01, H = .0425; // meio comprimento, meia largura, meia espessura
  const g = new THREE.BoxGeometry(2*MEIO,2*H,2*LARG,128,4,40), p = g.attributes.position, uv = g.attributes.uv, n = g.attributes.normal;
  for (let i=0;i<p.count;i++) {
    const s = p.getX(i)/MEIO;
    const x = MEIO*(1.5*s - .5*s*s*s); // mais vértices nas pontas
    const a = Math.abs(x);
    const ponta = Math.min(1, Math.max(0,(a-(MEIO-LARG))/LARG)); // ponta arredondada
    const W = LARG*Math.sqrt(Math.max(.001,1-ponta*ponta));
    const q = Math.sin(p.getZ(i)/LARG*Math.PI/2); // mais vértices nas bordas
    // borda arredondada: a espessura fecha em curva perto da lateral
    const r = Math.min(.06,W), d = Math.max(0,(Math.abs(q)*W-(W-r))/r);
    const y0 = p.getY(i), y = y0*(.3+.7*Math.sqrt(Math.max(0,1-d*d)));
    const z = q*W + (Math.abs(q) > .999 ? Math.sign(q)*.014*(1-(y0/H)**2) : 0);
    const k = Math.max(0,a-2.2); // nose e tail: curva suave e depois rampa reta
    const kick = k < .35 ? .4*k*k/.7 : .4*(k-.175);
    if (Math.abs(n.getY(i)) > .9) uv.setY(i, .5 - Math.sign(n.getY(i))*q/2);
    uv.setX(i, (x+MEIO)/(2*MEIO));
    p.setXYZ(i, x, y + kick + z*z*.1, z);
  }
  g.computeVertexNormals();
  // une as normais nas emendas para a borda ficar lisa
  const somas = new Map(), chave = i => [p.getX(i),p.getY(i),p.getZ(i)].map(v => v.toFixed(3)).join();
  for (let i=0;i<p.count;i++) {
    const k = chave(i);
    if (!somas.has(k)) somas.set(k, new THREE.Vector3());
    somas.get(k).add(new THREE.Vector3().fromBufferAttribute(n,i));
  }
  for (let i=0;i<p.count;i++) { const v = somas.get(chave(i)).clone().normalize(); n.setXYZ(i,v.x,v.y,v.z); }
  const borda = new THREE.MeshStandardMaterial({map:laminasTex,roughness:.55});
  const grip = new THREE.MeshStandardMaterial({map:gripTex,roughness:1});
  const arteDeck = new THREE.MeshStandardMaterial({map:tex,roughness:.38});
  const shape = new THREE.Mesh(g,[borda,borda,grip,arteDeck,borda,borda]);
  shape.position.y = -.0175; skate.add(shape);

  /* ---------- materiais dos metais (com reflexo) ---------- */
  const metal = mat('#cfd3d4',.34,.82), metalDark = mat('#9ba1a3',.42,.8);
  const aco = mat('#e2e4e2',.2,.9), preto = mat('#1b1c1c',.45,.6);
  const bucha = mat('#a5342a',.55), rolamento = mat('#d0d3d0',.25,.85);
  const metais = [metal,metalDark,aco,preto,rolamento];
  let ambiente = null;
  const refletir = () => {
    const estudio = new THREE.Scene();
    estudio.background = new THREE.Color('#77797a');
    const luz = (cor,w,h,x,y,z) => {
      const o = new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({color:cor,side:THREE.DoubleSide}));
      o.position.set(x,y,z); o.lookAt(0,0,0); estudio.add(o);
    };
    luz('#ffffff',8,4,0,6,3); luz('#ffffff',2,8,-6,1,2); luz('#e8eef5',2,6,6,0,-2); luz('#2a2b2b',12,8,0,-6,0);
    const gerador = new THREE.PMREMGenerator(r);
    if (ambiente) ambiente.dispose();
    ambiente = gerador.fromScene(estudio,.04);
    gerador.dispose();
    metais.forEach(m => { m.envMap = ambiente.texture; m.needsUpdate = true; });
  };
  refletir();

  const peca = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo,m); o.position.set(x,y,z); skate.add(o); return o; };
  const pecaZ = (geo, m, x, y, z) => {
    const o = peca(geo,m,x,y,z);
    o.rotation.x = Math.PI/2;
    return o;
  };
  const cil = (raio, alt, lados=24) => new THREE.CylinderGeometry(raio,raio,alt,lados);
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const cima = V(0,1,0);
  const beam = (a, b, r1, r2, m) => { // r1 no início, r2 no fim
    const eixo = b.clone().sub(a);
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,eixo.length(),24),m);
    o.position.copy(a).add(b).multiplyScalar(.5);
    o.quaternion.setFromUnitVectors(cima,eixo.normalize());
    skate.add(o);
    return o;
  };
  const extrusao = (shape, depth, bevel=.015) => new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled:true, bevelThickness:bevel, bevelSize:bevel, bevelSegments:3, curveSegments:16
  });

  /* ---------- rodas (geometria) ---------- */
  const roda = new THREE.MeshPhysicalMaterial({color:'#dedbd2',roughness:.34,clearcoat:.3,clearcoatRoughness:.4});
  const hub = mat('#b4522f',.38,.32);
  const perfilRoda = [
    [.09,-.15],[.2,-.15],[.27,-.13],[.305,-.1],[.32,-.055],
    [.32,.055],[.305,.1],[.27,.13],[.2,.15],[.09,.15]
  ].map(([a,b]) => new THREE.Vector2(a,b));
  const rodaGeo = new THREE.LatheGeometry(perfilRoda,48);

  // corpo do eixo: grosso no centro, afinado e com colar nas pontas
  const perfilEixo = [
    [.001,-.66],[.095,-.66],[.108,-.64],[.108,.64],[.095,.66],[.001,.66]
  ].map(([a,b]) => new THREE.Vector2(a,b));
  const eixoGeo = new THREE.LatheGeometry(perfilEixo,32);

  /* ---------- trucks ---------- */
  [-1.85,1.85].forEach(x0 => {
    const d = Math.sign(x0);
    // u > 0 aponta para a ponta do shape; u < 0 para o centro
    const P = (u,y,z=0) => V(x0+d*u, y, z);

    // baseplate
    const base = new THREE.Shape();
    [[-.34,-.28],[-.22,-.3],[-.1,-.2],[.14,-.2],[.24,-.3],[.34,-.28],[.37,-.12],[.37,.12],
     [.34,.28],[.24,.3],[.14,.2],[-.1,.2],[-.22,.3],[-.34,.28],[-.37,.12],[-.37,-.12]]
      .forEach(([u,z],i) => base[i ? 'lineTo' : 'moveTo'](d*u,z));
    peca(extrusao(base,.045),metal, x0,-.079,0).rotation.x = Math.PI/2;

    // 4 parafusos: porca embaixo, cabeça com encaixe na lixa
    [-.28,.28].forEach(u => [-.2,.2].forEach(z => {
      peca(cil(.058,.014),aco, x0+u,-.145,z);
      peca(cil(.043,.045,6),metalDark, x0+u,-.165,z);
      peca(cil(.02,.03,12),aco, x0+u,-.2,z);
      peca(cil(.046,.014),preto, x0+u,.034,z);
      peca(cil(.019,.004,6),metalDark, x0+u,.042,z);
    }));

    // pino mestre (kingpin), inclinado para o centro do shape
    const topo = P(-.05,-.11), fim = P(-.31,-.58);
    const dir = fim.clone().sub(topo).normalize();
    const noPino = (geo, m, t) => {
      const o = peca(geo,m,0,0,0);
      o.position.copy(topo).lerp(fim,t);
      o.quaternion.setFromUnitVectors(cima,dir);
      return o;
    };
    beam(P(-.03,-.08), P(-.1,-.2), .15,.11, metal);       // apoio do kingpin
    beam(topo, fim, .042,.042, aco);
    noPino(cil(.135,.025),metalDark,.27);                  // arruela da base
    noPino(new THREE.CylinderGeometry(.11,.125,.1,32),bucha,.39);
    noPino(cil(.165,.095,32),metal,.57);                   // olhal do hanger
    noPino(new THREE.CylinderGeometry(.115,.095,.085,32),bucha,.75);
    noPino(cil(.12,.025),metalDark,.855);                  // arruela da porca
    noPino(cil(.083,.07,6),aco,.945);                      // porca
    noPino(cil(.052,.012),metalDark,1.02);
    noPino(cil(.027,.035,12),aco,1.05);

    // pivô: copo no baseplate + braço do hanger
    const copo = P(.25,-.18);
    beam(P(.25,-.09), copo, .11,.09, metal);
    peca(new THREE.SphereGeometry(.075,24,16),preto, copo.x,copo.y,0);
    beam(P(.01,-.47), copo, .09,.048, metal);

    // preenchimento entre a barra e o pivô
    const meio = P(0,-.5), rumo = copo.clone().sub(meio), C = rumo.length();
    rumo.normalize();
    const aba = new THREE.Shape();
    aba.moveTo(-.64,0); aba.lineTo(.64,0); aba.lineTo(.64,.07);
    aba.quadraticCurveTo(.13,.12, .07,C*.88);
    aba.lineTo(-.07,C*.88);
    aba.quadraticCurveTo(-.13,.12, -.64,.07);
    aba.lineTo(-.64,0);
    const geoAba = extrusao(aba,.06,.016);
    geoAba.translate(0,0,-.03);
    const lateral = V(0,0,1);
    peca(geoAba,metal, meio.x,meio.y,0).quaternion.setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(lateral,rumo,lateral.clone().cross(rumo)));

    // alma do hanger: liga o eixo ao olhal
    const olhal = topo.clone().lerp(fim,.57), centro = P(0,-.5);
    const braco = olhal.clone().sub(centro), L = braco.length();
    braco.normalize();
    const alma = new THREE.Shape();
    alma.moveTo(-.3,0); alma.lineTo(.3,0);
    alma.lineTo(.15,L); alma.quadraticCurveTo(0,L+.1,-.15,L);
    alma.lineTo(-.3,0);
    const geoAlma = extrusao(alma,.065,.018);
    geoAlma.translate(0,0,-.0325);
    const eixoZ = V(0,0,1), normal = eixoZ.clone().cross(braco);
    const malhaAlma = peca(geoAlma,metal, centro.x,centro.y,0);
    malhaAlma.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(eixoZ,braco,normal));

    // eixo
    pecaZ(eixoGeo,metal, x0,-.5,0);
    pecaZ(cil(.05,2.12),aco, x0,-.5,0);

    [-1,1].forEach(lado => {
      pecaZ(cil(.085,.03),aco, x0,-.5,lado*.675);          // speed washer interna
      const rodaMesh = peca(rodaGeo,roda,x0,-.5,lado*.84);
      rodaMesh.rotation.x = Math.PI/2;
      pecaZ(cil(.12,.025),hub, x0,-.5,lado*.99);
      pecaZ(cil(.075,.014),rolamento, x0,-.5,lado*1.01);
      pecaZ(cil(.063,.012),aco, x0,-.5,lado*1.023);         // speed washer externa
      pecaZ(cil(.055,.05,6),metal, x0,-.5,lado*1.052);     // porca do eixo
      pecaZ(cil(.025,.015,12),preto, x0,-.5,lado*1.082);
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
  canvas.addEventListener('webglcontextrestored', () => { canvas.style.visibility = ''; refletir(); pinta(); desenha(true); });
  ajusta();
  if (document.fonts) document.fonts.load('900 170px "Big Shoulders Display"').then(() => { pinta(); desenha(true); });
  return desenha;
  } catch (e) { console.warn('Skate 3D:', e); canvas.remove(); return null; }
};