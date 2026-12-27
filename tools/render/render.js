// Renders the site's product and engineering images from procedural models.
import * as THREE from 'three';
import '@fontsource-variable/space-grotesk';
import { buildContainer, L, H, W } from '../../src/components/container3d/model';
import { createStudio, frameObject } from '../../src/components/container3d/studio';
import { HERO_YAW } from '../../src/components/container3d/HeroCanvas';

const mat = (color, roughness = 0.45, metalness = 0.2) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const white = mat('#f4f5f5', 0.45, 0.12), silver = mat('#dde1e3', 0.3, 0.65), steel = mat('#9aa1a5', 0.35, 0.9);
const graphite = mat('#30373c', 0.55, 0.3), rubber = mat('#1d2124', 0.85, 0), glass = mat('#26333d', 0.05, 0.9), orange = mat('#e96835', 0.4, 0.1);

function add(parent, geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
const box = (p, sx, sy, sz, m, x, y, z) => add(p, new THREE.BoxGeometry(sx, sy, sz), m, x, y, z);

function extrude(points, depth, material, bevel = 0.06) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4 });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  const m = new THREE.Mesh(g, material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function wheel(parent, x, y, z, r) {
  const side = Math.sign(z);
  const cyl = (radius, width, m, dz) => add(parent, new THREE.CylinderGeometry(radius, radius, width, 48), m, x, y, z + side * dz).rotation.set(Math.PI / 2, 0, 0);
  add(parent, new THREE.TorusGeometry(r * 0.78, r * 0.22, 20, 56), rubber, x, y, z);
  cyl(r * 0.62, 0.2, silver, 0.02);
  cyl(r * 0.34, 0.24, graphite, 0.04);
  cyl(r * 0.14, 0.3, steel, 0.05);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    add(parent, new THREE.SphereGeometry(0.025, 10, 8), steel, x + Math.cos(a) * r * 0.46, y + Math.sin(a) * r * 0.46, z + side * 0.135);
  }
}

// Cab faces +X. Cargo body is the container shell, scaled to the chassis.
function vehicle(small) {
  const g = new THREE.Group();
  const s = small ? { bx: 0.52, by: 0.68, bz: 0.82, r: 0.4 } : { bx: 0.82, by: 0.92, bz: 0.95, r: 0.52 };
  const length = L * s.bx, height = H * s.by, width = W * s.bz;
  const body = buildContainer({ logo: false }).root;
  body.scale.set(s.bx, s.by, s.bz);
  body.rotation.y = Math.PI;
  body.position.y = height / 2;
  g.add(body);
  const rear = -length / 2, front = length / 2 + 0.14;
  const cabL = small ? 1.45 : 1.85, cabH = small ? 1.5 : 2.05, base = -0.3;
  box(g, length + cabL * 0.8, 0.22, width * 0.6, graphite, cabL * 0.4, -0.14, 0);
  const cab = extrude([[0, 0], [cabL, 0], [cabL, cabH * 0.46], [cabL * 0.8, cabH * 0.92], [cabL * 0.68, cabH], [0, cabH]], width, white, 0.1);
  cab.position.set(front, base, 0);
  g.add(cab);
  for (const z of [-1, 1]) {
    const win = extrude([[cabL * 0.2, cabH * 0.54], [cabL * 0.86, cabH * 0.54], [cabL * 0.72, cabH * 0.86], [cabL * 0.2, cabH * 0.86]], 0.04, glass, 0.012);
    win.position.set(front, base, z * (width / 2 + 0.1));
    g.add(win);
    box(g, 0.02, cabH * 0.8, 0.012, steel, front + cabL * 0.16, base + cabH * 0.48, z * (width / 2 + 0.11));
    box(g, 0.2, 0.05, 0.03, graphite, front + cabL * 0.28, base + cabH * 0.45, z * (width / 2 + 0.12));
    box(g, 0.06, 0.34, 0.16, graphite, front + cabL * 0.88, base + cabH * 0.62, z * (width / 2 + 0.26));
    box(g, 0.05, 0.12, 0.3, silver, front + cabL + 0.1, base + 0.3, z * width * 0.32);
  }
  const screen = box(g, 0.04, cabH * 0.42, width * 0.86, glass, front + cabL * 0.915 + 0.09, base + cabH * 0.7, 0);
  screen.rotation.z = Math.atan2(cabL * 0.2, cabH * 0.46);
  box(g, 0.28, 0.26, width + 0.14, silver, front + cabL + 0.02, base + 0.04, 0);
  for (let i = 0; i < 3; i++) box(g, 0.03, 0.035, width * 0.5, graphite, front + cabL + 0.1, base + 0.36 + i * 0.09, 0);
  const wy = base - 0.08, wz = width / 2 - 0.06;
  const axles = small ? [rear + 0.7, front + cabL * 0.66] : [rear + 0.75, rear + 1.95, front + cabL * 0.64];
  for (const x of axles) for (const z of [-wz, wz]) wheel(g, x, wy, z, s.r);
  return { object: g, floor: wy - s.r, view: [0.8, 0.22, 1] };
}

