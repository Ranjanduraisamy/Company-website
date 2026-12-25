// Motion strokes and sparkles. They are driven by scroll progress, so they reverse with it.
import * as THREE from 'three';

function arc(radius, sweep, thickness, color) {
  const seg = 40, pos = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, a = t * sweep, half = Math.sin(t * Math.PI) * thickness; // tapered ends
    const x = Math.cos(a) * radius, z = Math.sin(a) * radius;
    pos.push(x, -half, z, x, half, z);
    if (i < seg) { const k = i * 2; idx.push(k, k + 2, k + 3, k, k + 3, k + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
}

function star() {
  const s = new THREE.Shape();
  s.moveTo(0, 1); s.quadraticCurveTo(0.08, 0.08, 1, 0); s.quadraticCurveTo(0.08, -0.08, 0, -1);
  s.quadraticCurveTo(-0.08, -0.08, -1, 0); s.quadraticCurveTo(-0.08, 0.08, 0, 1);
  return new THREE.ShapeGeometry(s);
}

export function buildEffects() {
  const root = new THREE.Group();
  // [radius, height, sweep, thickness, colour, phase, tilt]
  const strokes = [
    [3.9, 1.5, 1.5, 0.045, '#ffffff', 0, 0.08], [4.2, -0.9, 1.9, 0.06, '#ffffff', 2.1, -0.06],
    [3.7, 0.3, 0.9, 0.03, '#ffffff', 4.2, 0.12], [4.5, 0.9, 1.2, 0.016, '#7fdcc0', 1.1, -0.1],
    [4.0, -1.5, 1.6, 0.018, '#7fdcc0', 3.5, 0.05], [3.6, 1.8, 0.7, 0.035, '#ffffff', 5.3, -0.05],
    [4.6, -0.2, 0.55, 0.025, '#ffffff', 0.9, 0.04],
  ].map(([r, y, sweep, th, color, phase, tilt], i) => {
    const m = arc(r, sweep, th, color);
    m.position.y = y;
    m.rotation.z = tilt;
    root.add(m);
    return { m, phase, i };
  });

  const geo = star();
  const sparkles = [[-3.4, 1.9, 1], [3.6, 1.4, 0.5], [2.4, -1.9, 1.4], [-2.6, -1.6, 1.6], [0.6, 2.2, 0.8]].map((p, i) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, toneMapped: false }));
    m.position.set(...p);
    root.add(m);
    return { m, i };
  });

  // speed is 0..1: how fast the container is turning at this scroll position.
  const update = (angle, speed) => {
    strokes.forEach(({ m, phase, i }) => {
      m.rotation.y = -angle * 1.35 + phase;
      m.material.opacity = speed * (0.55 + 0.45 * Math.sin(angle * 2.3 + i * 1.7));
    });
    sparkles.forEach(({ m, i }) => {
      const s = Math.max(0, Math.sin(angle * 3 + i * 2.2)) * speed;
      m.scale.setScalar(0.001 + s * 0.17);
      m.material.opacity = s;
    });
  };
  return { root, update };
}
