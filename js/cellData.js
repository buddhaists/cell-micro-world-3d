/**
 * cellData.js
 * 細胞微觀世界教學資料庫、互動角色台詞、CellML/Physiome 模型說明與隨堂測驗題庫
 */

export const ORGANELLE_DATA = {
  panorama: {
    id: 'panorama',
    name: '細胞全景 (Microscopic World)',
    subtitle: '真核細胞微觀生態系總覽',
    category: '全景視角',
    modelRef: 'Pulse / BioGears / CellML 多尺度整合',
    cameraPos: [0, 14, 24],
    cameraTarget: [0, 0.5, 0],
    description:
      '歡迎進入真核細胞的微觀世界！這座直徑約 20 微米的生命城市由磷脂雙層膜包覆，內部包含細胞核指揮中心、粒線體發電廠、內質網與高基氏體物流網絡，以及在微管高速公路上行走的分子馬達。',
    functions: [
      '整合 CellML / OpenCOR 即時計算膜電位與 ATP 合成',
      '可點擊場景中的胞器、林博士、驅動蛋白或奈米探測機進行互動',
      '使用右側生理模擬面板調整葡萄糖、氧氣與溫度觀察 3D 動態變化',
    ],
  },
  nucleus: {
    id: 'nucleus',
    name: '細胞核與核仁 (Nucleus)',
    subtitle: '遺傳資訊指揮總部',
    category: '核心建築',
    modelRef: 'Physiome Model Repository — 基因轉錄動力學',
    cameraPos: [0.5, 5.2, 8.8],
    cameraTarget: [0, 1.2, 0],
    description:
      '細胞核由雙層核膜包圍，表面鑲嵌著核孔複合體 (Nuclear Pores) 負責控管 mRNA 與蛋白質進出。核心深處旋轉的 DNA 雙螺旋儲存著所有生命藍圖，中央高密度的核仁則負責組裝核糖體。',
    functions: [
      '儲存與保護染色體 DNA 遺傳藍圖',
      '透過轉錄作用合成信使 RNA (mRNA)',
      '核仁負責 rRNA 合成與核糖體次單元組裝',
    ],
  },
  mitochondria: {
    id: 'mitochondria',
    name: '粒線體 (Mitochondria)',
    subtitle: '細胞發電廠與 ATP 渦輪站',
    category: '能源設施',
    modelRef: 'OpenCOR / Magnus-Keizer 氧化磷酸化模型',
    cameraPos: [10.5, 4.5, 7.2],
    cameraTarget: [5.8, 0.2, 2.2],
    description:
      '粒線體具有雙層膜構造，內膜向內摺疊形成「嵴 (Cristae)」以大幅增加表面積。內膜上的 ATP 合成酶如同微型水力渦輪，利用質子梯度 (ΔΨm) 高速旋轉，將 ADP 磷酸化為細胞通用能量貨幣 ATP。',
    functions: [
      '進行檸檬酸循環與電子傳遞鏈產生大量 ATP',
      '即時受環境 O₂ 與葡萄糖濃度調控轉速與發光強度',
      '參與胞內鈣離子 (Ca²⁺) 緩衝與細胞凋亡訊號',
    ],
  },
  er: {
    id: 'er',
    name: '內質網 (Endoplasmic Reticulum)',
    subtitle: '蛋白質摺疊與脂質工廠',
    category: '製造工廠',
    modelRef: 'BioGears — 胞內蛋白合成與 Ca²⁺ 儲存庫',
    cameraPos: [-8.5, 4.6, 8.2],
    cameraTarget: [-4.2, 0.8, 1.8],
    description:
      '緊鄰核膜向外延伸的迷宮狀扁囊結構。表面佈滿核糖體的「粗糙內質網」負責合成並摺疊分泌性與膜蛋白；「平滑內質網」則負責脂質合成、解毒與儲存鈣離子 (Ca²⁺)。',
    functions: [
      '粗糙內質網：核糖體轉譯並修飾新生多肽鏈',
      '平滑內質網：合成磷脂質、固醇類與調節 Ca²⁺ 釋放',
      '透過運輸囊泡將加工完成的蛋白質送往高基氏體',
    ],
  },
  golgi: {
    id: 'golgi',
    name: '高基氏體 (Golgi Apparatus)',
    subtitle: '分子物流分揀與包裝中心',
    category: '物流中心',
    modelRef: 'CellML — 囊泡出芽與分泌路徑動力學',
    cameraPos: [-3.5, 4.2, 12.2],
    cameraTarget: [-1.8, -0.4, 6.2],
    description:
      '由多層彎曲扁平囊泡 (Cisternae) 堆疊而成的物流樞紐。接收來自內質網的蛋白質後進行醣基化修飾、貼上分子地址標籤，並以「分泌囊泡」形式出芽，沿著細胞骨架運往細胞膜或溶體。',
    functions: [
      '對蛋白質與脂質進行醣基化與磷酸化修飾',
      '分揀並打包成運輸囊泡送達精準目的地',
      '負責製造溶體 (Lysosome) 所需的水解酶囊泡',
    ],
  },
  lysosome: {
    id: 'lysosome',
    name: '溶體 (Lysosome)',
    subtitle: '酸性酵素回收與防禦站',
    category: '環保設施',
    modelRef: 'Pulse Physiology Engine — 胞內 pH 與自噬作用',
    cameraPos: [7.8, 3.6, -5.2],
    cameraTarget: [4.2, -0.5, -4.8],
    description:
      '內部維持 pH ≈ 4.5–5.0 的酸性球狀胞器，裝載超過 50 種水解酶。能分解老化受損的胞器（細胞自噬）以及外來病原體，將大分子回收為胺基酸與單醣重新利用。',
    functions: [
      '分解受損胞器與異常摺疊蛋白質 (Autophagy)',
      '清除吞噬進入細胞的細菌與病毒顆粒',
      '回收基本生物單體供應細胞再合成',
    ],
  },
  membrane: {
    id: 'membrane',
    name: '細胞膜與離子通道 (Plasma Membrane)',
    subtitle: '選擇性通透邊界與生電閘門',
    category: '邊界防線',
    modelRef: 'CellML — Hodgkin-Huxley (1952) 離子通道方程',
    cameraPos: [13.5, 5.5, 13.5],
    cameraTarget: [8.8, 0.2, 5.2],
    description:
      '由親水頭與疏水尾構成的磷脂雙層膜，鑲嵌著電壓閘控鈉離子 (Na⁺) 與鉀離子 (K⁺) 通道。當您按下「觸發動作電位」時，通道閘門會依 Hodgkin-Huxley 方程式即時開啟並引發去極化電位波！',
    functions: [
      '維持細胞內外滲透壓與離子濃度梯度',
      '透過 Na⁺/K⁺ 離子通道閘門產生動作電位訊號',
      '作為環境感測器接收激素與神經傳導物質',
    ],
  },
  drLin: {
    id: 'drLin',
    name: '微觀導覽員・林博士 (Dr. Lin)',
    subtitle: '可互動奈米生醫探險家',
    category: '互動人物',
    modelRef: '互動導覽 NPC — 支援即時指派巡檢',
    cameraPos: [4.8, 4.5, 10.5],
    cameraTarget: [2.2, 1.5, 5.2],
    description:
      '穿著微觀防護潛水服的細胞生物學家林博士！每當您選擇任何胞器時，林博士會啟動推進背包飛往現場為您導覽。再次點擊他可切換科學小知識並播放語音提示。',
    functions: [
      '點擊即可觸發互動對話與生物學冷知識',
      '點擊任意胞器，林博士會自動飛行至該處陪同觀察',
      '頭盔探照燈會隨細胞代謝狀態調整亮度',
    ],
  },
  kinesin: {
    id: 'kinesin',
    name: '驅動蛋白搬運工 (Kinesin Motor)',
    subtitle: '微管高速公路上的雙足分子馬達',
    category: '運轉物品',
    modelRef: 'OpenSim — 單分子步進力學 (8 nm/step, ~6 pN)',
    cameraPos: [-6.2, 3.8, -4.5],
    cameraTarget: [-2.8, -0.5, -4.8],
    description:
      '真實存在於人體細胞內的「行走蛋白質」！它每消耗 1 分子 ATP 就會在微管軌道上向前跨出精確的 8 奈米，頭頂拖著比自己大上數倍的貨物囊泡。其步速即時受 OpenCOR ATP 濃度與溫度驅動！',
    functions: [
      '消耗 ATP 沿微管正端 (+) 方向雙足交替行走',
      '步進速度與拉力即時連動右側 OpenSim 生物力學儀表板',
      '點擊可切換「加速運輸 / 暫停檢視」模式',
    ],
  },
  probe: {
    id: 'probe',
    name: '奈米探測無人機 (Nano-Probe)',
    subtitle: '自動化生醫掃描載具',
    category: '運轉物品',
    modelRef: 'BioGears / Pulse 即時遙測採樣器',
    cameraPos: [2.5, 6.2, -7.5],
    cameraTarget: [0.5, 3.0, -3.5],
    description:
      '配備旋轉雷射掃描環的微觀無人機，持續巡航於細胞質中量測胞內 pH、氧氣分壓與鈣離子振盪，並將數據即時回傳至場景內的 3D 浮空全息螢幕。',
    functions: [
      '自動巡航掃描各胞器並即時回傳生理數據',
      '點擊可立即指派無人機飛往下一個胞器進行光譜掃描',
      '底部掃描光束會鎖定目標胞器進行量測',
    ],
  },
};

