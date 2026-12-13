/**
 * cellModels.js
 * Three.js 微觀世界 3D 幾何模型工廠
 *
 * 建立擬真且可互動、可運轉的細胞場景元素：
 * - 建築結構：磷脂雙層細胞膜（剖面半球）、離子通道閘門、細胞核（含核孔與旋轉 DNA 雙螺旋）、
 *             3 座粒線體（含內膜嵴與高速旋轉 ATP 合成酶渦輪）、粗糙/平滑內質網（含核糖體）、
 *             高基氏體（含動態出芽分泌囊泡）、溶體、微管細胞骨架高速公路
 * - 互動人物：微觀導覽員「林博士」(Dr. Lin)、雙足行走「驅動蛋白」(Kinesin Motor)
 * - 運轉物品：奈米探測無人機 (Nano-Probe)、ATP/葡萄糖/O2 分子粒子系統、
 *             場景內 3D 浮空全息生理顯示器 (CanvasTexture)
 */

import * as THREE from 'three';

function tagInteractive(obj, id) {
  obj.userData.interactiveId = id;
  obj.traverse((child) => {
    child.userData.interactiveId = id;
  });
  return obj;
}

/**
 * 1. 建立剖面細胞膜與動態離子通道閘門
 */
export function buildCellMembrane() {
  const group = new THREE.Group();
  group.name = 'membraneGroup';

  const radius = 12.2;

  // 外層半透明磷脂膜（下半球 + 側壁剖面，保留上方開口供俯瞰內部）
  const outerGeo = new THREE.SphereGeometry(radius, 56, 36, 0, Math.PI * 2, Math.PI * 0.34, Math.PI * 0.66);
  const outerMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    emissive: 0x06354d,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.05,
    transmission: 0.58,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  group.add(outerMesh);

  // 內層磷脂雙層輪廓線框（微弱生物螢光）
  const innerGeo = new THREE.SphereGeometry(radius - 0.28, 40, 26, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65);
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.09,
  });
  group.add(new THREE.Mesh(innerGeo, innerMat));

  // 剖面切緣雙層磷脂質環 (Lipid Bilayer Rim)
  const rimY = radius * Math.cos(Math.PI * 0.34);
  const rimR = radius * Math.sin(Math.PI * 0.34);
  const rimGeo = new THREE.TorusGeometry(rimR, 0.16, 14, 96);
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x0e7490,
    emissiveIntensity: 0.6,
    roughness: 0.3,
    metalness: 0.2,
  });
  const rimMesh = new THREE.Mesh(rimGeo, rimMat);
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = rimY;
  group.add(rimMesh);

  // 細胞質底部微光平台（增強深度與空間感）
  const floorGeo = new THREE.CircleGeometry(rimR * 0.98, 64);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x07202d,
    emissive: 0x041722,
    roughness: 0.85,
    metalness: 0.1,
    transparent: true,
    opacity: 0.55,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -3.8;
  group.add(floor);

  // 鑲嵌於細胞膜邊緣的 6 組電壓閘控離子通道 (Na+/K+ Ion Channels)
  const ionChannels = [];
  const channelAngles = [0.35, 1.05, 1.9, 2.8, 4.1, 5.3];

  channelAngles.forEach((angle, idx) => {
    const chGroup = new THREE.Group();
    const isNa = idx % 2 === 0;
    const chColor = isNa ? 0x38bdf8 : 0x34d399;

    const baseX = Math.cos(angle) * (rimR - 0.1);
    const baseZ = Math.sin(angle) * (rimR - 0.1);
    chGroup.position.set(baseX, rimY - 1.2, baseZ);
    chGroup.lookAt(0, rimY - 1.2, 0);

    // 4 個蛋白質次單元圍成離子孔道，會隨膜電位開合
    const subunits = [];
    const subGeo = new THREE.CapsuleGeometry(0.18, 0.85, 6, 12);
    const subMat = new THREE.MeshStandardMaterial({
      color: chColor,
      emissive: chColor,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.25,
    });

    for (let s = 0; s < 4; s++) {
      const a = (s / 4) * Math.PI * 2;
      const sub = new THREE.Mesh(subGeo, subMat);
      sub.rotation.x = Math.PI / 2;
      sub.position.set(Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0);
      sub.userData.baseAngle = a;
      chGroup.add(sub);
      subunits.push(sub);
    }

    // 離子通道發光核心
    const glowGeo = new THREE.CylinderGeometry(0.14, 0.14, 1.2, 12);
    const glowMat = new THREE.MeshBasicMaterial({
      color: isNa ? 0x7dd3fc : 0x6ee7b7,
      transparent: true,
      opacity: 0.35,
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.rotation.x = Math.PI / 2;
    chGroup.add(glow);

    tagInteractive(chGroup, 'membrane');
    group.add(chGroup);
    ionChannels.push({ group: chGroup, subunits, glow, isNa });
  });

  tagInteractive(rimMesh, 'membrane');
  return { group, outerMesh, outerMat, ionChannels };
}

/**
 * 2. 建立細胞核、核孔、核仁與旋轉 DNA 雙螺旋
 */
export function buildNucleus() {
  const group = new THREE.Group();
  group.position.set(0, 1.2, 0);

  // 半透明核膜（剖開一角以便看見內部 DNA）
  const envGeo = new THREE.SphereGeometry(3.0, 42, 32, 0, Math.PI * 1.65);
  const envMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    emissive: 0x075985,
    emissiveIntensity: 0.4,
    roughness: 0.28,
    metalness: 0.1,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
  });
  const envelope = new THREE.Mesh(envGeo, envMat);
  envelope.rotation.y = -0.6;
  group.add(envelope);

  // 核孔複合體 (Nuclear Pore Complexes)
  const poreGeo = new THREE.TorusGeometry(0.18, 0.055, 8, 16);
  const poreMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.5,
    roughness: 0.3,
  });
  for (let i = 0; i < 24; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 24);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    if (Math.sin(theta) > 0.35 && Math.cos(theta) > 0.2) continue; // 避開剖口
    const pore = new THREE.Mesh(poreGeo, poreMat);
    pore.position.setFromSphericalCoords(3.02, phi, theta);
    pore.lookAt(0, 0, 0);
    group.add(pore);
  }

  // 核仁 (Nucleolus)
  const nucleolusGeo = new THREE.SphereGeometry(0.95, 28, 24);
  const nucleolusMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.75,
    roughness: 0.35,
  });
  const nucleolus = new THREE.Mesh(nucleolusGeo, nucleolusMat);
  nucleolus.position.set(-0.6, -0.35, -0.4);
  group.add(nucleolus);

  // DNA 雙螺旋 (Double Helix)
  const dnaGroup = new THREE.Group();
  dnaGroup.position.set(0.35, 0, 0.25);
  const strandMatA = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65 });
  const strandMatB = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.65 });
  const rungMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xeab308, emissiveIntensity: 0.5 });

  const beadGeo = new THREE.SphereGeometry(0.11, 10, 10);
  const rungGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.15, 8);

  const steps = 18;
  for (let i = 0; i < steps; i++) {
    const t = (i / (steps - 1)) * Math.PI * 3.2;
    const y = (i / (steps - 1) - 0.5) * 3.4;
    const r = 0.58;

    const b1 = new THREE.Mesh(beadGeo, strandMatA);
    b1.position.set(Math.cos(t) * r, y, Math.sin(t) * r);
    dnaGroup.add(b1);

    const b2 = new THREE.Mesh(beadGeo, strandMatB);
    b2.position.set(Math.cos(t + Math.PI) * r, y, Math.sin(t + Math.PI) * r);
    dnaGroup.add(b2);

    if (i % 2 === 0) {
      const rung = new THREE.Mesh(rungGeo, rungMat);
      rung.position.set(0, y, 0);
      rung.rotation.z = Math.PI / 2;
      rung.rotation.y = -t;
      dnaGroup.add(rung);
    }
  }
  dnaGroup.rotation.z = 0.28;
  group.add(dnaGroup);

  tagInteractive(group, 'nucleus');
  return { group, dnaGroup, nucleolus };
}

