// Scroll-driven hero: the container turns front → side → rear while the camera moves,
// annotations follow their parts, and three glass circles gather into a triangle.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildContainer, H, L, W } from './model';

const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (v) => v * v * (3 - 2 * v);
const range = (p, a, b) => smooth(clamp((p - a) / (b - a)));
const lerp = THREE.MathUtils.lerp;

// [progress, yaw, camera height]
const KEYS = [[0, -0.62, 0.17], [0.14, -0.62, 0.17], [0.34, 0, 0.08], [0.56, -Math.PI / 2, 0.14], [0.86, -4.0, 0.26], [1, -4.0, 0.26]];
function sample(p) {
  const i = Math.max(1, KEYS.findIndex((k) => k[0] >= p));
  const [a, b] = [KEYS[i - 1], KEYS[i]];
  const t = smooth(clamp((p - a[0]) / (b[0] - a[0] || 1)));
  return { yaw: lerp(a[1], b[1], t), lift: lerp(a[2], b[2], t) };
}

// Anchor point and outward normal of each annotated part, in container space.
const ANCHORS = [
  [[-0.9, 0.55, W / 2], [0, 0, 1]],
  [[L / 2 + 0.1, -0.2, 0.3], [1, 0, 0]],
  [[L / 2, H / 2, W / 2], [1, 0, 1]],
  [[-L / 2, 0.2, 0], [-1, 0, 0]],
].map(([a, n]) => [new THREE.Vector3(...a), new THREE.Vector3(...n).normalize()]);

export function createHeroScene({ section, stage, canvas }) {
  const small = window.innerWidth < 760;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.25 : 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.34;
  pmrem.dispose();

  const light = (color, intensity, x, y, z) => {
    const l = new THREE.DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  };
  const key = light('#fff4ea', 1.5, 4, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  key.shadow.normalBias = 0.03;
  light('#f36b32', 2.2, -7, 2, -4); // orange rim
  light('#82949c', 1.1, 6, 3, -6); // cool rim

  const container = buildContainer({ rods: '#f36b32' });
  scene.add(container.root);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.45 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -H / 2 - 0.01;
  floor.receiveShadow = true;
  scene.add(floor);

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  const copy = stage.querySelector('.hero-copy');
  const cue = stage.querySelector('.scroll-cue');
  const labels = [...stage.querySelectorAll('.annotations li')];
  const rings = [...stage.querySelectorAll('.circles li')];
  let width = 1, height = 1;
  const v = new THREE.Vector3(), n = new THREE.Vector3();

  const draw = (p) => {
    const narrow = width < 900;
    const { yaw, lift } = sample(p);
    const intro = 1 - range(p, 0.08, 0.2);
    const gather = range(p, 0.2, 0.82);
    container.root.rotation.y = yaw;
    container.setDoors(range(p, 0.48, 0.57) * (1 - range(p, 0.62, 0.7)) * 0.4);

    // Fit the container to the frame; at the start it sits beside (or below) the headline.
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const share = narrow ? lerp(1.05, 1.18, intro) : lerp(1.28, 2.05, intro);
    const dist = Math.max((3.3 * share) / (tan * camera.aspect), 2.9 / tan);
    camera.position.set(0, dist * lift, dist);
    camera.lookAt(0, 0, 0);
    camera.setViewOffset(width, height, narrow ? 0 : -width * 0.22 * intro, narrow ? -height * 0.23 * intro : 0, width, height);
    renderer.render(scene, camera);

    copy.style.opacity = intro;
    copy.style.transform = `translateY(${(intro - 1) * 40}px)`;
    copy.style.visibility = intro < 0.02 ? 'hidden' : 'visible';
    cue.style.opacity = intro;

    labels.forEach((el, i) => {
      const [anchor, normal] = ANCHORS[i];
      v.copy(anchor).applyAxisAngle(camera.up, yaw);
      n.copy(normal).applyAxisAngle(camera.up, yaw);
      const facing = n.dot(camera.position.clone().sub(v).normalize());
      v.project(camera);
      const x = (v.x + 1) * width / 2, y = (1 - v.y) * height / 2;
      el.style.opacity = narrow && i === 2 ? 0 : clamp((facing - 0.35) * 3) * range(p, 0.18, 0.26);
      el.style.transform = `translate(${x}px, ${y}px)`;
      el.classList.toggle('left', x > width * 0.68);
    });

    // Triangle: one circle above the container, two below. They start as a row along the bottom.
    const size = rings[0].offsetWidth;
    const spread = narrow ? width * 0.29 : Math.min(width * 0.3, 430);
    const top = [width / 2, Math.max(size / 2 + 96, height * 0.2)];
    const low = Math.min(height - size / 2 - 20, height * 0.82);
    const end = [top, [width / 2 - spread, low], [width / 2 + spread, low]];
    rings.forEach((el, i) => {
      const startX = width / 2 + (i - 1) * size * 1.15, startY = height + size;
      const x = lerp(startX, end[i][0], gather), y = lerp(startY, end[i][1], gather);
      el.style.opacity = range(p, 0.18, 0.34);
      el.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px)`;
    });
  };

  let frame = 0, visible = false, current = null, last = 0;
  const target = () => {
    const r = section.getBoundingClientRect();
    const travel = r.height - stage.clientHeight;
    return travel > 0 ? clamp(-r.top / travel) : 0;
  };
  const tick = (time) => {
    frame = 0;
    if (!visible) return;
    const goal = target();
    const next = current === null ? goal : current + (goal - current) * (1 - Math.exp(-Math.max(0, time - last) / 110));
    last = time;
    // Redraw only while the view is changing.
    if (current === null || Math.abs(next - current) > 0.00005) { current = next; section.dataset.progress = next.toFixed(3); draw(next); }
    frame = requestAnimationFrame(tick);
  };
  const start = () => { if (visible && !frame) frame = requestAnimationFrame(tick); };
  const resize = () => {
    width = stage.clientWidth; height = stage.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw(current ?? target());
  };
  const ro = new ResizeObserver(resize);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); });
  ro.observe(stage);
  io.observe(section);
  resize();

  return {
    dispose() {
      cancelAnimationFrame(frame); ro.disconnect(); io.disconnect();
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); });
      scene.environment.dispose();
      renderer.dispose();
    },
  };
}
