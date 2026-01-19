import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { color, float, positionLocal, shapeCircle, screenUV, attribute, uniform, mod, vec3, time, uv } from "three/tsl";

const w = window.innerWidth;
const h = window.innerHeight;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.02);
scene.background = new THREE.Color(0x000000);
const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
camera.position.z = 5;
const renderer = new THREE.WebGPURenderer({ antialias: true });
renderer.setAnimationLoop(animate);
renderer.setSize(w, h);
document.body.appendChild(renderer.domElement);

const ctrls = new OrbitControls(camera, renderer.domElement);
ctrls.enableDamping = true;

// starfield
const starCount = 3000;
const starGeometry = new THREE.PlaneGeometry(0.25, 0.25);

// attributes
const brightnessArray = new Float32Array(starCount);
const initialOffsetArray = new Float32Array(starCount * 3); // x, y, z offsets

for (let i = 0; i < starCount; i++) {
  brightnessArray[i] = Math.random() * 1.0;
  
  // Store initial random positions as offsets
  initialOffsetArray[i * 3 + 0] = (Math.random() - 0.5) * 100; // x
  initialOffsetArray[i * 3 + 1] = (Math.random() - 0.5) * 100; // y
  initialOffsetArray[i * 3 + 2] = Math.random() * 200; // z phase offset (0-200)
}

const brightnessAttribute = new THREE.InstancedBufferAttribute(brightnessArray, 1);
const initialOffsetAttribute = new THREE.InstancedBufferAttribute(initialOffsetArray, 3);

starGeometry.setAttribute('brightness', brightnessAttribute);
starGeometry.setAttribute('initialOffset', initialOffsetAttribute);

const starMaterial = new THREE.MeshBasicNodeMaterial({
  transparent: true,
  depthWrite: false,
});

const speed = uniform(5);

// Get per-instance values
const brightness = attribute('brightness', 'float');
const initialOffset = attribute('initialOffset', 'vec3');

// Calculate animated z position on GPU
const animatedZ = mod(initialOffset.z.add(time.mul(speed)), 200.0).sub(200.0).add(5);

// Build final position: keep x,y from offset, animate z
const animatedPosition = vec3(
  initialOffset.x,
  initialOffset.y,
  animatedZ
);

// Apply animated position
starMaterial.positionNode = positionLocal.add(animatedPosition);
starMaterial.opacityNode = float(0.1).div(uv().sub(0.5).length()).sub(0.2); // shapeCircle();

starMaterial.colorNode = color(0xffffff).mul(brightness);

const stars = new THREE.InstancedMesh(starGeometry, starMaterial, starCount);

// Set identity matrices - animation happens in the shader
const dummy = new THREE.Object3D();
for (let i = 0; i < starCount; i++) {
  dummy.position.set(0, 0, 0);
  dummy.updateMatrix();
  stars.setMatrixAt(i, dummy.matrix);
}

scene.add(stars);

// background
// const bgColor = screenUV.y.mix(color(0x102050), color(0x102050));
// const bgVignette = screenUV.distance(.35).remapClamp(0.0, 0.6).oneMinus();
// const bgIntensity = 1;
// scene.backgroundNode = bgColor.mul(bgVignette.mul(bgIntensity));

function animate() {
  renderer.render(scene, camera);
  ctrls.update();
}

function handleWindowResize () {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', handleWindowResize, false);