function office() {
  const g = buildContainer({ logo: false }).root;
  const z = W / 2 + 0.02;
  for (const x of [-2.0, -0.55]) {
    box(g, 1.12, 0.96, 0.07, silver, x, 0.22, z);
    box(g, 0.98, 0.82, 0.03, glass, x, 0.22, z + 0.04);
    box(g, 0.035, 0.82, 0.04, silver, x, 0.22, z + 0.055);
    box(g, 1.22, 0.05, 0.14, silver, x, -0.29, z + 0.04);
  }
  box(g, 1.04, 2.08, 0.07, silver, 1.6, -0.1, z);
  box(g, 0.9, 1.96, 0.05, graphite, 1.6, -0.12, z + 0.03);
  box(g, 0.28, 0.72, 0.02, glass, 1.6, 0.3, z + 0.065);
  box(g, 0.05, 0.22, 0.06, steel, 1.28, -0.12, z + 0.08);
  box(g, 1.25, 0.05, 0.5, silver, 1.6, 1.0, z + 0.2);
  box(g, 1.2, 0.12, 0.6, steel, 1.6, -H / 2 + 0.06, z + 0.3);
  return { object: g, floor: -H / 2, view: [0.55, 0.22, 1] };
}

function custom() {
  const g = buildContainer({ logo: false }).root;
  const z = W / 2 + 0.02;
  box(g, 2.3, 1.7, 0.06, silver, -1.4, 0, z);
  for (let i = 0; i < 13; i++) box(g, 2.12, 0.07, 0.07, white, -1.4, -0.72 + i * 0.12, z + 0.05).rotation.x = 0.55;
  for (const x of [0.85, 2.02]) {
    box(g, 1.12, 2.1, 0.05, white, x, -0.04, z + 0.02);
    for (const y of [-0.8, 0, 0.75]) box(g, 0.14, 0.07, 0.05, steel, x + (x < 1.4 ? -0.5 : 0.5), y, z + 0.06);
  }
  for (const x of [1.34, 1.54]) box(g, 0.05, 0.34, 0.07, orange, x, -0.05, z + 0.08);
  for (const x of [-2.9, 2.9]) for (const zz of [-1.1, 1.1]) add(g, new THREE.TorusGeometry(0.1, 0.028, 10, 24), steel, x, H / 2 + 0.07, zz);
  for (const x of [-2.2, 2.2]) box(g, 0.3, 0.2, W + 0.3, graphite, x, -H / 2 - 0.1, 0);
  return { object: g, floor: -H / 2 - 0.2, view: [0.6, 0.3, 1] };
}

