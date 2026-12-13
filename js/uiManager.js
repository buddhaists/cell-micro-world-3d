/**
 * uiManager.js
 * 負責所有 HUD 儀表板、即時 Canvas 生理示波器、胞器導覽、林博士對話、隨堂測驗、RWD 抽屜與 PWA 安裝提示
 */

import { ORGANELLE_DATA, DR_LIN_DIALOGUES, QUIZ_QUESTIONS } from './cellData.js';

export class UIManager {
  constructor(physEngine, sceneManager, audioEngine) {
    this.phys = physEngine;
    this.scene = sceneManager;
    this.audio = audioEngine;

    this.activeId = 'panorama';
    this.dialogueIndex = 0;
    this.deferredInstallPrompt = null;

    this.chartCanvas = document.getElementById('telemetry-chart');
    this.chartCtx = this.chartCanvas ? this.chartCanvas.getContext('2d') : null;

    this._buildNavList();
    this._bindControls();
    this._bindMobileDrawers();
    this._bindQuiz();
    this._bindPwaInstall();

    this.selectOrganelle('panorama');
  }

  _buildNavList() {
    const container = document.getElementById('organelle-nav');
    if (!container) return;

    const order = [
      'panorama',
      'nucleus',
      'mitochondria',
      'er',
      'golgi',
      'lysosome',
      'membrane',
      'drLin',
      'kinesin',
      'probe',
    ];

    container.innerHTML = '';
    order.forEach((id) => {
      const item = ORGANELLE_DATA[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-item';
      btn.dataset.id = id;
      btn.innerHTML = `${item.name.split(' (')[0]}<small>${item.category}</small>`;
      btn.addEventListener('click', () => {
        if (id === 'panorama') {
          this.scene.resetPanorama();
        } else {
          this.scene.handleObjectClick(id);
        }
        this._closeMobileDrawers();
      });
      container.appendChild(btn);
    });
  }

  selectOrganelle(id) {
    const data = ORGANELLE_DATA[id] || ORGANELLE_DATA.panorama;
    this.activeId = data.id;

    document.querySelectorAll('.nav-item').forEach((el) => {
      el.classList.toggle('active', el.dataset.id === data.id);
    });

    document.getElementById('insp-category').textContent = data.category;
    document.getElementById('insp-model').textContent = data.modelRef;
    document.getElementById('insp-title').textContent = data.name;
    document.getElementById('insp-subtitle').textContent = data.subtitle;
    document.getElementById('insp-desc').textContent = data.description;

    const ul = document.getElementById('insp-functions');
    ul.innerHTML = data.functions.map((fn) => `<li>${fn}</li>`).join('');

    if (id === 'drLin') {
      this.nextDialogue();
    } else if (id !== 'panorama') {
      document.getElementById('dialogue-text').textContent = `林博士已飛抵【${data.name.split(' (')[0]}】！${data.subtitle} — ${data.functions[0]}。`;
    }
  }

  nextDialogue() {
    this.dialogueIndex = (this.dialogueIndex + 1) % DR_LIN_DIALOGUES.length;
    document.getElementById('dialogue-text').textContent = DR_LIN_DIALOGUES[this.dialogueIndex];
  }

  _bindControls() {
    // 回到全景
    document.getElementById('btn-panorama')?.addEventListener('click', () => {
      this.scene.resetPanorama();
    });
    document.getElementById('mob-btn-panorama')?.addEventListener('click', () => {
      this._closeMobileDrawers();
      this.scene.resetPanorama();
    });

    // 自動環繞旋轉
    const btnAuto = document.getElementById('btn-autorotate');
    btnAuto?.addEventListener('click', () => {
      const on = this.scene.toggleAutoRotate();
      btnAuto.textContent = on ? '自動環繞：開' : '自動環繞：關';
    });

    // Tone.js 音訊開關
    const btnAudio = document.getElementById('btn-audio');
    btnAudio?.addEventListener('click', async () => {
      const muted = await this.audio.toggleMute();
      btnAudio.textContent = muted ? '音訊：靜音' : '音訊：開啟';
    });

    // 林博士換台詞
    document.getElementById('btn-next-tip')?.addEventListener('click', () => {
      this.audio.playCharacterChirp();
      this.nextDialogue();
    });

    // 生理實驗觸發按鈕
    document.getElementById('btn-stim-ap')?.addEventListener('click', () => {
      this.phys.triggerActionPotential();
      this.audio.playActionPotential();
    });
    document.getElementById('btn-stim-atp')?.addEventListener('click', () => {
      this.phys.triggerAtpBoost();
      this.audio.playAtpSurge();
      this._syncSlidersFromEngine();
    });
    document.getElementById('btn-stim-prot')?.addEventListener('click', () => {
      this.phys.triggerProteinSynthesis();
      this.audio.playOrganelleSelect('golgi');
    });
    document.getElementById('btn-stim-osmo')?.addEventListener('click', () => {
      this.phys.triggerOsmoticStress();
      this.audio.playOrganelleSelect('membrane');
    });
    document.getElementById('btn-sim-reset')?.addEventListener('click', () => {
      this.phys.reset();
      this._syncSlidersFromEngine();
    });

    // 環境參數滑桿
    const bindSlider = (id, key, valId, unit, decimals = 1) => {
      const input = document.getElementById(id);
      const label = document.getElementById(valId);
      input?.addEventListener('input', () => {
        const num = parseFloat(input.value);
        this.phys.params[key] = num;
        if (label) label.textContent = `${num.toFixed(decimals)} ${unit}`;
      });
    };

    bindSlider('slider-glucose', 'glucose', 'val-glucose', 'mM', 1);
    bindSlider('slider-oxygen', 'oxygen', 'val-oxygen', '%', 0);
    bindSlider('slider-temp', 'temperature', 'val-temp', '°C', 1);
    bindSlider('slider-k', 'extracellularK', 'val-k', 'mM', 1);

    // 場景運轉載具按鈕
    const btnKinesin = document.getElementById('btn-kinesin-toggle');
    btnKinesin?.addEventListener('click', () => {
      const paused = this.scene.toggleKinesinPause();
      btnKinesin.textContent = paused ? '繼續驅動蛋白' : '暫停驅動蛋白';
    });

    document.getElementById('btn-probe-dispatch')?.addEventListener('click', () => {
      this.scene.dispatchProbeNext();
      this.audio.playOrganelleSelect('probe');
    });
  }

  _syncSlidersFromEngine() {
    const p = this.phys.params;
    const setVal = (id, valId, val, unit, dec) => {
      const el = document.getElementById(id);
      const lbl = document.getElementById(valId);
      if (el) el.value = val;
      if (lbl) lbl.textContent = `${val.toFixed(dec)} ${unit}`;
    };
    setVal('slider-glucose', 'val-glucose', p.glucose, 'mM', 1);
    setVal('slider-oxygen', 'val-oxygen', p.oxygen, '%', 0);
    setVal('slider-temp', 'val-temp', p.temperature, '°C', 1);
    setVal('slider-k', 'val-k', p.extracellularK, 'mM', 1);
  }

  _bindMobileDrawers() {
    const left = document.getElementById('panel-left');
    const right = document.getElementById('panel-right');

    document.getElementById('mob-btn-left')?.addEventListener('click', () => {
      const willOpen = !left.classList.contains('open');
      right.classList.remove('open');
      left.classList.toggle('open', willOpen);
    });

    document.getElementById('mob-btn-right')?.addEventListener('click', () => {
      const willOpen = !right.classList.contains('open');
      left.classList.remove('open');
      right.classList.toggle('open', willOpen);
    });

    document.querySelectorAll('.mobile-close').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.close);
        target?.classList.remove('open');
      });
    });
  }

  _closeMobileDrawers() {
    document.getElementById('panel-left')?.classList.remove('open');
    document.getElementById('panel-right')?.classList.remove('open');
  }

  /**
   * 更新右側生理儀表板數值與即時波形圖
   */
  updateTelemetry(snap) {
    document.getElementById('sim-event-status').textContent = snap.activeEvent;
    document.getElementById('m-vm').textContent = `${snap.hh.Vm.toFixed(1)} mV`;
    document.getElementById('m-atp').textContent = `${snap.mito.atp.toFixed(2)} mM`;
    document.getElementById('m-dpsi').textContent = `${snap.mito.deltaPsiM.toFixed(0)} mV`;
    document.getElementById('m-ca2').textContent = `${snap.metabolism.ca2.toFixed(0)} nM`;
    document.getElementById('m-ph-vol').textContent = `${snap.metabolism.ph.toFixed(2)} / ${snap.metabolism.cellVolume.toFixed(0)}%`;
    document.getElementById('m-kinesin').textContent = `${snap.biomechanics.kinesinVelocity} nm/s`;

    this._drawTelemetryChart(snap.history);
  }

  _drawTelemetryChart(history) {
    if (!this.chartCtx) return;
    const ctx = this.chartCtx;
    const w = this.chartCanvas.width;
    const h = this.chartCanvas.height;

    ctx.clearRect(0, 0, w, h);

    // 淡色參考水平線
    ctx.strokeStyle = 'rgba(148, 211, 232, 0.12)';
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach((ratio) => {
      ctx.beginPath();
      ctx.moveTo(0, h * ratio);
      ctx.lineTo(w, h * ratio);
      ctx.stroke();
    });

    const drawTrace = (arr, minVal, maxVal, color) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      for (let i = 0; i < arr.length; i++) {
        const x = (i / (arr.length - 1)) * w;
        const norm = Math.max(0, Math.min(1, (arr[i] - minVal) / (maxVal - minVal)));
        const y = h - 8 - norm * (h - 16);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    drawTrace(history.Vm, -90, 50, '#22d3ee');
    drawTrace(history.atpRate, 0, 5.2, '#f59e0b');
    drawTrace(history.ca2, 60, 750, '#10b981');
  }

  _bindQuiz() {
    const modal = document.getElementById('quiz-modal');
    const body = document.getElementById('quiz-body');
    let qIdx = 0;
    let score = 0;

    const renderQuestion = () => {
      if (qIdx >= QUIZ_QUESTIONS.length) {
        body.innerHTML = `
          <p class="quiz-question">🎉 測驗完成！您的得分：<strong>${score} / ${QUIZ_QUESTIONS.length}</strong></p>
          <p class="quiz-explain">您可以繼續探索 3D 細胞微觀世界，並操作右側生理引擎觀察各胞器如何即時響應。</p>
          <div class="quiz-footer">
            <button id="quiz-restart" class="btn btn-primary" type="button">再測一次</button>
            <button id="quiz-done" class="btn" type="button">返回場景</button>
          </div>
        `;
        document.getElementById('quiz-restart')?.addEventListener('click', () => {
          qIdx = 0;
          score = 0;
          renderQuestion();
        });
        document.getElementById('quiz-done')?.addEventListener('click', () => {
          modal.classList.add('hidden');
        });
        return;
      }

      const item = QUIZ_QUESTIONS[qIdx];
      body.innerHTML = `
        <p class="quiz-question"><strong>第 ${qIdx + 1} / ${QUIZ_QUESTIONS.length} 題：</strong>${item.q}</p>
        <div class="quiz-options">
          ${item.options.map((opt, idx) => `<button class="quiz-opt" data-idx="${idx}" type="button">${opt}</button>`).join('')}
        </div>
        <div id="quiz-feedback" class="quiz-explain hidden"></div>
        <div class="quiz-footer">
          <span class="meta-model">目前得分：${score}</span>
          <button id="quiz-next" class="btn btn-primary hidden" type="button">${qIdx === QUIZ_QUESTIONS.length - 1 ? '查看成績' : '下一題'}</button>
        </div>
      `;

      const opts = body.querySelectorAll('.quiz-opt');
      const feedback = document.getElementById('quiz-feedback');
      const nextBtn = document.getElementById('quiz-next');

      opts.forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = parseInt(btn.dataset.idx, 10);
          opts.forEach((b) => (b.disabled = true));
          if (picked === item.answer) {
            score++;
            btn.classList.add('correct');
            this.audio.playAtpSurge();
          } else {
            btn.classList.add('wrong');
            opts[item.answer].classList.add('correct');
            this.audio.playActionPotential();
          }
          feedback.textContent = item.explain;
          feedback.classList.remove('hidden');
          nextBtn.classList.remove('hidden');
        });
      });

      nextBtn.addEventListener('click', () => {
        qIdx++;
        renderQuestion();
      });
    };

    document.getElementById('btn-quiz')?.addEventListener('click', () => {
      qIdx = 0;
      score = 0;
      renderQuestion();
      modal.classList.remove('hidden');
    });

    document.getElementById('btn-quiz-close')?.addEventListener('click', () => {
      modal.classList.add('hidden');
    });

    modal?.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
  }

  _bindPwaInstall() {
    const btnInstall = document.getElementById('btn-install-pwa');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      btnInstall?.classList.remove('hidden');
    });

    btnInstall?.addEventListener('click', async () => {
      if (!this.deferredInstallPrompt) return;
      this.deferredInstallPrompt.prompt();
      await this.deferredInstallPrompt.userChoice;
      this.deferredInstallPrompt = null;
      btnInstall.classList.add('hidden');
    });
  }
}
