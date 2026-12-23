// =========================================================================
// 3. THREE.JS SCENE, CAMERA, RENDERER & LIGHTING
// =========================================================================
const canvas = document.getElementById('scene-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x040914);
scene.fog = new THREE.FogExp2(0x060d1c, 0.028);


const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 160);
camera.position.set(0, 7.5, 17);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.78; // lower = darker/richer, higher = brighter

// Soft nostalgic night lighting
const hemiLight = new THREE.HemisphereLight(0x6d8bc4, 0x101828, 0.36);
scene.add(hemiLight);


const moonLight = new THREE.DirectionalLight(0xb8d4ff, 0.68);
moonLight.position.set(10, 18, 12);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(2048, 2048);
moonLight.shadow.camera.near = 2;
moonLight.shadow.camera.far = 48;
const d = 18;
moonLight.shadow.camera.left = -d;
moonLight.shadow.camera.right = d;
moonLight.shadow.camera.top = d;
moonLight.shadow.camera.bottom = -d;
scene.add(moonLight);

// Snowy ground clearing
const groundGeo = new THREE.CircleGeometry(28, 64);
const groundMat = new THREE.MeshStandardMaterial({
  color: 0xdbe7f5,
  roughness: 0.88,
  metalness: 0.02
});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Warm lamp posts framing the entrance path & garden
const gardenLampBulbs = [];
function createLampPost(x, z, height = 3.1, intensity = 1.65) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.24, 0.24, 10),
    new THREE.MeshStandardMaterial({ color: 0x1c222d, roughness: 0.65, metalness: 0.55 })
  );
  base.position.y = 0.12;
  g.add(base);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.085, height, 10),
    new THREE.MeshStandardMaterial({ color: 0x262d3b, roughness: 0.6, metalness: 0.55 })
  );
  pole.position.y = height / 2;
  pole.castShadow = true;
  g.add(pole);

  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 0.22, 6),
    new THREE.MeshStandardMaterial({ color: 0x1c222d, roughness: 0.55, metalness: 0.6 })
  );
  cap.position.y = height + 0.26;
  g.add(cap);

  const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffdf96 });
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.34, 6), lanternMat);
  lantern.position.y = height + 0.06;
  g.add(lantern);

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 12, 12),
    new THREE.MeshBasicMaterial({
      color: 0xffcf7a,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  halo.position.y = height + 0.06;
  g.add(halo);

  const light = new THREE.PointLight(0xffc970, intensity, 11.5);
  light.position.y = height + 0.06;
  g.add(light);

  scene.add(g);
  gardenLampBulbs.push({ light, halo, baseIntensity: intensity, phase: x * 0.7 + z * 0.4 });
}
createLampPost(-4.2, 8.2, 3.1, 1.85);
createLampPost(4.2, 8.2, 3.1, 1.85);
createLampPost(-8.6, -2.4, 2.75, 1.35);
createLampPost(8.6, -2.4, 2.75, 1.35);

// =========================================================================
// 3B. GARDEN PERIMETER FENCE, POST LIGHTS & SIDE LINEAR LIGHTS
// =========================================================================
const gardenGroup = new THREE.Group();
scene.add(gardenGroup);

const fenceRadius = 12.6;
const fenceSegments = 32;
const fenceWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b2c2a, roughness: 0.85, metalness: 0.12 });
const fenceSnowMat = new THREE.MeshStandardMaterial({ color: 0xeaf2fc, roughness: 0.94 });
const linearLightMat = new THREE.MeshBasicMaterial({
  color: 0xffd284,
  transparent: true,
  opacity: 0.88,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const linearGlowMat = new THREE.MeshBasicMaterial({
  color: 0xffb85c,
  transparent: true,
  opacity: 0.22,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const postCapBulbMat = new THREE.MeshBasicMaterial({ color: 0xffe3a3 });

const gatePosts = [];
const gateHalfAngle = 0.16;

function addFencePost(angle, height = 1.38, withCapLight = false, withPointLight = false) {
  const x = Math.cos(angle) * fenceRadius;
  const z = Math.sin(angle) * fenceRadius;

  const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, height, 0.24), fenceWoodMat);
  post.position.set(x, height / 2, z);
  post.rotation.y = -angle;
  post.castShadow = true;
  post.receiveShadow = true;
  gardenGroup.add(post);

  const postSnow = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.26), fenceSnowMat);
  postSnow.position.set(x, height + 0.01, z);
  postSnow.rotation.y = -angle;
  gardenGroup.add(postSnow);

  if (withCapLight) {
    const capLight = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), postCapBulbMat);
    capLight.position.set(x, height + 0.15, z);
    gardenGroup.add(capLight);
  }
  if (withPointLight) {
    const postPoint = new THREE.PointLight(0xffc56b, 1.15, 8.0);
    postPoint.position.set(x, height + 0.28, z);
    gardenGroup.add(postPoint);
  }
  return { x, z, angle };
}

for (let i = 0; i < fenceSegments; i++) {
  const a0 = (i / fenceSegments) * Math.PI * 2;
  const a1 = ((i + 1) / fenceSegments) * Math.PI * 2;
  const midA = (a0 + a1) * 0.5;

  const gateDist = Math.abs(Math.atan2(Math.sin(midA - Math.PI / 2), Math.cos(midA - Math.PI / 2)));
  if (gateDist < gateHalfAngle) continue;

  const x0 = Math.cos(a0) * fenceRadius;
  const z0 = Math.sin(a0) * fenceRadius;
  const x1 = Math.cos(a1) * fenceRadius;
  const z1 = Math.sin(a1) * fenceRadius;

  addFencePost(a0, 1.38, i % 2 === 0, i % 8 === 0);

  // Horizontal rails & side linear strip light
  const segLen = Math.hypot(x1 - x0, z1 - z0);
  const midX = (x0 + x1) * 0.5;
  const midZ = (z0 + z1) * 0.5;
  const segAngle = Math.atan2(z1 - z0, x1 - x0);

  [0.45, 1.02].forEach((ry) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.02, 0.09, 0.09), fenceWoodMat);
    rail.position.set(midX, ry, midZ);
    rail.rotation.y = -segAngle;
    rail.castShadow = true;
    gardenGroup.add(rail);
  });

  const linearBar = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.92, 0.055, 0.055), linearLightMat);
  linearBar.position.set(midX * 0.975, 0.76, midZ * 0.975);
  linearBar.rotation.y = -segAngle;
  gardenGroup.add(linearBar);

  const linearGlow = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.95, 0.18, 0.18), linearGlowMat);
  linearGlow.position.set(midX * 0.975, 0.76, midZ * 0.975);
  linearGlow.rotation.y = -segAngle;
  gardenGroup.add(linearGlow);
}

// Cap both sides of the +Z entrance gap with taller gate pillars & lanterns
const leftGateAngle = Math.PI / 2 - gateHalfAngle;
const rightGateAngle = Math.PI / 2 + gateHalfAngle;
// Tall curved entrance arch connecting the two gate pillars
const pillarHeight = 3.6;
const archPeakHeight = 5.1;

// Rebuild the two gate pillars taller than the fence
const leftPillar = addFencePost(leftGateAngle, pillarHeight, false, true);
const rightPillar = addFencePost(rightGateAngle, pillarHeight, false, true);

const pLeft = new THREE.Vector3(leftPillar.x, pillarHeight - 0.05, leftPillar.z);
const pRight = new THREE.Vector3(rightPillar.x, pillarHeight - 0.05, rightPillar.z);

const midAngle = Math.PI / 2;
const pMid = new THREE.Vector3(
  Math.cos(midAngle) * fenceRadius,
  archPeakHeight,
  Math.sin(midAngle) * fenceRadius
);
const pCtrlL = pLeft.clone().lerp(pMid, 0.45).add(new THREE.Vector3(0, 0.95, 0));
const pCtrlR = pRight.clone().lerp(pMid, 0.45).add(new THREE.Vector3(0, 0.95, 0));

const archCurve = new THREE.CatmullRomCurve3([pLeft, pCtrlL, pMid, pCtrlR, pRight]);
const archTube = new THREE.Mesh(
  new THREE.TubeGeometry(archCurve, 36, 0.12, 10, false),
  fenceWoodMat
);
archTube.castShadow = true;
gardenGroup.add(archTube);

// Snow cap sitting above the curved arch
const snowCurve = new THREE.CatmullRomCurve3(
  archCurve.getPoints(24).map((pt) => new THREE.Vector3(pt.x, pt.y + 0.12, pt.z))
);
const archSnowTube = new THREE.Mesh(
  new THREE.TubeGeometry(snowCurve, 28, 0.075, 8, false),
  fenceSnowMat
);
gardenGroup.add(archSnowTube);

// Warm lanterns on the pillar tops and hanging from the arch crown
[pLeft, pRight].forEach((pt) => {
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), postCapBulbMat);
  bulb.position.set(pt.x, pt.y + 0.24, pt.z);
  gardenGroup.add(bulb);
});

const crownBulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), postCapBulbMat);
crownBulb.position.set(pMid.x, pMid.y - 0.34, pMid.z);
gardenGroup.add(crownBulb);

const archLight = new THREE.PointLight(0xffcf7a, 1.8, 10);
archLight.position.set(pMid.x, pMid.y - 0.5, pMid.z);
gardenGroup.add(archLight);

// Surrounding pine silhouettes with vivid, aesthetic neon light wraps
const pineMat = new THREE.MeshStandardMaterial({ color: 0x0c241f, roughness: 0.92 });
const pineSnowMat = new THREE.MeshStandardMaterial({ color: 0xdbe9fa, roughness: 0.95 });
const neonPalettes = [
  { main: 0x00f5d4, accent: 0xff4da6, glow: 0x00bbf9 }, // electric aqua + hot rose + cyan
  { main: 0xffbe0b, accent: 0xff006e, glow: 0xfb5607 }, // neon gold + magenta + tangerine
  { main: 0xb5179e, accent: 0x4cc9f0, glow: 0xf72585 }, // neon orchid + sky cyan + pink
  { main: 0x38b000, accent: 0x9ef01a, glow: 0x00f5d4 }, // aurora lime + mint neon
  { main: 0x7209b7, accent: 0x4361ee, glow: 0x4cc9f0 }  // UV violet + cobalt + ice neon
];
const outerTreeNeons = [];

for (let i = 0; i < 18; i++) {
  const angle = (i / 18) * Math.PI * 2;
  const dist = 13.8 + (i % 3) * 2.0;
  const pg = new THREE.Group();
  pg.position.set(Math.cos(angle) * dist, 0, Math.sin(angle) * dist);

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.28, 1.3, 6),
    new THREE.MeshStandardMaterial({ color: 0x352218, roughness: 0.9 })
  );
  trunk.position.y = 0.65;
  pg.add(trunk);

  const palette = neonPalettes[i % neonPalettes.length];
  const treeNeonMats = [];

  // Soft neon snow-pool ring around the base of each outer tree
  const poolMat = new THREE.MeshBasicMaterial({
    color: palette.main,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const poolRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 2.05, 24), poolMat);
  poolRing.rotation.x = -Math.PI / 2;
  poolRing.position.y = 0.05;
  pg.add(poolRing);
  treeNeonMats.push({ mat: poolMat, base: 0.18, amp: 0.06 });

  for (let tier = 0; tier < 3; tier++) {
    const coneR = 1.85 - tier * 0.36;
    const coneH = 2.35;
    const coneY = 1.85 + tier * 1.18;

    const cone = new THREE.Mesh(new THREE.ConeGeometry(coneR, coneH, 7), pineMat);
    cone.position.y = coneY;
    cone.castShadow = true;
    pg.add(cone);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(coneR * 0.68, 0.55, 7), pineSnowMat);
    cap.position.y = coneY + 0.88;
    pg.add(cap);

    // Bold spiral neon tube standing slightly proud of the foliage
    const ringColor = tier === 0 ? palette.main : tier === 1 ? palette.accent : palette.glow;
    const coilPts = [];
    const turns = 1.75;
    const samples = 32;
    for (let s = 0; s <= samples; s++) {
      const u = s / samples;
      const a = u * Math.PI * 2 * turns + i * 0.9;
      const y = coneY - 0.82 + u * 1.48;
      const r = coneR * (1.06 - u * 0.62) + 0.14;
      coilPts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    const coilCurve = new THREE.CatmullRomCurve3(coilPts);
    const coilMat = new THREE.MeshBasicMaterial({
      color: ringColor,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const coilMesh = new THREE.Mesh(
      new THREE.TubeGeometry(coilCurve, 36, 0.032, 8, false),
      coilMat
    );
    pg.add(coilMesh);
    treeNeonMats.push({ mat: coilMat, base: 0.72, amp: 0.08 });

    // Soft outer neon halo tube for aesthetic bloom feel
    const glowMat = new THREE.MeshBasicMaterial({
      color: palette.glow,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const glowMesh = new THREE.Mesh(
      new THREE.TubeGeometry(coilCurve, 28, 0.065, 6, false),
      glowMat
    );
    pg.add(glowMesh);
    treeNeonMats.push({ mat: glowMat, base: 0.18, amp: 0.06 });

    // Vibrant neon ornament beads along each tier rim
    const beadCount = 8;
    for (let b = 0; b < beadCount; b++) {
      const ba = (b / beadCount) * Math.PI * 2 + tier * 0.55;
      const br = coneR * 1.04 + 0.12;
      const beadColor = b % 3 === 0 ? palette.main : b % 3 === 1 ? palette.accent : palette.glow;
      const beadMat = new THREE.MeshBasicMaterial({
        color: beadColor,
        transparent: true,
        opacity: 1.0,
        blending: THREE.AdditiveBlending
      });
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), beadMat);
      bead.position.set(Math.cos(ba) * br, coneY - 0.55 + (b % 2) * 0.18, Math.sin(ba) * br);
      pg.add(bead);
      treeNeonMats.push({ mat: beadMat, base: 0.95, amp: 0.05 });
    }
  }

  // Bright neon star topper + halo ring
  const topStarMat = new THREE.MeshBasicMaterial({
    color: palette.accent,
    transparent: true,
    opacity: 1.0,
    blending: THREE.AdditiveBlending
  });
  const topStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), topStarMat);
  topStar.position.y = 5.75;
  pg.add(topStar);
  treeNeonMats.push({ mat: topStarMat, base: 0.95, amp: 0.05 });

  const starRingMat = new THREE.MeshBasicMaterial({
    color: palette.main,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const starRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.62, 20), starRingMat);
  starRing.position.y = 5.75;
  pg.add(starRing);
  treeNeonMats.push({ mat: starRingMat, base: 0.6, amp: 0.25 });

  scene.add(pg);
  outerTreeNeons.push({ mats: treeNeonMats, topStar, starRing, phase: i * 0.52 });
}

// =========================================================================
// 4. REALISTIC CHRISTMAS TREE, SPARKLE VORTEX & TRANSITION RINGS
// =========================================================================
const treeGroup = new THREE.Group();
treeGroup.position.set(0, 0, 0);
scene.add(treeGroup);

const treeLight = new THREE.PointLight(0xffd27a, 2.8, 16);
treeLight.position.set(0, 4.5, 0);
treeGroup.add(treeLight);

// Tree skirt
const skirt = new THREE.Mesh(
  new THREE.CylinderGeometry(2.1, 2.35, 0.08, 32),
  new THREE.MeshStandardMaterial({ color: 0x8f1d38, roughness: 0.85 })
);
skirt.position.y = 0.04;
skirt.receiveShadow = true;
treeGroup.add(skirt);

const skirtTrim = new THREE.Mesh(
  new THREE.TorusGeometry(2.22, 0.06, 10, 36),
  new THREE.MeshStandardMaterial({ color: 0xf5c97b, metalness: 0.6, roughness: 0.35 })
);
skirtTrim.rotation.x = Math.PI / 2;
skirtTrim.position.y = 0.06;
treeGroup.add(skirtTrim);

// Trunk
const trunk = new THREE.Mesh(
  new THREE.CylinderGeometry(0.32, 0.48, 1.8, 12),
  new THREE.MeshStandardMaterial({ color: 0x4a2f1d, roughness: 0.92 })
);
trunk.position.y = 0.9;
trunk.castShadow = true;
treeGroup.add(trunk);

