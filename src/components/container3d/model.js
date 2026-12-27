// Procedural shipping container. Length runs along X; the rear doors are at +X.
import * as THREE from 'three';

export const L = 6.06, H = 2.59, W = 2.44;
const P = 0.14; // corner post size

function corrugated(width, height, depth = 0.05, pitch = 0.28) {
  const pts = [[-width / 2, 0]];
  const n = Math.max(1, Math.round(width / pitch)), s = width / n;
  for (let i = 0; i < n; i++) {
    const x = -width / 2 + i * s;
    pts.push([x + s * 0.2, 0], [x + s * 0.35, -depth], [x + s * 0.65, -depth], [x + s * 0.8, 0]);
  }
  pts.push([width / 2, 0]);
  const pos = [], uv = [], idx = [];
  pts.forEach(([x, z]) => {
    pos.push(x, -height / 2, z, x, height / 2, z);
    uv.push(x / width + 0.5, 0, x / width + 0.5, 1);
  });
  for (let i = 0; i < pts.length - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 3, a, a + 3, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  g.dispose();
  return flat;
}

// Wordmark painted onto the side walls. Replace with the official logo file when available.
function sideTexture() {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 840;
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#252B30'; x.textAlign = 'center';
  x.font = '700 320px "Space Grotesk Variable", sans-serif';
  x.fillText('GRT', 1024, 470);
  x.font = '500 100px "Space Grotesk Variable", sans-serif';
  x.letterSpacing = '26px';
  x.fillText('CONTAINERS', 1037, 610);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function buildContainer({ logo = true, rods = null } = {}) {
  const std = (color, roughness = 0.42, metalness = 0.25, extra) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const white = std('#f4f5f5', 0.5, 0.1);
  const frame = std('#dde1e3', 0.32, 0.62);
  const metal = std('#aab0b3', 0.22, 0.95);
  const rod = rods ? std(rods, 0.34, 0.6) : metal;
  const seal = std('#3a4146', 0.8, 0);
  const dark = std('#3b444a', 0.6, 0.4);
  const liner = std('#c3c9cc', 0.7, 0.15, { side: THREE.BackSide });
  const wood = std('#8d7256', 0.85, 0);
  const printed = logo ? std('#f4f5f5', 0.5, 0.1, { map: sideTexture() }) : white;

  const root = new THREE.Group();
  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (parent, sx, sy, sz, mat, x, y, z) => add(parent, new THREE.BoxGeometry(sx, sy, sz), mat, x, y, z);
  // Outer skin plus an inward-facing liner so the interior is visible through the doors.
  const wall = (width, height, mat, position, rotate, depth) => {
    const g = corrugated(width, height, depth);
    const holder = new THREE.Group();
    holder.position.set(...position);
    holder.rotation.set(...rotate);
    add(holder, g, mat);
    add(holder, g, liner, 0, 0, -0.012);
    root.add(holder);
  };

  const hl = L / 2, hh = H / 2, hw = W / 2;
  wall(L - P * 2, H - 0.24, printed, [0, 0, hw - 0.02], [0, 0, 0], 0.011); // shallow ribs keep the lettering legible
  wall(L - P * 2, H - 0.24, printed, [0, 0, -hw + 0.02], [0, Math.PI, 0], 0.011);
  wall(W - P * 2, H - 0.24, white, [-hl + 0.02, 0, 0], [0, -Math.PI / 2, 0]);
  wall(L - P, W - P, white, [0, hh - 0.03, 0], [-Math.PI / 2, 0, 0]);
  box(root, L - 0.1, 0.08, W - 0.1, wood, 0, -hh + 0.12, 0);
  for (let i = -5; i <= 5; i++) box(root, 0.015, 0.012, W - 0.16, dark, i * 0.5, -hh + 0.165, 0);

  for (const x of [-hl + P / 2, hl - P / 2]) {
    for (const z of [-hw + P / 2, hw - P / 2]) box(root, P, H - 0.2, P, frame, x, 0, z);
    for (const y of [-hh + 0.07, hh - 0.07]) box(root, P, 0.14, W - P, frame, x, y, 0);
  }
  for (const z of [-hw + P / 2, hw - P / 2]) {
    box(root, L - P, 0.12, P, frame, 0, hh - 0.06, z);
    box(root, L - P, 0.18, P, frame, 0, -hh + 0.09, z);
  }
  // Corner castings with their apertures.
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (hl - 0.085), y = sy * (hh - 0.065), z = sz * (hw - 0.075);
    box(root, 0.2, 0.15, 0.18, frame, x, y, z);
    box(root, 0.1, 0.06, 0.01, dark, x, y, z + sz * 0.091);
    box(root, 0.01, 0.06, 0.09, dark, x + sx * 0.101, y, z);
  }

  // Doors: each group's origin is its hinge line on the outer rear post.
  const dw = hw - P, dh = H - 0.3;
  const doors = [1, -1].map((side) => {
    const door = new THREE.Group();
    door.position.set(hl + 0.015, 0, side * (hw - P));
    const cz = -side * dw / 2;
    const skin = corrugated(dh - 0.12, dw - 0.12, 0.035, 0.42).rotateZ(Math.PI / 2).rotateY(Math.PI / 2);
    add(door, skin, white, 0, 0, cz);
    add(door, skin, liner, -0.025, 0, cz);
    for (const y of [-dh / 2 + 0.04, dh / 2 - 0.04]) box(door, 0.07, 0.08, dw - 0.01, frame, 0, y, cz);
    for (const z of [-side * 0.04, -side * (dw - 0.045)]) box(door, 0.07, dh, 0.08, frame, 0, 0, z);
    box(door, 0.02, dh - 0.1, 0.018, seal, 0.01, 0, -side * (dw - 0.004)); // centre gasket
    for (const f of [0.34, 0.74]) {
      const z = -side * dw * f;
      add(door, new THREE.CylinderGeometry(0.022, 0.022, dh + 0.14, 10), rod, 0.07, 0, z);
      for (const y of [-dh / 2 - 0.02, -0.45, 0.45, dh / 2 + 0.02]) box(door, 0.06, 0.07, 0.11, rod, 0.055, y, z);
      box(door, 0.035, 0.05, 0.34, rod, 0.1, -0.35, z + side * 0.15);
    }
    for (const y of [-0.9, -0.3, 0.3, 0.9]) {
      add(door, new THREE.CylinderGeometry(0.035, 0.035, 0.17, 10), metal, 0.03, y, 0);
      box(door, 0.02, 0.09, 0.2, metal, 0.045, y, -side * 0.1);
    }
    root.add(door);
    return { door, side };
  });

  // Fork pockets in the bottom side rails, and the data plate on the right door.
  for (const x of [-1.05, 1.05]) for (const z of [-hw + 0.005, hw - 0.005]) box(root, 0.36, 0.11, 0.015, seal, x, -hh + 0.09, z);
  box(doors[0].door, 0.012, 0.2, 0.28, metal, 0.035, -0.72, -dw * 0.54);

  const setDoors = (open) => doors.forEach(({ door, side }) => { door.rotation.y = -side * open * 2.45; });
  return { root, setDoors };
}
