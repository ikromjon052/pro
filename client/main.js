import * as THREE from 'https://unpkg.com/three@0.152.2/build/three.module.js';

// ====== BASIC SCENE ======


const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// PLAYER
const player = new THREE.Object3D();
player.position.set(0, 5, 0);
scene.add(player);

const headGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
const headMat = new THREE.MeshStandardMaterial({ color: 0xffff00 });
const head = new THREE.Mesh(headGeo, headMat);
head.position.y = 1.55;
player.add(head);

const faceTexture = new THREE.TextureLoader().load('yuz.jpg');
const faceMat = new THREE.MeshBasicMaterial({ map: faceTexture, transparent: true, side: THREE.DoubleSide });
const faceGeo = new THREE.PlaneGeometry(0.4, 0.4);
const faceMesh = new THREE.Mesh(faceGeo, faceMat);
faceMesh.position.set(0, 1.55, -0.01);
player.add(faceMesh);

const bodyGeo = new THREE.BoxGeometry(0.7, 0.7, 0.3);
const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0000ff });
const body = new THREE.Mesh(bodyGeo, bodyMat);
body.position.y = 1.0;
player.add(body);

// limb helper
function createLimb(geo, mat, x, y, meshYOffset=0.35) {
  const pivot = new THREE.Object3D();
  pivot.position.set(x, y, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = -meshYOffset;
  pivot.add(mesh);
  player.add(pivot);
  return pivot;
}

const armGeo = new THREE.BoxGeometry(0.3, 0.7, 0.3);
const armMat = new THREE.MeshStandardMaterial({ color: 0xffff00 });
const leftArm = createLimb(armGeo, armMat, -0.5, 1.3);
const rightArm = createLimb(armGeo, armMat, 0.5, 1.3);

const legGeo = new THREE.BoxGeometry(0.34, 0.56, 0.3);
const legMat = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
const leftLeg = createLimb(legGeo, legMat, -0.2, 0.75, 0.28);
const rightLeg = createLimb(legGeo, legMat, 0.2, 0.75, 0.28);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
let camDistance = 3.5;
let yaw = 0;
let pitch = 15 * Math.PI / 180;

const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
hemi.position.set(0, 50, 0);
scene.add(hemi);
const dir = new THREE.DirectionalLight(0xffffff, 0.8);
dir.position.set(-5, 10, 4);
scene.add(dir);

const groundGeo = new THREE.PlaneGeometry(200, 200);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x2ecc71 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const grid = new THREE.GridHelper(200, 200, 0x000000, 0x0b3a20);
grid.material.opacity = 0.08;
grid.material.transparent = true;
scene.add(grid);

// platform + cubes (texture load)
const platformGeo = new THREE.BoxGeometry(4, 0.5, 4);
const platformMat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa });
const platform = new THREE.Mesh(platformGeo, platformMat);
platform.position.set(6, 0.25, -6);
scene.add(platform);

// walls array MUST be declared before being used
const walls = [];

const CubeGeo = new THREE.BoxGeometry(1, 1, 1);
const TextureLoader = new THREE.TextureLoader();
TextureLoader.load('https://threejs.org/examples/textures/crate.gif', function (CrateTexture) {
  const CubeMat = new THREE.MeshStandardMaterial({ map: CrateTexture });
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      const Cube = new THREE.Mesh(CubeGeo, CubeMat);
      Cube.position.set(6 + i * 1.2, 1, -6 + j * 1.2);
      scene.add(Cube);
    }
  }
});

const longGeo = new THREE.BoxGeometry(50, 10, 1);
const shortGeo = new THREE.BoxGeometry(1, 10, 40);
const textureLoader = new THREE.TextureLoader();
textureLoader.load('https://threejs.org/examples/textures/brick_diffuse.jpg', function (brickTex) {
  brickTex.wrapS = THREE.RepeatWrapping;
  brickTex.wrapT = THREE.RepeatWrapping;
  brickTex.repeat.set(4, 0.9);
  const brickMat = new THREE.MeshStandardMaterial({ map: brickTex });

  const wall1 = new THREE.Mesh(longGeo, brickMat);
  wall1.position.set(0, 1, -20);
  scene.add(wall1);
  walls.push(wall1);

  const wall2 = new THREE.Mesh(longGeo, brickMat);
  wall2.position.set(0, 1, 20);
  scene.add(wall2);
  walls.push(wall2);

  const wall3 = new THREE.Mesh(shortGeo, brickMat);
  wall3.position.set(-25, 1, 0);
  scene.add(wall3);
  walls.push(wall3);

  const wall4 = new THREE.Mesh(shortGeo, brickMat);
  wall4.position.set(25, 1, 0);
  scene.add(wall4);
  walls.push(wall4);
});