// Layered sculpted foliage tiers with snow pillows
const foliageMat = new THREE.MeshStandardMaterial({ color: 0x0f3d2e, roughness: 0.86 });
const tierCount = 6;
for (let i = 0; i < tierCount; i++) {
  const y = 1.65 + i * 0.92;
  const r = 2.65 - i * 0.36;
  const h = 1.7 - i * 0.1;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), foliageMat);
  cone.position.y = y;
  cone.rotation.y = i * 0.45;
  cone.castShadow = true;
  treeGroup.add(cone);

  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.82, h * 0.28, 14), pineSnowMat);
  snowCap.position.y = y + h * 0.38;
  snowCap.rotation.y = i * 0.45;
  treeGroup.add(snowCap);
}

// Fairy lights / ornaments
const bulbs = [];
const bulbColors = [0xffd166, 0xff6b8b, 0x72efdd, 0xfff3b0, 0xc77dff];
for (let i = 0; i < 42; i++) {
  const tNorm = i / 42;
  const angle = tNorm * Math.PI * 10;
  const y = 1.15 + tNorm * 5.2;
  const r = 2.55 * (1 - tNorm * 0.82);
  const col = bulbColors[i % bulbColors.length];
  const bMat = new THREE.MeshStandardMaterial({
    color: col,
    emissive: col,
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.5
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), bMat);
  bulb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
  treeGroup.add(bulb);
  bulbs.push(bulb);
}

// Rotating double-star topper + glowing halo
const starTop = new THREE.Group();
starTop.position.set(0, 7.15, 0);
const starMat = new THREE.MeshStandardMaterial({
  color: 0xffe599,
  emissive: 0xffc857,
  emissiveIntensity: 1.8,
  metalness: 0.7,
  roughness: 0.2
});
const s1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), starMat);
const s2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), starMat);
s2.rotation.y = Math.PI / 4;
s2.rotation.z = Math.PI / 4;
starTop.add(s1, s2);
treeGroup.add(starTop);

const starHalo = new THREE.Mesh(
  new THREE.CircleGeometry(0.95, 24),
  new THREE.MeshBasicMaterial({
    color: 0xffe299,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
);
starHalo.position.set(0, 7.15, 0);
treeGroup.add(starHalo);

// Rising golden sparkle vortex
const sparkleCount = 90;
const sparklePositions = new Float32Array(sparkleCount * 3);
const sparkleMeta = [];
for (let i = 0; i < sparkleCount; i++) {
  const y = Math.random() * 7.2;
  const angle = Math.random() * Math.PI * 2;
  sparkleMeta.push({ angle, speed: 0.7 + Math.random() * 1.1, rise: 0.65 + Math.random() * 0.9 });
  sparklePositions[i * 3] = Math.cos(angle) * 2.2;
  sparklePositions[i * 3 + 1] = y;
  sparklePositions[i * 3 + 2] = Math.sin(angle) * 2.2;
}
const sparkleGeo = new THREE.BufferGeometry();
sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePositions, 3));
const sparklePoints = new THREE.Points(
  sparkleGeo,
  new THREE.PointsMaterial({
    color: 0xffe299,
    size: 0.18,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
);
treeGroup.add(sparklePoints);

// Pulsing transition rings beneath the tree
const treeAuraRings = [];
for (let i = 0; i < 2; i++) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(2.15, 2.32, 48),
    new THREE.MeshBasicMaterial({
      color: 0xf5c97b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  treeGroup.add(ring);
  treeAuraRings.push({ mesh: ring, phase: i * Math.PI });
}

// =========================================================================
// 5. 4 GIFT CHECKPOINTS & GLOWING HEART SHRINE
// =========================================================================
const labelsLayer = document.getElementById('labels-layer');
const cpCoords = [
  { id: 0, x: -6.0, z: 2.2, color: 0xe04868 },
  { id: 1, x: -4.8, z: -4.6, color: 0x4ea8de },
  { id: 2, x: 4.8, z: -4.6, color: 0xc77dff },
  { id: 3, x: 6.0, z: 2.2, color: 0xffb703 }
];
const checkpoints = cpCoords.map((c) => {
  const g = new THREE.Group();
  g.position.set(c.x, 0, c.z);

  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.85, 0.95),
    new THREE.MeshStandardMaterial({ color: c.color, roughness: 0.45, metalness: 0.1 })
  );
  box.position.y = 0.85;
  box.castShadow = true;
  const ribbonA = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.88, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xfff3d1, roughness: 0.35, metalness: 0.35 })
  );
  const ribbonB = ribbonA.clone();
  ribbonB.rotation.y = Math.PI / 2;
  box.add(ribbonA, ribbonB);
  g.add(box);

  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff3b0 })
  );
  orb.position.y = 1.95;
  g.add(orb);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.15, 28),
    new THREE.MeshBasicMaterial({
      color: 0xffd166,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  g.add(ring);

  scene.add(g);

  const labelEl = document.createElement('div');
  labelEl.className = 'node-tag glass-panel rounded-full px-3 py-1 text-[11px] font-semibold text-amber-100';
  labelsLayer.appendChild(labelEl);

  const cpObj = { id: c.id, x: c.x, z: c.z, box, orb, ring, labelEl, collected: false };
  labelEl.addEventListener('click', (e) => {
    e.stopPropagation();
    tryOpenCheckpoint(cpObj);
  });
  return cpObj;
});

function refreshCheckpointLabels() {
  const nextIdx = getNextRequiredGiftIndex();
  checkpoints.forEach((cp) => {
    const note = letterData.notes[cp.id] || DEFAULT_DATA.notes[cp.id];
    const locked = !cp.collected && cp.id > nextIdx;
    cp.labelEl.textContent = `${cp.collected ? '✓ ' : locked ? '🔒 ' : ''}${note.emoji} Gift ${cp.id + 1}`;
    cp.labelEl.classList.toggle('opacity-60', locked);
  });
  const shrineLocked = nextIdx < 4;
  if (typeof shrineLabelEl !== 'undefined' && shrineLabelEl) {
    shrineLabelEl.textContent = `${shrineLocked ? '🔒 ' : ''}✉ Final Letter Shrine`;
    shrineLabelEl.classList.toggle('opacity-60', shrineLocked);
  }
}

// Glowing Heart Shrine at (0, 0, 6.2)
const shrineGroup = new THREE.Group();
shrineGroup.position.set(0, 0, 6.2);
scene.add(shrineGroup);

const pedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(0.55, 0.72, 1.0, 16),
  new THREE.MeshStandardMaterial({ color: 0xe6effa, roughness: 0.5 })
);
pedestal.position.y = 0.5;
pedestal.castShadow = true;
shrineGroup.add(pedestal);

const shrineHeart = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.48, 1),
  new THREE.MeshStandardMaterial({
    color: 0xff6b8b,
    emissive: 0xff4d79,
    emissiveIntensity: 1.2,
    roughness: 0.25,
    metalness: 0.3
  })
);
shrineHeart.scale.set(1.05, 1.15, 0.65);
shrineHeart.position.y = 1.65;
shrineGroup.add(shrineHeart);

const shrineLight = new THREE.PointLight(0xff6b8b, 2.0, 10);
shrineLight.position.set(0, 2.1, 0);
shrineGroup.add(shrineLight);

const shrineLabelEl = document.createElement('div');
shrineLabelEl.className = 'node-tag glass-panel rounded-full px-3 py-1 text-[11px] font-semibold text-rose-200';
shrineLabelEl.textContent = '✉ Final Letter Shrine';
labelsLayer.appendChild(shrineLabelEl);
shrineLabelEl.addEventListener('click', (e) => {
  e.stopPropagation();
  tryOpenFinalLetter();
});
refreshCheckpointLabels();

// =========================================================================
// 6. CUTE STYLED WINTER CHARACTER (PROPORTIONED & ARTICULATED)
// =========================================================================
const player = new THREE.Group();
player.position.set(0, 0, 9.2);
scene.add(player);

const rig = new THREE.Group();
player.add(rig);

// Cozy aesthetic winter materials
const coatMat = new THREE.MeshStandardMaterial({ color: 0xb83354, roughness: 0.72, metalness: 0.05 });
const furMat = new THREE.MeshStandardMaterial({ color: 0xfff3e4, roughness: 0.92 });
const scarfMat = new THREE.MeshStandardMaterial({ color: 0xf4c97a, roughness: 0.85 });
const mittenMat = new THREE.MeshStandardMaterial({ color: 0x992642, roughness: 0.82 });
const skinMat = new THREE.MeshStandardMaterial({ color: 0xffe0c8, roughness: 0.65 });
const hairMat = new THREE.MeshStandardMaterial({ color: 0x3a241d, roughness: 0.78 });
const beanieMat = new THREE.MeshStandardMaterial({ color: 0xf7e8d4, roughness: 0.88 });
const bootMat = new THREE.MeshStandardMaterial({ color: 0x3d2a22, roughness: 0.6 });
const goldBtnMat = new THREE.MeshStandardMaterial({ color: 0xf5c97b, metalness: 0.7, roughness: 0.25 });

// Articulated Legs & Rounded Winter Boots
function createLeg(xOffset) {
  const legPivot = new THREE.Group();
  legPivot.position.set(xOffset, 0.56, 0);

  const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.078, 0.42, 12), new THREE.MeshStandardMaterial({ color: 0x263142, roughness: 0.85 }));
  thigh.position.y = -0.2;
  thigh.castShadow = true;
  legPivot.add(thigh);

  const bootCuff = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.036, 10, 16), furMat);
  bootCuff.rotation.x = Math.PI / 2;
  bootCuff.position.y = -0.39;
  legPivot.add(bootCuff);

  const boot = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), bootMat);
  boot.scale.set(0.95, 0.72, 1.35);
  boot.position.set(0, -0.47, 0.055);
  boot.castShadow = true;
  legPivot.add(boot);

  return legPivot;
}
const leftLeg = createLeg(-0.14);
const rightLeg = createLeg(0.14);
rig.add(leftLeg, rightLeg);

// Flared A-Line Winter Coat + Sherpa Trim + Gold Buttons
const coatSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 0.78, 22), coatMat);
coatSkirt.position.y = 0.92;
coatSkirt.castShadow = true;
rig.add(coatSkirt);

const coatHemTrim = new THREE.Mesh(new THREE.TorusGeometry(0.415, 0.048, 10, 28), furMat);
coatHemTrim.rotation.x = Math.PI / 2;
coatHemTrim.position.y = 0.54;
rig.add(coatHemTrim);

const coatBelt = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 10, 24), new THREE.MeshStandardMaterial({ color: 0x7d1c35, roughness: 0.6 }));
coatBelt.rotation.x = Math.PI / 2;
coatBelt.position.y = 0.98;
rig.add(coatBelt);

[1.14, 0.98, 0.82].forEach((by) => {
  const btn = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), goldBtnMat);
  btn.position.set(0, by, by > 1.05 ? 0.245 : by > 0.9 ? 0.295 : 0.34);
  rig.add(btn);
});

// Articulated Arms + Fluffy Cuffs + Mittens
function createArm(xOffset) {
  const armPivot = new THREE.Group();
  armPivot.position.set(xOffset, 1.24, 0);

  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.098, 0.44, 14), coatMat);
  sleeve.position.y = -0.2;
  sleeve.castShadow = true;
  armPivot.add(sleeve);

  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.038, 10, 16), furMat);
  cuff.rotation.x = Math.PI / 2;
  cuff.position.y = -0.4;
  armPivot.add(cuff);

  const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.092, 14, 12), mittenMat);
  mitten.scale.set(0.92, 1.12, 0.92);
  mitten.position.y = -0.48;
  mitten.castShadow = true;
  armPivot.add(mitten);

  // Tiny mitten thumb for extra charm
  const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), mittenMat);
  thumb.position.set(xOffset > 0 ? -0.068 : 0.068, -0.45, 0.04);
  armPivot.add(thumb);

  return armPivot;
}
const leftArm = createArm(-0.33);
const rightArm = createArm(0.33);
rig.add(leftArm, rightArm);

// Cozy Knit Scarf wrapped softly around neck with swaying tail
const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.095, 14, 28), scarfMat);
scarfRing.rotation.x = Math.PI / 2;
scarfRing.position.y = 1.38;
scarfRing.castShadow = true;
rig.add(scarfRing);

const scarfKnot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), scarfMat);
scarfKnot.position.set(0.14, 1.34, 0.18);
rig.add(scarfKnot);

const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.44, 0.05), scarfMat);
scarfTail.position.set(0.18, 1.14, -0.2);
scarfTail.rotation.x = 0.25;
scarfTail.castShadow = true;
rig.add(scarfTail);

// Cute Proportioned Head (slightly larger chibi/stylized ratio for charm)
const headGroup = new THREE.Group();
headGroup.position.y = 1.74;
rig.add(headGroup);

const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 26, 24), skinMat);
headMesh.scale.set(1.04, 0.96, 1.0);
headMesh.castShadow = true;
headGroup.add(headMesh);

// Soft sculpted hair framing the face + cute rounded bob in the back
const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.335, 22, 20), hairMat);
hairBack.position.set(0, 0.02, -0.06);
hairBack.scale.set(1.04, 1.0, 0.96);
hairBack.castShadow = true;
headGroup.add(hairBack);

const hairSideL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), hairMat);
hairSideL.scale.set(0.65, 1.65, 0.95);
hairSideL.position.set(-0.27, -0.06, 0.08);
hairSideL.rotation.z = 0.15;
const hairSideR = hairSideL.clone();
hairSideR.position.x = 0.27;
hairSideR.rotation.z = -0.15;
headGroup.add(hairSideL, hairSideR);

// Cute front bangs tucked under the beanie
[-0.14, 0, 0.14].forEach((bx, idx) => {
  const bang = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), hairMat);
  bang.scale.set(1.15, 0.55, 0.6);
  bang.position.set(bx, 0.19 - (idx === 1 ? 0.02 : 0), 0.255);
  bang.rotation.x = 0.35;
  headGroup.add(bang);
});

// Expressive sparkling eyes (dark iris + tiny white catchlight)
const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1b1210 });
const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
function createCuteEye(x) {
  const g = new THREE.Group();
  g.position.set(x, 0.0, 0.295);
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 12), eyeMat);
  pupil.scale.set(0.9, 1.15, 0.55);
  const glint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), glintMat);
  glint.position.set(0.016, 0.022, 0.022);
  g.add(pupil, glint);
  return g;
}
headGroup.add(createCuteEye(-0.115), createCuteEye(0.115));

// Tiny button nose & sweet subtle smile
const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), skinMat);
nose.position.set(0, -0.045, 0.315);
headGroup.add(nose);

const smile = new THREE.Mesh(
  new THREE.TorusGeometry(0.052, 0.01, 8, 16, Math.PI),
  new THREE.MeshBasicMaterial({ color: 0x9e5359 })
);
smile.rotation.z = Math.PI;
smile.position.set(0, -0.095, 0.295);
headGroup.add(smile);

// Soft rosy cheeks
const cheekMat = new THREE.MeshBasicMaterial({ color: 0xff8fa3, transparent: true, opacity: 0.52 });
const leftCheek = new THREE.Mesh(new THREE.CircleGeometry(0.062, 14), cheekMat);
leftCheek.scale.set(1.25, 0.78, 1);
leftCheek.position.set(-0.185, -0.068, 0.268);
leftCheek.rotation.y = -0.5;
const rightCheek = leftCheek.clone();
rightCheek.position.x = 0.185;
rightCheek.rotation.y = 0.5;
headGroup.add(leftCheek, rightCheek);

// Cozy Knit Beanie + Ribbed Fur Brim + Fluffy Pom-pom
const beanieCap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.54), beanieMat);
beanieCap.position.set(0, 0.08, -0.01);
beanieCap.rotation.x = -0.08;
beanieCap.castShadow = true;
headGroup.add(beanieCap);

const beanieBrim = new THREE.Mesh(new THREE.TorusGeometry(0.328, 0.062, 12, 28), furMat);
beanieBrim.rotation.x = Math.PI / 2 - 0.08;
beanieBrim.position.set(0, 0.125, -0.01);
headGroup.add(beanieBrim);

const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), furMat);
pomPom.position.set(0, 0.44, -0.05);
pomPom.castShadow = true;
headGroup.add(pomPom);

// Subtle ground shadow ring under player
const playerShadow = new THREE.Mesh(
  new THREE.CircleGeometry(0.62, 24),
  new THREE.MeshBasicMaterial({ color: 0x050b14, transparent: true, opacity: 0.36 })
);
playerShadow.rotation.x = -Math.PI / 2;
playerShadow.position.y = 0.02;
player.add(playerShadow);