export const DR_LIN_DIALOGUES = [
  '嗨！我是林博士。你知道嗎？人類單一細胞每秒大約消耗 1,000 萬個 ATP 分子！',
  '快看看粒線體內部的金色渦輪——那是 ATP 合成酶，在真實細胞中每分鐘可旋轉高達 9,000 轉！',
  '試著按下右側的「⚡ 觸發動作電位」，觀察細胞膜上的離子通道閘門如何依 Hodgkin-Huxley 方程瞬間開啟！',
  '看見在微管軌道上邁步前進的驅動蛋白 (Kinesin) 了嗎？它可是自然界最精巧的雙足分子機器人！',
  '如果把右側的「氧氣飽和度」調低，你會看到粒線體發光變暗、ATP 速率下降，胞內 pH 也會因無氧代謝略降喔！',
  '高基氏體正不斷出芽分泌囊泡，將內質網剛摺疊好的蛋白質打包送到細胞膜邊界。',
];

export const QUIZ_QUESTIONS = [
  {
    q: '在細胞微觀世界中，哪一個胞器利用質子梯度 (ΔΨm) 驅動 ATP 合成酶渦輪，產生細胞最主要的能量貨幣 ATP？',
    options: ['高基氏體 (Golgi Apparatus)', '粒線體 (Mitochondria)', '溶體 (Lysosome)', '平滑內質網 (Smooth ER)'],
    answer: 1,
    explain: '粒線體內膜上的電子傳遞鏈建立質子電化學梯度，驅動 ATP 合成酶旋轉合成 ATP，是細胞的發電廠。',
  },
  {
    q: '本系統採用 CellML 的 Hodgkin-Huxley 模型模擬動作電位，當膜電位瞬間去極化上升時，主要是哪一種離子通道快速開啟？',
    options: ['鈉離子 (Na⁺) 通道大量內流', '鈣離子 (Ca²⁺) 通道完全關閉', '氯離子 (Cl⁻) 通道大量外流', '水通道蛋白停止運作'],
    answer: 0,
    explain: '依據 Hodgkin-Huxley 方程式，去極化初期由電壓閘控 Na⁺ 通道 (m³h) 快速開啟，導致 Na⁺ 大量湧入胞內。',
  },
  {
    q: '在細胞骨架「微管 (Microtubule)」高速公路上，能消耗 ATP 雙足交替行走、搬運囊泡的分子馬達是？',
    options: ['核糖體 (Ribosome)', '驅動蛋白 (Kinesin)', 'DNA 聚合酶', '磷脂質 (Phospholipid)'],
    answer: 1,
    explain: '驅動蛋白 (Kinesin) 每水解 1 分子 ATP 可沿微管向前跨步 8 nm，單分子最大拉力約 6 pN。',
  },
  {
    q: '蛋白質在粗糙內質網合成並初步摺疊後，會先被運送到哪一個胞器進行醣基化修飾、分揀與打包分泌？',
    options: ['高基氏體 (Golgi Apparatus)', '核仁 (Nucleolus)', '粒線體基質', '細胞核孔'],
    answer: 0,
    explain: '高基氏體是細胞的分子物流中心，負責將來自內質網的蛋白質修飾並打包成囊泡送往指定目的地。',
  },
  {
    q: '當細胞處於「高張溶液 (高滲透壓，如 355 mOsm/L)」環境時，細胞體積會發生什麼變化？',
    options: ['水分湧入導致細胞膨脹', '水分外流導致細胞體積收縮', '體積完全不變', '細胞核會直接消失'],
    answer: 1,
    explain: '高張環境下胞外滲透壓高於胞內，水分經由滲透作用流出細胞，造成細胞體積縮小。',
  },
];