// house builder
function createHouse(x, y, z) {
  const textureLoader = new THREE.TextureLoader();
  const wallTexture = textureLoader.load('https://threejs.org/examples/textures/brick_diffuse.jpg');
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTexture });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x8b0000 });
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(6, 3.5, 0.2), wallMat);
  frontWall.position.set(x, y + 1.75, z - 3);
  scene.add(frontWall);
  walls.push(frontWall);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.5, 6), wallMat);
  leftWall.position.set(x - 3, y + 1.75, z);
  scene.add(leftWall);
  walls.push(leftWall);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.5, 6), wallMat);
  rightWall.position.set(x + 3, y + 1.75, z);
  scene.add(rightWall);
  walls.push(rightWall);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.5, 2.5, 4), roofMat);
  roof.position.set(x, y + 4.5, z);
  roof.rotation.y = Math.PI / 4;
  scene.add(roof);
  walls.push(roof);
}
createHouse(0, 0, -12);

// ====== INPUT & PHYSICS ======
const keys = { forward:false, backward:false, left:false, right:false, sprint:false };
const velocity = new THREE.Vector3();
const moveSpeed = 4;

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'w') keys.forward = true;
  if (k === 's') keys.backward = true;
  if (k === 'a') keys.left = true;
  if (k === 'd') keys.right = true;
  if (e.key === 'Shift') keys.sprint = true;
  if (e.code === 'Space') { velocity.y = 6; }
  if (k === 'e') {
    if (!inCar && isNearCar()) {
      inCar = true; player.visible = false; velocity.set(0,0,0);
      console.log('Mashinaga otirildi');
    } else if (inCar) {
      inCar = false;
      player.position.set(carBody.position.x + 3, 0.75, carBody.position.z);
      player.visible = true; velocity.set(0,0,0);
      console.log('Mashinadan tushildi');
    }
  }
});

window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'w') keys.forward = false;
  if (k === 's') keys.backward = false;
  if (k === 'a') keys.left = false;
  if (k === 'd') keys.right = false;
  if (e.key === 'Shift') keys.sprint = false;
});

// pointer lock mouse look
let pointerLocked = false;
const dom = renderer.domElement;
dom.addEventListener('click', ()=>{ dom.requestPointerLock?.(); });
document.addEventListener('pointerlockchange', () => { pointerLocked = (document.pointerLockElement === dom); });
document.addEventListener('mousemove', (e) => {
  if (!pointerLocked) return;
  const movementX = e.movementX || 0;
  const movementY = e.movementY || 0;
  yaw -= movementX * 0.0025;
  pitch -= movementY * 0.0025;
  const limit = Math.PI/2 - 0.1;
  pitch = Math.max(-limit, Math.min(limit, pitch));
});

window.addEventListener('wheel', (event) => {
  camDistance += event.deltaY * 0.005;
  camDistance = Math.min(Math.max(camDistance, 1.5), 7);
});
window.addEventListener('resize', onWindowResize);
function onWindowResize(){
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}
window.addEventListener('resize', onWindowResize);
onWindowResize();  // sahifa ochilganda ham chaqirish

// ===== MULTIPLAYER START =====
const WS_URL = 'ws://26.24.85.158:3000';
const socket = new WebSocket(WS_URL);

let myId = null;
const others = new Map(); // id -> Object3D

// Uzoqdan o‘yinchi modeli (senikiga o‘xshash, tanada qizil rang)
function buildRemoteAvatar(color = 0xff4444) {
  const root = new THREE.Object3D();

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.4,0.4,0.4), new THREE.MeshStandardMaterial({ color: 0xffff00 }));
  head.position.y = 1.55;
  root.add(head);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.7,0.7,0.3), new THREE.MeshStandardMaterial({ color }));
  body.position.y = 1.0;
  root.add(body);

  // qo‘l-oyoqlar (soddalashtirilgan)
  const armGeo = new THREE.BoxGeometry(0.3, 0.7, 0.3);
  const legGeo = new THREE.BoxGeometry(0.34, 0.56, 0.3);
  const yellow = new THREE.MeshStandardMaterial({ color: 0xffff00 });
  const green  = new THREE.MeshStandardMaterial({ color: 0x00ff00 });

  function limb(geo, mat, x, y, off=0.35) {
    const p = new THREE.Object3D();
    p.position.set(x,y,0);
    const m = new THREE.Mesh(geo, mat);
    m.position.y = -off;
    p.add(m);
    root.add(p);
    return p;
  }
  limb(armGeo, yellow, -0.5, 1.3);
  limb(armGeo, yellow,  0.5, 1.3);
  limb(legGeo, green,  -0.2, 0.75, 0.28);
  limb(legGeo, green,   0.2, 0.75, 0.28);

  return root;
}