// Footprint Pool in the snow
const footprints = [];
const footprintGeo = new THREE.CircleGeometry(0.14, 10);
const footprintMat = new THREE.MeshBasicMaterial({ color: 0x9ab3cf, transparent: true, opacity: 0.35 });
let lastFootPos = player.position.clone();
let stepSide = 1;

function spawnFootprint() {
  const fp = new THREE.Mesh(footprintGeo, footprintMat.clone());
  fp.rotation.x = -Math.PI / 2;
  fp.scale.set(0.75, 1.35, 1);
  fp.position.set(
    player.position.x + Math.cos(player.rotation.y) * 0.14 * stepSide,
    0.025,
    player.position.z - Math.sin(player.rotation.y) * 0.14 * stepSide
  );
  fp.rotation.z = -player.rotation.y;
  scene.add(fp);
  footprints.push(fp);
  stepSide *= -1;
  if (footprints.length > 36) {
    const old = footprints.shift();
    scene.remove(old);
  }
}

// Tap-to-move target marker
const targetMarker = new THREE.Mesh(
  new THREE.RingGeometry(0.35, 0.55, 24),
  new THREE.MeshBasicMaterial({ color: 0xffe3a8, side: THREE.DoubleSide, transparent: true, opacity: 0 })
);
targetMarker.rotation.x = -Math.PI / 2;
targetMarker.position.y = 0.05;
scene.add(targetMarker);

// =========================================================================
// 7. FALLING SNOW PARTICLES
// =========================================================================
const snowCount = 950;
const snowPositions = new Float32Array(snowCount * 3);
const snowSpeeds = new Float32Array(snowCount);
for (let i = 0; i < snowCount; i++) {
  snowPositions[i * 3] = (Math.random() - 0.5) * 46;
  snowPositions[i * 3 + 1] = Math.random() * 22;
  snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 46;
  snowSpeeds[i] = 1.2 + Math.random() * 1.8;
}
const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
const snowMat = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.22,
  transparent: true,
  opacity: 0.82
});
const snowPoints = new THREE.Points(snowGeo, snowMat);
scene.add(snowPoints);

// =========================================================================
// 7B. TWINKLING STARRY SKY, NATURAL LIGHTNING & AESTHETIC FIREWORKS
// =========================================================================
const starCount = 420;
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const r = 38 + Math.random() * 24;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.random() * Math.PI * 0.42;
  starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i * 3 + 1] = 10 + r * Math.cos(phi);
  starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 8;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const skyStarMat = new THREE.PointsMaterial({
  color: 0xfff5e4,
  size: 0.28,
  transparent: true,
  opacity: 0.85,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const skyStars = new THREE.Points(starGeo, skyStarMat);
scene.add(skyStars);

// Subtle aesthetic aurora ribbon across the night sky
const auroraGeo = new THREE.PlaneGeometry(54, 10, 32, 1);
const auroraMat = new THREE.MeshBasicMaterial({
  color: 0x6ee7b7,
  transparent: true,
  opacity: 0.08,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
auroraMesh.position.set(0, 17, -26);
auroraMesh.rotation.x = 0.22;
scene.add(auroraMesh);

// Parallax Moon & Atmospheric Floating Halo
const moonGroup = new THREE.Group();
moonGroup.position.set(14, 19, -32);
const moonDisc = new THREE.Mesh(
  new THREE.SphereGeometry(2.6, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0xfff5db })
);
moonGroup.add(moonDisc);
const moonHaloInner = new THREE.Mesh(
  new THREE.CircleGeometry(4.4, 36),
  new THREE.MeshBasicMaterial({
    color: 0xffdf9e,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
);
moonHaloInner.position.z = -0.1;
moonGroup.add(moonHaloInner);
const moonHaloOuter = new THREE.Mesh(
  new THREE.CircleGeometry(7.2, 36),
  new THREE.MeshBasicMaterial({
    color: 0xa5b4fc,
    transparent: true,
    opacity: 0.09,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
);
moonHaloOuter.position.z = -0.2;
moonGroup.add(moonHaloOuter);
scene.add(moonGroup);


// Aesthetic Fireworks System
const fireworks = [];
const fwColors = [0xff7597, 0xffd166, 0x72efdd, 0xc77dff, 0xffb3c6, 0xfff3b0];
let nextFireworkTime = 1.8;

function spawnFirework() {
  const origin = new THREE.Vector3(
    (Math.random() - 0.5) * 22,
    10.5 + Math.random() * 6.5,
    -11 - Math.random() * 11
  );
  const count = 64;
  const positions = new Float32Array(count * 3);
  const velocities = [];
  const color = fwColors[Math.floor(Math.random() * fwColors.length)];

  for (let i = 0; i < count; i++) {
    positions[i * 3] = origin.x;
    positions[i * 3 + 1] = origin.y;
    positions[i * 3 + 2] = origin.z;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 2.6 + Math.random() * 3.4;
    velocities.push(new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta) * speed,
      Math.cos(phi) * speed,
      Math.sin(phi) * Math.sin(theta) * speed
    ));
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color,
    size: 0.32,
    transparent: true,
    opacity: 1,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);
  fireworks.push({ points, geo, mat, velocities, age: 0, life: 1.9 + Math.random() * 0.7 });
  nextFireworkTime = 2.2 + Math.random() * 3.0;
}

// =========================================================================
// 7C. CUTE PUPPY COMPANION, MOVING WINTER FLOWERS, PUSHABLE PROPS & VFX
// =========================================================================
const puppy = new THREE.Group();
puppy.position.set(1.4, 0, 8.6);
scene.add(puppy);

const puppyFurMat = new THREE.MeshStandardMaterial({ color: 0xe6be8a, roughness: 0.85 });
const puppyDarkMat = new THREE.MeshStandardMaterial({ color: 0x3b261b, roughness: 0.75 });
const puppyScarfMat = new THREE.MeshStandardMaterial({ color: 0xff6b8b, roughness: 0.8 });

const puppyBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.66), puppyFurMat);
puppyBody.position.y = 0.42;
puppyBody.castShadow = true;
puppy.add(puppyBody);

const puppyScarf = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 8, 16), puppyScarfMat);
puppyScarf.rotation.x = Math.PI / 2;
puppyScarf.position.set(0, 0.56, 0.24);
puppy.add(puppyScarf);

const puppyHead = new THREE.Group();
puppyHead.position.set(0, 0.66, 0.38);
puppy.add(puppyHead);

const pFace = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.36, 0.38), puppyFurMat);
pFace.castShadow = true;
puppyHead.add(pFace);

const pSnout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.16), puppyDarkMat);
pSnout.position.set(0, -0.05, 0.22);
puppyHead.add(pSnout);

const pEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
pEyeL.position.set(-0.1, 0.06, 0.195);
const pEyeR = pEyeL.clone();
pEyeR.position.x = 0.1;
puppyHead.add(pEyeL, pEyeR);

const pEarL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.14), puppyDarkMat);
pEarL.position.set(-0.22, 0.02, 0.04);
pEarL.rotation.z = 0.22;
const pEarR = pEarL.clone();
pEarR.position.x = 0.22;
pEarR.rotation.z = -0.22;
puppyHead.add(pEarL, pEarR);

const puppyTail = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 0.34, 8), puppyFurMat);
puppyTail.position.set(0, 0.58, -0.42);
puppyTail.rotation.x = -0.7;
puppy.add(puppyTail);

const puppyLegs = [];
[[ -0.15, 0.24 ], [ 0.15, 0.24 ], [ -0.15, -0.24 ], [ 0.15, -0.24 ]].forEach(([lx, lz]) => {
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.3, 8), puppyFurMat);
  leg.position.set(lx, 0.15, lz);
  leg.castShadow = true;
  puppy.add(leg);
  puppyLegs.push(leg);
});

// Swaying glowing winter flowers around the clearing
const flowers = [];
const flowerColors = [0xff8fab, 0xffe5ec, 0x90e0ef, 0xffd166, 0xc77dff];
const flowerCoords = [
  [-3.4, 5.2], [-7.2, 0.4], [-2.8, -2.5], [2.9, -2.4],
  [7.1, 0.2], [3.6, 5.1], [-2.1, 8.2], [2.2, 8.3],
  [-8.8, 5.8], [8.6, 5.6], [-6.6, -7.2], [6.7, -7.0]
];
flowerCoords.forEach(([fx, fz], idx) => {
  const fg = new THREE.Group();
  fg.position.set(fx, 0, fz);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.035, 0.55, 6),
    new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.8 })
  );
  stem.position.y = 0.275;
  fg.add(stem);

  const petalMat = new THREE.MeshStandardMaterial({
    color: flowerColors[idx % flowerColors.length],
    emissive: flowerColors[idx % flowerColors.length],
    emissiveIntensity: 0.45,
    roughness: 0.35
  });

  const bloom = new THREE.Group();
  bloom.position.y = 0.56;
  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), petalMat);
    petal.scale.set(1.2, 0.45, 0.8);
    petal.position.set(Math.cos(a) * 0.11, 0, Math.sin(a) * 0.11);
    petal.rotation.y = -a;
    bloom.add(petal);
  }
  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffc857, emissiveIntensity: 1.1 })
  );
  bloom.add(center);
  fg.add(bloom);

  scene.add(fg);
  flowers.push({ group: fg, bloom, phase: idx * 0.75, boost: 0 });
});

// Interactive movable snow-ornament & mini-snowman props you can nudge/push
const movableProps = [];
function createMovableSnowball(x, z, radius, tint = 0xffffff) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 18, 18),
    new THREE.MeshStandardMaterial({ color: tint, roughness: 0.72, metalness: 0.05 })
  );
  mesh.position.set(x, radius, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  movableProps.push({ mesh, radius, vel: new THREE.Vector3(), spin: new THREE.Vector3() });
}
createMovableSnowball(-2.6, 4.4, 0.42, 0xf2f7ff);
createMovableSnowball(2.8, 4.2, 0.38, 0xffeef3);
createMovableSnowball(-3.2, -0.6, 0.46, 0xeaf6ff);
createMovableSnowball(3.3, -0.8, 0.4, 0xfff8e7);

// Special effect burst particles (sparkle & heart bursts on interaction / flower touch)
const burstEffects = [];
function spawnBurstEffect(worldPos, color = 0xff7597, count = 24) {
  const positions = new Float32Array(count * 3);
  const velocities = [];
  for (let i = 0; i < count; i++) {
    positions[i * 3] = worldPos.x;
    positions[i * 3 + 1] = worldPos.y;
    positions[i * 3 + 2] = worldPos.z;
    const a = Math.random() * Math.PI * 2;
    const spd = 1.6 + Math.random() * 2.8;
    velocities.push(new THREE.Vector3(
      Math.cos(a) * spd,
      1.8 + Math.random() * 3.2,
      Math.sin(a) * spd
    ));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color,
    size: 0.28,
    transparent: true,
    opacity: 1,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);
  burstEffects.push({ pts, geo, mat, velocities, age: 0, life: 1.1 });
}

// =========================================================================
// 8. INPUT: KEYBOARD, VIRTUAL JOYSTICK, ORBIT DRAG & TAP-TO-MOVE
// =========================================================================
const keys = {};
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyE' || e.code === 'Space') {
    if (activeInteractable) {
      e.preventDefault();
      triggerInteract(activeInteractable);
    }
  }
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

// Mobile D-Pad button state
const dpadState = { up: false, down: false, left: false, right: false };
document.querySelectorAll('[data-dpad]').forEach((btn) => {
  const dir = btn.dataset.dpad;
  const press = (e) => {
    e.preventDefault();
    dpadState[dir] = true;
    btn.classList.add('is-active');
  };
  const release = () => {
    dpadState[dir] = false;
    btn.classList.remove('is-active');
  };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointerleave', release);
  btn.addEventListener('pointercancel', release);
});

// Camera orbit drag + tap-to-move raycast
let isDragging = false;
let dragMoved = false;
let lastPointer = { x: 0, y: 0 };
let camYaw = 0;
let camPitch = 0.52;
let moveTarget = null;
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();

canvas.addEventListener('pointerdown', (e) => {
  isDragging = true;
  dragMoved = false;
  lastPointer = { x: e.clientX, y: e.clientY };
});

window.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  const dx = e.clientX - lastPointer.x;
  const dy = e.clientY - lastPointer.y;
  if (Math.hypot(dx, dy) > 5) dragMoved = true;
  lastPointer = { x: e.clientX, y: e.clientY };
  camYaw -= dx * 0.0075;
  camPitch = Math.max(0.22, Math.min(1.15, camPitch + dy * 0.005));
});

window.addEventListener('pointerup', (e) => {
  if (!isDragging) return;
  isDragging = false;
  if (!dragMoved && e.target === canvas) {
    const rect = canvas.getBoundingClientRect();
    pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);

    // 1. Check direct tap on gifts
    for (const cp of checkpoints) {
      if (raycaster.intersectObject(cp.box, true).length > 0 || raycaster.intersectObject(cp.orb, true).length > 0) {
        tryOpenCheckpoint(cp);
        return;
      }
    }

    // 2. Check direct tap on the glowing heart shrine
    if (raycaster.intersectObject(shrineGroup, true).length > 0) {
      tryOpenFinalLetter();
      return;
    }

    // 3. Check direct tap on the cute puppy companion
    if (raycaster.intersectObject(puppy, true).length > 0) {
      if (typeof enchantedEffects !== 'undefined') {
        enchantedEffects.triggerPuppyPlay();
      } else {
        spawnBurstEffect(new THREE.Vector3(puppy.position.x, 1.0, puppy.position.z), 0xff8fab, 18);
      }
      showToast('Woof! 🐾');
      return;
    }

    // 4. Check direct tap on glowing winter flowers
    for (const f of flowers) {
      if (raycaster.intersectObject(f.group, true).length > 0) {
        f.boost = 1.0;
        spawnBurstEffect(new THREE.Vector3(f.group.position.x, 0.75, f.group.position.z), 0xffe5ec, 16);
        return;
      }
    }

    // 5. Fallback: tap-to-move on snowy ground
    const hit = raycaster.intersectObject(ground);
    if (hit.length > 0) {
      const p = hit[0].point;
      const r = Math.hypot(p.x, p.z);
      if (r < 12.2) {
        moveTarget = new THREE.Vector3(p.x, 0, p.z);
        targetMarker.position.set(p.x, 0.05, p.z);
        targetMarker.material.opacity = 0.85;
        if (typeof enchantedEffects !== 'undefined') {
          enchantedEffects.spawnGroundRipple(p, 0xffe3a8);
        }
      }
    }
  }
});

// =========================================================================
// 9. UI MODALS, DIALOGUE & CUSTOMIZER
// =========================================================================
let activeInteractable = null;

function updateHud() {
  const count = collectedIds.size;
  document.getElementById('hud-count').textContent = `${count} / 4`;
  const hearts = document.getElementById('hud-hearts').children;
  for (let i = 0; i < hearts.length; i++) {
    hearts[i].classList.toggle('opacity-30', i >= count);
    hearts[i].classList.toggle('text-rose-400', i < count);
  }
  const nextTitle = getGiftTitle(getNextRequiredGiftIndex());
  document.getElementById('open-letter-label').textContent =
    count === 4 ? 'Read Final Letter!' : `Next: ${nextTitle}`;
}

function getNextRequiredGiftIndex() {
  for (let i = 0; i < 4; i++) {
    if (!collectedIds.has(i)) return i;
  }
  return 4; // all 4 gifts opened
}

function getGiftTitle(index) {
  if (index >= 4) return 'Final Letter Shrine';
  return `Gift ${index + 1}`;
}

function tryOpenCheckpoint(cp) {
  const requiredIdx = getNextRequiredGiftIndex();
  if (!cp.collected && cp.id !== requiredIdx) {
    const requiredTitle = getGiftTitle(requiredIdx);
    showToast(`Open ${requiredTitle} first.`);
    return;
  }
  spawnBurstEffect(new THREE.Vector3(cp.x, 1.6, cp.z), 0xffd166, 32);
  if (typeof enchantedEffects !== 'undefined') {
    enchantedEffects.spawnUnwrapBeam(new THREE.Vector3(cp.x, 0, cp.z), 0xffe299);
    enchantedEffects.spawnWishLantern(new THREE.Vector3(cp.x, 1.6, cp.z), 1);
  }
  setTimeout(() => {
    openCheckpointDialogue(cp);
  }, 420);
}

