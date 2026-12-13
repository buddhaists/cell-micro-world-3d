/**
 * physiologyEngine.js
 * 多尺度細胞生理模擬引擎 (Multi-Scale Cellular Physiology Engine)
 *
 * 整合並簡化以下國際生物醫學模型標準以實現瀏覽器 60fps 即時運算：
 * 1. CellML / Physiome Model Repository (PMR): Hodgkin-Huxley 膜電位動力學 (Vm, m, h, n)
 * 2. OpenCOR / Magnus-Keizer 模型: 粒線體氧化磷酸化與 ATP 合成速率 (ΔΨm, ATP/ADP)
 * 3. Pulse Physiology Engine / BioGears: 細胞代謝穩態 (O2 消耗, 葡萄糖攝取, 胞內 pH, Ca2+ 振盪)
 * 4. OpenSim 生物力學概念: 驅動蛋白 (Kinesin) 分子馬達步進力學與細胞膜張力
 */

export class PhysiologyEngine {
  constructor() {
    this.reset();
  }

  reset() {
    // 使用者可調環境參數 (Inputs)
    this.params = {
      glucose: 5.5,        // mM (正常血糖 ~5.5 mM)
      oxygen: 95,          // % O2 飽和度
      temperature: 37.0,   // °C (影響 Q10 反應速率)
      extracellularK: 4.5, // mM (胞外鉀離子濃度，影響靜止膜電位)
      osmolarity: 290,     // mOsm/L (正常滲透壓 ~290)
      stimulusCurrent: 0,  // μA/cm² (外部電刺激)
    };

    // 1. CellML / Hodgkin-Huxley 狀態變數
    this.hh = {
      Vm: -65.0,  // 膜電位 (mV)
      m: 0.0529,  // Na+ 活化閘門
      h: 0.5961,  // Na+ 去活化閘門
      n: 0.3177,  // K+ 活化閘門
      iNa: 0,
      iK: 0,
      firingTimer: 0,
    };

    // 2. OpenCOR / Physiome (PMR) 粒線體生物能量學
    this.mito = {
      atp: 4.2,          // mM 胞內 ATP 濃度
      adp: 0.8,          // mM 胞內 ADP 濃度
      atpSynthRate: 2.4, // μM/s ATP 合成速率
      deltaPsiM: 158.0,  // mV 粒線體內膜電位 (正常 ~150-180 mV)
      rotorRpm: 120,     // ATP 合成酶渦輪視覺轉速 (映射值)
    };

    // 3. Pulse Physiology Engine / BioGears 細胞代謝穩態
    this.metabolism = {
      o2Consumption: 1.85, // μmol/min/10^6 cells
      glucoseUptake: 1.12, // μmol/min
      ph: 7.36,            // 胞內 pH
      ca2: 110,            // nM 胞內游離鈣離子濃度 (靜息 ~100 nM)
      caPhase: 0,
      cellVolume: 100,     // % 相對體積 (受滲透壓影響)
      proteinSynthesis: 1.0, // 相對蛋白質合成活性
    };

    // 4. OpenSim 細胞骨架與分子馬達生物力學
    this.biomechanics = {
      kinesinForce: 5.4,     // pN (皮牛頓，單分子驅動蛋白停滯力約 6-7 pN)
      kinesinVelocity: 800,  // nm/s (每秒行進奈米數)
      membraneTension: 0.04, // mN/m
    };

    // 歷史波形緩衝區 (供儀表板與 3D 浮空螢幕繪製)
    this.historyLength = 120;
    this.history = {
      Vm: new Array(this.historyLength).fill(-65),
      atpRate: new Array(this.historyLength).fill(2.4),
      ca2: new Array(this.historyLength).fill(110),
      kinesinVel: new Array(this.historyLength).fill(800),
    };

    this.time = 0;
    this.activeEvent = '穩態運行 (Homeostasis)';
    this.eventTimer = 0;
    this.sampleAccumulator = 0;
  }

  /**
   * 觸發動作電位 (CellML Hodgkin-Huxley 脈衝刺激)
   */
  triggerActionPotential() {
    this.hh.firingTimer = 0.012; // 12 ms 模擬時間脈衝
    this.metabolism.ca2 = Math.min(850, this.metabolism.ca2 + 420);
    this.activeEvent = '⚡ 動作電位去極化 (Action Potential)';
    this.eventTimer = 3.5;
  }