function spawnRemote(id, state) {
  if (others.has(id)) return;
  const avatar = buildRemoteAvatar();
  avatar.position.set(state?.pos?.x ?? 0, state?.pos?.y ?? 0.75, state?.pos?.z ?? 0);
  avatar.rotation.y = (state?.yaw ?? 0) + Math.PI; // senga moslashtirish
  scene.add(avatar);
  others.set(id, avatar);
}

function updateRemote(id, state) {
  const av = others.get(id);
  if (!av) return;

  // pozitsiyani yangilash
  if (state.pos) av.position.set(state.pos.x, state.pos.y, state.pos.z);

  // yaw rotatsiyasini yangilash
  if (state.yaw !== undefined) av.rotation.y = state.yaw + Math.PI;

  // animatsiyani yangilash
  if (state.anim) {
    const leftArm = av.children.find(c => c.position.x < 0 && c.position.y > 1);
    const rightArm = av.children.find(c => c.position.x > 0 && c.position.y > 1);
    if (leftArm && rightArm) {
      const wt = state.anim.walkTime || 0;
      leftArm.rotation.x = Math.sin(wt) * 0.8 + (state.anim.isJumping ? 0.3 : 0);
      rightArm.rotation.x = -Math.sin(wt) * 0.8 + (state.anim.isJumping ? 0.3 : 0);
    }
  }
}


function removeRemote(id) {
  const av = others.get(id);
  if (!av) return;
  scene.remove(av);
  others.delete(id);
}

socket.addEventListener('open', () => {
  console.log('WS: connected', WS_URL);
});

socket.addEventListener('message', (ev) => {
  let data;
  try { data = JSON.parse(ev.data); } catch { return; }

  if (data.type === 'init') {
    if (data.myId) myId = data.myId;
    // mavjud o‘yinchilarni qo‘shish
    if (data.players) {
      for (const id in data.players) {
        if (id === myId) continue;
        spawnRemote(id, data.players[id]);
      }
    }
  }

  if (data.type === 'newPlayer') {
    if (data.id !== myId) spawnRemote(data.id, data.pos || { pos: {x:0,y:0.75,z:0}, yaw:0 });
  }

  if (data.type === 'move') {
    if (data.id !== myId) updateRemote(data.id, { pos: data.pos, yaw: data.yaw });
  }

  if (data.type === 'removePlayer') {
    removeRemote(data.id);
  }
});

// Klientdan serverga holatni 15 FPS bilan yuboramiz (spam bo‘lmasin)
let sendTimer = 0;
function maybeSendState(dt) {
  sendTimer += dt;
  if (sendTimer < (1/15)) return; // 15 FPS
  sendTimer = 0;

  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      type: 'move',
      pos: { x: player.position.x, y: player.position.y, z: player.position.z },
      yaw,
      anim: {
        walkTime: animate.walkTime || 0,
        isJumping: player.position.y > 0.75
      }
    }));
  }
}


window.addEventListener('beforeunload', () => {
  try { socket.close(); } catch {}
});
// ===== MULTIPLAYER END =====

