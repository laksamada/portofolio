import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface Item { kind: 'medal' | 'pass'; name: string; place: number | null; when: string; result: string; text: string; photo: string; look?: 'gemastik' | 'hmif' | 'arkavidia' | 'gdg'; logo?: string }
interface Hang {
  item: Item | null; // null is the ID card
  pivot: THREE.Group; // at the top of the ribbon
  tag: THREE.Group; // the medal or card, spins on the ribbon
  len: number;
  reach: number; // collision radius
  a: number; va: number; // swing left and right
  b: number; vb: number; // swing towards the viewer
  t: number; vt: number; // twist
  spin: number;
  x: number;
  z: number; // each object hangs in its own plane so neighbours never cut through each other
  open: number;
}

const FONT = `'Mona Sans Variable', sans-serif`;
const R = 0.66;

export async function initMedals(root: HTMLElement, data: { face: string; items: Item[]; ribbon?: string[]; onPhone?: number; me?: Item }) {
  const canvas = root.querySelector('canvas')!;
  const panel = root.querySelector<HTMLElement>('[data-panel]')!;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    canvas.remove(); // the page reads fine without the scene
    return;
  }
  const art = new Map<Item['look'], HTMLImageElement>();
  await Promise.all([
    document.fonts.load(`900 100px ${FONT}`),
    document.fonts.load(`600 40px ${FONT}`),
    ...data.items.filter((i) => i.logo).map(async (i) => {
      const im = new Image();
      im.src = i.logo!;
      await im.decode().then(() => art.set(i.look, im), () => undefined); // without its logo a card still shows the text
    }),
  ]);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.z = 14;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.03).texture;
  scene.environmentIntensity = 1;
  room.dispose();
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xffffff, 1.9);
  key.position.set(-4.5, 7, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 7;
  key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 30 });
  scene.add(key);

  // The page itself is the wall: only the shadows are drawn on it
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ opacity: 0.2 }));
  wall.position.z = -0.85;
  wall.receiveShadow = true;
  scene.add(wall);

  // Shared medal body: a turned disc with a raised rim
  const profile = [[0, -0.045], [0.56, -0.045], [0.58, -0.075], [0.635, -0.075], [R, -0.05], [R, 0.05], [0.635, 0.075], [0.58, 0.075], [0.56, 0.045], [0, 0.045]].map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.LatheGeometry(profile, 96).rotateX(Math.PI / 2);
  const faceGeo = new THREE.CircleGeometry(0.562, 96);
  const loop = new THREE.TorusGeometry(0.1, 0.026, 16, 40);

  const metal = (place: number | null) =>
    place === 1 ? { color: 0xf0b429, dark: '#a86b00' } : place === 2 ? { color: 0xc9d0d8, dark: '#6d7680' } : place === 3 ? { color: 0xc9783f, dark: '#7a3c14' } : { color: 0x1c47ea, dark: '#0a1f86' };

  const arc = (c: CanvasRenderingContext2D, text: string, r: number, mid: number, px: number, up: boolean) => {
    c.font = `800 ${px}px ${FONT}`;
    const ws = [...text].map((ch) => c.measureText(ch).width + px * 0.06);
    const total = ws.reduce((s, w) => s + w, 0) / r;
    let a = mid - (up ? total / 2 : -total / 2);
    [...text].forEach((ch, i) => {
      const half = ws[i] / r / 2;
      a += up ? half : -half;
      c.save();
      c.translate(512 + Math.cos(a) * r, 512 + Math.sin(a) * r);
      c.rotate(a + (up ? Math.PI / 2 : -Math.PI / 2));
      c.fillText(ch, 0, 0);
      c.restore();
      a += up ? half : -half;
    });
  };

  /** Draws the face twice: once as height for the relief, once as tone so the engraving reads. */
  const faceMaps = (it: Item, dark: string) => {
    const make = (bg: string, fg: string, blur: number) => {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 1024;
      const c = cv.getContext('2d')!;
      c.fillStyle = bg;
      c.fillRect(0, 0, 1024, 1024);
      c.fillStyle = c.strokeStyle = fg;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      if (blur) c.filter = `blur(${blur}px)`;
      const num = String(it.place);
      c.font = `900 600px ${FONT}`;
      c.fontStretch = 'expanded';
      const m = c.measureText(num);
      c.fillText(num, 512, 512 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      arc(c, it.name, 425, -Math.PI / 2, 96, true);
      arc(c, it.when, 425, Math.PI / 2, 78, false);
      const tx = new THREE.CanvasTexture(cv);
      tx.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return tx;
    };
    const map = make('#ffffff', dark, 0);
    map.colorSpace = THREE.SRGBColorSpace;
    return { map, bump: make('#000000', '#ffffff', 5) };
  };

  const ribbonTexture = (a: string, b: string) => {
    const cv = document.createElement('canvas');
    cv.width = 128;
    cv.height = 8;
    const c = cv.getContext('2d')!;
    c.fillStyle = a;
    c.fillRect(0, 0, 128, 8);
    c.fillStyle = b;
    c.fillRect(50, 0, 28, 8);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const redRibbon = new THREE.MeshStandardMaterial({ map: ribbonTexture(data.ribbon?.[0] ?? '#c40f17', data.ribbon?.[1] ?? '#f4f4f4'), roughness: 0.75, metalness: 0, side: THREE.DoubleSide });
  const blueRibbon = new THREE.MeshStandardMaterial({ map: ribbonTexture(data.ribbon?.[0] ?? '#0a28b8', data.ribbon?.[1] ?? '#f4f4f4'), roughness: 0.75, metalness: 0, side: THREE.DoubleSide });
  const cardRibbon = new THREE.MeshStandardMaterial({ color: 0x101113, roughness: 0.8, side: THREE.DoubleSide });
  const strap = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide });
  /** The Gemastik ribbon: red cloth with a woven motif in purple and blue, and a teal edge. */
  const batik = () => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 256;
    const c = cv.getContext('2d')!;
    c.fillStyle = '#d51f33';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#0f8f83';
    c.fillRect(0, 0, 20, 256);
    c.fillRect(236, 0, 20, 256);
    const gem = (x: number, y: number, r: number, fill: string) => {
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(x, y - r);
      c.lineTo(x + r * 0.8, y);
      c.lineTo(x, y + r);
      c.lineTo(x - r * 0.8, y);
      c.fill();
    };
    for (const y of [0, 256]) { gem(128, y, 74, '#5b2a8c'); gem(128, y, 44, '#2b5fd0'); gem(128, y, 18, '#ffd9a8'); }
    for (const x of [62, 194]) { gem(x, 128, 44, '#5b2a8c'); gem(x, 128, 20, '#ff8a4c'); }
    gem(128, 128, 22, '#2b5fd0');
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: THREE.DoubleSide });
  };
  const ribbons: Partial<Record<NonNullable<Item['look']>, THREE.MeshStandardMaterial>> = { gemastik: batik(), hmif: cardRibbon, arkavidia: strap(0x14504a), gdg: strap(0x4285f4) };

  /** One strip from (x0, 0) at the pivot down to the clasp, as a flat band of the given width. */
  const strip = (x0: number, len: number, w: number, z: number, mat: THREE.Material) => {
    const top = Math.max(0.001, len);
    const g = new THREE.BufferGeometry();
    const h = w / 2;
    g.setAttribute('position', new THREE.Float32BufferAttribute([x0 - h, 0, z, x0 + h, 0, z, -h, -top, 0, h, -top, 0], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, top / w, 1, top / w, 0, 0, 1, 0], 2));
    g.setIndex([0, 2, 1, 1, 2, 3]);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true;
    return m;
  };

  /** A printed plastic card with a metal clip, from a canvas of any proportion. */
  function card(cv: HTMLCanvasElement, w: number) {
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const h = (w * cv.height) / cv.width;
    const r = 0.08;
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2 + r, -h / 2);
    shape.lineTo(w / 2 - r, -h / 2).absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0, false);
    shape.lineTo(w / 2, h / 2 - r).absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2, false);
    shape.lineTo(-w / 2 + r, h / 2).absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI, false);
    shape.lineTo(-w / 2, -h / 2 + r).absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5, false);
    const slab = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -0.015);
    const sheet = new THREE.ShapeGeometry(shape, 10);
    const uv = sheet.attributes.uv;
    const ps = sheet.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / w + 0.5, ps.getY(i) / h + 0.5);
    const print = new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.15, envMap: scene.environment, envMapIntensity: cv.width > 850 ? 0.7 : 0.3 });
    const front = new THREE.Mesh(sheet, print);
    front.position.z = 0.017;
    const back = new THREE.Mesh(sheet, print);
    back.rotation.y = Math.PI;
    back.position.z = -0.017;
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.17, 0.07), new THREE.MeshStandardMaterial({ color: 0xd5d9df, metalness: 1, roughness: 0.25 }));
    clip.position.y = h / 2 + 0.02;
    const tag = new THREE.Group();
    tag.add(new THREE.Mesh(slab, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.4 })), front, back, clip);
    tag.traverse((o) => { o.castShadow = true; });
    tag.userData = { top: h / 2 + 0.09, tx };
    return tag;
  }

  /** Wraps text inside a card and returns where the next line would start. */
  const wrap = (c: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, lead: number) => {
    let line = '';
    for (const w of text.split(' ')) {
      if (c.measureText(`${line} ${w}`).width > width) { c.fillText(line.trim(), x, y); line = ''; y += lead; }
      line += ` ${w}`;
    }
    c.fillText(line.trim(), x, y);
    return y + lead;
  };

  /** Each organisation's card, 800 x 1120, in its own colours with its own logo. */
  function paintPass(c: CanvasRenderingContext2D, it: Item, im?: HTMLImageElement) {
    const role = (ink: string, y = 190) => {
      c.fillStyle = ink;
      c.font = `680 62px ${FONT}`;
      wrap(c, it.result, 52, y, 690, 72);
    };
    const place = (x: number, y: number, w: number) => { if (im) c.drawImage(im, x, y, w, (w * im.height) / im.width); };
    if (it.look === 'hmif') {
      c.fillStyle = '#fbc449';
      c.fillRect(0, 0, 800, 1120);
      role('#000');
      place(46, 600, 708);
    } else if (it.look === 'arkavidia') {
      const sky = c.createLinearGradient(0, 0, 0, 900);
      sky.addColorStop(0, '#fbb384');
      sky.addColorStop(1, '#fdeccb');
      c.fillStyle = sky;
      c.fillRect(0, 0, 800, 1120);
      c.fillStyle = '#e4572e';
      c.beginPath();
      c.arc(590, 560, 118, 0, Math.PI * 2);
      c.fill();
      // Three ridges, far to near
      const ridge = (fill: string, pts: number[]) => {
        c.fillStyle = fill;
        c.beginPath();
        c.moveTo(0, 1120);
        c.lineTo(0, pts[0]);
        const step = 800 / (pts.length - 1);
        for (let i = 1; i < pts.length; i++) c.bezierCurveTo(step * (i - 0.5), pts[i - 1], step * (i - 0.5), pts[i], step * i, pts[i]);
        c.lineTo(800, 1120);
        c.fill();
      };
      ridge('#9cc3ae', [760, 640, 770, 610, 720]);
      ridge('#4f9184', [800, 850, 730, 840, 770]);
      ridge('#14504a', [930, 860, 920, 870, 940]);
      place(52, 372, 250);
      role('#12322f');
      c.fillStyle = '#fdf3dc';
      c.fontStretch = 'expanded';
      c.font = `850 122px ${FONT}`;
      c.fillText('Arkavidia', 48, 1050);
      c.fontStretch = 'normal';
    } else {
      c.fillStyle = '#1e1e1e';
      c.fillRect(0, 0, 800, 1120);
      place(100, 390, 600);
      role('#fff');
      c.font = `760 82px ${FONT}`;
      c.fillText('GDG on Campus', 50, 976);
      c.font = `500 48px ${FONT}`;
      c.fillStyle = '#c4c7cc';
      c.fillText('Institut Teknologi Bandung', 52, 1048);
    }
  }

  /**
   * The Gemastik XIX bronze, modelled on the owner's photo: a flat pale copper plate with a neck,
   * a red enamel ring and the ministry emblem in the middle. The lettering on the ring is a guess.
   */
  function gemastik(it: Item) {
    const plate = new THREE.Shape();
    const from = THREE.MathUtils.degToRad(58), to = THREE.MathUtils.degToRad(122);
    plate.absarc(0, 0, R, to, from + Math.PI * 2, false);
    plate.bezierCurveTo(0.27, 0.61, 0.25, 0.66, 0.25, 0.74);
    plate.lineTo(0.25, 0.82);
    plate.absarc(0.21, 0.82, 0.04, 0, Math.PI / 2, false);
    plate.lineTo(-0.21, 0.86);
    plate.absarc(-0.21, 0.82, 0.04, Math.PI / 2, Math.PI, false);
    plate.lineTo(-0.25, 0.74);
    plate.bezierCurveTo(-0.25, 0.66, -0.27, 0.61, Math.cos(to) * R, Math.sin(to) * R);
    const copper = new THREE.MeshPhysicalMaterial({ color: 0xd38c62, metalness: 0.95, roughness: 0.36 });
    const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(plate, { depth: 0.05, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 4, curveSegments: 72 }).translate(0, 0, -0.025), copper);
    const cv = document.createElement('canvas');
    cv.width = cv.height = 1024;
    const c = cv.getContext('2d')!;
    const disc = (r: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.arc(512, 512, r, 0, Math.PI * 2); c.fill(); };
    disc(512, '#e3a27c');
    disc(496, '#d8341d');
    disc(462, '#f08a5e');
    disc(454, '#d8341d');
    disc(262, '#e3a27c');
    c.fillStyle = '#ffe9d6';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    arc(c, 'GEMASTIK XIX', 358, -Math.PI / 2, 108, true);
    arc(c, `JUARA ${it.place}`, 358, Math.PI / 2, 108, false);
    const im = art.get(it.look);
    if (im) c.drawImage(im, 512 - 236, 512 - 236, 472, 472);
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const enamel = new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.12, envMapIntensity: 0.6, envMap: scene.environment });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.375, 0.012, 12, 96), copper);
    rim.position.z = 0.05;
    const front = new THREE.Mesh(new THREE.CircleGeometry(0.375, 96), enamel);
    front.position.z = 0.05;
    const back = front.clone();
    back.position.z = -0.05;
    back.rotation.y = Math.PI;
    const backRim = rim.clone();
    backRim.position.z = -0.05;
    // The cloth goes through the neck and folds over its top edge
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.13, 0.13), ribbons.gemastik);
    fold.position.y = 0.83;
    const tag = new THREE.Group();
    tag.add(slab, front, back, rim, backRim, fold);
    tag.traverse((o) => { o.castShadow = true; });
    tag.userData.top = 0.88;
    return tag;
  }

  // Metal needs the full studio light; cloth and print would wash out in it
  for (const m of [redRibbon, blueRibbon, ...Object.values(ribbons)]) Object.assign(m, { envMap: scene.environment, envMapIntensity: 0.25 });
  const hangs: Hang[] = [];
  const add = (item: Item | null, tag: THREE.Group, reach: number) => {
    const pivot = new THREE.Group();
    pivot.add(tag);
    scene.add(pivot);
    hangs.push({ item, pivot, tag, reach, len: 1, a: still ? 0 : (Math.random() - 0.5) * 0.16, va: 0, b: 0, vb: 0, t: still ? 0 : (Math.random() - 0.5) * 0.7, vt: 0, spin: 0, x: 0, z: item ? (hangs.length % 2) * 0.32 - 0.1 : 0.5, open: 0 });
  };

  for (const it of data.items) {
    if (it.kind === 'pass') {
      const cv = document.createElement('canvas');
      cv.width = 800;
      cv.height = 1120;
      paintPass(cv.getContext('2d')!, it, art.get(it.look));
      add(it, card(cv, 1.12), 0.74);
      continue;
    }
    if (it.look === 'gemastik') {
      add(it, gemastik(it), R);
      continue;
    }
    const { color, dark } = metal(it.place);
    const enamel = it.place === null || it.place > 3;
    const mat = new THREE.MeshPhysicalMaterial({ color, metalness: enamel ? 0.35 : 1, roughness: enamel ? 0.3 : 0.26, clearcoat: enamel ? 1 : 0, clearcoatRoughness: 0.12 });
    const { map, bump } = faceMaps(it, enamel ? '#ffffff' : dark);
    if (enamel) {
      // White lettering on blue enamel: the colour lives in the map instead of the tint
      const cv = map.image as HTMLCanvasElement;
      const c = cv.getContext('2d')!;
      c.globalCompositeOperation = 'source-over';
      const src = bump.image as HTMLCanvasElement;
      c.fillStyle = '#1c47ea';
      c.fillRect(0, 0, 1024, 1024);
      c.globalCompositeOperation = 'lighten';
      c.drawImage(src, 0, 0);
    }
    const faceMat = new THREE.MeshPhysicalMaterial({ color: enamel ? 0xffffff : color, map, bumpMap: bump, bumpScale: enamel ? 2 : 2.6, metalness: enamel ? 0.1 : 1, roughness: enamel ? 0.3 : 0.34, clearcoat: enamel ? 1 : 0, clearcoatRoughness: 0.12 });
    const tag = new THREE.Group();
    const disc = new THREE.Mesh(body, mat);
    const front = new THREE.Mesh(faceGeo, faceMat);
    front.position.z = 0.047;
    const back = new THREE.Mesh(faceGeo, faceMat);
    back.position.z = -0.047;
    back.rotation.y = Math.PI;
    const ring = new THREE.Mesh(loop, mat);
    ring.position.y = R + 0.06;
    ring.rotation.y = 0.35;
    tag.add(disc, front, back, ring);
    tag.traverse((o) => { o.castShadow = true; });
    tag.userData.top = R + 0.13;
    add(it, tag, R);
  }

  // ID card with the portrait slot
  {
    const cv = document.createElement('canvas');
    cv.width = 900;
    cv.height = 1280;
    const c = cv.getContext('2d')!;
    const tag = card(cv, 1.62);
    const paint = (img?: HTMLImageElement) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, 900, 1280);
      c.fillStyle = '#c9ccd3';
      c.fillRect(48, 130, 804, 800);
      if (img) {
        const s = Math.max(804 / img.width, 800 / img.height);
        const sw = 804 / s, sh = 800 / s;
        c.drawImage(img, (img.width - sw) / 2, Math.max(0, (img.height - sh) * 0.18), sw, sh, 48, 130, 804, 800);
      }
      c.fillStyle = '#101113';
      c.font = `900 150px ${FONT}`;
      c.fontStretch = 'expanded';
      c.letterSpacing = '-5px';
      c.fillText('Fachri', 42, 1088);
      c.letterSpacing = '0px';
      c.fontStretch = 'normal';
      c.font = `600 50px ${FONT}`;
      c.fillText('Computer Science, ITB', 48, 1180);
      (tag.userData.tx as THREE.Texture).needsUpdate = true;
      wake();
    };
    add(null, tag, 1.05);
    const img = new Image();
    img.onload = () => paint(img);
    img.src = data.face;
    queueMicrotask(() => paint());
  }

  // Resting places, with the ID card in the middle. x across, y down from the top, both 0 to 1
  const WIDE = [[0.07, 0.45], [0.19, 0.25], [0.31, 0.47], [0.635, 0.27], [0.735, 0.5], [0.835, 0.25], [0.93, 0.5]];
  const TALL = [[0.16, 0.19], [0.175, 0.4], [0.83, 0.16], [0.825, 0.375], [0.18, 0.625], [0.82, 0.6], [0.5, 0.645]];
  // Fewer objects: cards above, medals below them, so no strap crosses a face
  const COMPACT = [[0.185, 0.475], [0.18, 0.225], [0.815, 0.475], [0.82, 0.225], ...TALL.slice(4)];
  let arrived = false;
  let W = 0, H = 0, vw = 0, vh = 0, small = false, size = 1;

  const layout = () => {
    if (!canvas.clientWidth) return; // the home view is hidden
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    small = W < 760;
    const tall = data.onPhone === undefined ? TALL : COMPACT;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    vh = 2 * Math.tan(THREE.MathUtils.degToRad(14)) * 14;
    vw = vh * camera.aspect;
    size = small ? vw / 4.4 : Math.min(1.12, vw / 10.6);
    hangs.forEach((h, i) => {
      const [x, y] = h.item ? (small ? tall : WIDE)[i] : small ? [0.5, 0.35] : [0.475, 0.35];
      const s = h.item ? size : size * (small ? 0.98 : 1.12);
      h.x = (x - 0.5) * vw;
      h.tag.scale.setScalar(s);
      const topY = vh / 2 + 1.6; // the pivot sits above the screen edge
      const centre = vh / 2 - y * vh;
      h.len = topY - centre;
      // First arrival: everything drops in from above, one after another
      h.pivot.position.set(h.x, topY + (arrived || still ? 0 : vh * (0.7 + ((i * 5) % 8) * 0.16)), h.z);
      h.tag.position.y = -h.len;
      h.pivot.children.filter((c) => c !== h.tag).forEach((c) => { (c as THREE.Mesh).geometry.dispose(); h.pivot.remove(c); });
      const clasp = h.len - (h.tag.userData.top as number) * s;
      const mat = (h.item?.look && ribbons[h.item.look]) || (!h.item || h.item.kind === 'pass' ? cardRibbon : h.item.place === 1 ? redRibbon : blueRibbon);
      const wd = (h.item?.look === 'gemastik' ? 0.26 : h.item?.kind === 'medal' ? 0.2 : 0.11) * s * 1.2;
      h.pivot.add(strip(-0.24 * s, clasp, wd, -0.02, mat), strip(0.24 * s, clasp, wd, 0.02, mat));
    });
    arrived = true;
    wake();
  };

  let chosen: Hang | null = null;
  let raf = 0;
  let last = 0;
  let onScreen = true;
  function wake() { if (!raf && onScreen && vw) raf = requestAnimationFrame(frame); }

  const step = (dt: number) => {
    let energy = 0;
    for (const h of hangs) {
      const g = 60 / h.len;
      if (h !== held) {
        h.va += (-g * Math.sin(h.a) - h.va * 1.3) * dt;
        h.a += h.va * dt;
      }
      h.vb += (-g * h.b - h.vb * 1.6) * dt;
      h.b += h.vb * dt;
      h.vt += (-7 * Math.sin(h.t) - h.vt * 1.5) * dt;
      h.t += h.vt * dt;
      energy += Math.abs(h.va) + Math.abs(h.vb) + Math.abs(h.vt) * 0.3 + Math.abs(h.a) * 0.2 + Math.abs(Math.sin(h.t)) * 0.2;
    }
    // Neighbours knock into each other
    for (let i = 0; i < hangs.length; i++)
      for (let j = i + 1; j < hangs.length; j++) {
        const p = hangs[i], q = hangs[j];
        if (p === chosen || q === chosen) continue;
        const px = p.x + Math.sin(p.a) * p.len, qx = q.x + Math.sin(q.a) * q.len;
        const py = -Math.cos(p.a) * p.len, qy = -Math.cos(q.a) * q.len;
        const min = (p.reach + q.reach) * size * 0.98;
        const d = Math.hypot(qx - px, qy - py);
        if (d >= min || d === 0) continue;
        const n = (qx - px) / d;
        const push = (min - d) * 46 * dt;
        if (p !== held) p.va -= (n * push) / p.len;
        if (q !== held) q.va += (n * push) / q.len;
        p.vt += n * push * 0.12;
        q.vt -= n * push * 0.12;
      }
    for (const h of hangs) {
      h.va = THREE.MathUtils.clamp(h.va, -2.4, 2.4);
      h.vb = THREE.MathUtils.clamp(h.vb, -1.6, 1.6);
      h.vt = THREE.MathUtils.clamp(h.vt, -9, 9);
    }
    return energy;
  };

  const target = new THREE.Vector3();
  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    let energy = still ? 0 : step(dt / 2) + step(dt / 2);
    for (const [i, h] of hangs.entries()) {
      const goal = h === chosen ? 1 : 0;
      // A phone has room for fewer objects; the others appear only when opened
      h.pivot.visible = !(small && h.item && data.onPhone !== undefined && i >= data.onPhone && h.open < 0.01 && !goal);
      h.open += (goal - h.open) * (still ? 1 : 1 - Math.exp(-dt * 6));
      if (Math.abs(goal - h.open) > 0.001) energy += 1;
      const e = h.open;
      const aside = chosen && h !== chosen ? 1 : 0;
      h.pivot.rotation.set(h.b * (1 - e), 0, h.a * (1 - e));
      h.tag.rotation.y = h.t * (1 - e) + h.spin * (1 - e) + e * (Math.sin(now / 1400) * (still ? 0 : 0.22) - 0.12);
      // Opening pulls the medal towards the viewer, and the rest step up out of the way
      target.set(small ? 0 : -vw * 0.13, h.pivot.position.y, 0);
      h.pivot.position.x += ((h.x * (1 - goal) + target.x * goal) - h.pivot.position.x) * (still ? 1 : 1 - Math.exp(-dt * 6));
      const topY = vh / 2 + 1.6;
      const lift = aside * vh * 0.9;
      const centre = small ? vh * 0.13 : 0;
      const openY = centre * 0.55 + h.len;
      const y = goal ? openY : topY + lift;
      h.pivot.position.y += (y - h.pivot.position.y) * (still ? 1 : 1 - Math.exp(-dt * 5));
      const z = goal ? (small ? 5.5 : 7) : h.z;
      h.pivot.position.z += (z - h.pivot.position.z) * (still ? 1 : 1 - Math.exp(-dt * 6));
      if (Math.abs(y - h.pivot.position.y) > 0.003) energy += 1;
    }
    // An opened object is far from the wall, so its shadow leaves the page
    wall.material.opacity += ((chosen ? 0 : 0.2) - wall.material.opacity) * (still ? 1 : 1 - Math.exp(-dt * 9));
    if (!chosen && wall.material.opacity < 0.199) energy += 1;
    renderer.render(scene, camera);
    if (energy > 0.012 || chosen || held) wake();
  }

  // Pointer: a passing cursor brushes the medals, a drag swings one, a click opens it
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let held: Hang | null = null;
  let down: { x: number; y: number; t: number } | null = null;
  let prev: { x: number; y: number } | null = null;
  const world = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width - 0.5) * vw, y: (0.5 - (e.clientY - r.top) / r.height) * vh };
  };
  const hit = (e: PointerEvent) => {
    const p = world(e);
    ray.setFromCamera(ndc.set((p.x / vw) * 2, (p.y / vh) * 2), camera);
    const o = ray.intersectObjects(hangs.map((h) => h.tag), true)[0]?.object;
    return hangs.find((h) => o && h.tag.getObjectById(o.id)) ?? null;
  };
  canvas.addEventListener('pointerdown', (e) => {
    const h = hit(e);
    if (!h || chosen) return;
    held = h;
    down = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    prev = world(e);
    canvas.setPointerCapture(e.pointerId);
    wake();
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = world(e);
    if (held && prev) {
      const topY = vh / 2 + 1.6;
      const next = THREE.MathUtils.clamp(Math.atan2(p.x - held.x, topY - p.y), -0.7, 0.7);
      held.va = held.va * 0.6 + (next - held.a) * 24;
      held.a = next;
      held.vt += (p.x - prev.x) * 1.4;
    } else if (prev && !chosen) {
      const vx = p.x - prev.x;
      for (const h of hangs) {
        const hx = h.x + Math.sin(h.a) * h.len;
        const hy = vh / 2 + 1.6 - Math.cos(h.a) * h.len;
        const d = Math.hypot(hx - p.x, hy - p.y);
        const near = h.reach * size * 1.15;
        if (d < near) {
          h.va += (vx * 1.5) / h.len;
          h.vt += vx * 2.6;
          h.vb -= Math.abs(vx) * 0.25;
        }
      }
      canvas.style.cursor = hit(e) ? 'grab' : '';
    }
    prev = p;
    wake();
  });
  const release = (e: PointerEvent) => {
    if (held && down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6 && e.timeStamp - down.t < 500 && (held.item || data.me)) open(held);
    held = down = null;
    wake();
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', () => { held = down = null; });
  canvas.addEventListener('pointerleave', () => { prev = null; });

  // Detail panel, reachable without dragging
  const q = <T extends HTMLElement>(s: string) => panel.querySelector<T>(s)!;
  function open(h: Hang) {
    const it = h.item ?? data.me!;
    chosen = h;
    q('img').hidden = !it.photo;
    if (it.photo) q<HTMLImageElement>('img').src = it.photo;
    q('h2').textContent = it.name;
    q('.res').textContent = it.result;
    q('.text').textContent = it.text;
    q('.meta').textContent = it.when;
    panel.hidden = false;
    root.classList.add('is-open');
    wake();
  }
  const close = () => {
    chosen = null;
    panel.hidden = true;
    root.classList.remove('is-open');
    wake();
  };
  const go = (d: number) => {
    const n = data.items.length + (data.me ? 1 : 0);
    const i = chosen ? hangs.indexOf(chosen) : 0;
    open(hangs[(i + d + n) % n]);
  };
  const opener = root.querySelector<HTMLButtonElement>('[data-open]')!;
  opener.addEventListener('click', () => { open(hangs[0]); q<HTMLButtonElement>('[data-next]').focus({ preventScroll: true }); });
  q('[data-prev]').addEventListener('click', () => go(-1));
  q('[data-next]').addEventListener('click', () => go(1));
  q('[data-close]').addEventListener('click', () => { close(); opener.focus({ preventScroll: true }); });
  addEventListener('keydown', (e) => {
    if (!chosen) return;
    if (e.key === 'Escape') {
      const inside = panel.contains(document.activeElement);
      close();
      if (inside) opener.focus({ preventScroll: true });
    }
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  });

  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; wake(); }).observe(canvas);
  new ResizeObserver(layout).observe(canvas);
}
