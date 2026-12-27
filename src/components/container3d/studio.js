// Shared white-studio lighting used by the hero and by the still renders.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function softShadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  x.filter = 'blur(22px)';
  x.fillStyle = 'rgba(37,43,48,.55)';
  x.fillRect(52, 52, 152, 152);
  return new THREE.CanvasTexture(c);
}

export function createStudio(canvas, { pixelRatio = 1.5, preserve = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: preserve });
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.74;
  pmrem.dispose();

  const key = new THREE.DirectionalLight('#ffffff', 1.55);
  key.position.set(2.5, 10, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 5;
  scene.add(key);

  // Floor: a faint cast shadow plus a soft contact shadow under the object.
  const addFloor = (y, width, depth) => {
    const cast = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.09 }));
    cast.rotation.x = -Math.PI / 2;
    cast.position.y = y;
    cast.receiveShadow = true;
    const contact = new THREE.Mesh(new THREE.PlaneGeometry(width * 1.55, depth * 1.75),
      new THREE.MeshBasicMaterial({ map: softShadowTexture(), transparent: true, depthWrite: false }));
    contact.rotation.x = -Math.PI / 2;
    contact.position.y = y + 0.005;
    scene.add(cast, contact);
    return contact;
  };

  const dispose = () => {
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); });
    scene.environment.dispose();
    renderer.dispose();
  };
  return { renderer, scene, addFloor, dispose };
}

// Place the camera on a given direction so that `object` fills the frame with `pad` spare room.
export function frameObject(camera, object, direction, pad = 1.08) {
  const bounds = new THREE.Box3().setFromObject(object);
  const centre = bounds.getCenter(new THREE.Vector3());
  const dir = new THREE.Vector3(...direction).normalize();
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize();
  const up = new THREE.Vector3().crossVectors(dir, right);
  let distance = 0;
  for (const x of [bounds.min.x, bounds.max.x]) for (const y of [bounds.min.y, bounds.max.y]) for (const z of [bounds.min.z, bounds.max.z]) {
    const v = new THREE.Vector3(x, y, z).sub(centre);
    distance = Math.max(distance, v.dot(dir) + (Math.abs(v.dot(right)) * pad) / (tan * camera.aspect), v.dot(dir) + (Math.abs(v.dot(up)) * pad) / tan);
  }
  camera.position.copy(centre).addScaledVector(dir, distance);
  camera.lookAt(centre);
  return { centre, distance };
}
