import * as THREE from 'three';
import type { AabbCollider, WalkBounds } from '../game/rules';
import type { InteractableId } from '../types/gift';
import {
  createArcadeScreenTexture,
  createBrickTexture,
  createChibiSpriteTexture,
  createChickenTexture,
  createContactShadowTexture,
  createExclamationTexture,
  createGrassTexture,
  createRoofTileTexture,
  createSignTexture,
  createStonePathTexture,
  createWoodPlankTexture,
} from './textures';

export interface SceneInteractable {
  id: InteractableId;
  label: string;
  actionText: string;
  position: THREE.Vector3;
  radius: number;
  mesh?: THREE.Object3D;
  marker?: THREE.Sprite;
}

export interface OutdoorWorld {
  scene: THREE.Scene;
  interactables: SceneInteractable[];
  colliders: AabbCollider[];
  bounds: WalkBounds;
  playerGroup: THREE.Group;
  playerSprite: THREE.Sprite;
  chickenGroup: THREE.Group;
  fireflies: THREE.Points;
  smokePuffs: THREE.Mesh[];
  keyMesh: THREE.Group;
  waterMesh: THREE.Mesh;
  skyUniforms: { uTime: { value: number } };
  dispose: () => void;
  updatePlayerColors: (hijab: string, outfit: string) => void;
}

export interface IndoorWorld {
  scene: THREE.Scene;
  interactables: SceneInteractable[];
  colliders: AabbCollider[];
  bounds: WalkBounds;
  playerGroup: THREE.Group;
  playerSprite: THREE.Sprite;
  fireplaceLight: THREE.PointLight;
  flameMeshes: THREE.Mesh[];
  cakeFlames: THREE.Mesh[];
  dispose: () => void;
  updatePlayerColors: (hijab: string, outfit: string) => void;
}

function addContactShadow(parent: THREE.Object3D, radius: number, y = 0.02): void {
  const mat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 24), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  parent.add(mesh);
}

function createSunsetSkyDome(): { mesh: THREE.Mesh; uniforms: { uTime: { value: number } } } {
  const uniforms = {
    uTime: { value: 0 },
  };
  const geo = new THREE.SphereGeometry(95, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldPos;
      uniform float uTime;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);

        vec3 horizon = vec3(0.95, 0.56, 0.36);   // warm apricot amber
        vec3 mid = vec3(0.70, 0.36, 0.44);       // dusty rose
        vec3 upper = vec3(0.24, 0.19, 0.35);     // twilight indigo

        vec3 col = mix(horizon, mid, smoothstep(0.0, 0.28, h));
        col = mix(col, upper, smoothstep(0.22, 0.72, h));

        // Soft glowing setting sun behind the cottage
        vec3 sunDir = normalize(vec3(-0.18, 0.16, -1.0));
        float sunDot = max(dot(dir, sunDir), 0.0);
        float sunGlow = pow(sunDot, 10.0) * 0.55;
        float sunDisc = smoothstep(0.9965, 0.9985, sunDot);
        col += vec3(1.0, 0.74, 0.42) * sunGlow;
        col += vec3(1.0, 0.94, 0.76) * sunDisc * 1.1;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return { mesh: new THREE.Mesh(geo, mat), uniforms };
}

function buildTree(x: number, z: number, variant: 'oak' | 'pine' | 'autumn', scale = 1): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3e2a, roughness: 0.92, metalness: 0.02 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.26 * scale, 1.5 * scale, 8), trunkMat);
  trunk.position.y = 0.75 * scale;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  if (variant === 'pine') {
    const foliageColor = 0x3b593c;
    const mat = new THREE.MeshStandardMaterial({ color: foliageColor, roughness: 0.88 });
    for (let i = 0; i < 3; i++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry((1.2 - i * 0.28) * scale, (1.45 - i * 0.15) * scale, 8),
        mat
      );
      cone.position.y = (1.65 + i * 0.82) * scale;
      cone.castShadow = true;
      g.add(cone);
    }
  } else {
    const mainColor = variant === 'autumn' ? 0xc26c40 : 0x527842;
    const hiColor = variant === 'autumn' ? 0xd98f4d : 0x6f9451;
    const m1 = new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.86 });
    const m2 = new THREE.MeshStandardMaterial({ color: hiColor, roughness: 0.84 });

    const puffs: [number, number, number, number, THREE.Material][] = [
      [0, 2.0, 0, 1.05, m1],
      [-0.58, 1.78, 0.35, 0.72, m2],
      [0.62, 1.82, -0.22, 0.78, m2],
      [0.12, 2.55, 0.18, 0.68, m2],
    ];
    puffs.forEach(([px, py, pz, r, m]) => {
      const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), m);
      s.position.set(px * scale, py * scale, pz * scale);
      s.castShadow = true;
      g.add(s);
    });
  }

  addContactShadow(g, 1.35 * scale, 0.02);
  return g;
}