/**
 * 3. 建立 3 座粒線體發電廠（含內膜嵴與旋轉 ATP 合成酶渦輪）
 */
export function buildMitochondria() {
  const configs = [
    { pos: [5.8, 0.2, 2.2], rot: [0.15, 0.5, 0.2] },
    { pos: [4.2, -1.3, 6.2], rot: [-0.2, 1.4, -0.1] },
    { pos: [-5.6, -1.2, -5.2], rot: [0.1, -0.8, 0.25] },
  ];

  const mitoList = [];
  const parentGroup = new THREE.Group();

  configs.forEach((cfg) => {
    const mGroup = new THREE.Group();
    mGroup.position.set(...cfg.pos);
    mGroup.rotation.set(...cfg.rot);

    // 外膜膠囊
    const outerGeo = new THREE.CapsuleGeometry(0.95, 2.2, 14, 24);
    const outerMat = new THREE.MeshPhysicalMaterial({
      color: 0xea580c,
      emissive: 0x9a3412,
      emissiveIntensity: 0.45,
      roughness: 0.3,
      transparent: true,
      opacity: 0.62,
    });
    const outer = new THREE.Mesh(outerGeo, outerMat);
    outer.rotation.z = Math.PI / 2;
    mGroup.add(outer);

    // 內膜嵴 (Cristae) 摺疊發光帶
    const cristaeMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.75,
      roughness: 0.35,
    });
    for (let i = -2; i <= 2; i++) {
      const cGeo = new THREE.TorusGeometry(0.62, 0.08, 8, 20, Math.PI * 1.4);
      const crista = new THREE.Mesh(cGeo, cristaeMat);
      crista.position.x = i * 0.48;
      crista.rotation.y = Math.PI / 2;
      crista.rotation.x = i % 2 === 0 ? 0.3 : -0.3;
      mGroup.add(crista);
    }

    // ATP 合成酶渦輪 (Spinning Molecular Turbines)
    const rotors = [];
    const rotorMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 0.9,
      metalness: 0.4,
      roughness: 0.2,
    });

    [-0.75, 0.75].forEach((rx) => {
      const rotor = new THREE.Group();
      rotor.position.set(rx, 0.85, 0);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.32, 10), rotorMat);
      rotor.add(hub);

      for (let b = 0; b < 6; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.09), rotorMat);
        const angle = (b / 6) * Math.PI * 2;
        blade.position.set(Math.cos(angle) * 0.18, 0.12, Math.sin(angle) * 0.18);
        blade.rotation.y = -angle;
        rotor.add(blade);
      }
      mGroup.add(rotor);
      rotors.push(rotor);
    });

    tagInteractive(mGroup, 'mitochondria');
    parentGroup.add(mGroup);
    mitoList.push({ group: mGroup, outerMat, cristaeMat, rotors });
  });

  return { group: parentGroup, mitoList };
}