function tryOpenFinalLetter() {
  const requiredIdx = getNextRequiredGiftIndex();
  if (requiredIdx < 4) {
    const requiredTitle = getGiftTitle(requiredIdx);
    showToast(`Open ${requiredTitle} first.`);
    return;
  }
  spawnBurstEffect(new THREE.Vector3(0, 2.0, 6.2), 0xff7597, 42);
  if (typeof enchantedEffects !== 'undefined') {
    enchantedEffects.spawnUnwrapBeam(new THREE.Vector3(0, 0, 6.2), 0xff7597);
    enchantedEffects.spawnWishLantern(new THREE.Vector3(0, 2.0, 6.2), 4);
    enchantedEffects.spawnHeartFirework(new THREE.Vector3(0, 14.0, -5.0));
  }
  setTimeout(() => openFinalLetter(), 450);
}

function openCheckpointDialogue(cp) {
  const note = letterData.notes[cp.id] || DEFAULT_DATA.notes[cp.id];
  const wasNew = !cp.collected;
  cp.collected = true;
  collectedIds.add(cp.id);
  if (wasNew) audio.playChime();
  refreshCheckpointLabels();
  updateHud();

  document.getElementById('dialogue-emoji').textContent = note.emoji;
  document.getElementById('dialogue-tag').textContent = `Gift ${cp.id + 1} of 4`;
  document.getElementById('dialogue-title').textContent = note.subtitle || note.title;
  document.getElementById('dialogue-body').textContent = note.text;
  document.getElementById('dialogue-progress').textContent =
    collectedIds.size === 4
      ? 'All 4 gifts found! Visit the glowing heart shrine.'
      : `Collected ${collectedIds.size} / 4 gifts`;

  const modal = document.getElementById('dialogue-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function openFinalLetter() {
  const crush = (letterData.crushName || 'You').trim();
  const sender = (letterData.senderName || 'Secret Admirer').trim();
  const body = (letterData.finalLetter || DEFAULT_DATA.finalLetter).replace(/\{crush\}/gi, crush);

  document.getElementById('letter-heading').textContent = `Dear ${crush},`;
  document.getElementById('letter-body').textContent = body;
  document.getElementById('letter-signoff').textContent = sender;

  const banner = document.getElementById('letter-locked-banner');
  banner.classList.toggle('hidden', collectedIds.size === 4);

  const modal = document.getElementById('letter-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  audio.playChime();

  if (collectedIds.size === 4 && typeof window.__onFinalLetterOpened === 'function') {
    window.__onFinalLetterOpened();
  }
  if (typeof window.__attachLetterScrollWatcher === 'function') {
    window.__attachLetterScrollWatcher();
  }
}

function triggerInteract(item) {
  if (item.type === 'checkpoint') {
    tryOpenCheckpoint(item.cp);
  } else if (item.type === 'shrine') {
    tryOpenFinalLetter();
  }
}

function openCustomizer() {
  document.getElementById('input-crush').value = letterData.crushName;
  document.getElementById('input-sender').value = letterData.senderName;
  document.getElementById('input-final-letter').value = letterData.finalLetter;
  document.getElementById('input-lock-enabled').checked = Boolean(scheduleConfig.enabled);
  document.getElementById('input-lock-day').value = scheduleConfig.monthDay || '12-25';
  document.getElementById('input-lock-mode').value = scheduleConfig.mode || 'exact';

  const list = document.getElementById('custom-notes-list');
  list.innerHTML = '';
  letterData.notes.forEach((n, idx) => {
    const card = document.createElement('div');
    card.className = 'rounded-2xl bg-white/5 border border-amber-200/15 p-3 space-y-2';
    card.innerHTML = `
      <div class="flex gap-2">
        <input type="text" data-note-emoji="${idx}" value="${n.emoji}" class="w-12 rounded-lg bg-white/10 px-2 py-1 text-center text-sm" />
        <input type="text" data-note-title="${idx}" value="${n.title}" class="flex-1 rounded-lg bg-white/10 px-2.5 py-1 text-sm text-amber-100" />
      </div>
      <textarea rows="2" data-note-text="${idx}" class="w-full rounded-lg bg-white/10 px-2.5 py-1.5 text-xs text-amber-50">${n.text}</textarea>
    `;
    list.appendChild(card);
  });

  const modal = document.getElementById('customize-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function applyCustomizerInputs() {
  letterData.crushName = document.getElementById('input-crush').value.trim() || 'You';
  letterData.senderName = document.getElementById('input-sender').value.trim() || 'Secret Admirer';
  letterData.finalLetter = document.getElementById('input-final-letter').value.trim() || DEFAULT_DATA.finalLetter;
  scheduleConfig.enabled = document.getElementById('input-lock-enabled').checked;
  scheduleConfig.monthDay = document.getElementById('input-lock-day').value.trim() || '12-25';
  scheduleConfig.mode = document.getElementById('input-lock-mode').value || 'exact';
  letterData.schedule = { ...scheduleConfig };

  document.querySelectorAll('[data-note-title]').forEach((el) => {
    const i = Number(el.dataset.noteTitle);
    letterData.notes[i].title = el.value.trim() || DEFAULT_DATA.notes[i].title;
  });
  document.querySelectorAll('[data-note-emoji]').forEach((el) => {
    const i = Number(el.dataset.noteEmoji);
    letterData.notes[i].emoji = el.value.trim() || '🎁';
  });
  document.querySelectorAll('[data-note-text]').forEach((el) => {
    const i = Number(el.dataset.noteText);
    letterData.notes[i].text = el.value.trim() || DEFAULT_DATA.notes[i].text;
  });

  saveLetterData();
  refreshCheckpointLabels();
  document.getElementById('welcome-title').textContent = `For ${letterData.crushName}, This Christmas`;
  updateDateLockGate();
}

// Wire buttons
document.getElementById('btn-start')?.addEventListener('click', () => {
  const wm = document.getElementById('welcome-modal');
  if (wm) {
    wm.classList.add('hidden');
    wm.classList.remove('flex');
  }
  try {
    if (typeof audio !== 'undefined' && !audio.enabled) audio.toggle();
  } catch (_) {}
});
document.getElementById('btn-close-dialogue')?.addEventListener('click', () => {
  const m = document.getElementById('dialogue-modal');
  m.classList.add('hidden');
  m.classList.remove('flex');
});
document.getElementById('btn-dialogue-continue')?.addEventListener('click', () => {
  const m = document.getElementById('dialogue-modal');
  m.classList.add('hidden');
  m.classList.remove('flex');
});
document.getElementById('btn-open-letter')?.addEventListener('click', tryOpenFinalLetter);
document.getElementById('btn-close-letter')?.addEventListener('click', () => {
  const m = document.getElementById('letter-modal');
  if (!m) return;
  m.classList.add('hidden');
  m.classList.remove('flex');
  if (typeof window.__onFinalLetterClosed === 'function') {
    window.__onFinalLetterClosed();
  }
});
document.getElementById('btn-close-customize')?.addEventListener('click', () => {
  const m = document.getElementById('customize-modal');
  m.classList.add('hidden');
  m.classList.remove('flex');
});
document.getElementById('btn-save-letter')?.addEventListener('click', () => {
  applyCustomizerInputs();
  document.getElementById('customize-modal').classList.add('hidden');
  showToast('Love letter saved!');
});
document.getElementById('btn-save-copy')?.addEventListener('click', () => {
  applyCustomizerInputs();
  copyShareLink();
});
document.getElementById('btn-copy-link')?.addEventListener('click', copyShareLink);
document.getElementById('btn-reset-defaults')?.addEventListener('click', () => {
  letterData = JSON.parse(JSON.stringify(DEFAULT_DATA));
  scheduleConfig.enabled = false;
  scheduleConfig.monthDay = '12-25';
  scheduleConfig.mode = 'exact';
  letterData.schedule = { ...scheduleConfig };
  saveLetterData();
  openCustomizer();
  showToast('Reset to default Christmas letter');
});
document.getElementById('btn-interact')?.addEventListener('click', () => {
  if (activeInteractable) triggerInteract(activeInteractable);
});
document.getElementById('btn-audio')?.addEventListener('click', () => audio.toggle());
document.getElementById('btn-lock-customize')?.addEventListener('click', () => {
  openCustomizer();
});

const controlsHintEl = document.getElementById('controls-hint');
const toggleControlsBtn = document.getElementById('btn-toggle-controls');
if (toggleControlsBtn && controlsHintEl) {
  toggleControlsBtn.addEventListener('click', () => {
    const isHidden = controlsHintEl.classList.toggle('hidden');
    controlsHintEl.classList.toggle('flex', !isHidden);
    toggleControlsBtn.setAttribute('aria-expanded', String(!isHidden));
  });
}

function copyShareLink() {
  const link = buildShareableLink();
  try {
    const tmp = document.createElement('textarea');
    tmp.value = link;
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand('copy');
    document.body.removeChild(tmp);
    showToast('Shareable link copied to clipboard!');
  } catch (_) {
    showToast('Link updated in address bar!');
  }
}

// Initialize welcome heading with crush name
document.getElementById('welcome-title').textContent = `For ${letterData.crushName}, This Christmas`;
updateDateLockGate();
setInterval(updateDateLockGate, 1000);
updateHud();

// =========================================================================
// 10. ANIMATION LOOP & RESPONSIVE RESIZE
// =========================================================================
const clock = new THREE.Clock();
const projVec = new THREE.Vector3();

function projectLabel(worldPos, el) {
  projVec.copy(worldPos).project(camera);
  if (projVec.z > 1) {
    el.style.opacity = '0';
    return;
  }
  const x = (projVec.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-projVec.y * 0.5 + 0.5) * window.innerHeight;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.opacity = '0.95';
}


// =========================================================================
// MAGICAL EFFECTS (Aurora Curtains, Shooting Stars, Fireflies, Magic Rings)
// =========================================================================
const magicEffects = (() => {
  const group = new THREE.Group();
  scene.add(group);

  // 1. Shimmering Aurora Borealis Ribbon Curtains
  const auroraBands = [];
  const auroraConfigs = [
    { y: 15.5, z: -24, radius: 28, arc: Math.PI * 0.85, colorA: 0x38f2c2, colorB: 0x7b61ff, speed: 0.35, phase: 0.0 },
    { y: 18.2, z: -28, radius: 34, arc: Math.PI * 0.95, colorA: 0x5ce1e6, colorB: 0xff7eb6, speed: 0.24, phase: 2.1 },
  ];
  auroraConfigs.forEach((cfg) => {
    const segs = 64;
    const geo = new THREE.PlaneGeometry(cfg.radius * 1.9, 5.2, segs, 1);
    const basePos = geo.attributes.position.array.slice();
    const mat = new THREE.MeshBasicMaterial({
      color: cfg.colorA,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0, cfg.y, cfg.z);
    group.add(mesh);
    auroraBands.push({ mesh, mat, basePos, segs, cfg });
  });

  // 2. Shooting Stars across the winter sky
  const shootingStars = [];
  let nextShootingStar = 2.4;
  function spawnShootingStar() {
    const start = new THREE.Vector3(
      -26 + Math.random() * 20,
      16 + Math.random() * 9,
      -18 - Math.random() * 14
    );
    const dir = new THREE.Vector3(0.95 + Math.random() * 0.4, -0.35 - Math.random() * 0.25, 0.18).normalize();
    const speed = 22 + Math.random() * 10;
    const len = 4.2;
    const positions = new Float32Array([
      start.x, start.y, start.z,
      start.x - dir.x * len, start.y - dir.y * len, start.z - dir.z * len,
    ]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: Math.random() > 0.4 ? 0xfff3c4 : 0xa5f3fc,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const line = new THREE.Line(geo, mat);
    group.add(line);
    shootingStars.push({ line, geo, mat, pos: start, dir, speed, len, age: 0, life: 1.15 });
  }

  // 3. Floating Golden & Rose Magic Fireflies / Motes
  const moteCount = 160;
  const motePositions = new Float32Array(moteCount * 3);
  const moteSeeds = [];
  for (let i = 0; i < moteCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = 1.5 + Math.random() * 15;
    const x = Math.cos(angle) * rad;
    const y = 0.6 + Math.random() * 6.5;
    const z = Math.sin(angle) * rad;
    motePositions[i * 3] = x;
    motePositions[i * 3 + 1] = y;
    motePositions[i * 3 + 2] = z;
    moteSeeds.push({ baseX: x, baseY: y, baseZ: z, phase: Math.random() * Math.PI * 2, speed: 0.7 + Math.random() * 1.1 });
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xffe49e,
    size: 0.22,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  group.add(motes);

  // 4. Expanding Magic Pulse Rings (for checkpoints, final letter, and taps)
  const rings = [];
  function spawnMagicRing(worldPos, color = 0xffd166) {
    const geo = new THREE.RingGeometry(0.25, 0.42, 36);
    const mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(worldPos.x, Math.max(0.12, worldPos.y), worldPos.z);
    mesh.rotation.x = -Math.PI / 2;
    group.add(mesh);
    rings.push({ mesh, geo, mat, age: 0, life: 1.1 });
  }

  // Hook into existing bursts if present
  if (typeof spawnBurstEffect === 'function') {
    const origBurst = spawnBurstEffect;
    window.spawnBurstEffect = function(worldPos, color = 0xff7597, count = 24) {
      spawnMagicRing(worldPos, color);
      return origBurst(worldPos, color, count);
    };
  }

  function update(dt, t) {
    // Aurora wave deformation & color shimmer
    auroraBands.forEach(({ mesh, mat, basePos, segs, cfg }) => {
      const attr = mesh.geometry.attributes.position;
      const arr = attr.array;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const x = basePos[i * 3];
        const waveZ = Math.sin(u * Math.PI * 3.0 + t * cfg.speed + cfg.phase) * 2.2;
        const waveY = Math.cos(u * Math.PI * 2.0 - t * cfg.speed * 0.7 + cfg.phase) * 0.9;
        // Top & bottom vertex pairs
        const idxTop = i * 3;
        const idxBot = (segs + 1 + i) * 3;
        arr[idxTop + 1] = basePos[idxTop + 1] + waveY;
        arr[idxTop + 2] = waveZ;
        arr[idxBot + 1] = basePos[idxBot + 1] + waveY * 0.6;
        arr[idxBot + 2] = waveZ * 0.85;
      }
      attr.needsUpdate = true;
      mat.opacity = 0.10 + Math.sin(t * 0.9 + cfg.phase) * 0.05;
    });

    // Shooting stars
    nextShootingStar -= dt;
    if (nextShootingStar <= 0) {
      spawnShootingStar();
      nextShootingStar = 3.2 + Math.random() * 4.5;
    }
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.age += dt;
      if (s.age >= s.life) {
        group.remove(s.line);
        s.geo.dispose();
        s.mat.dispose();
        shootingStars.splice(i, 1);
        continue;
      }
      s.pos.addScaledVector(s.dir, s.speed * dt);
      const attr = s.geo.getAttribute('position');
      attr.setXYZ(0, s.pos.x, s.pos.y, s.pos.z);
      attr.setXYZ(1, s.pos.x - s.dir.x * s.len, s.pos.y - s.dir.y * s.len, s.pos.z - s.dir.z * s.len);
      attr.needsUpdate = true;
      s.mat.opacity = Math.max(0, (1 - s.age / s.life) * 0.95);
    }

    // Floating magic fireflies
    const mAttr = moteGeo.getAttribute('position');
    for (let i = 0; i < moteCount; i++) {
      const sd = moteSeeds[i];
      mAttr.setXYZ(
        i,
        sd.baseX + Math.sin(t * sd.speed + sd.phase) * 0.55,
        sd.baseY + Math.cos(t * sd.speed * 1.2 + sd.phase) * 0.45,
        sd.baseZ + Math.sin(t * sd.speed * 0.9 + sd.phase * 1.3) * 0.55
      );
    }
    mAttr.needsUpdate = true;
    moteMat.opacity = 0.52 + Math.sin(t * 2.4) * 0.2;

    // Expanding magic rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.age += dt;
      if (r.age >= r.life) {
        group.remove(r.mesh);
        r.geo.dispose();
        r.mat.dispose();
        rings.splice(i, 1);
        continue;
      }
      const p = r.age / r.life;
      const scale = 1 + p * 6.5;
      r.mesh.scale.set(scale, scale, 1);
      r.mat.opacity = (1 - p) * 0.85;
    }
  }

  return { update, spawnMagicRing, spawnShootingStar };
})();


// =========================================================================
// ENCHANTED INTERACTIVE EFFECTS (Wish Lanterns, Trail, Finale, Ripples, Moon)
// =========================================================================
const enchantedEffects = (() => {
  const group = new THREE.Group();
  scene.add(group);

  // State
  const wishLanterns = [];
  const trailParticles = [];
  const groundRipples = [];
  const unwrapBeams = [];
  let finaleTriggered = false;
  let trailAccum = 0;
  const puppyPlay = { active: false, timer: 0, baseSpin: 0 };

  // A. Wish Lantern Release
  function spawnWishLantern(worldPos, count = 1) {
    for (let i = 0; i < count; i++) {
      const lg = new THREE.Group();
      const bodyMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xffd166 : 0xff9ebb,
        transparent: true,
        opacity: 0.92
      });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.34, 8), bodyMat);
      lg.add(body);
      const glowMat = new THREE.MeshBasicMaterial({
        color: 0xffe49e,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), glowMat);
      lg.add(glow);

      const offsetAngle = (i / Math.max(1, count)) * Math.PI * 2;
      const spread = count > 1 ? 0.55 + Math.random() * 0.45 : 0;
      lg.position.set(
        worldPos.x + Math.cos(offsetAngle) * spread,
        Math.max(1.2, worldPos.y),
        worldPos.z + Math.sin(offsetAngle) * spread
      );
      group.add(lg);
      wishLanterns.push({
        group: lg,
        bodyMat,
        glowMat,
        velY: 1.55 + Math.random() * 0.95,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.45 + Math.random() * 0.35,
        age: 0,
        life: 9.5 + Math.random() * 3.0
      });
    }
  }

  // B. Heart-Shaped / Golden-Rose Sparkle Trail
  function spawnTrailSparkle(worldPos) {
    const color = Math.random() > 0.45 ? 0xffd166 : 0xff7597;
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.065 + Math.random() * 0.04, 0), mat);
    mesh.position.set(
      worldPos.x + (Math.random() - 0.5) * 0.45,
      0.18 + Math.random() * 0.55,
      worldPos.z + (Math.random() - 0.5) * 0.45
    );
    group.add(mesh);
    trailParticles.push({
      mesh,
      mat,
      velY: 0.45 + Math.random() * 0.55,
      age: 0,
      life: 0.95 + Math.random() * 0.45
    });
  }

  // C. Snow-Glow Ground Double-Ring Ripple (on tap-to-move)
  function spawnGroundRipple(worldPos, color = 0xffe3a8) {
    [0, 0.14].forEach((delay, idx) => {
      const geo = new THREE.RingGeometry(0.18, 0.28, 32);
      const mat = new THREE.MeshBasicMaterial({
        color: idx === 0 ? color : 0xffb3c6,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(worldPos.x, 0.05 + idx * 0.01, worldPos.z);
      group.add(mesh);
      groundRipples.push({ mesh, geo, mat, age: -delay, life: 0.95 });
    });
  }

  // D. Checkpoint Unwrap Golden Light Beam
  function spawnUnwrapBeam(worldPos, color = 0xffe299) {
    const geo = new THREE.CylinderGeometry(0.55, 0.95, 7.5, 20, 1, true);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(worldPos.x, 3.75, worldPos.z);
    group.add(mesh);
    unwrapBeams.push({ mesh, geo, mat, age: 0, life: 1.05 });
  }

  // E. Heart-Shaped Firework Burst (for the 4-gift Finale!)
  function spawnHeartFirework(origin = new THREE.Vector3(0, 13.5, -6)) {
    const count = 90;
    const positions = new Float32Array(count * 3);
    const velocities = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = origin.x;
      positions[i * 3 + 1] = origin.y;
      positions[i * 3 + 2] = origin.z;
      const a = (i / count) * Math.PI * 2;
      // Parametric heart curve
      const hx = 16 * Math.pow(Math.sin(a), 3);
      const hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
      velocities.push(new THREE.Vector3(hx * 0.28, hy * 0.28, (Math.random() - 0.5) * 0.8));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xff6b8b,
      size: 0.36,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);
    fireworks.push({ points, geo, mat, velocities, age: 0, life: 2.6 });
  }

  // F. Trigger Puppy Happy Spin/Jump
  function triggerPuppyPlay() {
    puppyPlay.active = true;
    puppyPlay.timer = 0.75;
    puppyPlay.baseSpin = puppy.rotation.y;
    spawnBurstEffect(new THREE.Vector3(puppy.position.x, 1.0, puppy.position.z), 0xff8fab, 24);
    spawnWishLantern(new THREE.Vector3(puppy.position.x, 1.1, puppy.position.z), 1);
  }

  // G. Trigger 4-Gift Grand Finale
  function triggerFinale() {
    if (finaleTriggered) return;
    finaleTriggered = true;
    showToast('All 4 gifts found! Make a wish under the heart sky ✨');
    spawnHeartFirework(new THREE.Vector3(0, 14.2, -5.5));
    spawnWishLantern(new THREE.Vector3(0, 2.2, 0), 6);
    if (typeof magicEffects !== 'undefined' && magicEffects.spawnShootingStar) {
      for (let i = 0; i < 6; i++) {
        setTimeout(() => magicEffects.spawnShootingStar(), i * 280);
      }
    }
  }

  function update(dt, t, isMoving) {
    // 1. Update Wish Lanterns
    for (let i = wishLanterns.length - 1; i >= 0; i--) {
      const l = wishLanterns[i];
      l.age += dt;
      if (l.age >= l.life) {
        group.remove(l.group);
        l.bodyMat.dispose();
        l.glowMat.dispose();
        wishLanterns.splice(i, 1);
        continue;
      }
      l.group.position.y += l.velY * dt;
      l.group.position.x += Math.sin(t * 0.9 + l.swayPhase) * l.swayAmp * dt;
      l.group.position.z += Math.cos(t * 0.7 + l.swayPhase) * l.swayAmp * 0.6 * dt;
      const fade = l.age > l.life * 0.7 ? 1 - (l.age - l.life * 0.7) / (l.life * 0.3) : 1;
      l.bodyMat.opacity = 0.92 * fade;
      l.glowMat.opacity = 0.35 * fade;
    }

    // 2. Player sparkle trail while moving
    if (isMoving) {
      trailAccum += dt;
      if (trailAccum > 0.045) {
        trailAccum = 0;
        spawnTrailSparkle(player.position);
      }
    }
    for (let i = trailParticles.length - 1; i >= 0; i--) {
      const tp = trailParticles[i];
      tp.age += dt;
      if (tp.age >= tp.life) {
        group.remove(tp.mesh);
        tp.mat.dispose();
        trailParticles.splice(i, 1);
        continue;
      }
      const p = tp.age / tp.life;
      tp.mesh.position.y += tp.velY * dt;
      tp.mesh.rotation.y += dt * 4.5;
      tp.mesh.scale.setScalar(Math.max(0.01, 1 - p));
      tp.mat.opacity = (1 - p) * 0.9;
    }

    // 3. Snow-glow ground ripples
    for (let i = groundRipples.length - 1; i >= 0; i--) {
      const r = groundRipples[i];
      r.age += dt;
      if (r.age < 0) continue;
      if (r.age >= r.life) {
        group.remove(r.mesh);
        r.geo.dispose();
        r.mat.dispose();
        groundRipples.splice(i, 1);
        continue;
      }
      const p = r.age / r.life;
      r.mesh.scale.setScalar(1 + p * 3.8);
      r.mat.opacity = (1 - p) * 0.85;
    }

    // 4. Unwrap golden light beams
    for (let i = unwrapBeams.length - 1; i >= 0; i--) {
      const b = unwrapBeams[i];
      b.age += dt;
      if (b.age >= b.life) {
        group.remove(b.mesh);
        b.geo.dispose();
        b.mat.dispose();
        unwrapBeams.splice(i, 1);
        continue;
      }
      const p = b.age / b.life;
      b.mesh.scale.set(1 + p * 0.8, 1, 1 + p * 0.8);
      b.mat.opacity = (1 - p) * 0.55;
    }

    // 5. Puppy happy spin/jump animation
    if (puppyPlay.active) {
      puppyPlay.timer -= dt;
      const p = 1 - Math.max(0, puppyPlay.timer) / 0.75;
      puppy.position.y = Math.sin(p * Math.PI) * 0.95;
      puppy.rotation.y = puppyPlay.baseSpin + p * Math.PI * 4;
      if (puppyPlay.timer <= 0) {
        puppyPlay.active = false;
        puppy.position.y = 0;
      }
    }

    // 6. Aurora color shift based on collected gifts (0 -> 4: mint/cyan -> rose-gold/violet)
    if (typeof auroraMat !== 'undefined') {
      const progress = Math.min(1, collectedIds.size / 4);
      const colStart = new THREE.Color(0x6ee7b7);
      const colEnd = new THREE.Color(0xff7eb6);
      auroraMat.color.copy(colStart).lerp(colEnd, progress);
    }

    // 7. Parallax Moon subtle drift & halo pulse
    if (typeof moonGroup !== 'undefined') {
      moonGroup.position.x = 14 - Math.sin(camYaw) * 3.8;
      moonGroup.lookAt(camera.position);
      if (typeof moonHaloInner !== 'undefined') {
        moonHaloInner.scale.setScalar(1 + Math.sin(t * 0.85) * 0.05);
      }
    }
  }

  function spawnWalkSparkle(worldPos) {
    spawnTrailSparkle(worldPos);
  }

  function spawnRipple(worldPos, color = 0xffe08a) {
    spawnGroundRipple(worldPos, color);
  }

  function triggerGrandFinale() {
    finaleTriggered = false;
    triggerFinale();
  }

  function setAuroraPreview(step) {
    if (typeof auroraMat === "undefined") return;
    const progress = Math.max(0, Math.min(1, step / 4));
    const colStart = new THREE.Color(0x6ee7b7);
    const colEnd = new THREE.Color(0xff7eb6);
    auroraMat.color.copy(colStart).lerp(colEnd, progress);
  }

  const api = {
    update,
    spawnWishLantern,
    spawnGroundRipple,
    spawnRipple,
    spawnTrailSparkle,
    spawnWalkSparkle,
    spawnUnwrapBeam,
    spawnHeartFirework,
    triggerPuppyPlay,
    triggerFinale,
    triggerGrandFinale,
    setAuroraPreview
  };
  window.enchantedEffects = api;
  window.triggerPuppySpin = triggerPuppyPlay;
  window.updateAuroraShift = setAuroraPreview;
  return api;
})();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  if (typeof magicEffects !== 'undefined') magicEffects.update(dt, t);

  // Movement vector relative to camera yaw
  let moveX = 0;
  let moveZ = 0;
  if (keys['KeyW'] || keys['ArrowUp'] || dpadState.up) moveZ -= 1;
  if (keys['KeyS'] || keys['ArrowDown'] || dpadState.down) moveZ += 1;
  if (keys['KeyA'] || keys['ArrowLeft'] || dpadState.left) moveX -= 1;
  if (keys['KeyD'] || keys['ArrowRight'] || dpadState.right) moveX += 1;

  const inputLen = Math.hypot(moveX, moveZ);
  const speed = 5.4;
  let isMoving = false;

  if (inputLen > 0.05) {
    isMoving = true;
    moveTarget = null;
    targetMarker.material.opacity = 0;
    const nx = moveX / Math.max(1, inputLen);
    const nz = moveZ / Math.max(1, inputLen);
    const sinY = Math.sin(camYaw);
    const cosY = Math.cos(camYaw);
    const worldDx = nx * cosY + nz * sinY;
    const worldDz = -nx * sinY + nz * cosY;

    player.position.x += worldDx * speed * dt;
    player.position.z += worldDz * speed * dt;
    player.rotation.y = Math.atan2(worldDx, worldDz);
  } else if (moveTarget) {
    const dx = moveTarget.x - player.position.x;
    const dz = moveTarget.z - player.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.25) {
      isMoving = true;
      player.position.x += (dx / dist) * speed * dt;
      player.position.z += (dz / dist) * speed * dt;
      player.rotation.y = Math.atan2(dx, dz);
    } else {
      moveTarget = null;
      targetMarker.material.opacity = 0;
    }
  }

  if (typeof enchantedEffects !== 'undefined') enchantedEffects.update(dt, t, isMoving);

  // Articulated walk & idle animation + footprints
  if (isMoving) {
    const swing = Math.sin(t * 11.5);
    leftLeg.rotation.x = swing * 0.55;
    rightLeg.rotation.x = -swing * 0.55;
    leftArm.rotation.x = -swing * 0.45;
    rightArm.rotation.x = swing * 0.45;
    rig.position.y = Math.abs(Math.sin(t * 11.5)) * 0.075;
    scarfTail.rotation.x = 0.55 + Math.abs(swing) * 0.25;
    if (player.position.distanceTo(lastFootPos) > 0.72) {
      spawnFootprint();
      lastFootPos.copy(player.position);
    }
  } else {
    leftLeg.rotation.x *= 0.85;
    rightLeg.rotation.x *= 0.85;
    leftArm.rotation.x *= 0.85;
    rightArm.rotation.x *= 0.85;
    rig.position.y = Math.sin(t * 2.2) * 0.02;
  }

  // Animate tree star, halo, fairy lights & sparkle vortex
  starTop.rotation.y = t * 1.1;
  starHalo.lookAt(camera.position);
  starHalo.scale.setScalar(1 + Math.sin(t * 3.0) * 0.12);
  starHalo.material.opacity = 0.32 + Math.sin(t * 3.0) * 0.15;
  treeLight.intensity = 2.8 + Math.sin(t * 3.2) * 0.55;
  bulbs.forEach((b, i) => {
    b.material.emissiveIntensity = 1.15 + Math.sin(t * 4.5 + i * 0.65) * 0.75;
  });

  // Vibrant neon pulse & rotation on all outer pine trees
  outerTreeNeons.forEach((entry) => {
    const wave = Math.sin(t * 2.6 + entry.phase);
    entry.mats.forEach((item) => {
      item.mat.opacity = Math.max(0.05, Math.min(1.0, item.base + wave * item.amp));
    });
    entry.topStar.rotation.y = t * 1.6 + entry.phase;
    entry.starRing.lookAt(camera.position);
  });

  // Nostalgic warm flicker on garden lamp posts & side linear lights
  gardenLampBulbs.forEach((lamp) => {
    const flicker = Math.sin(t * 2.3 + lamp.phase) * 0.14 + Math.sin(t * 6.7 + lamp.phase * 2) * 0.05;
    lamp.light.intensity = lamp.baseIntensity + flicker;
    lamp.halo.material.opacity = 0.14 + flicker * 0.12;
  });
  linearLightMat.opacity = 0.76 + Math.sin(t * 2.1) * 0.14;
  linearGlowMat.opacity = 0.18 + Math.sin(t * 2.1) * 0.06;

  // Rising golden sparkle vortex animation
  const spAttr = sparkleGeo.getAttribute('position');
  for (let i = 0; i < sparkleCount; i++) {
    const meta = sparkleMeta[i];
    let y = spAttr.getY(i) + meta.rise * dt;
    if (y > 7.4) y = 0.2;
    meta.angle += meta.speed * dt;
    const r = 2.95 * (1 - (y / 7.8) * 0.72) + Math.sin(t * 2 + i) * 0.18;
    spAttr.setXYZ(i, Math.cos(meta.angle) * r, y, Math.sin(meta.angle) * r);
  }
  spAttr.needsUpdate = true;

  // Pulsing lining transition rings beneath the tree
  treeAuraRings.forEach((item) => {
    const cycle = (t * 0.55 + item.phase / (Math.PI * 2)) % 1;
    const scale = 0.85 + cycle * 1.35;
    item.mesh.scale.setScalar(scale);
    item.mesh.material.opacity = (1 - cycle) * 0.42;
  });

  // Animate shrine heart
  shrineHeart.rotation.y = Math.sin(t * 1.2) * 0.45;
  shrineHeart.position.y = 1.65 + Math.sin(t * 2.2) * 0.12;
  shrineLight.intensity = collectedIds.size === 4 ? 3.5 + Math.sin(t * 5) * 0.6 : 2.0;

  // Puppy companion follows player with wagging tail & happy hop
  const followOffset = new THREE.Vector3(
    -Math.sin(player.rotation.y) * 1.65 + Math.cos(player.rotation.y) * 0.95,
    0,
    -Math.cos(player.rotation.y) * 1.65 - Math.sin(player.rotation.y) * 0.95
  );
  const dogTargetX = player.position.x + followOffset.x;
  const dogTargetZ = player.position.z + followOffset.z;
  const dogDx = dogTargetX - puppy.position.x;
  const dogDz = dogTargetZ - puppy.position.z;
  const dogDist = Math.hypot(dogDx, dogDz);
  if (dogDist > 0.35) {
    const dogSpeed = Math.min(6.2, dogDist * 3.1);
    puppy.position.x += (dogDx / dogDist) * dogSpeed * dt;
    puppy.position.z += (dogDz / dogDist) * dogSpeed * dt;
    puppy.rotation.y = Math.atan2(dogDx, dogDz);
    puppy.position.y = Math.abs(Math.sin(t * 14)) * 0.12;
    puppyLegs.forEach((leg, li) => {
      leg.rotation.x = Math.sin(t * 14 + li * Math.PI) * 0.55;
    });
  } else {
    puppy.position.y *= 0.85;
    puppyLegs.forEach((leg) => { leg.rotation.x *= 0.8; });
    const toPlayerX = player.position.x - puppy.position.x;
    const toPlayerZ = player.position.z - puppy.position.z;
    puppy.rotation.y = Math.atan2(toPlayerX, toPlayerZ);
  }
  puppyTail.rotation.z = Math.sin(t * 18) * 0.55;
  pEarL.rotation.x = Math.sin(t * 8) * 0.16;
  pEarR.rotation.x = -Math.sin(t * 8) * 0.16;

  // Swaying glowing flowers + interactive touch sparkle
  flowers.forEach((f) => {
    const sway = Math.sin(t * 2.1 + f.phase) * 0.14;
    f.group.rotation.z = sway;
    f.group.rotation.x = Math.cos(t * 1.6 + f.phase) * 0.08;
    const dPlayer = Math.hypot(player.position.x - f.group.position.x, player.position.z - f.group.position.z);
    if (dPlayer < 1.15 && f.boost <= 0.05) {
      f.boost = 1.0;
      spawnBurstEffect(new THREE.Vector3(f.group.position.x, 0.75, f.group.position.z), 0xffe5ec, 12);
    }
    f.boost = Math.max(0, f.boost - dt * 1.4);
    f.bloom.scale.setScalar(1 + f.boost * 0.35);
  });

  // Interactive movable snowballs (pushable by player & puppy)
  movableProps.forEach((prop) => {
    const dx = prop.mesh.position.x - player.position.x;
    const dz = prop.mesh.position.z - player.position.z;
    const dist = Math.hypot(dx, dz);
    const minDist = prop.radius + 0.58;
    if (dist < minDist && dist > 0.001) {
      const push = (minDist - dist) * 9.5;
      prop.vel.x += (dx / dist) * push * dt * 3.2;
      prop.vel.z += (dz / dist) * push * dt * 3.2;
      prop.spin.set(-dz * 4.5, 0, dx * 4.5);
    }
    prop.mesh.position.x += prop.vel.x * dt;
    prop.mesh.position.z += prop.vel.z * dt;
    const rBound = Math.hypot(prop.mesh.position.x, prop.mesh.position.z);
    if (rBound > 10.5) {
      prop.mesh.position.x *= 10.5 / rBound;
      prop.mesh.position.z *= 10.5 / rBound;
      if (prop.vel.length() > 1.2) {
        spawnBurstEffect(prop.mesh.position.clone(), 0xe0f2fe, 12);
      }
      prop.vel.multiplyScalar(-0.4);
    }
    prop.mesh.rotation.x += prop.spin.x * dt;
    prop.mesh.rotation.z += prop.spin.z * dt;
    prop.vel.multiplyScalar(0.92);
    prop.spin.multiplyScalar(0.9);
  });

  // Update special burst effects
  for (let i = burstEffects.length - 1; i >= 0; i--) {
    const b = burstEffects[i];
    b.age += dt;
    if (b.age >= b.life) {
      scene.remove(b.pts);
      b.geo.dispose();
      b.mat.dispose();
      burstEffects.splice(i, 1);
      continue;
    }
    const attr = b.geo.getAttribute('position');
    for (let j = 0; j < b.velocities.length; j++) {
      const v = b.velocities[j];
      v.y -= 4.2 * dt;
      attr.setXYZ(j, attr.getX(j) + v.x * dt, attr.getY(j) + v.y * dt, attr.getZ(j) + v.z * dt);
    }
    attr.needsUpdate = true;
    b.mat.opacity = Math.max(0, 1 - b.age / b.life);
  }

  // Animate checkpoints & proximity check
  activeInteractable = null;
  let nearestDist = 2.55;

  checkpoints.forEach((cp) => {
    cp.box.rotation.y = t * 0.75 + cp.id;
    cp.box.position.y = 0.85 + Math.sin(t * 2.3 + cp.id) * 0.12;
    cp.orb.position.y = 1.95 + Math.cos(t * 3.1 + cp.id) * 0.14;
    cp.ring.material.opacity = cp.collected ? 0.25 : 0.55 + Math.sin(t * 4 + cp.id) * 0.2;

    projectLabel(new THREE.Vector3(cp.x, 2.45, cp.z), cp.labelEl);

    const dist = Math.hypot(player.position.x - cp.x, player.position.z - cp.z);
    if (dist < nearestDist) {
      nearestDist = dist;
      const note = letterData.notes[cp.id] || DEFAULT_DATA.notes[cp.id];
      const isNext = cp.id === getNextRequiredGiftIndex();
      const canOpen = cp.collected || isNext;
      activeInteractable = {
        type: 'checkpoint',
        cp,
        label: canOpen ? `Open Gift ${cp.id + 1}` : `🔒 Open ${getGiftTitle(getNextRequiredGiftIndex())} First`
      };
    }
  });

  projectLabel(new THREE.Vector3(0, 2.95, 6.2), shrineLabelEl);
  const shrineDist = Math.hypot(player.position.x - 0, player.position.z - 6.2);
  if (shrineDist < 2.65) {
    const unlocked = getNextRequiredGiftIndex() === 4;
    activeInteractable = {
      type: 'shrine',
      label: unlocked ? 'Open Christmas Letter' : `🔒 Open ${getGiftTitle(getNextRequiredGiftIndex())} First`
    };
  }

  const toast = document.getElementById('interact-toast');
  if (activeInteractable) {
    document.getElementById('interact-label').textContent = activeInteractable.label;
    toast.classList.remove('hidden');
  } else {
    toast.classList.add('hidden');
  }

  // Snowfall
  const posAttr = snowGeo.getAttribute('position');
  for (let i = 0; i < snowCount; i++) {
    let y = posAttr.getY(i) - snowSpeeds[i] * dt;
    let x = posAttr.getX(i) + Math.sin(t * 0.7 + i) * 0.35 * dt;
    if (y < 0) {
      y = 20;
      x = (Math.random() - 0.5) * 46;
    }
    posAttr.setXY(i, x, y);
  }
  posAttr.needsUpdate = true;

  // Subtle aurora wave & sky star twinkle
  skyStars.rotation.y = t * 0.006;
  skyStarMat.opacity = 0.65 + Math.sin(t * 1.4) * 0.2;
  auroraMat.opacity = 0.06 + Math.sin(t * 0.6) * 0.03;
  auroraMesh.position.x = Math.sin(t * 0.25) * 2.5;

  // Aesthetic fireworks update
  nextFireworkTime -= dt;
  if (nextFireworkTime <= 0) spawnFirework();
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const fw = fireworks[i];
    fw.age += dt;
    if (fw.age >= fw.life) {
      scene.remove(fw.points);
      fw.geo.dispose();
      fw.mat.dispose();
      fireworks.splice(i, 1);
      continue;
    }
    const fAttr = fw.geo.getAttribute('position');
    for (let j = 0; j < fw.velocities.length; j++) {
      const v = fw.velocities[j];
      v.y -= 2.2 * dt; // soft gravity
      v.multiplyScalar(0.985); // air drag
      fAttr.setXYZ(
        j,
        fAttr.getX(j) + v.x * dt,
        fAttr.getY(j) + v.y * dt,
        fAttr.getZ(j) + v.z * dt
      );
    }
    fAttr.needsUpdate = true;
    fw.mat.opacity = Math.max(0, 1 - fw.age / fw.life);
  }

  // Smooth orbit camera following the player, with panoramic fireworks sky-pan
  const pan = window.__fireworksCameraPan;
  let camDist = 9.2;
  let focusX = player.position.x;
  let focusY = player.position.y + 1.35;
  let focusZ = player.position.z;

  if (pan && pan.active) {
    const elapsed = performance.now() - pan.startedAt;
    if (elapsed > pan.durationMs) {
      pan.active = false;
    } else {
      const fadeIn = Math.min(1, elapsed / 1400);
      const fadeOut = Math.min(1, (pan.durationMs - elapsed) / 2400);
      const blend = Math.min(fadeIn, fadeOut) * 0.96;

      const sweepYaw = Math.sin((elapsed / 1000) * 0.18) * 0.22;
      camYaw += (sweepYaw - camYaw) * 0.045 * blend;
      camPitch += (pan.holdPitch - camPitch) * 0.045 * blend;
      camDist = 9.2 + (pan.holdDist - 9.2) * blend;

      focusX += (0 - focusX) * 0.06 * blend;
      focusY += (pan.lookOffsetY - focusY) * 0.06 * blend;
      focusZ += ((pan.lookOffsetZ || 1.5) - focusZ) * 0.06 * blend;
    }
  }

  const targetFov = (pan && pan.active) ? 72 : 62;
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov += (targetFov - camera.fov) * 0.05;
    camera.updateProjectionMatrix();
  }
  const desiredCamX = focusX + Math.sin(camYaw) * Math.cos(camPitch) * camDist;
  const desiredCamY = Math.max(3.6, focusY + Math.sin(camPitch) * camDist + 1.6);
  const desiredCamZ = focusZ + Math.cos(camYaw) * Math.cos(camPitch) * camDist;
  camera.position.x += (desiredCamX - camera.position.x) * 0.07;
  camera.position.y += (desiredCamY - camera.position.y) * 0.07;
  camera.position.z += (desiredCamZ - camera.position.z) * 0.07;
  camera.lookAt(focusX, focusY, focusZ);

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function startSceneLoop() {
  if (window.__winterWhispersStarted) return;
  window.__winterWhispersStarted = true;
  try {
    animate();
  } catch (err) {
    console.error('Scene loop error:', err);
  }
}