function buildLampPost(x: number, z: number, withPointLight = false): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const ironMat = new THREE.MeshStandardMaterial({ color: 0x2c2829, roughness: 0.52, metalness: 0.65 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xffdf99,
    emissive: 0xffaa44,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.25, 8), ironMat);
  base.position.y = 0.125;
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 2.1, 8), ironMat);
  pole.position.y = 1.25;
  pole.castShadow = true;
  g.add(pole);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.32), glassMat);
  head.position.y = 2.42;
  g.add(head);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.2, 4), ironMat);
  cap.position.y = 2.71;
  cap.rotation.y = Math.PI / 4;
  g.add(cap);

  if (withPointLight) {
    const light = new THREE.PointLight(0xffb45c, 4.2, 8.5, 1.8);
    light.position.set(0, 2.38, 0);
    g.add(light);
  }

  addContactShadow(g, 0.35, 0.02);
  return g;
}

export function buildOutdoorWorld(
  maxAnisotropy: number,
  hijabColor: string,
  outfitColor: string,
  isSoftwareGl: boolean
): OutdoorWorld {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x472a3d);
  scene.fog = new THREE.FogExp2(0x8a4d4c, 0.022);

  // Sky dome
  const sky = createSunsetSkyDome();
  scene.add(sky.mesh);

  // Lighting: Rich warm sunset directional key + cool lavender-plum hemisphere fill
  const hemi = new THREE.HemisphereLight(0xa37fa8, 0x2b1e19, 0.58);
  scene.add(hemi);

  const sunKey = new THREE.DirectionalLight(0xffa75e, 1.9);
  sunKey.position.set(-9, 10, -10);
  sunKey.castShadow = !isSoftwareGl;
  sunKey.shadow.mapSize.set(1024, 1024);
  sunKey.shadow.camera.left = -16;
  sunKey.shadow.camera.right = 16;
  sunKey.shadow.camera.top = 16;
  sunKey.shadow.camera.bottom = -16;
  sunKey.shadow.bias = -0.0005;
  sunKey.shadow.normalBias = 0.02;
  scene.add(sunKey);

  const frontFill = new THREE.DirectionalLight(0xf2ba94, 0.42);
  frontFill.position.set(6, 8, 14);
  scene.add(frontFill);

  // Ground plane extending beyond playable zone
  const grassTex = createGrassTexture(maxAnisotropy);
  const groundMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    color: 0xe6d3bc,
    roughness: 0.94,
    metalness: 0.0,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Stone paths (offset Y >= 0.02 to prevent Z-fighting)
  const stoneTex = createStonePathTexture(maxAnisotropy);
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    color: 0xffffff,
    roughness: 0.85,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const mainPath = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 9.5), stoneMat);
  mainPath.position.set(0, 0.03, 0.8);
  mainPath.receiveShadow = true;
  scene.add(mainPath);

  // Path toward the eastern bridge & stall
  const eastPath = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.05, 1.8), stoneMat);
  eastPath.position.set(3.8, 0.025, 2.2);
  eastPath.receiveShadow = true;
  scene.add(eastPath);

  // Path toward western arcade & photo booth
  const westPath = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.05, 1.8), stoneMat);
  westPath.position.set(-3.4, 0.025, 2.6);
  westPath.receiveShadow = true;
  scene.add(westPath);

  // ============================================
  // Cozy Cottage House (Center-Back)
  // ============================================
  const house = new THREE.Group();
  house.position.set(0, 0, -5.6);
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf4e8d2, roughness: 0.84 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x4b3324, roughness: 0.72 });
  const foundationMat = new THREE.MeshStandardMaterial({ color: 0x8d8278, roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({
    map: createRoofTileTexture(maxAnisotropy),
    color: 0xffffff,
    roughness: 0.8,
  });
  const winGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe49c,
    emissive: 0xff9b33,
    emissiveIntensity: 1.85,
    roughness: 0.2,
  });

  // Foundation & stone stairs
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.55, 5.4), foundationMat);
  foundation.position.y = 0.275;
  foundation.receiveShadow = true;
  house.add(foundation);

  for (let i = 0; i < 3; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 0.45), foundationMat);
    step.position.set(0, 0.09 + i * 0.16, 3.6 - i * 0.42);
    step.receiveShadow = true;
    house.add(step);
  }

  // Main cottage walls
  const walls = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.2, 4.8), wallMat);
  walls.position.y = 2.15;
  walls.castShadow = true;
  walls.receiveShadow = true;
  house.add(walls);

  // Pitched roof running horizontally across the cottage width
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-3.1, 0);
  roofShape.lineTo(0, 2.25);
  roofShape.lineTo(3.1, 0);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 9.2, bevelEnabled: false });
  roofGeo.translate(0, 0, -4.6);
  roofGeo.rotateY(Math.PI / 2);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.set(0, 3.7, 0);
  roof.castShadow = true;
  house.add(roof);

  // Trimmed dark green garden bushes flanking the front steps
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x3a5c37, roughness: 0.88 });
  const bushHiMat = new THREE.MeshStandardMaterial({ color: 0x4b7444, roughness: 0.85 });
  [-1.95, 1.95].forEach((bx) => {
    const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 1), bushMat);
    b1.position.set(bx, 0.42, 3.0);
    house.add(b1);
    const b2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), bushHiMat);
    b2.position.set(bx + (bx < 0 ? -0.58 : 0.58), 0.34, 2.95);
    house.add(b2);
  });

  // Chimney + smoke puffs
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 2.1, 0.9),
    new THREE.MeshStandardMaterial({ map: createBrickTexture(maxAnisotropy), color: 0xffffff, roughness: 0.88 })
  );
  chimney.position.set(-2.5, 5.1, -0.6);
  chimney.castShadow = true;
  house.add(chimney);

  const smokePuffs: THREE.Mesh[] = [];
  const smokeMat = new THREE.MeshStandardMaterial({ color: 0xf4e3d4, transparent: true, opacity: 0.55, roughness: 1 });
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.28 + i * 0.08, 10, 8), smokeMat.clone());
    puff.position.set(-2.5, 6.4 + i * 0.55, -0.6);
    house.add(puff);
    smokePuffs.push(puff);
  }

  // Front wooden door with solid jambs & porch canopy
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x7b4e2f, roughness: 0.65 });
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 2.32, 0.2), trimMat);
  doorFrame.position.set(0, 1.66, 2.42);
  house.add(doorFrame);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.26, 2.14, 0.22), doorMat);
  doorLeaf.position.set(0, 1.6, 2.45);
  house.add(doorLeaf);
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xf0be54, metalness: 0.85, roughness: 0.2 })
  );
  knob.position.set(0.42, 1.5, 2.6);
  house.add(knob);

  const porchAwning = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 1.05), trimMat);
  porchAwning.position.set(0, 2.95, 2.86);
  house.add(porchAwning);

  // Two warm glowing cottage windows with flower boxes
  [-2.5, 2.5].forEach((wx) => {
    const wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.32, 0.18), trimMat);
    wFrame.position.set(wx, 2.05, 2.41);
    house.add(wFrame);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.02), winGlowMat);
    pane.position.set(wx, 2.05, 2.52);
    house.add(pane);
    // Mullions
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.06, 0.08), trimMat);
    barV.position.set(wx, 2.05, 2.54);
    house.add(barV);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 0.08), trimMat);
    barH.position.set(wx, 2.05, 2.54);
    house.add(barH);
    // Flower box
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.26, 0.34), trimMat);
    box.position.set(wx, 1.28, 2.58);
    house.add(box);
    for (let f = -2; f <= 2; f++) {
      const blossom = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.14, 0),
        new THREE.MeshStandardMaterial({ color: f % 2 === 0 ? 0xe58a72 : 0xf4dfaa, roughness: 0.7 })
      );
      blossom.position.set(wx + f * 0.24, 1.48, 2.58);
      house.add(blossom);
    }
  });

  // Subtle porch light
  const porchLight = new THREE.PointLight(0xffb563, 4.5, 9, 1.8);
  porchLight.position.set(0, 2.6, 3.3);
  house.add(porchLight);

  scene.add(house);

  // ============================================
  // Flowing River & Arched Wooden Bridge (East)
  // ============================================
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x3b6e84,
    emissive: 0x33202a,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.35,
    transparent: true,
    opacity: 0.9,
  });
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 54, 1, 16), waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(6.0, 0.04, 0);
  scene.add(waterMesh);

  // River banks
  const bankMat = new THREE.MeshStandardMaterial({ color: 0x6b5642, roughness: 0.94 });
  [-1, 1].forEach((side) => {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 54), bankMat);
    bank.position.set(6.0 + side * 1.75, 0.03, 0);
    scene.add(bank);
  });

  // Wooden bridge across the river at Z = 2.2
  const bridgeWoodMat = new THREE.MeshStandardMaterial({
    map: createWoodPlankTexture('#8c613d', '#5c3c22', maxAnisotropy),
    color: 0xffffff,
    roughness: 0.8,
  });
  const bridge = new THREE.Group();
  bridge.position.set(6.0, 0.14, 2.2);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 2.2), bridgeWoodMat);
  deck.receiveShadow = true;
  bridge.add(deck);
  [-0.98, 0.98].forEach((rz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 0.14), trimMat);
    rail.position.set(0, 0.85, rz);
    bridge.add(rail);
    [-1.8, 0, 1.8].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.95, 0.16), trimMat);
      post.position.set(px, 0.45, rz);
      bridge.add(post);
    });
  });
  scene.add(bridge);

  // ============================================
  // Market Fruit Stall & Golden Key (East of Bridge)
  // ============================================
  const stall = new THREE.Group();
  stall.position.set(10.0, 0, 0.4);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 1.25), bridgeWoodMat);
  counter.position.y = 0.475;
  counter.castShadow = true;
  stall.add(counter);
  // Posts
  [
    [-1.18, -0.52],
    [1.18, -0.52],
    [-1.18, 0.52],
    [1.18, 0.52],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.4, 0.14), trimMat);
    post.position.set(px, 1.2, pz);
    stall.add(post);
  });
  // Striped awning
  const awningMat = new THREE.MeshStandardMaterial({ color: 0xa2463d, roughness: 0.78 });
  const awning = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.18, 1.8), awningMat);
  awning.position.set(0, 2.45, 0.15);
  awning.rotation.x = 0.22;
  awning.castShadow = true;
  stall.add(awning);

  // Wooden crates with red apples
  const appleMat = new THREE.MeshStandardMaterial({ color: 0xc93b32, roughness: 0.35 });
  const greenAppleMat = new THREE.MeshStandardMaterial({ color: 0x76a843, roughness: 0.4 });
  for (let i = 0; i < 4; i++) {
    const a = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), appleMat);
    a.position.set(-0.78 + (i % 2) * 0.28, 1.09, Math.floor(i / 2) * 0.26 - 0.12);
    stall.add(a);
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), greenAppleMat);
    g.position.set(0.62 + (i % 2) * 0.26, 1.09, Math.floor(i / 2) * 0.25 - 0.1);
    stall.add(g);
  }

  // Stall Sign
  const stallSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 0.72),
    new THREE.MeshBasicMaterial({ map: createSignTexture('Kios Buah', 'Cek di sini!', '#5c3c24') })
  );
  stallSign.position.set(0, 2.86, 0.75);
  stall.add(stallSign);

  // Floating Golden Key on the stall!
  const keyMesh = new THREE.Group();
  keyMesh.position.set(0, 1.38, 0);
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffcf52,
    emissive: 0xd98f18,
    emissiveIntensity: 0.65,
    metalness: 0.85,
    roughness: 0.2,
  });
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 8, 16), goldMat);
  bow.position.x = -0.18;
  keyMesh.add(bow);
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.06), goldMat);
  shaft.position.x = 0.12;
  keyMesh.add(shaft);
  const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.06), goldMat);
  tooth1.position.set(0.24, -0.09, 0);
  keyMesh.add(tooth1);
  const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.06), goldMat);
  tooth2.position.set(0.32, -0.07, 0);
  keyMesh.add(tooth2);
  stall.add(keyMesh);

  addContactShadow(stall, 1.8, 0.02);
  scene.add(stall);

  // ============================================
  // Interactive Mailbox (Near Front Path)
  // ============================================
  const mailbox = new THREE.Group();
  mailbox.position.set(-1.9, 0, 2.8);
  const mbPost = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.05, 0.18), trimMat);
  mbPost.position.y = 0.525;
  mbPost.castShadow = true;
  mailbox.add(mbPost);
  const mbBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.48, 0.48),
    new THREE.MeshStandardMaterial({ color: 0xa2663a, roughness: 0.7 })
  );
  mbBox.position.y = 1.18;
  mbBox.castShadow = true;
  mailbox.add(mbBox);
  const mbFlag = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.34, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xd9483b, roughness: 0.5 })
  );
  mbFlag.position.set(0.4, 1.28, 0.12);
  mailbox.add(mbFlag);
  addContactShadow(mailbox, 0.55, 0.02);
  scene.add(mailbox);

  // ============================================
  // Vintage Arcade Machine (West Garden)
  // ============================================
  const arcade = new THREE.Group();
  arcade.position.set(-6.2, 0, 0.2);
  arcade.rotation.y = 0.38;
  const cabMat = new THREE.MeshStandardMaterial({ color: 0x4b2429, roughness: 0.62 });
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, 1.0), cabMat);
  cabBody.position.y = 1.025;
  cabBody.castShadow = true;
  arcade.add(cabBody);
  const marquee = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.32, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xf6c35a, emissive: 0xd48b24, emissiveIntensity: 0.7 })
  );
  marquee.position.set(0, 1.9, 0.48);
  arcade.add(marquee);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.78),
    new THREE.MeshBasicMaterial({ map: createArcadeScreenTexture(maxAnisotropy) })
  );
  screen.position.set(0, 1.32, 0.51);
  arcade.add(screen);
  const deskPanel = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.16, 0.46), trimMat);
  deskPanel.position.set(0, 0.85, 0.62);
  deskPanel.rotation.x = 0.2;
  arcade.add(deskPanel);
  const arcSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.62),
    new THREE.MeshBasicMaterial({ map: createSignTexture('Arcade', 'Main Balok!', '#422227') })
  );
  arcSign.position.set(0, 2.48, 0.15);
  arcade.add(arcSign);
  addContactShadow(arcade, 0.9, 0.02);
  scene.add(arcade);

  // ============================================
  // Outdoor Photo Booth Studio (West-South)
  // ============================================
  const booth = new THREE.Group();
  booth.position.set(-6.0, 0, 4.6);
  booth.rotation.y = 0.55;
  const stageDeck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 2.3), bridgeWoodMat);
  stageDeck.position.y = 0.06;
  stageDeck.receiveShadow = true;
  booth.add(stageDeck);
  const backdrop = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 2.1, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xf9f3e8, roughness: 0.92 })
  );
  backdrop.position.set(0, 1.15, -0.78);
  booth.add(backdrop);
  const frameBar = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.12, 0.16), trimMat);
  frameBar.position.set(0, 2.25, -0.78);
  booth.add(frameBar);
  const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.18, 1.15, 6), new THREE.MeshStandardMaterial({ color: 0x2c2829, metalness: 0.6, roughness: 0.4 }));
  tripod.position.set(0, 0.62, 0.62);
  booth.add(tripod);
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.26), new THREE.MeshStandardMaterial({ color: 0x2f2f35, roughness: 0.4, metalness: 0.5 }));
  camBody.position.set(0, 1.28, 0.62);
  booth.add(camBody);
  const boothSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 0.68),
    new THREE.MeshBasicMaterial({ map: createSignTexture('Photo Booth', '3 Jepretan!', '#3d3350') })
  );
  boothSign.position.set(0, 2.68, -0.68);
  booth.add(boothSign);
  addContactShadow(booth, 2.1, 0.02);
  scene.add(booth);

  // Lamp posts (limit PointLights to 2 here + 1 porch light for crisp performance)
  scene.add(buildLampPost(-1.7, 0.6, true));
  scene.add(buildLampPost(1.7, 0.6, false));
  scene.add(buildLampPost(3.6, 3.6, true));
  scene.add(buildLampPost(-3.6, 4.0, false));

  // Surrounding trees forming natural outdoor perimeter
  const treeSpecs: [number, number, 'oak' | 'pine' | 'autumn', number][] = [
    [-7.8, -5.8, 'oak', 1.2],
    [-4.8, -8.5, 'pine', 1.15],
    [5.0, -7.8, 'autumn', 1.25],
    [9.4, -4.6, 'oak', 1.1],
    [12.2, -1.8, 'pine', 1.0],
    [12.5, 4.5, 'oak', 1.15],
    [-10.2, 1.4, 'autumn', 1.15],
    [-10.5, 6.2, 'pine', 1.2],
    [0.2, -11.5, 'pine', 1.4],
    [3.2, -11.2, 'oak', 1.3],
    [-3.2, -11.2, 'autumn', 1.25],
    [8.8, 7.6, 'pine', 1.05],
    [-5.8, 8.8, 'oak', 0.95],
  ];
  treeSpecs.forEach(([x, z, v, sc]) => scene.add(buildTree(x, z, v, sc)));

  // Instanced flower tufts across lawn
  const flowerCount = 60;
  const flowerGeo = new THREE.DodecahedronGeometry(0.11, 0);
  const flowerMat = new THREE.MeshStandardMaterial({ roughness: 0.8 });
  const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
  const dummy = new THREE.Object3D();
  const palette = [new THREE.Color(0xf6d87b), new THREE.Color(0xe68b7b), new THREE.Color(0xf8efe2), new THREE.Color(0xd19ec2)];
  for (let i = 0; i < flowerCount; i++) {
    const angle = i * 2.39996;
    const dist = 3.2 + (i % 9) * 1.15;
    const fx = Math.cos(angle) * dist;
    const fz = Math.sin(angle) * dist + 1.0;
    if (Math.abs(fx - 6.0) < 2.2 || (Math.abs(fx) < 1.8 && fz > -2 && fz < 6)) {
      dummy.position.set(fx - 8.5, 0.08, fz);
    } else {
      dummy.position.set(fx, 0.08, fz);
    }
    const sc = 0.75 + (i % 5) * 0.14;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    flowers.setMatrixAt(i, dummy.matrix);
    flowers.setColorAt(i, palette[i % palette.length]);
  }
  flowers.computeBoundingSphere();
  scene.add(flowers);

  // Drifting golden fireflies in the senja air
  const flyCount = 48;
  const flyPositions = new Float32Array(flyCount * 3);
  for (let i = 0; i < flyCount; i++) {
    flyPositions[i * 3] = (Math.random() - 0.5) * 24;
    flyPositions[i * 3 + 1] = 0.7 + Math.random() * 4.2;
    flyPositions[i * 3 + 2] = (Math.random() - 0.5) * 18;
  }
  const flyGeo = new THREE.BufferGeometry();
  flyGeo.setAttribute('position', new THREE.BufferAttribute(flyPositions, 3));
  const flyMat = new THREE.PointsMaterial({
    color: 0xffd770,
    size: 0.16,
    transparent: true,
    opacity: 0.85,
  });
  const fireflies = new THREE.Points(flyGeo, flyMat);
  scene.add(fireflies);

  // NPC Pak Kebun standing cheerfully near the cottage steps (clear of mailbox)
  const npcTex = createChibiSpriteTexture({ isElder: true, expression: 'smile' }, maxAnisotropy);
  const npcSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: npcTex, transparent: true }));
  npcSprite.scale.set(1.55, 1.94, 1);
  npcSprite.position.set(-3.95, 0.98, -1.65);
  scene.add(npcSprite);

  // Wandering chicken
  const chickenGroup = new THREE.Group();
  const chickenSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createChickenTexture(maxAnisotropy), transparent: true })
  );
  chickenSprite.scale.set(0.68, 0.68, 1);
  chickenSprite.position.y = 0.34;
  chickenGroup.add(chickenSprite);
  chickenGroup.position.set(2.4, 0, 3.8);
  scene.add(chickenGroup);

  // Player Character: Della (Hijabi Chibi)
  const playerGroup = new THREE.Group();
  playerGroup.position.set(0, 0, 4.4);
  const playerSpriteMat = new THREE.SpriteMaterial({
    map: createChibiSpriteTexture({ hijabColor, outfitColor, expression: 'smile' }, maxAnisotropy),
    transparent: true,
  });
  const playerSprite = new THREE.Sprite(playerSpriteMat);
  playerSprite.scale.set(1.58, 1.98, 1);
  playerSprite.position.y = 0.99;
  playerGroup.add(playerSprite);
  addContactShadow(playerGroup, 0.45, 0.025);
  scene.add(playerGroup);

  // Floating exclamation markers on key interactables
  const exclTex = createExclamationTexture();
  const makeMarker = (x: number, y: number, z: number): THREE.Sprite => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: exclTex, transparent: true, depthTest: false })
    );
    sp.renderOrder = 10;
    sp.scale.set(0.55, 0.55, 1);
    sp.position.set(x, y, z);
    scene.add(sp);
    return sp;
  };

  const mailboxMarker = makeMarker(-1.9, 2.02, 2.8);
  const keyMarker = makeMarker(10.0, 2.2, 0.4);
  keyMarker.visible = false;

  const interactables: SceneInteractable[] = [
    {
      id: 'mailbox',
      label: 'Kotak Surat',
      actionText: 'Baca surat',
      position: new THREE.Vector3(-1.9, 1.2, 2.8),
      radius: 2.3,
      mesh: mailbox,
      marker: mailboxMarker,
    },
    {
      id: 'door',
      label: 'Pintu Rumah',
      actionText: 'Buka pintu',
      position: new THREE.Vector3(0, 1.4, -2.5),
      radius: 2.5,
      mesh: doorLeaf,
    },
    {
      id: 'key_stall',
      label: 'Kios Buah',
      actionText: 'Periksa kios',
      position: new THREE.Vector3(10.0, 1.1, 0.9),
      radius: 2.7,
      mesh: stall,
      marker: keyMarker,
    },
    {
      id: 'npc',
      label: 'Pak Kebun',
      actionText: 'Sapa',
      position: new THREE.Vector3(-3.95, 1.0, -1.65),
      radius: 2.4,
      mesh: npcSprite,
    },
    {
      id: 'arcade',
      label: 'Mesin Arcade',
      actionText: 'Main game',
      position: new THREE.Vector3(-6.2, 1.1, 0.6),
      radius: 2.5,
      mesh: arcade,
    },
    {
      id: 'photobooth',
      label: 'Photo Booth',
      actionText: 'Foto 3 jepret',
      position: new THREE.Vector3(-6.0, 1.1, 4.9),
      radius: 2.8,
      mesh: booth,
    },
  ];

  const colliders: AabbCollider[] = [
    { minX: -4.4, maxX: 4.4, minZ: -8.3, maxZ: -2.9 }, // house
    { minX: 4.3, maxX: 7.7, minZ: -12, maxZ: 1.05 }, // river north of bridge
    { minX: 4.3, maxX: 7.7, minZ: 3.35, maxZ: 12 }, // river south of bridge
    { minX: 8.6, maxX: 11.4, minZ: -0.35, maxZ: 1.05 }, // market stall
    { minX: -6.9, maxX: -5.4, minZ: -0.4, maxZ: 0.9 }, // arcade
  ];

  const bounds: WalkBounds = { minX: -9.4, maxX: 11.8, minZ: -4.5, maxZ: 8.2 };

  const updatePlayerColors = (hijab: string, outfit: string) => {
    const oldMap = playerSpriteMat.map;
    playerSpriteMat.map = createChibiSpriteTexture({ hijabColor: hijab, outfitColor: outfit, expression: 'smile' }, maxAnisotropy);
    playerSpriteMat.needsUpdate = true;
    oldMap?.dispose();
  };

  const dispose = () => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
  };

  return {
    scene,
    interactables,
    colliders,
    bounds,
    playerGroup,
    playerSprite,
    chickenGroup,
    fireflies,
    smokePuffs,
    keyMesh,
    waterMesh,
    skyUniforms: sky.uniforms,
    dispose,
    updatePlayerColors,
  };
}