/**
 * 4. 建立粗糙與平滑內質網 (ER) 與核糖體
 */
export function buildEndoplasmicReticulum() {
  const group = new THREE.Group();
  group.position.set(-4.2, 0.8, 1.8);

  const erMat = new THREE.MeshStandardMaterial({
    color: 0x0d9488,
    emissive: 0x115e59,
    emissiveIntensity: 0.45,
    roughness: 0.4,
    metalness: 0.1,
  });

  // 多層彎曲扁囊結構
  for (let i = 0; i < 5; i++) {
    const radius = 2.0 + i * 0.52;
    const arcGeo = new THREE.TorusGeometry(radius, 0.22, 12, 32, Math.PI * 0.85);
    const sheet = new THREE.Mesh(arcGeo, erMat);
    sheet.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.18 : -0.15);
    sheet.rotation.z = 1.65 + i * 0.08;
    sheet.position.y = (i - 2) * 0.48;
    group.add(sheet);
  }

  // 粗糙內質網表面核糖體 (Ribosomes)
  const riboGeo = new THREE.SphereGeometry(0.085, 8, 8);
  const riboMat = new THREE.MeshStandardMaterial({
    color: 0xfda4af,
    emissive: 0xf43f5e,
    emissiveIntensity: 0.55,
  });
  for (let i = 0; i < 42; i++) {
    const a = 1.7 + Math.random() * 2.4;
    const r = 2.0 + Math.random() * 2.2;
    const y = (Math.random() - 0.5) * 2.2;
    const ribo = new THREE.Mesh(riboGeo, riboMat);
    ribo.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    group.add(ribo);
  }

  tagInteractive(group, 'er');
  return { group };
}

