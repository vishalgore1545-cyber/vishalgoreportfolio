import * as THREE from 'three';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  return renderer;
}

function createLabelTexture(label) {
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 512;
  labelCanvas.height = 128;
  const context = labelCanvas.getContext('2d');
  context.fillStyle = '#d7ff70';
  context.font = '600 36px Arial, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(label.toUpperCase(), labelCanvas.width / 2, labelCanvas.height / 2);
  const texture = new THREE.CanvasTexture(labelCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createLaptopScene(canvas, skills) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0.1, 10.5);
  const renderer = createRenderer(canvas);
  const laptop = new THREE.Group();
  const laptopMaterial = new THREE.MeshStandardMaterial({ color: '#b8c1b2', metalness: 0.72, roughness: 0.26 });
  const darkMaterial = new THREE.MeshStandardMaterial({ color: '#161b18', metalness: 0.3, roughness: 0.22 });
  const screenMaterial = new THREE.MeshStandardMaterial({ color: '#bdff63', emissive: '#21330c', emissiveIntensity: 0.45, roughness: 0.2 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.16, 2.8), laptopMaterial);
  base.position.y = -1.02;
  laptop.add(base);
  const keys = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.22, 0.035, 0.16),
    darkMaterial,
    48,
  );
  const keyTransform = new THREE.Object3D();
  let keyIndex = 0;
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 12; column += 1) {
      keyTransform.position.set(-1.68 + column * 0.305, -0.92, -0.78 + row * 0.22);
      keyTransform.updateMatrix();
      keys.setMatrixAt(keyIndex, keyTransform.matrix);
      keyIndex += 1;
    }
  }
  keys.instanceMatrix.needsUpdate = true;
  laptop.add(keys);
  const trackpad = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.025, 0.62), darkMaterial);
  trackpad.position.set(0, -0.925, 0.55);
  laptop.add(trackpad);

  const lid = new THREE.Group();
  lid.position.set(0, -0.91, -1.26);
  lid.rotation.x = -0.12;
  const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(4.16, 2.72, 0.13), laptopMaterial);
  screenFrame.position.y = 1.42;
  lid.add(screenFrame);
  const display = new THREE.Mesh(new THREE.PlaneGeometry(3.88, 2.42), screenMaterial);
  display.position.set(0, 1.42, 0.071);
  lid.add(display);
  const displayText = new THREE.Group();
  const barMaterial = new THREE.MeshBasicMaterial({ color: '#182015' });
  [-0.48, -0.14, 0.2].forEach((y, index) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(index === 1 ? 1.5 : 2.05, 0.065, 0.012), barMaterial);
    bar.position.set(index === 1 ? 0.1 : -0.12, 1.35 + y, 0.083);
    displayText.add(bar);
  });
  lid.add(displayText);
  laptop.add(lid);
  scene.add(laptop);

  scene.add(new THREE.HemisphereLight('#f0ffda', '#202a25', 2.1));
  const keyLight = new THREE.DirectionalLight('#fff0cb', 3.2);
  keyLight.position.set(-4, 6, 8);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight('#d7ff70', 40, 18);
  rimLight.position.set(4, 1, -3);
  scene.add(rimLight);

  const orbitGroup = new THREE.Group();
  orbitGroup.position.x = 0.7;
  skills.forEach((skill, index) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: createLabelTexture(skill), transparent: true, depthWrite: false }));
    const angle = (index / skills.length) * Math.PI * 2;
    sprite.position.set(Math.cos(angle) * 2.7, Math.sin(angle) * 1.7 + 0.15, Math.sin(angle) * 0.7);
    sprite.scale.set(2.15, 0.54, 1);
    orbitGroup.add(sprite);
  });
  scene.add(orbitGroup);

  const pointer = new THREE.Vector2();
  const target = new THREE.Vector2();
  canvas.addEventListener('pointermove', (event) => {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    target.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    target.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
  });
  canvas.addEventListener('pointerleave', () => target.set(0, 0));

  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = width < 600 ? 12.5 : 10.5;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  const clock = new THREE.Clock();
  const render = () => {
    const elapsed = clock.getElapsedTime();
    pointer.lerp(target, 0.045);
    laptop.rotation.y = pointer.x * 0.2 + (reducedMotion ? 0 : Math.sin(elapsed * 0.45) * 0.06);
    laptop.rotation.x = -pointer.y * 0.1 + (reducedMotion ? 0 : Math.sin(elapsed * 0.7) * 0.025);
    laptop.position.y = reducedMotion ? 0 : Math.sin(elapsed * 0.75) * 0.1;
    orbitGroup.rotation.y = reducedMotion ? 0 : elapsed * 0.075;
    renderer.render(scene, camera);
    requestAnimationFrame(render);
  };
  render();
}

export function createGlobeScene(canvas) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.z = 6.6;
  const renderer = createRenderer(canvas);
  const globe = new THREE.Group();
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.58, 48, 36),
    new THREE.MeshStandardMaterial({ color: '#d7ff70', roughness: 0.76, metalness: 0.08, transparent: true, opacity: 0.88 }),
  );
  globe.add(sphere);
  const wire = new THREE.Mesh(
    new THREE.SphereGeometry(1.6, 24, 16),
    new THREE.MeshBasicMaterial({ color: '#536342', wireframe: true, transparent: true, opacity: 0.35 }),
  );
  globe.add(wire);

  const markerMaterial = new THREE.MeshBasicMaterial({ color: '#ff795e' });
  [[0.35, 0.38, 0.91], [-0.52, -0.12, 0.82], [0.05, -0.7, 0.71], [0.68, 0.05, 0.72]].forEach(([x, y, z]) => {
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), markerMaterial);
    marker.position.set(x, y, z).normalize().multiplyScalar(1.63);
    globe.add(marker);
  });
  scene.add(globe);
  scene.add(new THREE.AmbientLight('#e7ffbd', 2));
  const light = new THREE.DirectionalLight('#fff1d2', 4);
  light.position.set(-3, 5, 6);
  scene.add(light);

  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  const clock = new THREE.Clock();
  const render = () => {
    const elapsed = clock.getElapsedTime();
    globe.rotation.y = reducedMotion ? 0.28 : elapsed * 0.16;
    globe.rotation.x = reducedMotion ? 0.13 : 0.13 + Math.sin(elapsed * 0.3) * 0.035;
    renderer.render(scene, camera);
    requestAnimationFrame(render);
  };
  render();
}