export function buildIndoorWorld(
  maxAnisotropy: number,
  hijabColor: string,
  outfitColor: string,
  isSoftwareGl: boolean
): IndoorWorld {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x2d1e21);

  const hemi = new THREE.HemisphereLight(0xffdcb0, 0x3b261d, 1.05);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffd2a0, 1.25);
  keyLight.position.set(4, 9, 6);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -8;
  keyLight.shadow.camera.right = 8;
  keyLight.shadow.camera.top = 8;
  keyLight.shadow.camera.bottom = -8;
  scene.add(keyLight);

  // Warm floor
  const floorTex = createWoodPlankTexture('#8c5d3a', '#5e3c23', maxAnisotropy);
  floorTex.repeat.set(4, 3);
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 0.25, 7.6),
    new THREE.MeshStandardMaterial({ map: floorTex, color: 0xffffff, roughness: 0.72 })
  );
  floor.position.y = -0.125;
  floor.receiveShadow = true;
  scene.add(floor);

  // Cozy cream walls + wainscoting
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf4e5c8, roughness: 0.85 });
  const wainscotMat = new THREE.MeshStandardMaterial({ color: 0x7a5134, roughness: 0.78 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.2, 0.3), wallMat);
  backWall.position.set(0, 2.1, -3.75);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const backTrim = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.05, 0.34), wainscotMat);
  backTrim.position.set(0, 0.525, -3.72);
  scene.add(backTrim);

  [-5.75, 5.75].forEach((sx) => {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.2, 7.6), wallMat);
    sideWall.position.set(sx, 2.1, 0);
    scene.add(sideWall);
    const sideTrim = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.05, 7.6), wainscotMat);
    sideTrim.position.set(sx, 0.525, 0);
    scene.add(sideTrim);
  });

  // Sunset window on back right wall
  const winGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 1.6),
    new THREE.MeshBasicMaterial({ color: 0xf49d64 })
  );
  winGlow.position.set(3.2, 2.45, -3.56);
  scene.add(winGlow);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x4b3120, roughness: 0.7 });
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.82, 0.08), frameMat);
  winFrame.position.set(3.2, 2.45, -3.59);
  scene.add(winFrame);

  // Woven rug (offset Y >= 0.02)
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.04, 3.0),
    new THREE.MeshStandardMaterial({ color: 0x9c4d42, roughness: 0.94 })
  );
  rug.position.set(0, 0.02, 0.35);
  rug.receiveShadow = true;
  scene.add(rug);

  const rugInner = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.045, 2.2),
    new THREE.MeshStandardMaterial({ color: 0xd9a773, roughness: 0.92 })
  );
  rugInner.position.set(0, 0.025, 0.35);
  scene.add(rugInner);

  // Brick Fireplace (Back-Left)
  const fp = new THREE.Group();
  fp.position.set(-2.3, 0, -3.1);
  const brickMat = new THREE.MeshStandardMaterial({
    map: createBrickTexture(maxAnisotropy),
    color: 0xffffff,
    roughness: 0.88,
  });
  const fpBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.5, 0.95), brickMat);
  fpBody.position.y = 1.25;
  fp.add(fpBody);
  const hearth = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.95, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x1e1310, roughness: 0.9 })
  );
  hearth.position.set(0, 0.55, 0.32);
  fp.add(hearth);
  const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.18, 1.1), frameMat);
  mantel.position.set(0, 1.65, 0.08);
  fp.add(mantel);

  const flameMeshes: THREE.Mesh[] = [];
  for (let i = -1; i <= 1; i++) {
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.45, 6),
      new THREE.MeshBasicMaterial({ color: i === 0 ? 0xffd25a : 0xff7b29 })
    );
    flame.position.set(i * 0.24, 0.38, 0.36);
    fp.add(flame);
    flameMeshes.push(flame);
  }
  const fireplaceLight = new THREE.PointLight(0xff9b42, 4.5, 8.5, 1.7);
  fireplaceLight.position.set(0, 1.0, 0.9);
  fp.add(fireplaceLight);
  scene.add(fp);

  // Cozy sage-teal sofa (Left)
  const sofa = new THREE.Group();
  sofa.position.set(-4.35, 0, 0.35);
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x5c807c, roughness: 0.88 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 2.8), sofaMat);
  seat.position.y = 0.275;
  sofa.add(seat);
  const backRest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 2.8), sofaMat);
  backRest.position.set(-0.5, 0.72, 0);
  sofa.add(backRest);
  [-1.3, 1.3].forEach((az) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.78, 0.28), sofaMat);
    arm.position.set(0, 0.42, az);
    sofa.add(arm);
  });
  scene.add(sofa);

  // Bookshelf (Center-Back)
  const shelf = new THREE.Group();
  shelf.position.set(0.6, 0, -3.18);
  const shelfFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.6, 0.65), frameMat);
  shelfFrame.position.y = 1.3;
  shelf.add(shelfFrame);
  const bookColors = [0xc95f4f, 0x4f7a96, 0xd8a84e, 0x678a5c, 0x996e8c, 0xe8d9be];
  for (let row = 0; row < 3; row++) {
    for (let b = 0; b < 7; b++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.46, 0.4),
        new THREE.MeshStandardMaterial({ color: bookColors[(row * 5 + b) % bookColors.length], roughness: 0.78 })
      );
      book.position.set(-0.78 + b * 0.26, 0.62 + row * 0.68, 0.18);
      shelf.add(book);
    }
  }
  scene.add(shelf);

  // Coffee Table with Teapot & Birthday Cake! (Center)
  const table = new THREE.Group();
  table.position.set(-0.6, 0, 0.35);
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 1.35), frameMat);
  tableTop.position.y = 0.62;
  table.add(tableTop);
  [
    [-0.88, -0.52],
    [0.88, -0.52],
    [-0.88, 0.52],
    [0.88, 0.52],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 0.14), frameMat);
    leg.position.set(lx, 0.29, lz);
    table.add(leg);
  });

  // Birthday Cake on the coffee table
  const cakeGroup = new THREE.Group();
  cakeGroup.position.set(0.25, 0.69, 0);
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.42, 0.05, 16),
    new THREE.MeshStandardMaterial({ color: 0xfbf4e8, roughness: 0.25 })
  );
  cakeGroup.add(plate);
  const sponge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.32, 16),
    new THREE.MeshStandardMaterial({ color: 0xf2b5c4, roughness: 0.68 })
  );
  sponge.position.y = 0.18;
  cakeGroup.add(sponge);
  const frosting = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.37, 0.09, 16),
    new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.42 })
  );
  frosting.position.y = 0.34;
  cakeGroup.add(frosting);

  const cakeFlames: THREE.Mesh[] = [];
  [-0.14, 0, 0.14].forEach((cx) => {
    const candle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8),
      new THREE.MeshStandardMaterial({ color: 0xffe49e, roughness: 0.5 })
    );
    candle.position.set(cx, 0.49, 0);
    cakeGroup.add(candle);
    const fl = new THREE.Mesh(
      new THREE.ConeGeometry(0.04, 0.11, 6),
      new THREE.MeshBasicMaterial({ color: 0xffd24c })
    );
    fl.position.set(cx, 0.65, 0);
    cakeGroup.add(fl);
    cakeFlames.push(fl);
  });
  table.add(cakeGroup);

  // Cute teapot
  const teapot = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xebe0cc, roughness: 0.28 })
  );
  teapot.position.set(-0.52, 0.85, 0.1);
  table.add(teapot);
  scene.add(table);

  // Study Desk & Retro Computer (Right side)
  const desk = new THREE.Group();
  desk.position.set(4.15, 0, -1.6);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 1.15), frameMat);
  deskTop.position.y = 0.88;
  desk.add(deskTop);
  [
    [-0.82, -0.45],
    [0.82, -0.45],
    [-0.82, 0.45],
    [0.82, 0.45],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.86, 0.12), frameMat);
    leg.position.set(lx, 0.43, lz);
    desk.add(leg);
  });
  // Retro monitor
  const monBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.62, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xdccbb0, roughness: 0.55 })
  );
  monBody.position.set(-0.15, 1.26, -0.1);
  desk.add(monBody);
  const monScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.6, 0.44),
    new THREE.MeshBasicMaterial({ color: 0x76b88e })
  );
  monScreen.position.set(-0.15, 1.26, 0.19);
  desk.add(monScreen);
  const keyboard = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.05, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xcbb89d, roughness: 0.65 })
  );
  keyboard.position.set(-0.15, 0.98, 0.32);
  desk.add(keyboard);
  scene.add(desk);

  // Welcome mat exit back outside
  const exitMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.04, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x7a5134, roughness: 0.92 })
  );
  exitMat.position.set(0, 0.02, 3.15);
  scene.add(exitMat);

  // Rosyid waiting inside warmly!
  const rosyidTex = createChibiSpriteTexture({ isMale: true, expression: 'happy', pose: 'wave' }, maxAnisotropy);
  const rosyidSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: rosyidTex, transparent: true }));
  rosyidSprite.scale.set(1.62, 2.02, 1);
  rosyidSprite.position.set(0.85, 1.01, -1.65);
  scene.add(rosyidSprite);

  // Player Della inside
  const playerGroup = new THREE.Group();
  playerGroup.position.set(0, 0, 2.45);
  const playerSpriteMat = new THREE.SpriteMaterial({
    map: createChibiSpriteTexture({ hijabColor, outfitColor, expression: 'smile' }, maxAnisotropy),
    transparent: true,
  });
  const playerSprite = new THREE.Sprite(playerSpriteMat);
  playerSprite.scale.set(1.62, 2.02, 1);
  playerSprite.position.y = 1.01;
  playerGroup.add(playerSprite);
  addContactShadow(playerGroup, 0.45, 0.03);
  scene.add(playerGroup);

  const exclTex = createExclamationTexture();
  const makeMarker = (x: number, y: number, z: number): THREE.Sprite => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: exclTex, transparent: true }));
    sp.scale.set(0.5, 0.5, 1);
    sp.position.set(x, y, z);
    scene.add(sp);
    return sp;
  };

  const interactables: SceneInteractable[] = [
    {
      id: 'rosyid',
      label: 'Rosyid',
      actionText: 'Bicara',
      position: new THREE.Vector3(0.85, 1.0, -1.65),
      radius: 2.4,
      mesh: rosyidSprite,
      marker: makeMarker(0.85, 2.35, -1.65),
    },
    {
      id: 'cake',
      label: 'Kue Ulang Tahun',
      actionText: 'Tiup lilin',
      position: new THREE.Vector3(-0.35, 0.9, 0.35),
      radius: 2.4,
      mesh: cakeGroup,
      marker: makeMarker(-0.35, 1.85, 0.35),
    },
    {
      id: 'computer',
      label: 'Komputer Mini',
      actionText: 'Buka OS',
      position: new THREE.Vector3(4.0, 1.1, -1.1),
      radius: 2.5,
      mesh: desk,
    },
    {
      id: 'exit_door',
      label: 'Pintu Keluar',
      actionText: 'Ke halaman',
      position: new THREE.Vector3(0, 0.6, 3.2),
      radius: 1.9,
      mesh: exitMat,
    },
  ];

  const colliders: AabbCollider[] = [
    { minX: -5.1, maxX: -3.6, minZ: -1.15, maxZ: 1.85 }, // sofa
    { minX: -1.7, maxX: 0.5, minZ: -0.35, maxZ: 1.05 }, // coffee table
    { minX: 3.15, maxX: 5.15, minZ: -2.25, maxZ: -0.95 }, // desk
  ];

  const bounds: WalkBounds = { minX: -5.3, maxX: 5.3, minZ: -2.8, maxZ: 3.35 };

  const updatePlayerColors = (hijab: string, outfit: string) => {
    const oldMap = playerSpriteMat.map;
    playerSpriteMat.map = createChibiSpriteTexture({ hijabColor: hijab, outfitColor: outfit, expression: 'smile' }, maxAnisotropy);
    playerSpriteMat.needsUpdate = true;
    oldMap?.dispose();
  };

  const dispose = () => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
  };

  return {
    scene,
    interactables,
    colliders,
    bounds,
    playerGroup,
    playerSprite,
    fireplaceLight,
    flameMeshes,
    cakeFlames,
    dispose,
    updatePlayerColors,
  };
}