/**
 * 5. 建立高基氏體與動態出芽分泌囊泡
 */
export function buildGolgiApparatus() {
  const group = new THREE.Group();
  group.position.set(-1.8, -0.4, 6.2);
  group.rotation.y = 0.4;

  const golgiMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x047857,
    emissiveIntensity: 0.48,
    roughness: 0.35,
  });

  for (let i = 0; i < 5; i++) {
    const scale = 1.0 - Math.abs(i - 2) * 0.14;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.5 * scale, 0, -0.35),
      new THREE.Vector3(-0.6 * scale, 0, 0.25),
      new THREE.Vector3(0.6 * scale, 0, 0.25),
      new THREE.Vector3(1.5 * scale, 0, -0.35),
    ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.19, 10, false);
    const cisterna = new THREE.Mesh(tubeGeo, golgiMat);
    cisterna.position.set(0, (i - 2) * 0.34, i * 0.22);
    group.add(cisterna);
  }

  // 動態遷移分泌囊泡 (Vesicles moving from Golgi toward Plasma Membrane)
  const vesicles = [];
  const vesGeo = new THREE.SphereGeometry(0.24, 14, 14);
  const vesMat = new THREE.MeshStandardMaterial({
    color: 0x6ee7b7,
    emissive: 0x10b981,
    emissiveIntensity: 0.7,
    roughness: 0.2,
  });

  for (let v = 0; v < 6; v++) {
    const ves = new THREE.Mesh(vesGeo, vesMat);
    const phase = v / 6;
    ves.userData.phase = phase;
    ves.userData.lane = (v % 3) - 1;
    group.add(ves);
    vesicles.push(ves);
  }

  tagInteractive(group, 'golgi');
  return { group, vesicles };
}

/**
 * 6. 建立溶體 (Lysosomes)
 */
export function buildLysosomes() {
  const group = new THREE.Group();
  const positions = [
    [4.2, -0.5, -4.8],
    [6.1, -1.6, -2.5],
  ];

  const list = [];
  positions.forEach((p, idx) => {
    const lGroup = new THREE.Group();
    lGroup.position.set(...p);
    const r = idx === 0 ? 1.05 : 0.78;

    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(r, 24, 20),
      new THREE.MeshPhysicalMaterial({
        color: 0xfb7185,
        emissive: 0xbe123c,
        emissiveIntensity: 0.45,
        roughness: 0.25,
        transparent: true,
        opacity: 0.72,
      })
    );
    lGroup.add(shell);

    // 內部消化酵素顆粒
    const enzMat = new THREE.MeshBasicMaterial({ color: 0xfecdd3 });
    for (let e = 0; e < 7; e++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), enzMat);
      dot.position.set(
        (Math.random() - 0.5) * r * 0.9,
        (Math.random() - 0.5) * r * 0.9,
        (Math.random() - 0.5) * r * 0.9
      );
      lGroup.add(dot);
    }

    tagInteractive(lGroup, 'lysosome');
    group.add(lGroup);
    list.push(lGroup);
  });

  return { group, list };
}