// Bare structural frame, optionally with some wall panels in place.
function frameOnly(panels) {
  const g = new THREE.Group();
  const full = buildContainer({ logo: false }).root;
  if (panels) {
    const clad = full.clone();
    [...clad.children].forEach((c) => { if (!(c.isGroup && c.position.z < -1)) clad.remove(c); });
    g.add(clad);
  }
  for (const x of [-L / 2 + 0.07, L / 2 - 0.07]) for (const z of [-W / 2 + 0.07, W / 2 - 0.07]) {
    box(g, 0.14, H, 0.14, silver, x, 0, z);
    for (const y of [-H / 2, H / 2]) box(g, 0.2, 0.15, 0.18, graphite, x, y, z);
  }
  for (const y of [-H / 2, H / 2]) {
    for (const z of [-W / 2 + 0.07, W / 2 - 0.07]) box(g, L - 0.14, 0.14, 0.12, silver, 0, y, z);
    for (const x of [-L / 2 + 0.07, L / 2 - 0.07]) box(g, 0.12, 0.14, W - 0.14, silver, x, y, 0);
  }
  for (let i = -6; i <= 6; i++) box(g, 0.07, 0.09, W - 0.2, steel, i * 0.44, -H / 2, 0);
  return g;
}

const fabrication = () => ({ object: frameOnly(true), floor: -H / 2 - 0.1, view: [0.75, 0.3, 1] });
const structure = () => ({ object: frameOnly(false), floor: -H / 2 - 0.1, view: [0.95, 0.45, 1] });

function materials() {
  const g = new THREE.Group();
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7 - r; c++) {
    const x = -1.9 + c * 0.24 + r * 0.12, y = r * 0.21;
    box(g, 0.2, 0.2, 2.6, silver, x, y, 0);
    box(g, 0.13, 0.13, 0.01, graphite, x, y, 1.301);
  }
  for (let i = 0; i < 9; i++) {
    const sheet = box(g, 2.0, 0.035, 2.4, i % 2 ? steel : white, 0.95 + (i % 3) * 0.02, -0.05 + i * 0.075, -0.1);
    for (let k = -4; k <= 4; k++) box(sheet, 0.08, 0.035, 2.4, sheet.material, k * 0.22, 0.03, 0);
  }
  return { object: g, floor: -0.12, view: [0.55, 0.55, 1] };
}

function casting() {
  const g = buildContainer({ logo: false }).root;
  return { object: g, floor: -H / 2, view: [0.75, 0.14, 1], close: [L / 2 - 0.35, H / 2 - 0.45, W / 2], distance: 4.6 };
}

const storage = () => ({ object: buildContainer({ logo: true }).root, floor: -H / 2, view: [0.7, 0.22, 1] });
const hero = () => { const { root } = buildContainer(); root.rotation.y = HERO_YAW; return { object: root, floor: -H / 2, view: [0, 0.2, 1], yaw: HERO_YAW }; };

const scenes = { hero, storage, office, truck: () => vehicle(false), van: () => vehicle(true), custom, fabrication, structure, materials, casting };

window.render = async (name) => {
  await document.fonts.load('700 100px "Space Grotesk Variable"');
  const canvas = document.createElement('canvas');
  const studio = createStudio(canvas, { pixelRatio: 1, preserve: true });
  studio.renderer.setSize(1200, 800, false);
  const s = scenes[name]();
  studio.scene.add(s.object);
  const b = new THREE.Box3().setFromObject(s.object).getSize(new THREE.Vector3());
  const contact = studio.addFloor(s.floor - 0.004, s.yaw ? L : b.x, s.yaw ? W : b.z);
  if (s.yaw) contact.rotation.z = s.yaw;
  const camera = new THREE.PerspectiveCamera(22, 1.5, 0.1, 100);
  frameObject(camera, s.object, s.view, 1.09);
  if (s.close) {
    const target = new THREE.Vector3(...s.close);
    camera.position.copy(target).addScaledVector(new THREE.Vector3(...s.view).normalize(), s.distance);
    camera.lookAt(target);
  }
  studio.renderer.render(studio.scene, camera);
  const url = canvas.toDataURL('image/webp', 0.86);
  studio.dispose();
  studio.renderer.forceContextLoss();
  return url;
};
