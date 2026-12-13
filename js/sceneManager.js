/**
 * sceneManager.js
 * Three.js 3D 場景、光源、鏡頭控制 (OrbitControls + GSAP)、射線點擊互動與即時生理視覺化整合
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ORGANELLE_DATA } from './cellData.js';
import {
  buildCellMembrane,
  buildNucleus,
  buildMitochondria,
  buildEndoplasmicReticulum,
  buildGolgiApparatus,
  buildLysosomes,
  buildCytoskeletonAndKinesin,
  buildDrLinCharacter,
  buildNanoProbe,
  buildHolographicMonitor,
  buildMoleculeParticles,
} from './cellModels.js';

export class SceneManager {
  constructor(canvas, physiologyEngine, audioEngine, onSelectCallback) {
    this.canvas = canvas;
    this.phys = physiologyEngine;
    this.audio = audioEngine;
    this.onSelect = onSelectCallback;

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };

    this.kinesinT = 0.15;
    this.kinesinPaused = false;
    this.kinesinBoost = 1.0;

    this.probeWaypoints = [
      new THREE.Vector3(0.5, 4.6, -2.5),
      new THREE.Vector3(5.8, 3.2, 2.2),
      new THREE.Vector3(-4.2, 3.5, 1.8),
      new THREE.Vector3(-1.8, 2.8, 6.2),
      new THREE.Vector3(4.2, 2.5, -4.8),
    ];
    this.probeWaypointIndex = 0;
    this.probeTarget = this.probeWaypoints[0].clone();

    this.drLinTarget = new THREE.Vector3(2.2, 1.5, 5.2);
    this.holoTimer = 0;
    this.autoRotate = false;

    this._initRendererAndScene();
    this._initLights();
    this._initControls();
    this._buildWorld();
    this._bindEvents();
  }

  _initRendererAndScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x041017);
    this.scene.fog = new THREE.FogExp2(0x041017, 0.017);

    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 160);
    this.camera.position.set(...ORGANELLE_DATA.panorama.cameraPos);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
  }

  _initLights() {
    // 微觀生物發光環境光
    const hemi = new THREE.HemisphereLight(0x7dd3fc, 0x06202e, 0.9);
    this.scene.add(hemi);

    // 主方向光
    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.45);
    keyLight.position.set(14, 22, 16);
    this.scene.add(keyLight);

    // 補光（暖金能量反光）
    const fillLight = new THREE.DirectionalLight(0xfbbf24, 0.55);
    fillLight.position.set(-14, -6, -12);
    this.scene.add(fillLight);

    // 細胞核中心點光源
    this.nucleusLight = new THREE.PointLight(0x38bdf8, 2.2, 16);
    this.nucleusLight.position.set(0, 1.5, 0);
    this.scene.add(this.nucleusLight);

    // 粒線體能量點光源
    this.mitoLight = new THREE.PointLight(0xf59e0b, 2.4, 15);
    this.mitoLight.position.set(5.8, 1.0, 2.2);
    this.scene.add(this.mitoLight);
  }

  _initControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = true;
    this.controls.minDistance = 4.5;
    this.controls.maxDistance = 38;
    this.controls.maxPolarAngle = Math.PI * 0.88;
    this.controls.target.set(...ORGANELLE_DATA.panorama.cameraTarget);

    // 明確設定手機觸控：單指旋轉、雙指縮放與平移
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
  }

  _buildWorld() {
    this.cellRoot = new THREE.Group();
    this.scene.add(this.cellRoot);

    this.membrane = buildCellMembrane();
    this.nucleus = buildNucleus();
    this.mitochondria = buildMitochondria();
    this.er = buildEndoplasmicReticulum();
    this.golgi = buildGolgiApparatus();
    this.lysosomes = buildLysosomes();
    this.cyto = buildCytoskeletonAndKinesin();
    this.drLin = buildDrLinCharacter();
    this.probe = buildNanoProbe();
    this.particles = buildMoleculeParticles(260);

    // 兩座場景內 3D 浮空全息顯示器
    this.holoLeft = buildHolographicMonitor([-7.8, 4.6, -4.6], 0.52);
    this.holoRight = buildHolographicMonitor([7.8, 4.6, -4.6], -0.52);

    this.cellRoot.add(
      this.membrane.group,
      this.nucleus.group,
      this.mitochondria.group,
      this.er.group,
      this.golgi.group,
      this.lysosomes.group,
      this.cyto.group,
      this.drLin.group,
      this.probe.group,
      this.particles.points,
      this.holoLeft.group,
      this.holoRight.group
    );
  }

  _bindEvents() {
    window.addEventListener('resize', () => this.resize());

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    dom.addEventListener('pointerup', (e) => {
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      // 區分拖曳旋轉與點擊選取（位移小於 7px 視為點擊）
      if (Math.hypot(dx, dy) > 7) return;

      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.cellRoot.children, true);

      for (const hit of hits) {
        const id = hit.object.userData?.interactiveId;
        if (id && ORGANELLE_DATA[id]) {
          this.handleObjectClick(id);
          break;
        }
      }
    });
  }

  handleObjectClick(id) {
    if (id === 'drLin') {
      this.audio.playCharacterChirp();
    } else {
      this.audio.playOrganelleSelect(id);
    }

    if (id === 'probe') {
      this.dispatchProbeNext();
    } else if (id === 'kinesin') {
      this.kinesinBoost = this.kinesinBoost > 1.2 ? 1.0 : 2.2;
    }

    this.focusOn(id);
    if (this.onSelect) this.onSelect(id);
  }

  /**
   * 使用 GSAP 平滑移動鏡頭至指定胞器或回到全景
   */
  focusOn(id) {
    const data = ORGANELLE_DATA[id] || ORGANELLE_DATA.panorama;
    const [cx, cy, cz] = data.cameraPos;
    const [tx, ty, tz] = data.cameraTarget;

    // 指派林博士飛往該胞器附近陪同導覽
    if (id !== 'panorama' && id !== 'drLin') {
      this.drLinTarget.set(tx + 1.6, Math.max(0.6, ty + 1.6), tz + 1.6);
    }

    if (typeof window.gsap !== 'undefined') {
      window.gsap.killTweensOf(this.camera.position);
      window.gsap.killTweensOf(this.controls.target);

      window.gsap.to(this.camera.position, {
        x: cx,
        y: cy,
        z: cz,
        duration: 1.15,
        ease: 'power3.inOut',
      });
      window.gsap.to(this.controls.target, {
        x: tx,
        y: ty,
        z: tz,
        duration: 1.15,
        ease: 'power3.inOut',
        onUpdate: () => this.controls.update(),
      });
    } else {
      this.camera.position.set(cx, cy, cz);
      this.controls.target.set(tx, ty, tz);
      this.controls.update();
    }
  }

  resetPanorama() {
    this.audio.playCameraReset();
    this.drLinTarget.set(2.2, 1.5, 5.2);
    this.focusOn('panorama');
    if (this.onSelect) this.onSelect('panorama');
  }

  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
    this.controls.autoRotate = this.autoRotate;
    this.controls.autoRotateSpeed = 0.85;
    return this.autoRotate;
  }

  toggleKinesinPause() {
    this.kinesinPaused = !this.kinesinPaused;
    return this.kinesinPaused;
  }

  dispatchProbeNext() {
    this.probeWaypointIndex = (this.probeWaypointIndex + 1) % this.probeWaypoints.length;
    this.probeTarget.copy(this.probeWaypoints[this.probeWaypointIndex]);
  }

  resize() {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    if (w <= 0 || h <= 0) return;

    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  /**
   * 每幀更新 3D 模型動畫並與生理模擬數據即時同步
   */
  update(dt, snap) {
    const t = this.clock.getElapsedTime();

    // 1. 細胞體積隨滲透壓 (Pulse/BioGears) 微幅縮放
    const volScale = Math.cbrt(snap.metabolism.cellVolume / 100);
    this.membrane.group.scale.setScalar(volScale);

    // 2. 離子通道閘門開合與細胞膜電位發光 (CellML Hodgkin-Huxley)
    const depolFactor = Math.max(0, Math.min(1, (snap.hh.Vm + 65) / 95));
    this.membrane.outerMat.emissiveIntensity = 0.4 + depolFactor * 1.1;

    this.membrane.ionChannels.forEach((ch) => {
      const gateOpen = ch.isNa ? snap.hh.m : snap.hh.n;
      const spread = 0.25 + gateOpen * 0.26;
      ch.subunits.forEach((sub) => {
        const a = sub.userData.baseAngle;
        sub.position.x = Math.cos(a) * spread;
        sub.position.y = Math.sin(a) * spread;
      });
      ch.glow.material.opacity = 0.2 + gateOpen * 0.75;
    });

    // 3. 細胞核 DNA 雙螺旋與核仁脈動
    this.nucleus.dnaGroup.rotation.y += dt * (0.65 + snap.metabolism.proteinSynthesis * 0.35);
    const nucPulse = 1 + Math.sin(t * 2.2) * 0.04;
    this.nucleus.nucleolus.scale.setScalar(nucPulse);

    // 4. 粒線體 ATP 合成酶渦輪旋轉與能量亮度 (OpenCOR / PMR)
    const rotorSpeed = (snap.mito.rotorRpm / 60) * 1.4;
    const mitoGlow = 0.35 + Math.min(1.1, snap.mito.atpSynthRate * 0.26);
    this.mitoLight.intensity = 1.6 + snap.mito.atpSynthRate * 0.55;

    this.mitochondria.mitoList.forEach((m, idx) => {
      m.cristaeMat.emissiveIntensity = mitoGlow;
      m.group.position.y += Math.sin(t * 1.4 + idx) * 0.0018;
      m.rotors.forEach((r) => {
        r.rotation.y += dt * rotorSpeed;
      });
    });

    // 5. 高基氏體分泌囊泡出芽移動
    const vesSpeed = 0.14 * snap.metabolism.proteinSynthesis;
    this.golgi.vesicles.forEach((ves) => {
      ves.userData.phase = (ves.userData.phase + dt * vesSpeed) % 1;
      const p = ves.userData.phase;
      ves.position.set(ves.userData.lane * 1.15 + Math.sin(p * Math.PI * 2) * 0.3, Math.sin(p * Math.PI) * 0.6, 0.8 + p * 3.8);
      const s = p < 0.15 ? p / 0.15 : p > 0.88 ? (1 - p) / 0.12 : 1.0;
      ves.scale.setScalar(Math.max(0.05, s));
    });

    // 6. 溶體緩慢自轉浮動
    this.lysosomes.list.forEach((lyso, idx) => {
      lyso.rotation.y += dt * 0.45;
      lyso.position.y += Math.sin(t * 1.7 + idx * 2) * 0.002;
    });

    // 7. 驅動蛋白 (Kinesin) 沿微管雙足行走 (OpenSim 速度映射)
    if (!this.kinesinPaused) {
      const velNorm = (snap.biomechanics.kinesinVelocity / 800) * this.kinesinBoost;
      this.kinesinT = (this.kinesinT + dt * 0.045 * velNorm) % 1;

      const pos = this.cyto.mainCurve.getPointAt(this.kinesinT);
      const nextPos = this.cyto.mainCurve.getPointAt((this.kinesinT + 0.01) % 1);
      this.cyto.kinesin.position.copy(pos);
      this.cyto.kinesin.lookAt(nextPos.x, pos.y, nextPos.z);

      const walkCycle = t * 9.0 * velNorm;
      this.cyto.leftLeg.rotation.x = Math.sin(walkCycle) * 0.55;
      this.cyto.rightLeg.rotation.x = -Math.sin(walkCycle) * 0.55;
      this.cyto.cargo.position.y = 1.72 + Math.abs(Math.sin(walkCycle)) * 0.08;
    }

    // 8. 互動人物：林博士平滑飛向目標並揮手
    this.drLin.group.position.lerp(this.drLinTarget, Math.min(1, dt * 2.4));
    this.drLin.group.position.y += Math.sin(t * 2.6) * 0.004;
    this.drLin.group.lookAt(this.camera.position.x, this.drLin.group.position.y, this.camera.position.z);
    this.drLin.rightArm.rotation.z = -0.55 + Math.sin(t * 4.5) * 0.28;
    this.drLin.thrusterGlow.scale.y = 0.8 + Math.sin(t * 18) * 0.25;

    // 9. 奈米探測無人機旋轉掃描與巡航
    this.probe.group.position.lerp(this.probeTarget, Math.min(1, dt * 1.6));
    this.probe.group.position.y += Math.sin(t * 2.1) * 0.005;
    this.probe.ring1.rotation.z += dt * 1.8;
    this.probe.ring2.rotation.y -= dt * 2.2;
    this.probe.scanBeam.material.opacity = 0.12 + Math.abs(Math.sin(t * 3.0)) * 0.12;

    // 10. 分子粒子漂浮速度受溫度與 ATP 速率影響
    const pAttr = this.particles.points.geometry.attributes.position;
    const speedFactor = 0.6 + snap.mito.atpSynthRate * 0.28;
    for (let i = 0; i < this.particles.count; i++) {
      const v = this.particles.velocities[i];
      let x = pAttr.getX(i) + v.vx * dt * speedFactor;
      let y = pAttr.getY(i) + v.vy * dt * speedFactor;
      let z = pAttr.getZ(i) + v.vz * dt * speedFactor;

      const distSq = x * x + y * y + z * z;
      if (distSq > 118) {
        x *= -0.82;
        y *= -0.82;
        z *= -0.82;
      }
      pAttr.setXYZ(i, x, y, z);
    }
    pAttr.needsUpdate = true;

    // 11. 更新場景內 3D 浮空全息生理顯示器 (~12fps 以節省繪圖資源)
    this.holoTimer += dt;
    if (this.holoTimer >= 0.085) {
      this.holoTimer = 0;
      this._drawHologramLeft(snap);
      this._drawHologramRight(snap);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  _drawHologramLeft(snap) {
    const { ctx, canvas, texture } = this.holoLeft;
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#04141f';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('CELLML // HODGKIN-HUXLEY Vm', 18, 34);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 34px monospace';
    ctx.fillText(`${snap.hh.Vm.toFixed(1)} mV`, 18, 78);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '16px monospace';
    ctx.fillText(`Na+ m:${snap.hh.m.toFixed(2)}  h:${snap.hh.h.toFixed(2)}  K+ n:${snap.hh.n.toFixed(2)}`, 18, 108);

    // 繪製即時膜電位波形
    const arr = snap.history.Vm;
    ctx.beginPath();
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3;
    for (let i = 0; i < arr.length; i++) {
      const x = 18 + (i / (arr.length - 1)) * (w - 36);
      const norm = (arr[i] + 90) / 140;
      const y = h - 24 - norm * 130;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    texture.needsUpdate = true;
  }

  _drawHologramRight(snap) {
    const { ctx, canvas, texture } = this.holoRight;
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#04141f';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('OPENCOR / PMR // BIOENERGETICS', 18, 34);

    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 32px monospace';
    ctx.fillText(`ATP: ${snap.mito.atp.toFixed(2)} mM`, 18, 78);

    ctx.fillStyle = '#6ee7b7';
    ctx.font = '18px monospace';
    ctx.fillText(`ΔΨm: ${snap.mito.deltaPsiM.toFixed(0)} mV  |  Ca²⁺: ${snap.metabolism.ca2.toFixed(0)} nM`, 18, 112);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '16px monospace';
    ctx.fillText(`OpenSim Kinesin: ${snap.biomechanics.kinesinVelocity} nm/s (${snap.biomechanics.kinesinForce} pN)`, 18, 142);

    // 繪製即時 ATP 速率條形/波形
    const arr = snap.history.atpRate;
    ctx.beginPath();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    for (let i = 0; i < arr.length; i++) {
      const x = 18 + (i / (arr.length - 1)) * (w - 36);
      const norm = Math.min(1, arr[i] / 5.0);
      const y = h - 22 - norm * 105;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    texture.needsUpdate = true;
  }
}
