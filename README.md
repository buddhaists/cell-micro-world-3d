# 微觀世界：3D 細胞教學與生理模擬實驗室 (Microscopic Cell World 3D)

一座可直接於桌面與行動裝置瀏覽器運行的 **互動式 3D 細胞教學微觀世界**。結合 **Three.js** 3D 幾何模型與光源系統、**GSAP** 平滑鏡頭運鏡、**Tone.js** 生物聲景與互動音效，並將 **CellML、Physiome Model Repository (PMR)、OpenCOR、Pulse Physiology Engine、BioGears、OpenSim** 等國際生理與生物力學模型標準化簡為瀏覽器 60fps 即時數值積分引擎，讓 3D 胞器、分子馬達與全息儀表板隨生理狀態真實聯動。

---

## 核心特色

- **擬真 3D 細胞微觀建築**：
  - **細胞膜與離子通道 (Plasma Membrane)**：半透明磷脂雙層剖面半球與 6 組電壓閘控 Na⁺/K⁺ 離子通道，會依膜電位即時開合。
  - **細胞核與核仁 (Nucleus)**：剖面核膜、核孔複合體、核仁與旋轉中的 **DNA 雙螺旋**。
  - **粒線體發電廠 (Mitochondria)**：內膜嵴 (Cristae) 與高速旋轉的 **ATP 合成酶渦輪**，發光強度與轉速即時受 O₂ 與葡萄糖調控。
  - **粗糙／平滑內質網 (ER)**：迷宮狀扁囊結構與核糖體顆粒。
  - **高基氏體 (Golgi Apparatus)**：多層堆疊扁囊並持續出芽遷移 **分泌囊泡**。
  - **溶體 (Lysosome)** 與 **細胞骨架微管高速公路 (Cytoskeleton)**。
- **可互動人物與運轉載具**：
  - **微觀導覽員・林博士 (Dr. Lin)**：點擊胞器時自動啟動推進背包飛往現場陪同導覽，點擊角色可觸發科學小知識與音效。
  - **驅動蛋白搬運工 (Kinesin Motor)**：沿著微管軌道雙足交替行走、頭頂搬運大型貨物囊泡，步速與力量連動 OpenSim 數值。
  - **奈米探測無人機 (Nano-Probe)**：配備旋轉掃描環與光錐，可隨時指派飛往各胞器巡檢。
- **各式儀表板與場景內 3D 浮空顯示器**：
  - 場景內兩座 **3D 全息 CanvasTexture 螢幕** 即時繪製 Hodgkin-Huxley 膜電位波形與 OpenCOR ATP 速率。
  - 右側 **多尺度生理模擬儀表板** 提供即時雙軌示波器、6 大生理指標、4 種生理實驗刺激按鈕與 4 組微環境參數滑桿。
  - 內建 5 題 **細胞知識隨堂測驗**。
- **完整操控與 RWD + PWA 支援**：
  - **桌面**：滑鼠左鍵拖曳旋轉、滾輪縮放、點擊胞器聚焦、「回到全景」一鍵復位。
  - **手機／平板**：單指旋轉、雙指縮放、底部快捷列切換抽屜面板。
  - **PWA**：內建 `manifest.json` 與 `sw.js` Service Worker，支援安裝至主畫面與離線快取。

---

## 生理模型與 3D 聯動架構

| 參考模型標準 | 本專案實作模組 (`js/physiologyEngine.js`) | 3D 場景與視覺聯動 |
| :--- | :--- | :--- |
| **CellML / Hodgkin-Huxley (1952)** | 膜電位 $V_m$ 與 Na⁺/K⁺ 閘門變數 $(m, h, n)$ 微分方程 | 細胞膜發光脈衝、Na⁺/K⁺ 離子通道次單元即時開合、3D 左側全息螢幕波形 |
| **OpenCOR / Physiome (PMR)** | Magnus-Keizer 簡化氧化磷酸化模型（雙受質 Michaelis-Menten） | 粒線體內膜嵴亮度、ATP 合成酶渦輪 RPM 轉速、分子粒子活躍度 |
| **Pulse Physiology Engine / BioGears** | 細胞代謝穩態（O₂ 消耗、胞內 pH、Goldbeter Ca²⁺ 振盪、滲透壓體積） | 細胞膜滲透壓膨脹／收縮縮放、高基氏體囊泡出芽速率 |
| **OpenSim 生物力學概念** | 驅動蛋白 (Kinesin) ATP 親和力與單分子步進速度 (nm/s) / 拉力 (pN) | 微管上驅動蛋白雙足行走頻率與移動速度 |

---

## 專案檔案架構 (GitHub Ready)

```text
cell-micro-world/
├── index.html                  # 首頁入口（含 Import Map、RWD 介面與 PWA 設定）
├── manifest.json               # PWA Web App Manifest
├── sw.js                       # PWA Service Worker 離線快取腳本
├── .gitignore                  # Git 忽略清單
├── README.md                   # 專案說明文件
├── css/
│   └── style.css               # 玻璃擬態深海生物螢光 RWD 樣式表
├── js/
│   ├── main.js                 # 主程式入口、動畫迴圈與 Service Worker 註冊
│   ├── physiologyEngine.js     # 多尺度細胞生理模擬引擎 (CellML/OpenCOR/Pulse/OpenSim)
│   ├── audioEngine.js          # Tone.js 生物聲景與互動音效引擎
│   ├── cellData.js             # 胞器教學知識、林博士台詞與隨堂測驗題庫
│   ├── cellModels.js           # Three.js 3D 胞器、角色、載具與全息螢幕模型工廠
│   ├── sceneManager.js         # Three.js 場景、光源、OrbitControls、GSAP 運鏡與互動
│   └── uiManager.js            # 儀表板、Canvas 示波器、滑桿控制、測驗與 RWD 抽屜
└── assets/
    └── icons/
        ├── icon-192.svg        # PWA 192x192 圖示
        └── icon-512.svg        # PWA 512x512 圖示
```

---

## 本機執行與上傳 GitHub Pages 部署指南

本專案採用純標準 ES Modules 與 CDN（無需 npm build 編譯步驟），可直接以任何靜態伺服器執行或一鍵部署至 GitHub Pages。

### 1. 本機預覽

```bash
# 進入專案目錄
cd cell-micro-world

# 使用 Python 內建伺服器啟動
python3 -m http.server 8080

# 或使用 Node.js serve
npx serve . -l 8080
```

開啟瀏覽器前往 `http://localhost:8080` 即可體驗。

### 2. 上傳至 GitHub 並啟用 GitHub Pages

```bash
git init
git add .
git commit -m "feat: 初始化 3D 細胞微觀世界教學平台 (Three.js + Tone.js + CellML + PWA)"
git branch -M main
git remote add origin https://github.com/<你的帳號>/<專案名稱>.git
git push -u origin main
```

推送完成後，前往 GitHub 儲存庫的 **Settings → Pages → Build and deployment**：
- Source 選擇 **Deploy from a branch**
- Branch 選擇 **main**、資料夾選擇 **/ (root)** 並儲存
- 等待約 1 分鐘即可透過 `https://<你的帳號>.github.io/<專案名稱>/` 線上瀏覽並安裝為 PWA！

---

## 授權條款

MIT License