  /**
   * 觸發粒線體 ATP 能量衝刺 (OpenCOR 氧化磷酸化加速)
   */
  triggerAtpBoost() {
    this.params.glucose = Math.min(12.0, this.params.glucose + 3.0);
    this.params.oxygen = Math.min(100, this.params.oxygen + 5);
    this.mito.deltaPsiM = Math.min(185, this.mito.deltaPsiM + 18);
    this.activeEvent = '🔋 粒線體氧化磷酸化加速 (ATP Surge)';
    this.eventTimer = 4.0;
  }

  /**
   * 觸發蛋白質合成與囊泡運輸高峰 (ER -> Golgi -> Membrane)
   */
  triggerProteinSynthesis() {
    this.metabolism.proteinSynthesis = 2.4;
    this.activeEvent = '🧬 內質網與高基氏體分泌高峰 (Secretory Burst)';
    this.eventTimer = 5.0;
  }

  /**
   * 觸發滲透壓挑戰 (Pulse/BioGears 體液平衡測試)
   */
  triggerOsmoticStress() {
    this.params.osmolarity = this.params.osmolarity > 310 ? 240 : 355;
    this.activeEvent =
      this.params.osmolarity > 310
        ? '🌊 高張滲透壓收縮 (Hypertonic Stress)'
        : '💧 低張滲透壓膨脹 (Hypotonic Stress)';
    this.eventTimer = 4.5;
  }