const clock = new THREE.Clock();
function animate() {
  
  const dt = Math.min(0.1, clock.getDelta());
  const speed = moveSpeed * (keys.sprint ? 2 : 1);
  const forward = (keys.backward ? 1 : 0) - (keys.forward ? 1 : 0);
  const strafe = (keys.left ? 1 : 0) - (keys.right ? 1 : 0);
  const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), 0, Math.cos(yaw) * Math.cos(pitch));
  const move = new THREE.Vector3();
  move.addScaledVector(dir, -forward);
  const rightVec = new THREE.Vector3();
  rightVec.crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize();
  move.addScaledVector(rightVec, strafe);
  if (move.lengthSq() > 0) move.normalize();
  const oldPos = player.position.clone();
  player.position.addScaledVector(move, speed * dt);
  velocity.y -= 20 * dt;
  player.position.y += velocity.y * dt;
  if (player.position.y < 0.75) {
    velocity.y = 0;
    player.position.y = 0.75;
  }
  const playerBox = new THREE.Box3(
    new THREE.Vector3(player.position.x - 0.3, player.position.y, player.position.z - 0.3),
    new THREE.Vector3(player.position.x + 0.3, player.position.y + 1.8, player.position.z + 0.3)
  );
  for (const wall of walls) {
    const wallBox = new THREE.Box3().setFromObject(wall);
    if (playerBox.intersectsBox(wallBox)) {
      player.position.x = oldPos.x;
      player.position.z = oldPos.z;
      break;
    }
  }
  if (!animate.walkTime) animate.walkTime = 0;
  if (move.lengthSq() > 0) {
    animate.walkTime += dt * 8;
leftArm.rotation.x = Math.sin(animate.walkTime) * 0.8 + (player.position.y > 0.75 ? 0.3 : 0);
rightArm.rotation.x = -Math.sin(animate.walkTime) * 0.8 + (player.position.y > 0.75 ? 0.3 : 0);
  } else {
    leftArm.rotation.x *= 0.8;
    rightArm.rotation.x *= 0.8;
  }
  if (player.position.y > 0.8) {
    leftArm.rotation.x += 0.3;
    rightArm.rotation.x += 0.3;
  }
  camera.position.set(player.position.x, player.position.y + 1.6, player.position.z);
  const lookDirection = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  const lookAtPos = new THREE.Vector3().copy(camera.position).add(lookDirection);
  camera.lookAt(lookAtPos);
  player.visible = true;
  leftArm.visible = true;
  rightArm.visible = true;
  for (const part of player.children) {
    if (part !== leftArm && part !== rightArm) {
      part.visible = true;
    }
  }
  player.rotation.y = yaw + Math.PI;

  // >>> multiplayerga holat jo'natish
  maybeSendState(dt);

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

// ====== TOUCH & JOYSTICK (CONSOLIDATED, MULTI-TOUCH SAFE) ======
function addTouchButton(id, key) {
  const btn = document.getElementById(id);
  if (!btn) return;
  btn.addEventListener('touchstart', e => {
    e.preventDefault();
    if (key === 'space') velocity.y = 6;
    else if (key === 'e') {
      if (!inCar && isNearCar()) {
        inCar = true; player.visible = false; velocity.set(0,0,0);
      } else if (inCar) {
        inCar = false;
        player.position.set(carBody.position.x + 3, 0.75, carBody.position.z);
        player.visible = true; velocity.set(0,0,0);
      }
    } else { keys[key] = true; }
  });
  btn.addEventListener('touchend', e => {
    e.preventDefault();
    if (key !== 'space' && key !== 'e') { keys[key] = false; }
  });
}
addTouchButton('left', 'left');
addTouchButton('right', 'right');
addTouchButton('forward', 'forward');
addTouchButton('backward', 'backward');
addTouchButton('jump', 'space');
addTouchButton('sprint', 'sprint');
addTouchButton('action', 'e');

// joystick elements
const joystickContainer = document.getElementById('joystick-container');
const stick = document.getElementById('joystick-stick');

// ensure stick has default position style (35px is used here)
if (stick) {
  stick.style.position = 'absolute';
  stick.style.left = '35px';
  stick.style.top = '35px';
}

let joystickTouchId = null;
let cameraTouchId = null;
let dragging = false;
let joyCenter = { x: 0, y: 0 };
let joyOffset = { x: 0, y: 0 };
let joystickIntensity = 0;
let lastTouchX = 0;
let lastTouchY = 0;
let isTouching = false;

document.addEventListener('touchstart', (e) => {
  for (let t of e.changedTouches) {
    const el = document.elementFromPoint(t.clientX, t.clientY);
    if (joystickContainer && el && joystickContainer.contains(el) && joystickTouchId === null) {
      joystickTouchId = t.identifier;
      const rect = joystickContainer.getBoundingClientRect();
      joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      if (stick) { stick.style.left = '35px'; stick.style.top = '35px'; }
    }
    else if (cameraTouchId === null) {
      cameraTouchId = t.identifier;
      lastTouchX = t.clientX;
      lastTouchY = t.clientY;
    }
  }
});