if (document.readyState === 'complete' || document.readyState === 'interactive') {
  startSceneLoop();
} else {
  window.addEventListener('DOMContentLoaded', startSceneLoop);
  window.addEventListener('load', startSceneLoop);
}


// Safe UI button delegation fallback
document.addEventListener('click', (e) => {
  const target = e.target;
  if (!target || !target.closest) return;

  if (target.closest('#btn-start')) {
    const wm = document.getElementById('welcome-modal');
    if (wm) {
      wm.classList.add('hidden');
      wm.classList.remove('flex');
    }
    try {
      if (typeof audio !== 'undefined' && !audio.enabled) audio.toggle();
    } catch (_) {}
  } else if (target.closest('#btn-close-dialogue, #btn-dialogue-continue')) {
    const m = document.getElementById('dialogue-modal');
    if (m) {
      m.classList.add('hidden');
      m.classList.remove('flex');
    }
  } else if (target.closest('#btn-close-letter')) {
    const m = document.getElementById('letter-modal');
    if (m) {
      m.classList.add('hidden');
      m.classList.remove('flex');
      if (typeof window.__onFinalLetterClosed === 'function') {
        window.__onFinalLetterClosed();
      }
    }
  } else if (target.closest('#btn-close-customize')) {
    const m = document.getElementById('customize-modal');
    if (m) {
      m.classList.add('hidden');
      m.classList.remove('flex');
    }
  }
});