  /**
   * 單步積分更新 (dt 為真實秒數)
   */
  step(dt) {
    const clampedDt = Math.min(dt, 0.05);
    this.time += clampedDt;

    if (this.eventTimer > 0) {
      this.eventTimer -= clampedDt;
      if (this.eventTimer <= 0) {
        this.activeEvent = '穩態運行 (Homeostasis)';
      }
    }

    // 溫度 Q10 係數 (基準 37°C, Q10 ≈ 2.0)
    const q10 = Math.pow(2.0, (this.params.temperature - 37.0) / 10.0);

    // --- 1. CellML / Hodgkin-Huxley 膜電位 ODE (子步進以保持數值穩定) ---
    // 使用慢動作時間縮放，讓使用者能在示波器上清楚看見動作電位波形
    const subSteps = 8;
    const simDtMs = (clampedDt * 22.0) / subSteps; // 視覺化毫秒步長

    // 依據胞外 K+ (Nernst 方程式簡化) 偏移平衡電位
    const kShift = 26.7 * Math.log(Math.max(1.0, this.params.extracellularK) / 4.5);
    const eK = -77.0 + kShift;
    const eNa = 50.0;
    const eL = -54.387 + kShift * 0.35;

    const gNa = 120.0;
    const gK = 36.0;
    const gL = 0.3;
    const Cm = 1.0;

    for (let i = 0; i < subSteps; i++) {
      let Iext = this.params.stimulusCurrent;
      if (this.hh.firingTimer > 0) {
        Iext += 22.0;
        this.hh.firingTimer -= clampedDt / subSteps;
      }

      const v = this.hh.Vm + 65.0; // 相對靜止電位偏移
      const alphaM = Math.abs(25 - v) < 1e-4 ? 1.0 : (0.1 * (25 - v)) / (Math.exp((25 - v) / 10) - 1);
      const betaM = 4.0 * Math.exp(-v / 18);
      const alphaH = 0.07 * Math.exp(-v / 20);
      const betaH = 1.0 / (Math.exp((30 - v) / 10) + 1);
      const alphaN = Math.abs(10 - v) < 1e-4 ? 0.1 : (0.01 * (10 - v)) / (Math.exp((10 - v) / 10) - 1);
      const betaN = 0.125 * Math.exp(-v / 80);

      const m = this.hh.m;
      const h = this.hh.h;
      const n = this.hh.n;

      const iNa = gNa * m * m * m * h * (this.hh.Vm - eNa);
      const iK = gK * n * n * n * n * (this.hh.Vm - eK);
      const iL = gL * (this.hh.Vm - eL);

      const dV = (Iext - iNa - iK - iL) / Cm;
      const dm = (alphaM * (1 - m) - betaM * m) * q10;
      const dh = (alphaH * (1 - h) - betaH * h) * q10;
      const dn = (alphaN * (1 - n) - betaN * n) * q10;

      this.hh.Vm = Math.max(-95, Math.min(55, this.hh.Vm + dV * simDtMs));
      this.hh.m = Math.max(0, Math.min(1, m + dm * simDtMs));
      this.hh.h = Math.max(0, Math.min(1, h + dh * simDtMs));
      this.hh.n = Math.max(0, Math.min(1, n + dn * simDtMs));
      this.hh.iNa = iNa;
      this.hh.iK = iK;
    }

    // --- 2. OpenCOR / Physiome (PMR) 粒線體氧化磷酸化 ---
    // Michaelis-Menten 雙受質動力學 (葡萄糖 + 氧氣)
    const glucFactor = this.params.glucose / (this.params.glucose + 2.2);
    const o2Factor = this.params.oxygen / (this.params.oxygen + 18.0);
    const targetDeltaPsi = 110 + 72 * o2Factor * (0.4 + 0.6 * glucFactor);
    this.mito.deltaPsiM += (targetDeltaPsi - this.mito.deltaPsiM) * clampedDt * 1.8;

    const targetSynthRate = 4.6 * glucFactor * o2Factor * q10 * (this.mito.deltaPsiM / 160.0);
    this.mito.atpSynthRate += (targetSynthRate - this.mito.atpSynthRate) * clampedDt * 2.0;

    // ATP 消耗受離子幫浦 (Na+/K+-ATPase) 與蛋白質合成影響
    const pumpDemand = 0.8 + Math.abs(this.hh.Vm + 65) * 0.025 + this.metabolism.proteinSynthesis * 0.45;
    const netAtp = (this.mito.atpSynthRate - pumpDemand) * 0.12 * clampedDt;
    this.mito.atp = Math.max(0.5, Math.min(6.5, this.mito.atp + netAtp));
    this.mito.adp = Math.max(0.2, 5.2 - this.mito.atp);
    this.mito.rotorRpm = Math.round(45 + this.mito.atpSynthRate * 65);

    // --- 3. Pulse / BioGears 代謝穩態與 Ca2+ 訊號振盪 ---
    this.metabolism.o2Consumption = +(0.4 + this.mito.atpSynthRate * 0.72).toFixed(2);
    this.metabolism.glucoseUptake = +(0.25 + glucFactor * 1.45 * q10).toFixed(2);

    // 低氧無氧呼吸會造成乳酸堆積、pH 略降
    const targetPh = 7.38 - Math.max(0, (65 - this.params.oxygen) * 0.0045);
    this.metabolism.ph += (targetPh - this.metabolism.ph) * clampedDt * 1.2;

    // Ca2+ 振盪 (Goldbeter 概念模型簡化)
    this.metabolism.caPhase += clampedDt * (1.2 + glucFactor * 1.4);
    const baseCa = 105 + 48 * Math.pow(0.5 + 0.5 * Math.sin(this.metabolism.caPhase), 3);
    this.metabolism.ca2 += (baseCa - this.metabolism.ca2) * clampedDt * 2.2;

    // 滲透壓體積響應 (van 't Hoff 簡化)
    const targetVol = Math.max(78, Math.min(122, (290 / this.params.osmolarity) * 100));
    this.metabolism.cellVolume += (targetVol - this.metabolism.cellVolume) * clampedDt * 1.6;

    // 蛋白質合成活性逐漸回復穩態
    this.metabolism.proteinSynthesis += (1.0 - this.metabolism.proteinSynthesis) * clampedDt * 0.35;

    // --- 4. OpenSim 分子馬達生物力學 ---
    const atpAffinity = this.mito.atp / (this.mito.atp + 0.85);
    this.biomechanics.kinesinVelocity = Math.round(980 * atpAffinity * q10);
    this.biomechanics.kinesinForce = +(6.4 * atpAffinity).toFixed(2);
    this.biomechanics.membraneTension = +(0.04 * Math.pow(this.metabolism.cellVolume / 100, 2.2)).toFixed(3);

    // 記錄歷史波形 (~25Hz 取樣)
    this.sampleAccumulator += clampedDt;
    if (this.sampleAccumulator >= 0.04) {
      this.sampleAccumulator = 0;
      this._pushHistory('Vm', this.hh.Vm);
      this._pushHistory('atpRate', this.mito.atpSynthRate);
      this._pushHistory('ca2', this.metabolism.ca2);
      this._pushHistory('kinesinVel', this.biomechanics.kinesinVelocity);
    }
  }

  _pushHistory(key, value) {
    const arr = this.history[key];
    arr.shift();
    arr.push(value);
  }

  getSnapshot() {
    return {
      params: { ...this.params },
      hh: { ...this.hh },
      mito: { ...this.mito },
      metabolism: { ...this.metabolism },
      biomechanics: { ...this.biomechanics },
      activeEvent: this.activeEvent,
      history: this.history,
    };
  }
}
