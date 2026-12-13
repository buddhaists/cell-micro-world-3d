/**
 * main.js
 * 微觀世界：3D 細胞教學實驗室主程式入口
 * 整合 PhysiologyEngine、AudioEngine、SceneManager、UIManager 與 PWA Service Worker 註冊
 */

import { PhysiologyEngine } from './physiologyEngine.js';
import { AudioEngine } from './audioEngine.js';
import { SceneManager } from './sceneManager.js';
import { UIManager } from './uiManager.js';

function bootstrap() {
  const canvas = document.getElementById('cell-canvas');
  if (!canvas) return;

  const physEngine = new PhysiologyEngine();
  const audioEngine = new AudioEngine();

  let uiManager = null;
  const sceneManager = new SceneManager(canvas, physEngine, audioEngine, (selectedId) => {
    if (uiManager) uiManager.selectOrganelle(selectedId);
  });

  uiManager = new UIManager(physEngine, sceneManager, audioEngine);

  let lastTime = performance.now();
  let uiAccum = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    // 更新多尺度生理引擎
    physEngine.step(dt);
    const snap = physEngine.getSnapshot();

    // 更新 3D 場景動畫與 3D 浮空顯示器
    sceneManager.update(dt, snap);

    // 以 ~15Hz 更新 DOM 儀表板與波形圖以確保 60fps 流暢度
    uiAccum += dt;
    if (uiAccum >= 0.065) {
      uiAccum = 0;
      uiManager.updateTelemetry(snap);
    }
  }

  requestAnimationFrame(animate);

  // 註冊 PWA Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('Service Worker 註冊略過：', err.message);
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', bootstrap);
