import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface Tool { name: string; use: string; path?: string; word?: string; uses: { title: string; note: string; href: string }[] }
interface Key { tool: Tool; cap: THREE.Group; y: number; v: number; press: number }

/** A keyboard whose keys are tools. Pointing previews a key; a click, tap or its name below holds it down and lists the work that used it. */
export async function initKeys(root: HTMLElement, tools: Tool[], panel: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    root.remove();
    return;
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.62;
  room.dispose();
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(22, 1, 1, 80);
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(-6, 12, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
  scene.add(sun);

  // One cap shape, narrower at the top like a real key
  const capGeo = new RoundedBoxGeometry(0.94, 0.52, 0.94, 5, 0.11);
  const p = capGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = 1 - 0.17 * THREE.MathUtils.smoothstep(p.getY(i), -0.26, 0.26);
    p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
  }
  capGeo.computeVertexNormals();
  const topGeo = new THREE.PlaneGeometry(0.62, 0.62).rotateX(-Math.PI / 2);
  const mats = {
    white: new THREE.MeshPhysicalMaterial({ color: 0xf6f7f9, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4 }),
    blue: new THREE.MeshPhysicalMaterial({ color: 0x0f33cf, roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.35 }),
    ink: new THREE.MeshPhysicalMaterial({ color: 0x14171d, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.35 }),
  };
  const logo = (tool: Tool, color: string) => {
    const c = document.createElement('canvas');
    c.width = c.height = 192;
    const g = c.getContext('2d')!;
    g.fillStyle = color;
    if (tool.path) {
      g.scale(8, 8);
      g.fill(new Path2D(tool.path));
    } else {
      const lines = (tool.word ?? tool.name).split('|'); // a long name takes two lines
      g.font = '650 100px "Mona Sans Variable", sans-serif';
      const size = Math.min(84, (100 * 186) / Math.max(...lines.map((l) => g.measureText(l).width)));
      g.font = `650 ${size}px "Mona Sans Variable", sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      lines.forEach((l, i) => g.fillText(l, 96, 100 + (i - (lines.length - 1) / 2) * size * 0.95));
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false });
  };

  const board = new THREE.Group();
  scene.add(board);
  const deck = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshPhysicalMaterial({ color: 0xd3d8e0, roughness: 0.55, metalness: 0.1 }));
  deck.receiveShadow = deck.castShadow = true;
  board.add(deck);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.position.y = -0.62;
  floor.receiveShadow = true;
  scene.add(floor);

  await document.fonts.load('650 40px "Mona Sans Variable"').catch(() => null);
  const keys: Key[] = tools.map((tool, i) => {
    const tint = i % 11 === 0 ? 'blue' : i % 7 === 3 ? 'ink' : 'white';
    const cap = new THREE.Group();
    const body = new THREE.Mesh(capGeo, mats[tint]);
    body.castShadow = body.receiveShadow = true;
    const face = new THREE.Mesh(topGeo, logo(tool, tint === 'white' ? '#14171d' : '#ffffff'));
    face.position.y = 0.262;
    face.scale.setScalar(0.72);
    cap.add(body, face);
    cap.userData.i = i;
    board.add(cap);
    return { tool, cap, y: 0, v: 0, press: 0 };
  });

  let W = 0;
  const layout = () => {
    if (!root.clientWidth) return; // the home view is hidden
    W = root.clientWidth;
    const H = root.clientHeight;
    const small = W < 760;
    const cols = small ? 6 : 9;
    const rows = Math.ceil(keys.length / cols);
    keys.forEach((k, i) => {
      const r = Math.floor(i / cols);
      const inRow = r === rows - 1 ? keys.length - r * cols : cols;
      k.cap.position.x = (i % cols) - (inRow - 1) / 2;
      k.cap.position.z = r - (rows - 1) / 2;
    });
    deck.geometry.dispose();
    deck.geometry = new RoundedBoxGeometry(cols + 0.42, 0.44, rows + 0.42, 5, 0.16);
    deck.position.y = -0.4;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    board.rotation.y = small ? 0 : -0.24;
    // Step back until the whole board fits
    const need = Math.max((cols + (small ? 0.9 : 2.8)) / camera.aspect, (rows + (small ? 1.6 : 3.1)) * 0.9);
    const d = need / (2 * Math.tan(THREE.MathUtils.degToRad(11)));
    const tilt = small ? 1.05 : 0.86;
    camera.position.set(0, Math.sin(tilt) * d, Math.cos(tilt) * d);
    camera.lookAt(0, -0.2, 0);
    camera.updateProjectionMatrix();
    wake();
  };

  let on = -1;
  let held = Math.max(0, tools.findIndex((t) => t.name === 'Kaggle')); // the key that stays down
  let wave = -1;
  let raf = 0;
  let last = 0;
  let seen = false;
  function wake() { if (!raf && seen) raf = requestAnimationFrame(frame); }
  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    if (wave >= 0) wave += dt;
    let busy = wave >= 0 && wave < 2.2;
    for (const [i, k] of keys.entries()) {
      // One ripple crosses the board when it first comes into view
      const d = wave - (k.cap.position.x + k.cap.position.z + 7) * 0.09;
      const ripple = wave >= 0 && d > 0 && d < 0.32 ? Math.sin((d / 0.32) * Math.PI) : 0;
      const goal = i === held ? -0.25 : i === on ? -0.13 : -0.2 * ripple;
      if (still) k.y = goal;
      else {
        k.v += (goal - k.y) * 520 * dt - k.v * 26 * dt;
        k.y += k.v * dt;
      }
      k.cap.position.y = 0.09 + k.y;
      if (Math.abs(k.v) > 0.003 || Math.abs(goal - k.y) > 0.001) busy = true;
    }
    renderer.render(scene, camera);
    if (busy) wake();
  }

  const show = (i: number) => {
    const t = keys[i].tool;
    const h = document.createElement('h3');
    h.textContent = t.name;
    const parts: Node[] = [h];
    if (t.use) {
      const p = document.createElement('p');
      p.textContent = t.use;
      parts.push(p);
    }
    const ul = document.createElement('ul');
    for (const u of t.uses) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = u.href;
      if (/^https:/.test(u.href)) {
        a.target = '_blank';
        a.rel = 'noopener';
      }
      const b = document.createElement('b');
      b.textContent = u.title;
      const s = document.createElement('span');
      s.textContent = u.note;
      a.append(b, s);
      li.append(a);
      ul.append(li);
    }
    if (t.uses.length) parts.push(ul);
    panel.replaceChildren(...parts);
  };
  const press = (i: number) => { if (i !== on) { on = i; wake(); } };
  const hold = (i: number) => {
    if (i < 0 || i === held) return;
    held = i;
    show(i);
    wake();
  };
  show(held);
  const ray = new THREE.Raycaster();
  const at = new THREE.Vector2();
  const hit = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    at.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(at, camera);
    const o = ray.intersectObjects(keys.map((k) => k.cap), true)[0]?.object;
    return o ? (o.parent!.userData.i as number) : -1;
  };
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { const i = hit(e); press(i); canvas.style.cursor = i < 0 ? '' : 'pointer'; } });
  canvas.addEventListener('click', (e) => hold(hit(e as PointerEvent)));
  canvas.addEventListener('pointerleave', () => press(-1));
  document.querySelectorAll<HTMLElement>('[data-tool]').forEach((li) => {
    const i = keys.findIndex((k) => k.tool.name === li.dataset.tool);
    if (i < 0) return;
    li.addEventListener('pointerenter', () => press(i));
    li.addEventListener('pointerleave', () => press(-1));
    li.addEventListener('click', () => {
      hold(i);
      root.parentElement!.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
    });
  });

  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && wave < 0 && !still) wave = 0;
    wake();
  }, { threshold: 0.25 }).observe(canvas);
  new ResizeObserver(() => { layout(); if (W) renderer.render(scene, camera); }).observe(root);
}