// === WHAT'S NEW MODAL & INTERACTIVE FEATURE PREVIEWS ===
(function initWhatsNewShowcase() {
  const modal = document.getElementById("whats-new-modal");
  const btnOpen = document.getElementById("btn-whats-new");
  const btnClose = document.getElementById("btn-close-whats-new");
  const btnDone = document.getElementById("btn-whats-new-done");
  if (!modal || !btnOpen) return;

  let auroraPreviewStep = 0;

  function openModal() {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }
  function closeModal() {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }

  btnOpen.addEventListener("click", openModal);
  if (btnClose) btnClose.addEventListener("click", closeModal);
  if (btnDone) btnDone.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  modal.querySelectorAll(".demo-fx-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const fx = btn.getAttribute("data-demo");
      const ef = window.enchantedEffects || (typeof enchantedEffects !== "undefined" ? enchantedEffects : null);
      closeModal();

      if (!ef) return;
      if (fx === "lanterns") {
        ef.spawnWishLantern(new THREE.Vector3(-2.5, 1.2, -1.5), 2);
        ef.spawnWishLantern(new THREE.Vector3(2.5, 1.4, -1.5), 2);
        ef.spawnWishLantern(new THREE.Vector3(0, 1.6, 2.0), 3);
      } else if (fx === "trail") {
        for (let i = 0; i < 18; i++) {
          const ang = (i / 18) * Math.PI * 2;
          ef.spawnWalkSparkle(new THREE.Vector3(Math.cos(ang) * 2.2, 0.25, Math.sin(ang) * 2.2));
        }
      } else if (fx === "beam") {
        ef.spawnUnwrapBeam(new THREE.Vector3(0, 0, 0), 0xffe299);
        if (typeof spawnBurstEffect === "function") {
          spawnBurstEffect(new THREE.Vector3(0, 2.4, 0), 0xffe299, 32);
        }
      } else if (fx === "finale") {
        ef.triggerGrandFinale();
      } else if (fx === "puppy") {
        if (typeof window.triggerPuppySpin === "function") {
          window.triggerPuppySpin();
        } else {
          ef.spawnWishLantern(new THREE.Vector3(1.5, 1.0, 1.5), 2);
        }
      } else if (fx === "ripple") {
        ef.spawnRipple(new THREE.Vector3(0, 0.04, 1.2), 0xffe08a);
      } else if (fx === "aurora") {
        auroraPreviewStep = (auroraPreviewStep + 1) % 5;
        if (typeof window.updateAuroraShift === "function") {
          window.updateAuroraShift(auroraPreviewStep);
        }
        if (typeof showToast === "function") {
          showToast(`Aurora preview: ${auroraPreviewStep} / 4 gifts`);
        }
      } else if (fx === "moon") {
        ef.spawnUnwrapBeam(new THREE.Vector3(0, 6, -24), 0xfff0c2);
        ef.spawnWishLantern(new THREE.Vector3(0, 4, -18), 3);
      }
    });
  });
})();


// === NATURAL GAMEPLAY MILESTONE BADGES & TOASTS ===
(function initGameplayBadges() {
  const seenBadges = new Set();
  function showBadgeToast(label, emoji = "✨") {
    if (seenBadges.has(label)) return;
    seenBadges.add(label);
    if (typeof showToast === "function") {
      showToast(`${emoji} Unlocked: ${label}`);
    }
  }

  // Wrap enchantedEffects methods if available
  const ef = window.enchantedEffects || (typeof enchantedEffects !== "undefined" ? enchantedEffects : null);
  if (ef) {
    if (typeof ef.triggerPuppyPlay === "function") {
      const origPuppy = ef.triggerPuppyPlay;
      ef.triggerPuppyPlay = function() {
        showBadgeToast("Playful Puppy Spin", "🐾");
        return origPuppy.apply(this, arguments);
      };
    }
    if (typeof ef.triggerFinale === "function") {
      const origFinale = ef.triggerFinale;
      ef.triggerFinale = function() {
        showBadgeToast("4-Gift Grand Finale", "🎆");
        return origFinale.apply(this, arguments);
      };
    }
    if (typeof ef.spawnGroundRipple === "function") {
      const origRipple = ef.spawnGroundRipple;
      ef.spawnGroundRipple = function() {
        showBadgeToast("Snow-Glow Ripples", "💫");
        return origRipple.apply(this, arguments);
      };
    }
  }
})();