document.addEventListener('touchmove', (e) => {
  for (let t of e.changedTouches) {
    if (t.identifier === joystickTouchId) {
      const dx = t.clientX - joyCenter.x;
      const dy = t.clientY - joyCenter.y;
      const maxDist = 40;
      const dist = Math.min(Math.sqrt(dx*dx + dy*dy), maxDist);
      const angle = Math.atan2(dy, dx);
      const offsetX = Math.cos(angle) * dist;
      const offsetY = Math.sin(angle) * dist;

      joyOffset = { x: offsetX / maxDist, y: offsetY / maxDist };
      if (stick) {
        stick.style.left = `${35 + offsetX}px`;
        stick.style.top = `${35 + offsetY}px`;
      }

      keys.forward = joyOffset.y < -0.3;
      keys.backward = joyOffset.y > 0.3;
      keys.left = joyOffset.x < -0.3;
      keys.right = joyOffset.x > 0.3;

      e.preventDefault();
    }

    if (t.identifier === cameraTouchId) {
      const movementX = t.clientX - lastTouchX;
      const movementY = t.clientY - lastTouchY;
      lastTouchX = t.clientX;
      lastTouchY = t.clientY;

      yaw -= movementX * 0.005;
      pitch -= movementY * 0.005;
      const limit = Math.PI/2 - 0.1;
      pitch = Math.max(-limit, Math.min(limit, pitch));
      e.preventDefault();
    }
  }
}, { passive: false });

document.addEventListener('touchend', (e) => {
  for (let t of e.changedTouches) {
    if (t.identifier === joystickTouchId) {
      joystickTouchId = null;
      joyOffset = { x:0, y:0 };
      keys.forward = keys.backward = keys.left = keys.right = false;
      if (stick) { stick.style.left = '35px'; stick.style.top = '35px'; }
    }
    if (t.identifier === cameraTouchId) {
      cameraTouchId = null;
    }
  }
});

document.addEventListener('touchcancel', () => {
  joystickTouchId = null; cameraTouchId = null; dragging = false; isTouching = false;
  joyOffset = { x:0, y:0 }; joystickIntensity = 0;
  if (stick) { stick.style.left = '35px'; stick.style.top = '35px'; }
  keys.forward = keys.backward = keys.left = keys.right = false;
});

// HOTBAR / SLOTS (unchanged)
const slots = document.querySelectorAll('#hotbar .slot');
let selectedIndex = 0;
function selectSlot(index) {
  if (index < 0 || index >= slots.length) return;
  slots[selectedIndex].classList.remove('selected');
  selectedIndex = index;
  slots[selectedIndex].classList.add('selected');
  console.log('Selected item:', slots[selectedIndex].textContent);
}
window.addEventListener('keydown', (e) => {
  const keyNum = parseInt(e.key);
  if (keyNum >= 1 && keyNum <= 5) selectSlot(keyNum - 1);
});
slots.forEach((slot, idx) => slot.addEventListener('click', () => selectSlot(idx)));

// ====== Stubs so code won't error (replace with your real car logic) ======
let inCar = false;
const carBody = new THREE.Object3D();
carBody.position.set(10, 0, 0);
scene.add(carBody);
function isNearCar() {
  return player.position.distanceTo(carBody.position) < 3.5;
}
function resetJoystick() {
  const rect = joystickContainer.getBoundingClientRect();
  joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  if (stick) {
    stick.style.left = `${rect.width / 2 - 25}px`;
    stick.style.top = `${rect.height / 2 - 25}px`;
  }
}
window.addEventListener('resize', resetJoystick);
resetJoystick();
function resizeGame() {
  const container = document.getElementById('game-container');
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (!container) return;

  if (vh > vw) {
    container.style.width = vh + 'px';
    container.style.height = vw + 'px';
    container.style.transform = 'rotate(90deg)';
    container.style.transformOrigin = 'left top';
    container.style.position = 'absolute';
    container.style.top = 0;
    container.style.left = 0;
  } else {
    container.style.width = '100vw';
    container.style.height = '100vh';
    container.style.transform = 'none';
  }
}
window.addEventListener('resize', resizeGame);
window.addEventListener('orientationchange', resizeGame);
resizeGame();  // boshlang‘ich holat uchun


// BULLETS ARRAY
const bullets = [];

// bullet yaratish funksiyasi
function shootBullet() {
    const bulletGeo = new THREE.SphereGeometry(0.05, 8, 8);
    const bulletMat = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    const bullet = new THREE.Mesh(bulletGeo, bulletMat);

    // o‘q boshlanish pozitsiyasi (player boshidan oldinda)
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    bullet.position.copy(player.position).add(new THREE.Vector3(0,1.5,0)).add(dir.clone().multiplyScalar(0.5));
    bullet.userData = { dir, speed: 25 }; // harakat vektori va tezlik

    scene.add(bullet);
    bullets.push(bullet);
}
