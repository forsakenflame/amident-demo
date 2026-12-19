/* AmiDent — 3D-модель импланта (вариант A «Студийный цирконий»).
   Рисуется поверх SVG-рисунка и повторяет его анимации: сборку на первом
   экране (window.AMI_STATE.heroMs) и разборку при прокрутке (AMI_STATE.ex).
   Если библиотека не загрузилась или нет WebGL — остаётся SVG. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const ST = window.AMI_STATE || (window.AMI_STATE = { heroMs: 0, ex: 0 });
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(screen.width, screen.height) < 600;

const clamp01 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const sgn = (a, e) => Math.sign(a) * Math.pow(Math.abs(a), e);
const gauss = (x, z, cx, cz, s) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / s);
const outCubic = (x) => 1 - Math.pow(1 - x, 3);
const outBack = (x, s = 1.25) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
const inOut = (x) => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };

/* ---------- геометрия ---------- */
// коронка-моляр: сфера → скруглённый «кубик», мягкое сужение к шейке, 4 бугорка сверху
function crownGeo() {
  let g = new THREE.SphereGeometry(1, 280, 200);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    x = sgn(x, 0.55); z = sgn(z, 0.55); y = sgn(y, 0.72);
    const k = 1 - 0.34 * smooth(0.1, -1, y);
    x *= k; z *= k;
    const w = smooth(0.35, 1, y);
    const cusps = gauss(x, z, -0.45, -0.4, 0.2) + gauss(x, z, 0.45, -0.4, 0.2) +
                  gauss(x, z, -0.43, 0.42, 0.2) + gauss(x, z, 0.43, 0.42, 0.2);
    const groove = 0.08 * Math.exp(-x * x / 0.03) + 0.06 * Math.exp(-z * z / 0.03);
    y = y - w * 0.26 + w * (0.24 * cusps - groove);
    p.setXYZ(i, x * 0.95, y * 0.9, z * 0.88);
  }
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  g = mergeVertices(g); g.computeVertexNormals();
  return g;
}
// абатмент: столбик, расширение у десны, посадка на платформу
function abutGeo() {
  const pts = [[0, -0.35], [0.36, -0.35], [0.38, -0.37], [0.44, -0.95], [0.47, -1.05], [0.6, -1.2], [0.61, -1.26], [0.57, -1.33], [0, -1.33]]
    .reverse().map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, 160);
}
// винт: радиус зависит от фазы винтовой линии — настоящая резьба;
// сверху полированная шейка с микрокольцами, у кончика три режущие канавки
const Y0 = -1.33, Y1 = -3.75, PITCH = 0.2;
function screwGeo() {
  const nT = 180, nY = 700, pos = [], idx = [];
  for (let j = 0; j <= nY; j++) {
    const t = j / nY, y = Y0 + (Y1 - Y0) * t, d = Y0 - y;
    for (let i = 0; i <= nT; i++) {
      const th = i / nT * Math.PI * 2;
      let r;
      if (d < 0.26) {
        r = 0.56 - 0.012 * Math.max(0, Math.sin(d / 0.055 * Math.PI * 2)) * smooth(0.06, 0.1, d);
      } else {
        const core = 0.5 - 0.15 * Math.pow(t, 1.6);
        const h = 0.12 * smooth(0.26, 0.42, d) * (1 - smooth(0.82, 0.98, t));
        const ph = ((d / PITCH + th / (Math.PI * 2)) % 1 + 1) % 1;
        const prof = 1 - smooth(0.12, 0.9, Math.abs(ph - 0.5) * 2);
        r = core + h * prof - 0.02 * smooth(0.26, 0.3, d);
        for (let k = 0; k < 3; k++) {
          let a = th - (k * Math.PI * 2 / 3 + t * 1.6);
          a = Math.atan2(Math.sin(a), Math.cos(a));
          r -= 0.13 * smooth(0.68, 0.82, t) * Math.exp(-a * a / 0.05);
        }
      }
      if (t > 0.9) r *= Math.sqrt(Math.max(0, 1 - ((t - 0.9) / 0.1) ** 2));
      pos.push(r * Math.sin(th), y, r * Math.cos(th));
    }
  }
  for (let j = 0; j < nY; j++) for (let i = 0; i < nT; i++) {
    const a = j * (nT + 1) + i, b = a + nT + 1;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g = mergeVertices(g); g.computeVertexNormals();
  return g;
}
function shadowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(20,33,61,.32)'); g.addColorStop(1, 'rgba(20,33,61,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

let GEO = null;
const geo = () => GEO || (GEO = { crown: crownGeo(), abut: abutGeo(), screw: screwGeo(), hex: new THREE.CylinderGeometry(0.2, 0.2, 0.02, 6) });

/* ---------- сцена для одного места на странице ---------- */
function makeView(box, kind) {
  const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05;
  const cv = ren.domElement; cv.className = 'implant3d';
  box.append(cv);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(ren);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();

  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-4, 6, 6); scene.add(key);
  const glint = new THREE.PointLight(0xffffff, 0, 6, 1.5); scene.add(glint);   // пробегающий блик

  const G = geo();
  const mat = {
    crown: new THREE.MeshPhysicalMaterial({ color: 0xf8f7f4, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 }),
    abut: new THREE.MeshPhysicalMaterial({ color: 0xdfe3e8, metalness: 1, roughness: 0.14, side: THREE.DoubleSide }),
    screw: new THREE.MeshPhysicalMaterial({ color: 0xbfc4cc, metalness: 1, roughness: 0.3, side: THREE.DoubleSide }),
    hex: new THREE.MeshStandardMaterial({ color: 0x1c2233, metalness: 0.6, roughness: 0.5 }),
  };
  const root = new THREE.Group(); root.rotation.x = 0.34; scene.add(root);
  const spin = new THREE.Group(); root.add(spin);
  const crown = new THREE.Group(); crown.add(new THREE.Mesh(G.crown, mat.crown));
  const abut = new THREE.Mesh(G.abut, mat.abut);
  const screw = new THREE.Group();
  screw.add(new THREE.Mesh(G.screw, mat.screw));
  const hex = new THREE.Mesh(G.hex, mat.hex); hex.position.y = Y0 + 0.005; screw.add(hex);
  spin.add(crown, abut, screw);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -3.85; sh.scale.set(2.6, 1.6, 1); root.add(sh);
  if (kind === 'hero') sh.visible = false;   // на первом экране тень рисует CSS (.plinth)

  // кадр: у первого экрана холст выше рамки — коронка опускается сверху и не обрезается
  const frame = kind === 'hero' ? { h: 7.0, cy: 0.2 } : { h: 7.6, cy: -0.75 };
  const fit = () => {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    // чёткость: рисуем в 2 раза подробнее экрана и браузер уменьшает —
    // так края коронки гладкие (встроенное сглаживание WebGL работает не везде);
    // при увеличении страницы пальцами — ещё подробнее; не больше ~3,5 млн точек
    const zoom = window.visualViewport ? Math.max(1, visualViewport.scale) : 1;
    let pr = Math.min(Math.max(devicePixelRatio, 1) * 2 * zoom, 6);
    pr = Math.max(1, Math.min(pr, Math.sqrt(3.5e6 / (w * h))));
    ren.setPixelRatio(pr);
    ren.setSize(w, h, false);
    cam.aspect = w / h;
    const d = frame.h / 2 / Math.tan(THREE.MathUtils.degToRad(13));
    cam.position.set(0, frame.cy + 0.9, d); cam.lookAt(0, frame.cy, 0);
    cam.updateProjectionMatrix();
    need = true;
  };
  let visible = true, need = true;
  new ResizeObserver(fit).observe(cv);
  if (window.visualViewport) { let zt; visualViewport.addEventListener('resize', () => { clearTimeout(zt); zt = setTimeout(fit, 150); }); }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(box);
  fit();

  const op = { crown: 1, abut: 1, screw: 1 };
  function setOp(part, v) { mat[part].opacity = v; if (part === 'screw') mat.hex.opacity = v; }

  function update(now) {
    const turn = reduce ? 0.5 : 0.5 + Math.sin(now / 1000 * 0.45) * 0.5;   // мягкое покачивание
    if (kind === 'hero') {
      const ms = reduce ? 99999 : ST.heroMs;
      const k1 = clamp01(ms / 2000), u = Math.pow(1 - k1, 2.2);
      screw.position.y = 1.3 * u;
      screw.rotation.y = u * Math.PI * 2 * 3;
      setOp('screw', clamp01(ms / 260));
      const k2 = clamp01((ms - 1650) / 700);
      abut.position.y = 1.2 * (1 - outCubic(k2));
      setOp('abut', clamp01((ms - 1650) / 240));
      const k3 = clamp01((ms - 2150) / 1000);
      crown.position.y = 2.6 * (1 - outBack(k3));
      crown.rotation.z = 0.16 * (1 - outCubic(k3));
      setOp('crown', clamp01((ms - 2150) / 300));
      const k4 = clamp01((ms - 3050) / 900);
      glint.intensity = k4 > 0 && k4 < 1 ? 14 * Math.sin(Math.PI * k4) : 0;
      glint.position.set(-2.2 + 4.4 * inOut(k4), 1.2, 2.2);
      spin.rotation.y = -0.5 + turn * 1.0;
    } else {
      const e = ST.ex;
      const kc = ease(e / 0.55), ka = ease((e - 0.22) / 0.5), ks = ease((e - 0.36) / 0.64);
      crown.position.y = 1.5 * kc;
      crown.rotation.z = -0.1 * Math.sin(Math.PI * kc);
      abut.position.y = 0.55 * ka;
      screw.position.y = -0.4 * ks;
      screw.rotation.y = -ks * Math.PI * 2 * 1.5;
      // пока зуб разобран, неактивные части приглушены (как было в рисунке)
      const apart = box.classList.contains('is-apart'), act = box.dataset.active;
      for (const part of ['crown', 'abut', 'screw']) {
        const to = apart && act && act !== part && !small ? 0.4 : 1;
        op[part] += (to - op[part]) * 0.15;
        setOp(part, op[part]);
      }
      spin.rotation.y = -0.6 + turn * 1.2;
    }
    // прозрачность включаем только пока часть проявляется/приглушена — иначе края чище
    for (const m of Object.values(mat)) {
      const tr = m.opacity < 0.995;
      if (m.transparent !== tr) { m.transparent = tr; m.depthWrite = !tr; m.needsUpdate = true; }
    }
  }
  return {
    tick(now) {
      if (!visible && !need) return;
      need = false;
      update(now);
      ren.render(scene, cam);
    },
    canvas: cv,
  };
}

/* ---------- запуск ---------- */
try {
  const boxes = [...document.querySelectorAll('[data-implant]')];
  const views = boxes.map((b) => makeView(b, b.classList.contains('implant--big') ? 'big' : 'hero'));
  let first = true, dead = false;
  const giveUp = (err) => {
    dead = true;
    boxes.forEach((b) => b.classList.remove('is-3d'));
    document.querySelectorAll('.implant3d').forEach((c) => c.remove());
    console.warn('3D: ошибка, показываю рисунок', err);
    window.AMI_3D_DONE && window.AMI_3D_DONE();
  };
  const loop = (now) => {
    if (dead) return;
    try {
      if (!document.hidden) views.forEach((v) => v.tick(now));
    } catch (err) { giveUp(err); return; }
    if (first) {
      first = false;
      // первый кадр готов — показываем 3D, рисунок прячем
      requestAnimationFrame(() => { boxes.forEach((b) => b.classList.add('is-3d')); window.AMI_3D_DONE && window.AMI_3D_DONE(); });
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  console.info('3D: запущено');
} catch (err) {
  document.querySelectorAll('.implant3d').forEach((c) => c.remove());
  console.warn('3D недоступно, показываю рисунок', err);
  window.AMI_3D_DONE && window.AMI_3D_DONE();
}