/**
 * 7. 建立細胞骨架微管高速公路 + 雙足行走驅動蛋白 (Kinesin Motor Bot)
 */
export function buildCytoskeletonAndKinesin() {
  const group = new THREE.Group();

  // 主微管軌道 (Kinesin 專用高速公路)
  const mainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-7.8, -1.2, -3.5),
    new THREE.Vector3(-4.2, -0.6, -5.2),
    new THREE.Vector3(-0.2, -0.4, -5.8),
    new THREE.Vector3(3.8, -0.8, -4.5),
    new THREE.Vector3(7.2, -1.5, -1.8),
  ]);

  const tubeMat = new THREE.MeshStandardMaterial({
    color: 0x1e40af,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.35,
    roughness: 0.4,
    metalness: 0.2,
  });
  const mainTrack = new THREE.Mesh(new THREE.TubeGeometry(mainCurve, 64, 0.16, 12, false), tubeMat);
  group.add(mainTrack);

  // 輔助細胞骨架微絲
  const auxCurves = [
    [new THREE.Vector3(-8.5, -2.1, 3.2), new THREE.Vector3(-2.5, -1.8, 3.5), new THREE.Vector3(5.5, -2.0, 5.2)],
    [new THREE.Vector3(2.2, -2.2, 8.2), new THREE.Vector3(4.5, -1.6, 1.5), new THREE.Vector3(6.8, -1.4, -5.8)],
  ];
  const auxMat = new THREE.MeshStandardMaterial({
    color: 0x0e7490,
    emissive: 0x155e75,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.6,
  });
  auxCurves.forEach((pts) => {
    const c = new THREE.CatmullRomCurve3(pts);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(c, 36, 0.08, 8, false), auxMat));
  });

  // 驅動蛋白搬運工角色 (Kinesin Motor Protein)
  const kinesin = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xb45309,
    emissiveIntensity: 0.5,
    roughness: 0.25,
    metalness: 0.3,
  });

  // 雙腳 (Motor Heads)
  const legGeo = new THREE.CapsuleGeometry(0.11, 0.42, 6, 10);
  const leftLeg = new THREE.Mesh(legGeo, bodyMat);
  leftLeg.position.set(-0.14, 0.32, 0);
  const rightLeg = new THREE.Mesh(legGeo, bodyMat);
  rightLeg.position.set(0.14, 0.32, 0);
  kinesin.add(leftLeg, rightLeg);

  // 捲曲螺旋柄 (Coiled-coil Stalk)
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.9, 10), bodyMat);
  stalk.position.y = 0.9;
  kinesin.add(stalk);

  // 頭頂扛著的大型發光貨物囊泡 (Cargo Vesicle)
  const cargo = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 22, 18),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      transparent: true,
      opacity: 0.85,
    })
  );
  cargo.position.y = 1.72;
  kinesin.add(cargo);

  tagInteractive(kinesin, 'kinesin');
  group.add(kinesin);

  return {
    group,
    mainCurve,
    kinesin,
    leftLeg,
    rightLeg,
    cargo,
  };
}

/**
 * 8. 建立互動人物：微觀導覽員「林博士」(Dr. Lin - Nano-Explorer)
 */
