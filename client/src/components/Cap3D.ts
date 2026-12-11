/* client/src/components/Cap3D.ts
 *
 * Real 3D screw cap for the "What's inside" scene (three.js, loaded on demand).
 * Matte black ribbed cap sized to the AM bottle neck in am-body-v3.webp (neck shortened to a real finish height):
 *   cap radius = 0.196 x bottle image height, ribbed side = 0.090 x height,
 *   cap covers the glass finish from the rim (row 30 of 1000) down to the bead (row 120).
 * Drawn in an orthographic canvas over the stage, in CSS pixels, so it lines up with the
 * bottle image. Ribs are a bump map, so highlights move correctly as the cap turns.
 * Renders only when the scroll timeline updates (no animation loop).
 */
export type CapState = { spin: number; lift: number; dx: number; tilt: number; roll: number };

export async function createCap3D(stage: HTMLElement, body: HTMLImageElement) {
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none';
  stage.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.45;
  room.dispose();

  // lighting to match the product renders: key from the upper left, soft fill, rim from behind
  const key = new THREE.DirectionalLight(0xfff1e2, 2.4); key.position.set(-1, 1.3, 1.1); scene.add(key);
  const fill = new THREE.DirectionalLight(0xffe7d0, 0.35); fill.position.set(1.2, -0.2, 0.7); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 1.3); rim.position.set(0.3, 1, -1.2); scene.add(rim);

  // ribs: 120 around the cap, smooth lip at the bottom 12%
  const tc = document.createElement('canvas'); tc.width = 2048; tc.height = 128;
  const g = tc.getContext('2d')!;
  const img = g.createImageData(tc.width, tc.height);
  for (let y = 0; y < tc.height; y++) {
    const lip = y > tc.height * 0.88;
    for (let x = 0; x < tc.width; x++) {
      const c = Math.cos((2 * Math.PI * 120 * x) / tc.width);
      const v = lip ? 128 : Math.round(255 * (0.5 + 0.5 * Math.sign(c) * Math.pow(Math.abs(c), 0.6)));
      const i = (y * tc.width + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const ribs = new THREE.CanvasTexture(tc); ribs.wrapS = THREE.RepeatWrapping;

  const plastic = (color: number, rough: number, extra: Record<string, unknown> = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });
  const sideMat = plastic(0x121212, 0.42, { bumpMap: ribs, bumpScale: 2.2 });
  const topMat = plastic(0x151515, 0.5);
  const innerMat = plastic(0x090909, 0.65, { side: THREE.BackSide });
  const linerMat = plastic(0x1f1f1f, 0.7, { side: THREE.DoubleSide });
  const lipMat = plastic(0x171717, 0.45, { side: THREE.DoubleSide });

  const outer = new THREE.Group();   // position, tilt toward the viewer, roll
  const cap = new THREE.Group();     // spin about the cap's own axis
  outer.add(cap); scene.add(outer);
  outer.rotation.order = 'XZY';

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -4000, 4000);
  camera.position.set(0, 0, 2000);

  let W = 0, H = 0, R = 0, side = 0, restX = 0, restY = 0;
  const build = () => {
    cap.clear();
    const bh = body.offsetHeight;
    R = 0.196 * bh; side = 0.09 * bh;
    const seg = 160;
    const sideM = new THREE.Mesh(new THREE.CylinderGeometry(R, R, side, seg, 1, true), sideMat);
    const top = new THREE.Mesh(new THREE.CircleGeometry(R, seg), topMat); top.rotation.x = -Math.PI / 2; top.position.y = side / 2;
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.9, R * 0.9, side * 0.94, seg, 1, true), innerMat); inner.position.y = -side * 0.03;
    const liner = new THREE.Mesh(new THREE.CircleGeometry(R * 0.9, seg), linerMat); liner.rotation.x = Math.PI / 2; liner.position.y = side / 2 - side * 0.08;
    const lip = new THREE.Mesh(new THREE.RingGeometry(R * 0.9, R, seg), lipMat); lip.rotation.x = Math.PI / 2; lip.position.y = -side / 2;
    cap.add(sideM, top, inner, liner, lip);
    // rest position in stage pixels: centred on the bottle, bottom on the bead at bottle row 120
    const wrap = body.parentElement as HTMLElement;
    const left = wrap.offsetLeft + body.offsetLeft, topPx = wrap.offsetTop + body.offsetTop;
    restX = left + body.offsetWidth * (262.5 / 530);
    restY = topPx + bh * 0.12 - side / 2;
  };
  const resize = () => {
    W = stage.clientWidth; H = stage.clientHeight;
    renderer.setSize(W, H, false);
    camera.left = -W / 2; camera.right = W / 2; camera.top = H / 2; camera.bottom = -H / 2; camera.updateProjectionMatrix();
    build();
  };
  resize();

  const render = (p: CapState) => {
    outer.position.set(restX + p.dx * W - W / 2, H / 2 - (restY - p.lift * H), 0);
    outer.rotation.x = 0.057 + p.tilt;   // 0.057 rad: the bottle photo's slight top-down view
    outer.rotation.z = p.roll;
    cap.rotation.y = p.spin;
    renderer.render(scene, camera);
  };

  const dispose = () => {
    renderer.dispose(); pmrem.dispose(); ribs.dispose();
    [sideMat, topMat, innerMat, linerMat, lipMat].forEach((m) => m.dispose());
    canvas.remove();
  };
  return { render, resize, dispose };
}
