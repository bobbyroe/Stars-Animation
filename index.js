import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { color, float, positionLocal, range, uniform, mod, vec3, time, uv } from "three/tsl";

const w = window.innerWidth;
const h = window.innerHeight;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.02);
scene.background = new THREE.Color(0x000000);
const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
camera.position.z = 5;
const renderer = new THREE.WebGPURenderer({ antialias: true });

renderer.setSize(w, h);
document.body.appendChild(renderer.domElement);

const ctrls = new OrbitControls(camera, renderer.domElement);
ctrls.enableDamping = true;

// starfield
const starCount = 5000;
const starGeometry = new THREE.PlaneGeometry(0.25, 0.25);

const positionRange = range(new THREE.Vector3(-100, -100, -100), new THREE.Vector3(100, 100, 100));
const brightnessRange = range(0.1, 1.2);

const starMaterial = new THREE.MeshBasicNodeMaterial({
  transparent: true,
  depthWrite: false,
});

const speed = uniform(5);
const animatedZ = mod(positionRange.z.add(time.mul(speed)), 200.0).sub(200.0).add(5); // ***
const animatedPos = vec3(
  positionRange.x,
  positionRange.y,
  animatedZ
);

starMaterial.positionNode = positionLocal.add(animatedPos);
starMaterial.opacityNode = float(0.1).div(uv().sub(0.5).length()).sub(0.2); // shapeCircle(); // ***
starMaterial.colorNode = color(0xffffff).mul(brightnessRange);
const stars = new THREE.InstancedMesh(starGeometry, starMaterial, starCount);

scene.add(stars);

function animate() {
  renderer.render(scene, camera);
  ctrls.update();
}
renderer.setAnimationLoop(animate);

function handleWindowResize () {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', handleWindowResize, false);