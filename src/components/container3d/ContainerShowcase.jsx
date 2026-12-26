import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildContainer, H } from './model';
import { buildEffects } from './effects';
import Art from '../Art';
import './ContainerShowcase.css';

// Scroll timeline, as fractions of the pinned distance.
const SPIN = [0.1, 0.88];
const DOORS = [0.22, 0.48];
const START = 0.6, END = -1.15 - Math.PI * 2; // front three-quarter to rear three-quarter

const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (v) => v * v * (3 - 2 * v);
const range = (p, [a, b]) => clamp((p - a) / (b - a));

export function pose(p) {
  const t = range(p, SPIN);
  return {
    angle: THREE.MathUtils.lerp(START, END, (t + smooth(t)) / 2),
    doors: smooth(range(p, DOORS)),
    speed: Math.sin(t * Math.PI) ** 0.6 || 0,
  };
}

function createScene(canvas, host, still) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 700 ? 1.25 : 1.5));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.65;
  pmrem.dispose();

  const sun = new THREE.DirectionalLight('#ffffff', 1.5);
  sun.position.set(4, 7, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const container = buildContainer();
  const effects = buildEffects();
  scene.add(container.root, effects.root);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -H / 2 - 0.45;
  floor.receiveShadow = true;
  scene.add(floor);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  const render = (p, time) => {
    const { angle, doors, speed } = pose(p);
    const float = still ? 0 : Math.sin(time / 900) * 0.07;
    container.root.rotation.y = angle;
    container.root.position.y = float;
    container.setDoors(doors);
    effects.root.position.y = float;
    effects.update(angle, still ? 0 : speed);
    // Keep the whole container in frame at any aspect ratio; ease back while it turns.
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(3.7 / (tan * camera.aspect), 3.4 / tan) * (1 + 0.1 * speed);
    camera.position.set(0, dist * 0.2, dist);
    camera.lookAt(0, -0.3, 0);
    renderer.render(scene, camera);
  };

  const dispose = () => {
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); });
    scene.environment.dispose();
    renderer.dispose();
  };
  return { render, resize, dispose };
}

export default function ContainerShowcase() {
  const section = useRef(null), stage = useRef(null), canvas = useRef(null);
  const still = useReducedMotion();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let api, frame, visible = false, current = null, last = 0, cancelled = false;
    const target = () => {
      const r = section.current.getBoundingClientRect();
      const travel = r.height - stage.current.clientHeight;
      return travel > 0 ? clamp((parseFloat(getComputedStyle(stage.current).top) - r.top) / travel) : 0;
    };
    const tick = (time) => {
      if (!visible) return;
      const goal = target();
      // Time-based damping, so slow devices do not trail further behind the scroll.
      current = current === null ? goal : current + (goal - current) * (1 - Math.exp((last - time) / 110));
      last = time;
      section.current.dataset.progress = current.toFixed(3);
      api.render(current, time);
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (!api) return;
      if (still) api.render(1, 0);
      else if (visible) frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; current = null; start(); });
    const ro = new ResizeObserver(() => { api?.resize(); if (still) start(); });

    document.fonts.load('800 100px "Space Grotesk Variable"').finally(() => {
      if (cancelled) return;
      try {
        api = createScene(canvas.current, stage.current, still);
      } catch {
        setFailed(true); // no WebGL
        return;
      }
      api.resize();
      ro.observe(stage.current);
      io.observe(section.current);
      start();
    });
    return () => { cancelled = true; cancelAnimationFrame(frame); io.disconnect(); ro.disconnect(); api?.dispose(); };
  }, [still]);

  return (
    <section ref={section} className={`showcase ${still || failed ? 'static' : ''}`} aria-labelledby="showcase-title">
      <div className="stage" ref={stage}>
        <h2 id="showcase-title">Built to open up</h2>
        {failed ? <div className="showcase-fallback"><Art name="storage" /></div>
          : <canvas ref={canvas} role="img" aria-label="A white GRT shipping container turning to show all sides, with both rear doors opening" />}
      </div>
    </section>
  );
}
