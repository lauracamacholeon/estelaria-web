/* ==========================================================================
   La estrella de Estelaria (Three.js)
   Una estrella de cristal iridiscente sobre negro, con reflejos reales,
   luces de color detrás y un polvo de estrellas muy fino. Sigue al mouse,
   gira con el scroll y se pausa fuera de pantalla.
   ========================================================================== */
import type * as THREE_NS from 'three';

export interface GalaxyHandle {
  destroy(): void;
}

export async function startGalaxy(canvas: HTMLCanvasElement): Promise<GalaxyHandle> {
  const THREE: typeof THREE_NS = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = window.innerWidth < 760;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  const disposables: { dispose(): void }[] = [env, pmrem];
  const keep = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);

  /* ---------- la estrella de cristal ---------- */
  const shape = new THREE.Shape();
  const R = 1.6, k = 0.26;
  shape.moveTo(0, R);
  shape.quadraticCurveTo(k, k, R, 0);
  shape.quadraticCurveTo(k, -k, 0, -R);
  shape.quadraticCurveTo(-k, -k, -R, 0);
  shape.quadraticCurveTo(-k, k, 0, R);
  const geo = keep(new THREE.ExtrudeGeometry(shape, {
    depth: 0.36, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.16, bevelSegments: 12, curveSegments: 64,
  }));
  geo.center();
  geo.computeVertexNormals();

  const mat = keep(new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    metalness: 0.05,
    roughness: 0.04,
    transmission: 1,
    thickness: 1.4,
    ior: 1.5,
    iridescence: 1,
    iridescenceIOR: 1.35,
    iridescenceThicknessRange: [120, 520],
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.6,
    attenuationColor: new THREE.Color('#9db4ff'),
    attenuationDistance: 2.4,
  }));
  const star = new THREE.Mesh(geo, mat);
  const rig = new THREE.Group();
  rig.add(star);
  scene.add(rig);

  /* ---------- luces de color detrás (se ven a través del cristal) ---------- */
  const glowTex = keep((() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })());
  const blob = (color: string, size: number, x: number, y: number, opacity: number) => {
    const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })));
    s.scale.set(size, size, 1);
    s.position.set(x, y, -2.5);
    s.visible = false; // el brillo de fondo lo hace el CSS (.hero__glow)
    scene.add(s);
    return s;
  };
  const blue = blob('#4f7dff', 7, -1.2, 0.6, 0.55);
  const violet = blob('#9b7bff', 6, 1.4, -0.8, 0.5);
  const cyan = blob('#2fd8ff', 4, 0.4, 1.6, 0.35);

  const key = new THREE.DirectionalLight('#ffffff', 2.4);
  key.position.set(3, 4, 5);
  scene.add(key);
  const fill = new THREE.PointLight('#4f7dff', 30, 20);
  fill.position.set(-4, -1, 3);
  scene.add(fill);
  const back = new THREE.PointLight('#9b7bff', 30, 20);
  back.position.set(3, -2, -3);
  scene.add(back);

  /* ---------- galaxia en espiral que gira (hipnótica) ---------- */
  const N = small ? 9000 : 22000;
  const aR = new Float32Array(N), aA = new Float32Array(N), aY = new Float32Array(N), aS = new Float32Array(N);
  const aC = new Float32Array(N * 3);
  const cols = [new THREE.Color('#2fd8ff'), new THREE.Color('#4f7dff'), new THREE.Color('#9b7bff'), new THREE.Color('#ffffff')];
  const tmp = new THREE.Color();
  const ARMS = 3;
  for (let i = 0; i < N; i++) {
    const r = 1.7 + Math.pow(Math.random(), 1.6) * 5.2;
    const arm = (i % ARMS) / ARMS * Math.PI * 2;
    const spread = (Math.random() - 0.5) * (0.35 + r * 0.09);
    aR[i] = r;
    aA[i] = arm + r * 0.75 + spread;
    aY[i] = (Math.random() - 0.5) * 0.18 * (1 + r * 0.08);
    aS[i] = 0.6 + Math.random() * Math.random() * 3.2;
    const f = (r - 1.7) / 5.2;
    tmp.copy(f < 0.5 ? cols[0] : cols[1]).lerp(f < 0.5 ? cols[1] : cols[2], f < 0.5 ? f * 2 : (f - 0.5) * 2);
    if (Math.random() < 0.12) tmp.lerp(cols[3], 0.7);
    aC.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  const diskGeo = keep(new THREE.BufferGeometry());
  diskGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  diskGeo.setAttribute('aR', new THREE.BufferAttribute(aR, 1));
  diskGeo.setAttribute('aA', new THREE.BufferAttribute(aA, 1));
  diskGeo.setAttribute('aY', new THREE.BufferAttribute(aY, 1));
  diskGeo.setAttribute('aS', new THREE.BufferAttribute(aS, 1));
  diskGeo.setAttribute('aC', new THREE.BufferAttribute(aC, 3));
  const diskMat = keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPx: { value: renderer.getPixelRatio() } },
    vertexShader: `
      attribute float aR; attribute float aA; attribute float aY; attribute float aS; attribute vec3 aC;
      uniform float uTime; uniform float uPx;
      varying vec3 vC; varying float vA;
      void main() {
        float ang = aA - uTime * (0.9 / sqrt(aR));
        vec3 p = vec3(cos(ang) * aR, aY, sin(ang) * aR);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aS * uPx * (22.0 / -mv.z);
        vC = aC;
        vA = smoothstep(7.0, 3.0, aR) * (0.55 + 0.45 * sin(uTime * 2.0 + aA * 13.0));
      }`,
    fragmentShader: `
      varying vec3 vC; varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(vC * a * a, a * vA);
      }`,
  }));
  const disk = new THREE.Points(diskGeo, diskMat);
  disk.frustumCulled = false;
  const diskRig = new THREE.Group();
  diskRig.rotation.set(0.42, 0, -0.18);
  diskRig.add(disk);
  scene.add(diskRig);

  /* ---------- polvo de estrellas fino ---------- */
  const n = small ? 500 : 1100;
  const pts = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pts.set([(Math.random() - 0.5) * 30, (Math.random() - 0.5) * 18, -4 - Math.random() * 14], i * 3);
  }
  const dustGeo = keep(new THREE.BufferGeometry());
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
  const dust = new THREE.Points(dustGeo, keep(new THREE.PointsMaterial({
    size: 0.05, map: glowTex, color: '#dbe4ff', transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending,
  })));
  scene.add(dust);

  /* ---------- tamaño ---------- */
  const fit = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    rig.scale.setScalar(camera.aspect < 0.8 ? 0.4 : 0.56);
    diskRig.scale.setScalar(camera.aspect < 0.8 ? 0.55 : 1);
  };
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(canvas);

  /* ---------- mouse y scroll ---------- */
  const pointer = { x: 0, y: 0 };
  const onPointer = (e: PointerEvent) => {
    pointer.x = e.clientX / window.innerWidth - 0.5;
    pointer.y = e.clientY / window.innerHeight - 0.5;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  let visible = true;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(canvas);

  const t0 = performance.now();
  let raf = 0;
  let rx = 0, ry = 0;
  const frame = () => {
    const t = (performance.now() - t0) / 1000;
    const scroll = Math.min(window.scrollY / window.innerHeight, 1.2);

    // gira solo, se inclina hacia el mouse y da una vuelta más al bajar
    ry += ((t * 0.35 + scroll * Math.PI * 1.2 + pointer.x * 0.8) - ry) * 0.06;
    rx += ((pointer.y * 0.6 + Math.sin(t * 0.5) * 0.12) - rx) * 0.06;
    star.rotation.set(rx, ry, Math.sin(t * 0.4) * 0.08);
    rig.position.y = -0.55 + Math.sin(t * 0.9) * 0.08 - scroll * 1.2;
    const s = rig.scale.x;
    rig.scale.setScalar(s); // tamaño base lo fija fit()

    blue.position.x = -1.2 + Math.sin(t * 0.3) * 0.6;
    violet.position.y = -0.8 + Math.cos(t * 0.35) * 0.5;
    cyan.material.opacity = 0.28 + Math.sin(t * 0.8) * 0.08;
    dust.rotation.z = t * 0.004;
    diskMat.uniforms['uTime'].value = t * 0.35 + scroll * 2.5;
    diskRig.position.y = rig.position.y;
    diskRig.rotation.x = 0.42 + pointer.y * 0.25 + scroll * 0.5;
    diskRig.rotation.z = -0.18 + pointer.x * 0.15;

    renderer.render(scene, camera);
  };
  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (visible) frame();
  };
  if (reduced) frame();
  else tick();

  return {
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