export function buildDrLinCharacter() {
  const group = new THREE.Group();
  group.position.set(2.2, 1.5, 5.2);

  const suitMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.35,
    metalness: 0.2,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x0891b2,
    emissiveIntensity: 0.55,
    roughness: 0.25,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.5,
    roughness: 0.08,
    metalness: 0.6,
  });

  // 身體軀幹
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.52, 8, 16), suitMat);
  group.add(torso);

  // 胸前生命訊號指示燈
  const chestLight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), accentMat);
  chestLight.position.set(0, 0.08, 0.3);
  group.add(chestLight);

  // 頭盔與面罩
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 16), suitMat);
  helmet.position.y = 0.68;
  group.add(helmet);

  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.29, 18, 14, -Math.PI * 0.35, Math.PI * 0.7, Math.PI * 0.25, Math.PI * 0.5), visorMat);
  visor.position.set(0, 0.68, 0.1);
  group.add(visor);

  // 雙手（右手可揮動）
  const armGeo = new THREE.CapsuleGeometry(0.09, 0.36, 6, 10);
  const leftArm = new THREE.Mesh(armGeo, suitMat);
  leftArm.position.set(-0.42, 0.1, 0);
  leftArm.rotation.z = 0.25;
  group.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, suitMat);
  rightArm.position.set(0.42, 0.15, 0.05);
  rightArm.rotation.z = -0.55;
  group.add(rightArm);

  // 雙腳
  const legGeo = new THREE.CapsuleGeometry(0.11, 0.36, 6, 10);
  const leftLeg = new THREE.Mesh(legGeo, accentMat);
  leftLeg.position.set(-0.15, -0.56, 0);
  const rightLeg = new THREE.Mesh(legGeo, accentMat);
  rightLeg.position.set(0.15, -0.56, 0);
  group.add(leftLeg, rightLeg);

  // 推進器背包 + 噴射微光
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.24), accentMat);
  pack.position.set(0, 0.08, -0.34);
  group.add(pack);

  const thrusterGlow = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.45, 12),
    new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.75 })
  );
  thrusterGlow.rotation.x = Math.PI;
  thrusterGlow.position.set(0, -0.36, -0.34);
  group.add(thrusterGlow);

  tagInteractive(group, 'drLin');
  return { group, rightArm, thrusterGlow };
}

/**
 * 9. 建立可移動運轉物品：奈米探測無人機 (Nano-Probe Drone)
 */
export function buildNanoProbe() {
  const group = new THREE.Group();
  group.position.set(0.5, 3.6, -3.5);

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.65,
    roughness: 0.2,
  });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), coreMat);
  group.add(core);

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.85,
    metalness: 0.3,
    roughness: 0.2,
  });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.045, 8, 32), ringMat);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.03, 8, 32), ringMat);
  ring2.rotation.x = Math.PI / 2;
  group.add(ring1, ring2);

  // 向下掃描光錐
  const scanBeam = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 2.2, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  scanBeam.position.y = -1.3;
  group.add(scanBeam);

  tagInteractive(group, 'probe');
  return { group, ring1, ring2, scanBeam };
}

/**
 * 10. 建立場景內浮空 3D 全息生理顯示器 (CanvasTexture Live HUD)
 */
export function buildHolographicMonitor(position, rotationY = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const group = new THREE.Group();
  group.position.set(...position);
  group.rotation.y = rotationY;

  // 外框支架
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(3.75, 2.18, 0.08),
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.6,
      roughness: 0.3,
    })
  );
  group.add(frame);

  // 全息螢幕平面
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(3.55, 2.0),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0.94,
    })
  );
  screen.position.z = 0.05;
  group.add(screen);

  return { group, canvas, ctx, texture };
}

/**
 * 11. 建立微觀分子粒子系統 (ATP 能量微粒、O2、葡萄糖分子)
 */
export function buildMoleculeParticles(count = 260) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const velocities = [];

  const palette = [
    new THREE.Color(0xfbbf24), // ATP (金黃)
    new THREE.Color(0x38bdf8), // O2 (青藍)
    new THREE.Color(0x34d399), // Glucose (翠綠)
  ];

  for (let i = 0; i < count; i++) {
    const r = 2.5 + Math.random() * 8.6;
    const theta = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 6.8;

    positions[i * 3] = Math.cos(theta) * r;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(theta) * r;

    const c = palette[i % 3];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;

    velocities.push({
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.45,
      vz: (Math.random() - 0.5) * 0.6,
    });
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.22,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geo, mat);
  return { points, velocities, count };
}