// === ARCH COMPANION (ANCHORED IN ARCH + INTERACTIVE ADVICE & FINALE FIREWORKS) ===
(function initArchGuideInArch() {
  if (typeof scene === "undefined" || typeof THREE === "undefined" || typeof player === "undefined") return;

  const archAngle = Math.PI / 2;
  const archR = (typeof fenceRadius !== "undefined" ? fenceRadius : 12.6) - 0.55;
  const archX = Math.cos(archAngle) * archR;
  const archZ = Math.sin(archAngle) * archR;

  const archGuide = new THREE.Group();
  archGuide.position.set(archX, 0, archZ);
  archGuide.rotation.y = Math.PI;
  archGuide.visible = false;
  scene.add(archGuide);

  const gCoatMat = new THREE.MeshStandardMaterial({ color: 0x24467a, roughness: 0.72, metalness: 0.08 });
  const gFurMat = new THREE.MeshStandardMaterial({ color: 0xf7efe4, roughness: 0.9 });
  const gScarfMat = new THREE.MeshStandardMaterial({ color: 0xff8fab, roughness: 0.82 });
  const gSkinMat = new THREE.MeshStandardMaterial({ color: 0xffe0c8, roughness: 0.65 });
  const gHairMat = new THREE.MeshStandardMaterial({ color: 0x231b18, roughness: 0.78 });
  const gHatMat = new THREE.MeshStandardMaterial({ color: 0x1b3358, roughness: 0.85 });
  const gGoldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.75, roughness: 0.25 });

  const gRig = new THREE.Group();
  archGuide.add(gRig);

  function makeLeg(xOff) {
    const p = new THREE.Group();
    p.position.set(xOff, 0.56, 0);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.42, 10), new THREE.MeshStandardMaterial({ color: 0x1d2636, roughness: 0.85 }));
    leg.position.y = -0.2;
    p.add(leg);
    const boot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshStandardMaterial({ color: 0x3b2820, roughness: 0.65 }));
    boot.scale.set(0.95, 0.72, 1.3);
    boot.position.set(0, -0.45, 0.05);
    p.add(boot);
    return p;
  }
  const gLegL = makeLeg(-0.14);
  const gLegR = makeLeg(0.14);
  gRig.add(gLegL, gLegR);

  const gBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.76, 18), gCoatMat);
  gBody.position.y = 0.92;
  gBody.castShadow = true;
  gRig.add(gBody);

  const gScarf = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.085, 10, 22), gScarfMat);
  gScarf.rotation.x = Math.PI / 2;
  gScarf.position.y = 1.35;
  gRig.add(gScarf);

  function makeArm(xOff) {
    const p = new THREE.Group();
    p.position.set(xOff, 1.24, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.42, 12), gCoatMat);
    sleeve.position.y = -0.2;
    p.add(sleeve);
    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), gGoldMat);
    mitten.position.y = -0.45;
    p.add(mitten);
    return p;
  }
  const gArmL = makeArm(-0.31);
  const gArmR = makeArm(0.31);
  gRig.add(gArmL, gArmR);

  const gHead = new THREE.Group();
  gHead.position.y = 1.72;
  gRig.add(gHead);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 18), gSkinMat);
  face.scale.set(1.02, 0.96, 1.0);
  gHead.add(face);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.315, 18, 16), gHairMat);
  hair.position.set(0, 0.03, -0.05);
  gHead.add(hair);
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.325, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), gHatMat);
  hat.position.set(0, 0.08, -0.01);
  gHead.add(hat);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), gFurMat);
  pom.position.set(0, 0.41, -0.04);
  gHead.add(pom);

  const lanternOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.26, 0),
    new THREE.MeshBasicMaterial({ color: 0xffe299, transparent: true, opacity: 0.95 })
  );
  lanternOrb.position.set(0, 2.42, 0.25);
  gRig.add(lanternOrb);

  const archHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.65, 0.92, 36),
    new THREE.MeshBasicMaterial({
      color: 0xffd166,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  archHalo.rotation.x = -Math.PI / 2;
  archHalo.position.y = 0.05;
  archGuide.add(archHalo);

  const tagEl = document.createElement("div");
  tagEl.className = "node-tag glass-panel rounded-full px-3 py-1 text-[11px] font-semibold text-amber-100 cursor-pointer";
  tagEl.textContent = "✨ Arch Keeper";
  tagEl.style.opacity = "0";
  if (typeof labelsLayer !== "undefined" && labelsLayer) labelsLayer.appendChild(tagEl);

  const bubbleEl = document.createElement("div");
  bubbleEl.className = "fixed left-1/2 bottom-24 -translate-x-1/2 z-40 max-w-md w-[90vw] glass-panel rounded-3xl p-4 border border-amber-200/30 text-amber-50 shadow-2xl hidden";
  bubbleEl.innerHTML = `
    <div class="flex items-start justify-between gap-3">
      <div>
        <div id="arch-bubble-tag" class="text-[11px] uppercase tracking-wider text-amber-300 font-semibold">Arch Keeper • Inspiration</div>
        <div id="arch-bubble-text" class="text-sm leading-relaxed mt-1 text-amber-50"></div>
      </div>
      <button id="arch-bubble-close" class="text-amber-200/70 hover:text-white text-xs px-2 py-1 rounded-lg bg-white/10">✕</button>
    </div>
    <div class="mt-3 flex items-center justify-between gap-2">
      <button id="arch-bubble-next" class="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-amber-300/20 hover:bg-amber-300/30 border border-amber-200/40 text-amber-100 transition">
        Next Advice ✨
      </button>
      <span id="arch-bubble-idx" class="text-[11px] text-amber-200/70">1 / 4</span>
    </div>
  `;
  document.body.appendChild(bubbleEl);

  const lines = [
    { tag: "Arch Keeper • Warmth", text: "Every quiet winter step you took to gather all four gifts mattered. You don't have to rush; let the warmth catch up to you." },
    { tag: "Arch Keeper • Advice", text: "When things feel heavy or uncertain, hold onto the small moments that still make you smile. Growth rarely looks loud at first." },
    { tag: "Arch Keeper • Inspiration", text: "You've already made it through every season that tried to test you. Step forward with curiosity; something good is waiting." },
    { tag: "Arch Keeper • Blessing", text: "May your next chapter be gentle, steady, and full of people who celebrate your light. Watch the sky; your wish is taking flight." }
  ];
  let lineIdx = 0;
  const KEEPER_WAIT_MS = 3 * 60 * 1000; // ~7 minutes after reading the final letter
  let unlocked = false;
  let exciteTimer = 0;
  let autoGreeted = false;
  let adviceCompletedOnce = false;
  let finaleBurstTimers = [];
  let letterOpenedAt = 0;
  let letterFinishedAt = 0;
  let keeperWaitTimer = null;
  let keeperReminderTimer = null;
  let keeperNotified = false;

  function scheduleKeeperAfterLetter() {
    if (unlocked || keeperWaitTimer) return;
    const baseTime = letterFinishedAt || letterOpenedAt || Date.now();
    const elapsed = Date.now() - baseTime;
    const remaining = Math.max(0, KEEPER_WAIT_MS - elapsed);

    keeperWaitTimer = setTimeout(() => {
      keeperWaitTimer = null;
      unlockInArch();
    }, remaining);
  }

  let letterScrollBound = false;
  let keeperCtaEl = null;
  let reachedLetterEnd = false;

  function ensureLetterKeeperCta() {
    const modal = document.getElementById("letter-modal");
    if (!modal) return null;
    if (!keeperCtaEl) {
      keeperCtaEl = document.createElement("div");
      keeperCtaEl.id = "letter-keeper-cta";
      keeperCtaEl.className = "mt-4 rounded-2xl border border-amber-300/40 bg-amber-300/10 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hidden";
      keeperCtaEl.innerHTML = `
        <div class="text-xs text-amber-100 leading-relaxed">
          <div class="font-semibold text-amber-200">✨ The Arch Keeper is waiting at the entrance</div>
          <div class="text-amber-100/80">You reached the end of the letter. Approach the Keeper and finish the advice until the end!</div>
        </div>
        <button id="btn-approach-keeper" type="button" class="shrink-0 px-4 py-2 rounded-xl text-xs font-semibold bg-amber-300/25 hover:bg-amber-300/35 border border-amber-200/50 text-amber-100 transition">
          Approach Arch Keeper ✨
        </button>
      `;
      const letterBody = document.getElementById("letter-body");
      const scrollHost = letterBody ? (letterBody.closest(".overflow-y-auto") || letterBody.parentElement) : modal;
      if (scrollHost) scrollHost.appendChild(keeperCtaEl);

      keeperCtaEl.querySelector("#btn-approach-keeper")?.addEventListener("click", () => {
        const m = document.getElementById("letter-modal");
        if (m) {
          m.classList.add("hidden");
          m.classList.remove("flex");
        }
        unlockInArch();
        if (typeof moveTarget !== "undefined" && typeof THREE !== "undefined") {
          moveTarget = new THREE.Vector3(archX * 0.86, 0, archZ * 0.86);
        }
        if (typeof showToast === "function") {
          showToast("✨ Heading to the Arch Keeper; finish the advice until the end!");
        }
      });
    }
    return keeperCtaEl;
  }

  function handleLetterScrollEnd() {
    if (reachedLetterEnd) return;
    if (typeof collectedIds === "undefined" || collectedIds.size < 4) return;
    reachedLetterEnd = true;
    letterFinishedAt = Date.now();
    if (keeperWaitTimer) {
      clearTimeout(keeperWaitTimer);
      keeperWaitTimer = null;
    }
    const cta = ensureLetterKeeperCta();
    if (cta) cta.classList.remove("hidden");
    unlockInArch();
  }

  window.__attachLetterScrollWatcher = function() {
    const modal = document.getElementById("letter-modal");
    if (!modal) return;
    const letterBody = document.getElementById("letter-body");
    const candidates = [
      letterBody ? letterBody.closest(".overflow-y-auto") : null,
      modal.querySelector(".overflow-y-auto"),
      modal.firstElementChild,
      modal
    ].filter(Boolean);

    const scroller = candidates.find((el) => el.scrollHeight > el.clientHeight + 8) || candidates[0];
    ensureLetterKeeperCta();

    const checkEnd = () => {
      if (!scroller) return;
      const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 18;
      if (atBottom) handleLetterScrollEnd();
    };

    if (scroller && !letterScrollBound) {
      letterScrollBound = true;
      scroller.addEventListener("scroll", checkEnd, { passive: true });
    }
    // If the letter doesn't need scrolling (short text), check after layout
    requestAnimationFrame(() => {
      if (scroller && scroller.scrollHeight <= scroller.clientHeight + 16) {
        handleLetterScrollEnd();
      }
    });
  };

  window.__onFinalLetterOpened = function() {
    if (!letterOpenedAt) letterOpenedAt = Date.now();
  };

  window.__onFinalLetterClosed = function() {
    if (unlocked || keeperNotified || reachedLetterEnd) return;
    if (typeof collectedIds !== "undefined" && collectedIds.size >= 4) {
      letterFinishedAt = Date.now();
      scheduleKeeperAfterLetter();
      if (typeof showToast === "function") {
        showToast("💌 Take your time; the Arch Keeper will call you in ~3 minutes after you finish the letter.");
      }
    }
  };

  const realFireworkTrails = [];
  const realFireworkSparks = [];
  const realFireworkBeams = [];

  function spawnLinearSkyRay(origin, angleRad, colorHex, length = 14.5) {
    if (typeof scene === "undefined") return;
    const dir = new THREE.Vector3(Math.cos(angleRad), Math.sin(angleRad), (Math.random() - 0.5) * 0.25).normalize();
    const end = origin.clone().addScaledVector(dir, length);
    const geo = new THREE.BufferGeometry().setFromPoints([origin.clone(), end]);
    const mat = new THREE.LineBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const line = new THREE.Line(geo, mat);
    scene.add(line);
    realFireworkBeams.push({ line, geo, mat, age: 0, life: 1.05 });
  }

  function spawnRealShell(startPos, targetPos, colorHex, style = "chrysanthemum") {
    if (typeof scene === "undefined") return;
    const trailGeo = new THREE.BufferGeometry().setFromPoints([
      startPos.clone(),
      startPos.clone().add(new THREE.Vector3(0, 0.8, 0))
    ]);
    const trailMat = new THREE.LineBasicMaterial({
      color: 0xffe9b5,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const line = new THREE.Line(trailGeo, trailMat);
    scene.add(line);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 8),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    head.position.copy(startPos);
    scene.add(head);

    realFireworkTrails.push({
      line,
      trailGeo,
      trailMat,
      head,
      pos: startPos.clone(),
      target: targetPos.clone(),
      colorHex,
      style,
      age: 0,
      duration: 1.05 + Math.random() * 0.25
    });
  }

  function detonateRealFirework(origin, colorHex, style = "chrysanthemum") {
    if (typeof scene === "undefined") return;

    // Linear shockwave ring & radial rays for a crisp, engaging burst
    const rayCount = style === "fan" ? 10 : 14;
    for (let r = 0; r < rayCount; r++) {
      const ang = (r / rayCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
      spawnLinearSkyRay(origin, ang, colorHex, style === "willow" ? 11.5 : 14.0);
    }

    const count = style === "willow" ? 130 : 108;
    const positions = new Float32Array(count * 3);
    const prevPositions = new Float32Array(count * 3);
    const velocities = [];
    const sparkColors = [colorHex, 0xfff3c4, 0xff8fab, 0x72efdd, 0xc77dff];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = prevPositions[i * 3] = origin.x;
      positions[i * 3 + 1] = prevPositions[i * 3 + 1] = origin.y;
      positions[i * 3 + 2] = prevPositions[i * 3 + 2] = origin.z;

      const theta = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
      const phi = Math.acos(2 * ((i % 17) / 17) - 1 + (Math.random() - 0.5) * 0.12);
      const speed =
        style === "willow"
          ? 2.8 + Math.random() * 3.2
          : style === "ring"
            ? 5.8 + (Math.random() - 0.5) * 0.6
            : 3.6 + Math.random() * 5.2;

      const vx = Math.sin(phi) * Math.cos(theta) * speed;
      const vy = style === "ring" ? (Math.random() - 0.5) * 0.9 : Math.cos(phi) * speed;
      const vz = Math.sin(phi) * Math.sin(theta) * speed;
      velocities.push(new THREE.Vector3(vx, vy, vz));
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: sparkColors[Math.floor(Math.random() * sparkColors.length)],
      size: style === "willow" ? 0.34 : 0.42,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    // Linear streak lines trailing each burst spark for realistic motion
    const streakCount = 24;
    const streakVerts = new Float32Array(streakCount * 6);
    const streakGeo = new THREE.BufferGeometry();
    streakGeo.setAttribute("position", new THREE.BufferAttribute(streakVerts, 3));
    const streakMat = new THREE.LineBasicMaterial({
      color: 0xfff5d6,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const streaks = new THREE.LineSegments(streakGeo, streakMat);
    scene.add(streaks);

    realFireworkSparks.push({
      points,
      geo,
      mat,
      streaks,
      streakGeo,
      streakMat,
      velocities,
      style,
      age: 0,
      life: style === "willow" ? 3.8 : 2.95
    });
  }

  function updateRealFireworks(dt) {
    // Rising shells with linear trails
    for (let i = realFireworkTrails.length - 1; i >= 0; i--) {
      const tr = realFireworkTrails[i];
      tr.age += dt;
      const p = Math.min(1, tr.age / tr.duration);
      const ease = 1 - Math.pow(1 - p, 2.2);
      tr.pos.lerpVectors(tr.pos, tr.target, Math.min(1, dt * 5.2));
      const curX = tr.head.position.x + (tr.target.x - tr.head.position.x) * ease * 0.14;
      const curY = tr.head.position.y + (tr.target.y - tr.head.position.y) * ease * 0.14;
      const curZ = tr.head.position.z + (tr.target.z - tr.head.position.z) * ease * 0.14;
      tr.head.position.set(curX, curY, curZ);

      const tAttr = tr.trailGeo.getAttribute("position");
      tAttr.setXYZ(0, curX, Math.max(0.2, curY - 2.4), curZ);
      tAttr.setXYZ(1, curX, curY, curZ);
      tAttr.needsUpdate = true;

      if (p >= 1) {
        detonateRealFirework(tr.target, tr.colorHex, tr.style);
        scene.remove(tr.line);
        scene.remove(tr.head);
        tr.trailGeo.dispose();
        tr.trailMat.dispose();
        tr.head.geometry.dispose();
        tr.head.material.dispose();
        realFireworkTrails.splice(i, 1);
      }
    }

    // Linear rays
    for (let i = realFireworkBeams.length - 1; i >= 0; i--) {
      const b = realFireworkBeams[i];
      b.age += dt;
      if (b.age >= b.life) {
        scene.remove(b.line);
        b.geo.dispose();
        b.mat.dispose();
        realFireworkBeams.splice(i, 1);
        continue;
      }
      b.mat.opacity = Math.max(0, (1 - b.age / b.life) * 0.72);
    }

    // Burst sparks + linear streaks
    for (let i = realFireworkSparks.length - 1; i >= 0; i--) {
      const sp = realFireworkSparks[i];
      sp.age += dt;
      if (sp.age >= sp.life) {
        scene.remove(sp.points);
        scene.remove(sp.streaks);
        sp.geo.dispose();
        sp.mat.dispose();
        sp.streakGeo.dispose();
        sp.streakMat.dispose();
        realFireworkSparks.splice(i, 1);
        continue;
      }
      const attr = sp.geo.getAttribute("position");
      const sAttr = sp.streakGeo.getAttribute("position");
      const drag = sp.style === "willow" ? 0.968 : 0.978;
      const gravity = sp.style === "willow" ? 1.55 : 2.55;

      for (let j = 0; j < sp.velocities.length; j++) {
        const v = sp.velocities[j];
        v.y -= gravity * dt;
        v.multiplyScalar(drag);
        const nx = attr.getX(j) + v.x * dt;
        const ny = attr.getY(j) + v.y * dt;
        const nz = attr.getZ(j) + v.z * dt;
        attr.setXYZ(j, nx, ny, nz);

        if (j < 24) {
          const idx = j * 6;
          sAttr.array[idx] = nx;
          sAttr.array[idx + 1] = ny;
          sAttr.array[idx + 2] = nz;
          sAttr.array[idx + 3] = nx - v.x * 0.14;
          sAttr.array[idx + 4] = ny - v.y * 0.14;
          sAttr.array[idx + 5] = nz - v.z * 0.14;
        }
      }
      attr.needsUpdate = true;
      sAttr.needsUpdate = true;

      const fade = 1 - sp.age / sp.life;
      const shimmer = 0.78 + Math.sin(sp.age * 24) * 0.22;
      sp.mat.opacity = Math.max(0, fade * shimmer);
      sp.streakMat.opacity = Math.max(0, fade * 0.8);
    }
  }

  let realFireworkLoopId = null;
  function startRealFireworkUpdater() {
    if (realFireworkLoopId) return;
    let last = performance.now();
    const step = () => {
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      updateRealFireworks(dt);
      realFireworkLoopId = requestAnimationFrame(step);
    };
    realFireworkLoopId = requestAnimationFrame(step);
  }

  function spawnColorBurst(origin, colorHex, count = 90) {
    detonateRealFirework(origin, colorHex, "chrysanthemum");
  }

  function launchAdviceFinaleFireworks() {
    finaleBurstTimers.forEach((id) => clearTimeout(id));
    finaleBurstTimers = [];
    startRealFireworkUpdater();

    const ef = window.enchantedEffects || (typeof enchantedEffects !== "undefined" ? enchantedEffects : null);
    const palette = [0xffd166, 0xff7597, 0x72efdd, 0xc77dff, 0xfff3b0, 0x60a5fa];

    // Extended, natural ~28-second multi-act fireworks choreography with linear volleys & bursts
    const script = [
      // Act 1: Linear Fan Volley
      { delay: 0, x: -11, y: 13.5, z: -10, color: palette[0], style: "fan" },
      { delay: 550, x: -5.5, y: 15.2, z: -11, color: palette[2], style: "fan" },
      { delay: 1100, x: 0, y: 16.5, z: -10, color: palette[1], style: "heart" },
      { delay: 1650, x: 5.5, y: 15.2, z: -11, color: palette[3], style: "fan" },
      { delay: 2200, x: 11, y: 13.5, z: -10, color: palette[4], style: "fan" },

      // Act 2: Golden Willow Cascade
      { delay: 3400, x: -7.5, y: 15.0, z: -12, color: palette[0], style: "willow" },
      { delay: 4300, x: 7.5, y: 15.0, z: -12, color: palette[4], style: "willow" },
      { delay: 5400, x: 0, y: 16.8, z: -13, color: palette[2], style: "ring" },

      // Act 3: Sweeping Cross-Sky Linear Salvo
      { delay: 7200, x: -12.5, y: 14.0, z: -9, color: palette[5], style: "chrysanthemum" },
      { delay: 7900, x: -6.2, y: 15.8, z: -12, color: palette[1], style: "chrysanthemum" },
      { delay: 8600, x: 0, y: 17.4, z: -11, color: palette[0], style: "heart" },
      { delay: 9300, x: 6.2, y: 15.8, z: -12, color: palette[3], style: "chrysanthemum" },
      { delay: 10000, x: 12.5, y: 14.0, z: -9, color: palette[2], style: "chrysanthemum" },

      // Act 4: Twin Rings & Lantern Lift
      { delay: 12200, x: -6.5, y: 14.6, z: -10, color: palette[3], style: "ring", lantern: true },
      { delay: 13200, x: 6.5, y: 14.6, z: -10, color: palette[1], style: "ring", lantern: true },
      { delay: 14800, x: 0, y: 16.2, z: -12, color: palette[4], style: "willow" },

      // Act 5: Grand Finale Burst Sequence
      { delay: 17600, x: -9.0, y: 15.2, z: -11, color: palette[0], style: "chrysanthemum" },
      { delay: 18250, x: 9.0, y: 15.2, z: -11, color: palette[2], style: "chrysanthemum" },
      { delay: 18900, x: -4.5, y: 16.8, z: -12, color: palette[1], style: "ring" },
      { delay: 19550, x: 4.5, y: 16.8, z: -12, color: palette[3], style: "ring" },
      { delay: 20400, x: 0, y: 17.8, z: -10, color: palette[1], style: "heart", lantern: true },
      { delay: 22400, x: -7.0, y: 14.8, z: -10, color: palette[4], style: "willow" },
      { delay: 23600, x: 7.0, y: 14.8, z: -10, color: palette[5], style: "willow" },
      { delay: 25200, x: 0, y: 16.6, z: -9.5, color: palette[0], style: "heart", lantern: true }
    ];

    script.forEach((b) => {
      const tid = setTimeout(() => {
        const target = new THREE.Vector3(b.x, b.y, b.z);
        const start = new THREE.Vector3(b.x * 0.55, 0.4, b.z * 0.55);
        if (b.style === "heart" && ef && typeof ef.spawnHeartFirework === "function") {
          ef.spawnHeartFirework(target);
          spawnLinearSkyRay(target, 0, b.color, 13);
          spawnLinearSkyRay(target, Math.PI, b.color, 13);
        } else {
          spawnRealShell(start, target, b.color, b.style);
        }
        if (b.lantern && ef && typeof ef.spawnWishLantern === "function") {
          ef.spawnWishLantern(new THREE.Vector3(archX + (Math.random() - 0.5) * 2.6, 2.2, archZ - 1.4), 2);
        }
        if (typeof audio !== "undefined" && audio && typeof audio.playChime === "function") {
          try { audio.playChime(); } catch (_) {}
        }
      }, b.delay);
      finaleBurstTimers.push(tid);
    });

    // Pan camera smoothly to a panoramic sky-view framing the tree, arch, and fireworks
    window.__fireworksCameraPan = {
      active: true,
      startedAt: performance.now(),
      durationMs: 28000,
      holdPitch: 0.18,
      holdYaw: 0.0,
      holdDist: 23.5,
      lookOffsetY: 7.6,
      lookOffsetZ: 1.5
    };

    if (typeof showToast === "function") {
      showToast("🎆 Camera panning up for a panoramic fireworks view!");
    }
  }

  function playArchEffects(color = 0xffe299) {
    exciteTimer = 2.6;
    const ef = window.enchantedEffects || (typeof enchantedEffects !== "undefined" ? enchantedEffects : null);
    if (ef) {
      if (typeof ef.spawnUnwrapBeam === "function") ef.spawnUnwrapBeam(new THREE.Vector3(archX, 0, archZ), color);
      if (typeof ef.spawnWishLantern === "function") ef.spawnWishLantern(new THREE.Vector3(archX, 2.1, archZ), 2);
    }
    if (typeof spawnBurstEffect === "function") {
      spawnBurstEffect(new THREE.Vector3(archX, 1.9, archZ), color, 32);
    }
    if (typeof audio !== "undefined" && audio && typeof audio.playChime === "function") {
      try { audio.playChime(); } catch (_) {}
    }
  }

  let keeperSideRailEl = null;
  let keeperSideHideTimer = null;

  function ensureKeeperSideRail() {
    if (keeperSideRailEl) return keeperSideRailEl;
    keeperSideRailEl = document.createElement("aside");
    keeperSideRailEl.id = "keeper-side-reminder";
    keeperSideRailEl.className = "fixed right-4 top-1/2 -translate-y-1/2 z-40 w-64 sm:w-72 glass-panel rounded-3xl p-4 border border-amber-300/35 text-amber-50 shadow-2xl hidden transition-all duration-300";
    keeperSideRailEl.innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <div class="text-[11px] uppercase tracking-wider font-semibold text-amber-300">✨ Arch Keeper Reminder</div>
        <button id="keeper-side-close" type="button" class="text-amber-200/70 hover:text-white text-xs px-1.5 py-0.5 rounded bg-white/10">✕</button>
      </div>
      <div id="keeper-side-text" class="mt-2 text-xs leading-relaxed text-amber-100/95"></div>
      <div class="mt-3 flex items-center gap-2">
        <button id="keeper-side-open" type="button" class="flex-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-300/20 hover:bg-amber-300/30 border border-amber-200/40 text-amber-100 transition">
          Open Advice
        </button>
        <button id="keeper-side-walk" type="button" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/15 text-amber-100 transition">
          Go
        </button>
      </div>
    `;
    document.body.appendChild(keeperSideRailEl);

    keeperSideRailEl.querySelector("#keeper-side-close")?.addEventListener("click", () => {
      keeperSideRailEl.classList.add("hidden");
    });
    keeperSideRailEl.querySelector("#keeper-side-open")?.addEventListener("click", () => {
      renderBubble();
    });
    keeperSideRailEl.querySelector("#keeper-side-walk")?.addEventListener("click", () => {
      const m = document.getElementById("letter-modal");
      if (m) {
        m.classList.add("hidden");
        m.classList.remove("flex");
      }
      unlockInArch();
      if (typeof moveTarget !== "undefined" && typeof THREE !== "undefined") {
        moveTarget = new THREE.Vector3(archX * 0.86, 0, archZ * 0.86);
      }
    });
    return keeperSideRailEl;
  }

  function showLongSideReminder(message, durationMs = 26000) {
    const rail = ensureKeeperSideRail();
    const textEl = rail.querySelector("#keeper-side-text");
    if (textEl) textEl.textContent = message;
    rail.classList.remove("hidden");
    if (keeperSideHideTimer) clearTimeout(keeperSideHideTimer);
    if (durationMs > 0) {
      keeperSideHideTimer = setTimeout(() => {
        if (!adviceCompletedOnce) {
          rail.classList.add("hidden");
        }
      }, durationMs);
    }
  }

  function scheduleAdviceReminder() {
    if (keeperReminderTimer) clearTimeout(keeperReminderTimer);
    if (adviceCompletedOnce) return;
    keeperReminderTimer = setTimeout(() => {
      if (adviceCompletedOnce) return;
      const step = (lineIdx % lines.length) + 1;
      showLongSideReminder(
        `Finish the Arch Keeper's advice until the end (${step}/${lines.length}) to launch the fireworks!`,
        30000
      );
    }, 12000);
  }

  function renderBubble() {
    const currentIndex = lineIdx % lines.length;
    const item = lines[currentIndex];
    const isFinalLine = currentIndex === lines.length - 1;

    document.getElementById("arch-bubble-tag").textContent = item.tag;
    document.getElementById("arch-bubble-text").textContent = item.text;
    document.getElementById("arch-bubble-idx").textContent = `${currentIndex + 1} / ${lines.length}`;
    const nextBtn = document.getElementById("arch-bubble-next");
    if (nextBtn) {
      nextBtn.textContent = isFinalLine ? "Finish & Launch Fireworks 🎆" : "Next Advice ✨";
    }
    bubbleEl.classList.remove("hidden");
    playArchEffects(currentIndex % 2 === 0 ? 0xffe299 : 0xff8fab);
    scheduleAdviceReminder();
  }

  document.getElementById("arch-bubble-close")?.addEventListener("click", () => {
    bubbleEl.classList.add("hidden");
    if (!adviceCompletedOnce) {
      const step = (lineIdx % lines.length) + 1;
      showLongSideReminder(
        `Don't forget to finish the Arch Keeper's advice until the end (${step}/${lines.length})!`,
        30000
      );
    }
    scheduleAdviceReminder();
  });

  document.getElementById("arch-bubble-next")?.addEventListener("click", () => {
    const wasFinalLine = (lineIdx % lines.length) === lines.length - 1;
    lineIdx = (lineIdx + 1) % lines.length;
    if (wasFinalLine) {
      adviceCompletedOnce = true;
      bubbleEl.classList.add("hidden");
      if (keeperSideRailEl) keeperSideRailEl.classList.add("hidden");
      launchAdviceFinaleFireworks();
      return;
    }
    renderBubble();
  });

  tagEl.addEventListener("click", (e) => {
    e.stopPropagation();
    renderBubble();
  });

  const archRay = new THREE.Raycaster();
  const archNDC = new THREE.Vector2();
  window.addEventListener("pointerup", (e) => {
    if (!archGuide.visible || e.target !== canvas) return;
    const rect = canvas.getBoundingClientRect();
    archNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    archNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    archRay.setFromCamera(archNDC, camera);
    if (archRay.intersectObject(archGuide, true).length > 0) {
      renderBubble();
    }
  });

  function unlockInArch() {
    if (unlocked) return;
    unlocked = true;
    keeperNotified = true;
    if (keeperWaitTimer) {
      clearTimeout(keeperWaitTimer);
      keeperWaitTimer = null;
    }
    archGuide.visible = true;
    playArchEffects(0xffe299);
    const cta = ensureLetterKeeperCta();
    if (cta) cta.classList.remove("hidden");
    if (typeof showToast === "function") {
      showToast("✨ Approach the Arch Keeper at the entrance; and finish the advice until the end!");
    }
    const ef = window.enchantedEffects || (typeof enchantedEffects !== "undefined" ? enchantedEffects : null);
    if (ef && typeof ef.triggerFinale === "function") {
      ef.triggerFinale();
    }
    scheduleAdviceReminder();
  }

  const prev = { t: performance.now() };
  function tickArch() {
    requestAnimationFrame(tickArch);
    const now = performance.now();
    const dt = Math.min((now - prev.t) / 1000, 0.05);
    prev.t = now;
    const t = now / 1000;

    if (!unlocked && typeof collectedIds !== "undefined" && collectedIds.size >= 4 && letterFinishedAt > 0 && !keeperWaitTimer) {
      scheduleKeeperAfterLetter();
    }

    if (!archGuide.visible) {
      tagEl.style.opacity = "0";
      return;
    }

    if (typeof projectLabel === "function") {
      projectLabel(new THREE.Vector3(archX, 2.95, archZ), tagEl);
    }

    const toPlayerX = player.position.x - archX;
    const toPlayerZ = player.position.z - archZ;
    const dist = Math.hypot(toPlayerX, toPlayerZ);
    archGuide.rotation.y = Math.atan2(toPlayerX, toPlayerZ);

    if (exciteTimer > 0) {
      exciteTimer = Math.max(0, exciteTimer - dt);
      gArmR.rotation.x = -2.35 + Math.sin(t * 11) * 0.45;
      gArmL.rotation.x = -1.2 + Math.cos(t * 9) * 0.25;
      gRig.position.y = Math.abs(Math.sin(t * 7)) * 0.14;
      archHalo.scale.setScalar(1.18 + Math.sin(t * 8) * 0.14);
    } else {
      gArmR.rotation.x = -0.55 + Math.sin(t * 2.4) * 0.12;
      gArmL.rotation.x = Math.sin(t * 2.1) * 0.08;
      gRig.position.y = Math.sin(t * 2.5) * 0.04;
      archHalo.scale.setScalar(1 + Math.sin(t * 3.0) * 0.08);
    }

    if (dist < 3.4 && !autoGreeted && !adviceCompletedOnce) {
      autoGreeted = true;
      renderBubble();
    }

    lanternOrb.rotation.y = t * 2.0;
    lanternOrb.position.y = 2.42 + Math.sin(t * 3.2) * 0.12;
  }

  tickArch();
})();
