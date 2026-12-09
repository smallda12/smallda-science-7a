// 互動模擬器與會考配圖；前導單元在 sims-ch0.js、跨科在 sims-cross.js、第 2～5 章在 sims-ch2.js～sims-ch5.js
import { mountCh0Sim, getCh0ExamSvg } from "./sims-ch0.js";
import { mountCrossSim, getCrossExamSvg } from "./sims-cross.js";
import { mountCh2Sim, getCh2ExamSvg } from "./sims-ch2.js";
import { mountCh3Sim, getCh3ExamSvg } from "./sims-ch3.js";
import { mountCh4Sim, getCh4ExamSvg } from "./sims-ch4.js";
import { mountCh5Sim, getCh5ExamSvg } from "./sims-ch5.js";
// 原創高解析互動 SVG 現象模擬器與歷屆會考題向量配圖庫

export function mountSimulator(container, type) {
  if (!container || !type) return;
  if (type === "microscope") renderMicroscopeSim(container);
  else if (type === "cell") renderCellSim(container);
  else if (type === "osmosis") renderOsmosisSim(container);
  else if (type === "levels") renderLevelsSim(container);
  else if (type.startsWith("ch0-")) mountCh0Sim(container, type);
  else if (type.startsWith("ch2-")) mountCh2Sim(container, type);
  else if (type.startsWith("ch3-")) mountCh3Sim(container, type);
  else if (type.startsWith("ch4-")) mountCh4Sim(container, type);
  else if (type.startsWith("ch5-")) mountCh5Sim(container, type);
  else mountCrossSim(container, type); // 跨科主題的尺度模擬器
}

/* ==================== 1. 互動顯微鏡模擬器 ==================== */
function renderMicroscopeSim(el) {
  const state = { scope: "compound", mag: 40, sx: 0, sy: 0 };

  function update() {
    const isComp = state.scope === "compound";
    // 複式顯微鏡 40／100／400×；解剖顯微鏡倍率較低，只給 20／40×（對齊比較表「常見 20×～40×」）
    const scale = state.mag === 20 ? 0.6 : state.mag === 40 ? 1 : state.mag === 100 ? 1.85 : 3.2;
    const bright = state.mag <= 40 ? 1 : state.mag === 100 ? 0.86 : 0.68;
    const magOptions = isComp ? [40, 100, 400] : [20, 40];
    // 複式顯微鏡：影像上下顛倒、左右相反；玻片往右(+x)移，影像往左(-x)移
    const vx = isComp ? -state.sx : state.sx;
    const vy = isComp ? -state.sy : state.sy;
    const transform = isComp
      ? `translate(${160 + vx}, ${120 + vy}) scale(${scale}) rotate(180)`
      : `translate(${160 + vx}, ${120 + vy}) scale(${scale})`;

    const bgColor = `rgb(${Math.round(240 * bright)}, ${Math.round(252 * bright)}, ${Math.round(248 * bright)})`;
    const modeNote = isComp
      ? "<strong>複式顯微鏡（平面倒像）</strong>：視野呈現上下顛倒、左右相反！注意你按「載玻片往左」時，影像反而往右跑；若目標偏在右上方，要把玻片往<strong>右上方</strong>追過去。"
      : "<strong>解剖顯微鏡（立體正像）</strong>：視野方向與實物完全相同！玻片往左移，影像就跟著往左移，適合觀察不透光立體構造（如雄蕊、螞蟻）。";
    const magNote = !isComp
      ? `解剖顯微鏡 ${state.mag}×：倍率較低（常見 20×～40×），轉動倍率調整輪切換；視野寬廣明亮，適合看立體、不透光的表面構造。`
      : state.mag === 40
        ? "低倍率（40×）：視野最寬廣、最明亮、看到的範圍最大（對焦可用粗＋細調節輪）。"
        : state.mag === 100
        ? "中倍率（100×）：影像變大、視野範圍縮小、亮度略暗。"
        : "高倍率（400×）：影像最大、視野最暗且範圍最小！⚠️ 此時<strong>只能轉細調節輪</strong>，不可碰粗調節輪！";

    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">🔬 互動現象模擬｜顯微鏡成像與移動方向實驗室</div>
          <div class="diagram-controls">
            <button class="sim-btn ${isComp ? "active" : ""}" data-scope="compound">複式顯微鏡（倒像）</button>
            <button class="sim-btn ${!isComp ? "active" : ""}" data-scope="stereo">解剖顯微鏡（正像）</button>
            ${magOptions.map((m) => `<button class="sim-btn ${state.mag === m ? "active" : ""}" data-mag="${m}">${m}×</button>`).join("")}
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">
            <svg viewBox="0 0 320 240" aria-label="顯微鏡視野模擬">
              <defs>
                <clipPath id="fovClip"><circle cx="160" cy="120" r="102" /></clipPath>
              </defs>
              <rect width="320" height="240" rx="12" fill="#0f172a" />
              <circle cx="160" cy="120" r="105" fill="#1e293b" stroke="#38bdf8" stroke-width="3" />
              <circle cx="160" cy="120" r="102" fill="${bgColor}" />
              <g clip-path="url(#fovClip)">
                <line x1="58" y1="120" x2="262" y2="120" stroke="#94a3b8" stroke-dasharray="4 4" stroke-width="1" />
                <line x1="160" y1="18" x2="160" y2="222" stroke="#94a3b8" stroke-dasharray="4 4" stroke-width="1" />
                <g transform="${transform}">
                  <rect x="-34" y="-22" width="68" height="44" rx="6" fill="rgba(15,118,110,0.12)" stroke="#0f766e" stroke-width="1.5" />
                  <text x="0" y="10" text-anchor="middle" font-size="30" font-weight="900" fill="#0f172a" font-family="sans-serif">DF</text>
                  <circle cx="-24" cy="-12" r="4" fill="#e11d48" />
                </g>
              </g>
              <text x="160" y="234" text-anchor="middle" font-size="11" fill="#cbd5e1">視野內影像（紅點原在實物左上方）｜倍率 ${state.mag}×</text>
            </svg>
          </div>
          <div class="info-readout">
            <h4>手動移動「載玻片」試試看！</h4>
            <div class="dpad">
              <div></div><button data-move="up" title="載玻片往上移">⬆️</button><div></div>
              <button data-move="left" title="載玻片往左移">⬅️</button>
              <button data-move="reset" title="回中央">◎</button>
              <button data-move="right" title="載玻片往右移">➡️</button>
              <div></div><button data-move="down" title="載玻片往下移">⬇️</button><div></div>
            </div>
            <p>${modeNote}</p>
            <p style="margin-bottom:0;color:#0f766e;font-weight:700;">${magNote}</p>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-scope]").forEach((b) => {
      b.addEventListener("click", () => {
        state.scope = b.dataset.scope;
        // 切換顯微鏡時，目前倍率若不在該顯微鏡的選項內，回到 40×
        const allowed = state.scope === "compound" ? [40, 100, 400] : [20, 40];
        if (!allowed.includes(state.mag)) state.mag = 40;
        update();
      });
    });
    el.querySelectorAll("[data-mag]").forEach((b) => {
      b.addEventListener("click", () => {
        state.mag = Number(b.dataset.mag);
        update();
      });
    });
    el.querySelectorAll("[data-move]").forEach((b) => {
      b.addEventListener("click", () => {
        const d = b.dataset.move;
        if (d === "up") state.sy = Math.max(-45, state.sy - 15);
        if (d === "down") state.sy = Math.min(45, state.sy + 15);
        if (d === "left") state.sx = Math.max(-45, state.sx - 15);
        if (d === "right") state.sx = Math.min(45, state.sx + 15);
        if (d === "reset") { state.sx = 0; state.sy = 0; }
        update();
      });
    });
  }
  update();
}

/* ==================== 2. 動植物細胞互動點擊構造圖 ==================== */
const ORGANELLES = {
  membrane: { name: "細胞膜（動、植物皆有）", role: "城門守衛", desc: "位在細胞最外圍（植物位於細胞壁內側），區隔細胞內外環境並控制物質進出。高溫煮熟會破壞細胞膜功能！" },
  cytoplasm: { name: "細胞質（動、植物皆有）", role: "化學反應工廠", desc: "介於細胞膜與細胞核之間的膠狀溶液，內含多種微小構造，是細胞內許多化學反應進行的場所。" },
  nucleus: { name: "細胞核（動、植物皆有）", role: "總指揮官", desc: "多呈球狀，內含遺傳物質 DNA，控制細胞各項活動。多數有核細胞失去細胞核後會逐漸死亡；成熟紅血球是例外，沒有細胞核仍可運送氧氣約 120 天。加亞甲藍液染色時最清楚！" },
  mitochondria: { name: "粒線體（動、植物皆有）", role: "細胞發電廠", desc: "將養分（葡萄糖）經呼吸作用轉化為能量供細胞使用。⚠️ 會考常考：植物所有器官的活細胞幾乎都具有粒線體！" },
  vacuole: { name: "液泡（動、植物皆有）", role: "儲藏倉庫", desc: "儲存水分、養分與廢物。成熟植物細胞通常具有 1 個佔據很大空間的「中央大液泡」，動物細胞的液泡則較小且多。" },
  wall: { name: "細胞壁（僅植物細胞具有）", role: "鋼鐵城牆", desc: "位於植物細胞膜外側，主要由強韌的「纖維素」構成。保護並支持植物體，也是植物泡清水不會脹破的關鍵！" },
  chloroplast: { name: "葉綠體（僅綠色植物細胞具有）", role: "太陽能發電板", desc: "吸收光能行光合作用製造養分。⚠️ 超級陷阱：洋蔥／鴨跖草表皮細胞與地下根部細胞「沒有」葉綠體，保衛細胞與葉肉細胞才有！" },
};

function renderCellSim(el) {
  const state = { cellType: "plant", selected: "nucleus" };

  function update() {
    const isPlant = state.cellType === "plant";
    if (!isPlant && (state.selected === "wall" || state.selected === "chloroplast")) {
      state.selected = "nucleus";
    }
    const info = ORGANELLES[state.selected];
    const hl = (k) => (state.selected === k ? "#f59e0b" : "none");

    const svg = isPlant
      ? `
        <svg viewBox="0 0 360 250" aria-label="植物細胞互動構造圖">
          <polygon points="60,20 300,20 340,125 300,230 60,230 20,125" fill="#16a34a" stroke="${hl("wall") === "none" ? "#14532d" : "#f59e0b"}" stroke-width="${state.selected === "wall" ? 6 : 3}" data-org="wall" style="cursor:pointer" />
          <polygon points="70,32 290,32 325,125 290,218 70,218 35,125" fill="#dcfce7" stroke="${hl("membrane") === "none" ? "#0f766e" : "#f59e0b"}" stroke-width="${state.selected === "membrane" ? 6 : 3}" data-org="membrane" style="cursor:pointer" />
          <rect x="65" y="42" width="230" height="166" fill="transparent" data-org="cytoplasm" style="cursor:pointer" />
          <!-- 大液泡 -->
          <rect x="82" y="55" width="115" height="138" rx="45" fill="#bae6fd" stroke="${hl("vacuole") === "none" ? "#0284c7" : "#f59e0b"}" stroke-width="${state.selected === "vacuole" ? 5 : 2}" data-org="vacuole" style="cursor:pointer" />
          <text x="140" y="128" text-anchor="middle" font-size="13" font-weight="700" fill="#0369a1" pointer-events="none">大型液泡</text>
          <!-- 細胞核 -->
          <circle cx="248" cy="108" r="34" fill="#c084fc" stroke="${hl("nucleus") === "none" ? "#6b21a8" : "#f59e0b"}" stroke-width="${state.selected === "nucleus" ? 5 : 2}" data-org="nucleus" style="cursor:pointer" />
          <circle cx="248" cy="108" r="12" fill="#6b21a8" pointer-events="none" />
          <text x="248" y="156" text-anchor="middle" font-size="12" font-weight="700" fill="#581c87" pointer-events="none">細胞核</text>
          <!-- 葉綠體 -->
          <ellipse cx="235" cy="54" rx="22" ry="11" fill="#22c55e" stroke="${hl("chloroplast") === "none" ? "#14532d" : "#f59e0b"}" stroke-width="${state.selected === "chloroplast" ? 4 : 2}" data-org="chloroplast" style="cursor:pointer" />
          <ellipse cx="285" cy="175" rx="22" ry="11" fill="#22c55e" stroke="${hl("chloroplast") === "none" ? "#14532d" : "#f59e0b"}" stroke-width="${state.selected === "chloroplast" ? 4 : 2}" data-org="chloroplast" style="cursor:pointer" />
          <!-- 粒線體 -->
          <ellipse cx="218" cy="186" rx="20" ry="10" fill="#fb923c" stroke="${hl("mitochondria") === "none" ? "#9a3412" : "#f59e0b"}" stroke-width="${state.selected === "mitochondria" ? 4 : 2}" data-org="mitochondria" style="cursor:pointer" />
          <text x="180" y="244" text-anchor="middle" font-size="11" fill="#475569">點擊圖中任一構造或右側按鈕查看機能</text>
        </svg>
      `
      : `
        <svg viewBox="0 0 360 250" aria-label="動物細胞互動構造圖">
          <ellipse cx="180" cy="122" rx="135" ry="96" fill="#e0f2fe" stroke="${hl("membrane") === "none" ? "#0284c7" : "#f59e0b"}" stroke-width="${state.selected === "membrane" ? 6 : 3}" data-org="membrane" style="cursor:pointer" />
          <ellipse cx="180" cy="122" rx="124" ry="86" fill="#f0f9ff" data-org="cytoplasm" style="cursor:pointer" />
          <!-- 細胞核 -->
          <circle cx="180" cy="120" r="38" fill="#c084fc" stroke="${hl("nucleus") === "none" ? "#6b21a8" : "#f59e0b"}" stroke-width="${state.selected === "nucleus" ? 5 : 2}" data-org="nucleus" style="cursor:pointer" />
          <circle cx="180" cy="120" r="14" fill="#6b21a8" pointer-events="none" />
          <text x="180" y="174" text-anchor="middle" font-size="12" font-weight="700" fill="#581c87" pointer-events="none">細胞核</text>
          <!-- 粒線體 -->
          <ellipse cx="105" cy="96" rx="22" ry="11" transform="rotate(-25 105 96)" fill="#fb923c" stroke="${hl("mitochondria") === "none" ? "#9a3412" : "#f59e0b"}" stroke-width="${state.selected === "mitochondria" ? 4 : 2}" data-org="mitochondria" style="cursor:pointer" />
          <ellipse cx="255" cy="148" rx="22" ry="11" transform="rotate(20 255 148)" fill="#fb923c" stroke="${hl("mitochondria") === "none" ? "#9a3412" : "#f59e0b"}" stroke-width="${state.selected === "mitochondria" ? 4 : 2}" data-org="mitochondria" style="cursor:pointer" />
          <!-- 小液泡 -->
          <circle cx="248" cy="86" r="16" fill="#bae6fd" stroke="${hl("vacuole") === "none" ? "#0284c7" : "#f59e0b"}" stroke-width="${state.selected === "vacuole" ? 4 : 2}" data-org="vacuole" style="cursor:pointer" />
          <circle cx="115" cy="160" r="13" fill="#bae6fd" stroke="${hl("vacuole") === "none" ? "#0284c7" : "#f59e0b"}" stroke-width="${state.selected === "vacuole" ? 4 : 2}" data-org="vacuole" style="cursor:pointer" />
          <text x="180" y="242" text-anchor="middle" font-size="11" fill="#475569">動物細胞無細胞壁、無葉綠體｜點擊構造查看解說</text>
        </svg>
      `;

    const keys = isPlant
      ? ["wall", "membrane", "cytoplasm", "nucleus", "mitochondria", "vacuole", "chloroplast"]
      : ["membrane", "cytoplasm", "nucleus", "mitochondria", "vacuole"];

    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">🧫 互動構造探索｜點擊認識動、植物細胞構造</div>
          <div class="diagram-controls">
            <button class="sim-btn ${isPlant ? "active" : ""}" data-ct="plant">植物細胞（7 大構造）</button>
            <button class="sim-btn ${!isPlant ? "active" : ""}" data-ct="animal">動物細胞（5 大構造）</button>
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">${svg}</div>
          <div class="info-readout">
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
              ${keys.map((k) => `<button class="sim-btn ${state.selected === k ? "active" : ""}" data-pick="${k}">${ORGANELLES[k].name.split("（")[0]}</button>`).join("")}
            </div>
            <h4>${info.name}｜比喻：${info.role}</h4>
            <p style="margin-bottom:0;">${info.desc}</p>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-ct]").forEach((b) =>
      b.addEventListener("click", () => { state.cellType = b.dataset.ct; update(); })
    );
    el.querySelectorAll("[data-pick], [data-org]").forEach((b) =>
      b.addEventListener("click", () => { state.selected = b.dataset.pick || b.dataset.org; update(); })
    );
  }
  update();
}

/* ==================== 3. 滲透作用即時現象模擬器 ==================== */
function renderOsmosisSim(el) {
  const state = { cell: "rbc", env: "hyper" };

  function update() {
    const isRbc = state.cell === "rbc";
    const envMeta = {
      hyper: {
        label: "濃食鹽水（高張溶液）",
        flow: "進水量 ＜ 出水量（水分大量向外滲透）",
        rbcDesc: "紅血球脫水<strong>萎縮</strong>變皺！",
        plantDesc: "植物細胞膜與細胞質脫水<strong>萎縮</strong>（向內縮離細胞壁），這就是「高麗菜灑鹽出水變軟」的原理！",
        bg: "#fef3c7",
      },
      iso: {
        label: "生理食鹽水（等張溶液）",
        flow: "進水量 ＝ 出水量（水分進出速率大致相等）",
        rbcDesc: "紅血球維持正常的<strong>雙凹圓盤狀</strong>，不萎縮也不破裂。",
        plantDesc: "植物細胞維持正常飽滿形態，體積幾乎不變。",
        bg: "#e0f2fe",
      },
      hypo: {
        label: "清水／蒸餾水（低張溶液）",
        flow: "進水量 ＞ 出水量（水分大量滲入細胞）",
        rbcDesc: "紅血球沒有細胞壁保護，不斷吸水<strong>膨脹甚至破裂</strong>！",
        plantDesc: "植物細胞吸水<strong>膨脹但不會破裂</strong>（因為外圍有堅韌的<strong>細胞壁</strong>撐住！就像萎軟生菜泡水恢復清脆）。",
        bg: "#dcfce7",
      },
    }[state.env];

    let cellSvg = "";
    if (isRbc) {
      if (state.env === "hyper") {
        cellSvg = `<path d="M160,78 L178,94 L198,86 L192,108 L208,125 L190,138 L194,158 L172,150 L158,166 L144,148 L124,154 L132,134 L114,122 L132,108 L126,88 L148,94 Z" fill="#ef4444" stroke="#991b1b" stroke-width="3" />`;
      } else if (state.env === "iso") {
        cellSvg = `<ellipse cx="160" cy="122" rx="52" ry="44" fill="#ef4444" stroke="#991b1b" stroke-width="3" /><ellipse cx="160" cy="122" rx="22" ry="16" fill="#fca5a5" opacity="0.7" />`;
      } else {
        cellSvg = `<circle cx="160" cy="122" r="64" fill="#f87171" stroke="#b91c1c" stroke-width="3" stroke-dasharray="14 6" /><path d="M210,82 L228,68 M218,144 L238,154 M102,88 L84,74" stroke="#dc2626" stroke-width="4" stroke-linecap="round" /><text x="160" y="128" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">膨脹破裂！</text>`;
      }
    } else {
      const inner =
        state.env === "hyper"
          ? `<rect x="115" y="88" width="90" height="68" rx="24" fill="#86efac" stroke="#0f766e" stroke-width="2.5" /><text x="160" y="126" text-anchor="middle" font-size="12" font-weight="900" fill="#14532d">脫水萎縮</text>`
          : state.env === "iso"
          ? `<rect x="94" y="68" width="132" height="108" rx="14" fill="#86efac" stroke="#0f766e" stroke-width="2.5" /><text x="160" y="126" text-anchor="middle" font-size="12" font-weight="900" fill="#14532d">形態不變</text>`
          : `<rect x="86" y="60" width="148" height="124" rx="16" fill="#4ade80" stroke="#0f766e" stroke-width="3" /><text x="160" y="126" text-anchor="middle" font-size="13" font-weight="900" fill="#064e3b">飽滿不破裂</text>`;
      cellSvg = `
        <rect x="80" y="54" width="160" height="136" rx="18" fill="#15803d" stroke="#14532d" stroke-width="5" />
        <rect x="86" y="60" width="148" height="124" rx="14" fill="#f0fdf4" />
        ${inner}
      `;
    }

    const arrows =
      state.env === "hyper"
        ? `<text x="48" y="126" font-size="22" font-weight="900" fill="#0284c7">⬅️ 水出</text><text x="234" y="126" font-size="22" font-weight="900" fill="#0284c7">水出 ➡️</text>`
        : state.env === "iso"
        ? `<text x="30" y="126" font-size="16" font-weight="900" fill="#0284c7">⇄ 進出平衡</text><text x="228" y="126" font-size="16" font-weight="900" fill="#0284c7">進出平衡 ⇄</text>`
        : `<text x="26" y="126" font-size="22" font-weight="900" fill="#0284c7">水進 ➡️</text><text x="224" y="126" font-size="22" font-weight="900" fill="#0284c7">⬅️ 水進</text>`;

    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">💧 互動現象模擬｜動、植物細胞在不同溶液中的滲透變化</div>
          <div class="diagram-controls">
            <button class="sim-btn ${isRbc ? "active" : ""}" data-cell="rbc">動物：紅血球</button>
            <button class="sim-btn ${!isRbc ? "active" : ""}" data-cell="plant">植物：表皮細胞</button>
            <button class="sim-btn ${state.env === "hyper" ? "active" : ""}" data-env="hyper">濃食鹽水</button>
            <button class="sim-btn ${state.env === "iso" ? "active" : ""}" data-env="iso">生理食鹽水</button>
            <button class="sim-btn ${state.env === "hypo" ? "active" : ""}" data-env="hypo">清水／蒸餾水</button>
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">
            <svg viewBox="0 0 320 240" aria-label="滲透作用模擬">
              <rect width="320" height="240" rx="14" fill="${envMeta.bg}" />
              ${cellSvg}
              ${arrows}
              <text x="160" y="224" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">${envMeta.label}｜${envMeta.flow}</text>
            </svg>
          </div>
          <div class="info-readout">
            <h4>觀察結果：${isRbc ? "動物細胞（紅血球）" : "植物細胞（具細胞壁）"}</h4>
            <p><strong>環境</strong>：${envMeta.label}</p>
            <p><strong>水分淨流向</strong>：${envMeta.flow}</p>
            <p style="margin-bottom:0;"><strong>細胞現象</strong>：${isRbc ? envMeta.rbcDesc : envMeta.plantDesc}</p>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-cell]").forEach((b) =>
      b.addEventListener("click", () => { state.cell = b.dataset.cell; update(); })
    );
    el.querySelectorAll("[data-env]").forEach((b) =>
      b.addEventListener("click", () => { state.env = b.dataset.env; update(); })
    );
  }
  update();
}

/* ==================== 4. 生物體組成層次對照圖 ==================== */
function renderLevelsSim(el) {
  const state = { kind: "animal", step: 3 };
  const animalSteps = [
    { name: "1. 細胞", ex: "肌肉細胞、皮膜細胞、神經細胞", desc: "構成生物體構造與功能的基本單位。" },
    { name: "2. 組織", ex: "肌肉組織、皮膜組織、神經組織", desc: "由構造或功能相似的細胞集合形成。" },
    { name: "3. 器官", ex: "胃、小腸、肝臟、心臟、肺", desc: "由數種不同組織集合形成特定功能單位。" },
    { name: "4. 器官系統（動物特有！）", ex: "消化系統、呼吸系統、循環系統、神經系統", desc: "由多個相關功能的器官聯合組成，分工合作維持個體機能。" },
    { name: "5. 個體", ex: "人類、綠繡眼", desc: "所有器官系統協同運作，表現出完整的生命現象。" },
  ];
  const plantSteps = [
    { name: "1. 細胞", ex: "表皮細胞、葉肉細胞、運輸物質的細胞", desc: "構成植物體的基本單位。" },
    { name: "2. 組織", ex: "表皮組織、葉肉組織、輸導組織", desc: "功能相似的植物細胞集合成組織。" },
    { name: "3. 器官", ex: "營養器官（根、莖、葉）；生殖器官（花、果實、種子）", desc: "不同組織集合構成器官。⚠️ 植物沒有「器官系統」！" },
    { name: "4. 個體", ex: "番茄植株、山櫻花、榕樹", desc: "由營養器官與生殖器官直接分工構成完整植物個體。" },
  ];

  function update() {
    const isAnimal = state.kind === "animal";
    const steps = isAnimal ? animalSteps : plantSteps;
    if (state.step >= steps.length) state.step = steps.length - 1;
    const cur = steps[state.step];

    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">🪜 互動階梯圖｜動物體 vs 植物體組成層次對比</div>
          <div class="diagram-controls">
            <button class="sim-btn ${isAnimal ? "active" : ""}" data-k="animal">動物體（5 層：有器官系統）</button>
            <button class="sim-btn ${!isAnimal ? "active" : ""}" data-k="plant">植物體（4 層：無器官系統！）</button>
          </div>
        </div>
        <div class="diagram-body">
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${steps
              .map(
                (s, i) => `
              <button class="sim-btn ${state.step === i ? "active" : ""}" data-st="${i}" style="text-align:left;padding:11px 14px;display:flex;justify-content:space-between;align-items:center;">
                <span>${s.name}</span>
                <span style="font-size:0.8rem;opacity:0.85;">點我看實例 →</span>
              </button>
            `
              )
              .join("")}
          </div>
          <div class="info-readout">
            <h4>${cur.name}</h4>
            <p><strong>代表實例</strong>：${cur.ex}</p>
            <p style="margin-bottom:0;"><strong>層次說明</strong>：${cur.desc}</p>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-k]").forEach((b) =>
      b.addEventListener("click", () => { state.kind = b.dataset.k; state.step = 2; update(); })
    );
    el.querySelectorAll("[data-st]").forEach((b) =>
      b.addEventListener("click", () => { state.step = Number(b.dataset.st); update(); })
    );
  }
  update();
}

/* ==================== 5. 歷屆會考題原創向量 SVG 配圖 ==================== */
export function getExamSvg(type) {
  if (type && type.startsWith("examCh0_")) return getCh0ExamSvg(type);
  if (type && type.startsWith("examCh2_")) return getCh2ExamSvg(type);
  if (type && type.startsWith("examCh3_")) return getCh3ExamSvg(type);
  if (type && type.startsWith("examCh4_")) return getCh4ExamSvg(type);
  if (type && type.startsWith("examCh5_")) return getCh5ExamSvg(type);
  switch (type) {
    case "exam114":
      // 甲～丁旁的文字是原題「博物館提供的說明」，學生要靠它比對現代顯微鏡的功能，不可省略
      return `<svg viewBox="0 0 470 215" aria-label="114會考骨董顯微鏡示意圖與博物館說明">
        <rect width="470" height="215" rx="12" fill="#f8fafc"/>
        <rect x="225" y="18" width="22" height="58" rx="4" fill="#b45309"/>
        <rect x="229" y="76" width="14" height="24" rx="2" fill="#d97706"/>
        <circle cx="256" cy="52" r="10" fill="#f59e0b" stroke="#78350f" stroke-width="2"/>
        <rect x="200" y="114" width="76" height="9" rx="2" fill="#78350f"/>
        <ellipse cx="236" cy="162" rx="20" ry="8" transform="rotate(-22 236 162)" fill="#bae6fd" stroke="#0284c7" stroke-width="2.5"/>
        <rect x="192" y="185" width="90" height="10" rx="4" fill="#451a03"/>
        <line x1="229" y1="86" x2="188" y2="86" stroke="#0f172a" stroke-width="1.5"/>
        <text x="182" y="80" text-anchor="end" font-size="12" font-weight="900" fill="#0f172a">甲：可拆下更換</text>
        <text x="182" y="97" text-anchor="end" font-size="12" font-weight="900" fill="#0f172a">不同倍率的鏡片</text>
        <line x1="200" y1="118" x2="188" y2="122" stroke="#0f172a" stroke-width="1.5"/>
        <text x="182" y="127" text-anchor="end" font-size="12" font-weight="900" fill="#0f172a">丙：可放置樣本</text>
        <line x1="266" y1="52" x2="286" y2="52" stroke="#0f172a" stroke-width="1.5"/>
        <text x="292" y="47" font-size="12" font-weight="900" fill="#0f172a">乙：轉動調整鏡身上下移動，</text>
        <text x="292" y="64" font-size="12" font-weight="900" fill="#0f172a">可使影像清晰</text>
        <line x1="256" y1="160" x2="286" y2="160" stroke="#0f172a" stroke-width="1.5"/>
        <text x="292" y="155" font-size="12" font-weight="900" fill="#0f172a">丁：調整角度可使光線</text>
        <text x="292" y="172" font-size="12" font-weight="900" fill="#0f172a">射入樣本</text>
      </svg>`;
    case "exam109":
      return `<svg viewBox="0 0 420 150" aria-label="109會考解剖顯微鏡與複式顯微鏡成像比較">
        <rect width="420" height="150" rx="12" fill="#f8fafc"/>
        <circle cx="95" cy="70" r="52" fill="#fff" stroke="#0f766e" stroke-width="3"/>
        <circle cx="72" cy="92" r="10" fill="#0f172a"/>
        <path d="M85,55 L120,55 M110,45 L122,55 L110,65" stroke="#0f766e" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="95" y="138" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">解剖顯微鏡 40× 視野（正立）</text>
        <text x="210" y="76" text-anchor="middle" font-size="22" font-weight="900" fill="#d97706">轉成複式 10×4 →</text>
        <circle cx="330" cy="70" r="52" fill="#fff" stroke="#64748b" stroke-width="2" stroke-dasharray="6 4"/>
        <text x="330" y="76" text-anchor="middle" font-size="26" font-weight="900" fill="#94a3b8">？</text>
        <text x="330" y="138" text-anchor="middle" font-size="12" font-weight="700" fill="#475569">複式顯微鏡 40× 視野</text>
      </svg>`;
    case "exam105":
      return `<svg viewBox="0 0 360 175" aria-label="105會考甲乙丙三種物鏡長度">
        <rect width="360" height="175" rx="12" fill="#f8fafc"/>
        <rect x="65" y="20" width="38" height="48" rx="5" fill="#94a3b8" stroke="#334155" stroke-width="2"/>
        <text x="84" y="92" text-anchor="middle" font-size="14" font-weight="900">甲（最短）</text>
        <rect x="160" y="20" width="38" height="78" rx="5" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>
        <text x="179" y="122" text-anchor="middle" font-size="14" font-weight="900">乙（中等）</text>
        <rect x="255" y="20" width="38" height="114" rx="5" fill="#10b981" stroke="#065f46" stroke-width="2"/>
        <text x="274" y="158" text-anchor="middle" font-size="14" font-weight="900">丙（最長）</text>
      </svg>`;
    case "exam104":
      return `<svg viewBox="0 0 320 170" aria-label="104會考甲乙兩種物鏡長度">
        <rect width="320" height="170" rx="12" fill="#f8fafc"/>
        <rect x="78" y="22" width="42" height="58" rx="6" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>
        <text x="99" y="106" text-anchor="middle" font-size="14" font-weight="900">甲（較短）</text>
        <rect x="196" y="22" width="42" height="106" rx="6" fill="#10b981" stroke="#065f46" stroke-width="2"/>
        <text x="217" y="152" text-anchor="middle" font-size="14" font-weight="900">乙（較長）</text>
      </svg>`;
    case "exam107":
      return `<svg viewBox="0 0 380 210" aria-label="107會考植物葉肉細胞構造圖">
        <rect width="380" height="210" rx="12" fill="#f8fafc"/>
        <polygon points="75,20 265,20 300,105 265,190 75,190 40,105" fill="#dcfce7" stroke="#15803d" stroke-width="6"/>
        <circle cx="118" cy="84" r="24" fill="#c084fc" stroke="#6b21a8" stroke-width="2"/>
        <text x="118" y="89" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">甲</text>
        <rect x="155" y="45" width="76" height="94" rx="30" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>
        <text x="193" y="96" text-anchor="middle" font-size="14" font-weight="900" fill="#0369a1">乙</text>
        <ellipse cx="122" cy="148" rx="22" ry="11" fill="#fb923c" stroke="#9a3412" stroke-width="2"/>
        <text x="122" y="153" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">丙</text>
        <ellipse cx="255" cy="146" rx="22" ry="12" fill="#22c55e" stroke="#14532d" stroke-width="2"/>
        <text x="255" y="151" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">丁</text>
      </svg>`;
    case "exam113":
      return `<svg viewBox="0 0 420 155" aria-label="113會考高麗菜灑鹽醃漬示意圖">
        <rect width="420" height="155" rx="12" fill="#f8fafc"/>
        <!-- 正常 -->
        <rect x="20" y="26" width="100" height="82" rx="10" fill="#15803d"/>
        <rect x="27" y="33" width="86" height="68" rx="8" fill="#86efac"/>
        <text x="70" y="132" text-anchor="middle" font-size="12" font-weight="900">正常葉片細胞</text>
        <!-- 小凱：萎縮 -->
        <rect x="160" y="26" width="100" height="82" rx="10" fill="#15803d"/>
        <rect x="167" y="33" width="86" height="68" rx="8" fill="#f0fdf4"/>
        <rect x="184" y="48" width="52" height="38" rx="14" fill="#86efac" stroke="#0f766e" stroke-width="2"/>
        <text x="210" y="132" text-anchor="middle" font-size="12" font-weight="900" fill="#0f766e">小凱的圖（萎縮）</text>
        <!-- 小萍：膨脹 -->
        <rect x="300" y="26" width="100" height="82" rx="10" fill="#15803d"/>
        <rect x="305" y="31" width="90" height="72" rx="10" fill="#4ade80"/>
        <text x="350" y="132" text-anchor="middle" font-size="12" font-weight="900" fill="#64748b">小萍的圖（膨脹）</text>
      </svg>`;
    case "exam102":
      return `<svg viewBox="0 0 420 165" aria-label="102基測未煮與煮過馬鈴薯滲透實驗">
        <rect width="420" height="165" rx="12" fill="#f8fafc"/>
        <!-- 甲組 -->
        <rect x="30" y="35" width="150" height="92" rx="8" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
        <path d="M55,48 L55,112 L155,112 L155,48 L130,48 L130,90 L80,90 L80,48 Z" fill="#fde68a" stroke="#b45309" stroke-width="2"/>
        <rect x="82" y="66" width="46" height="22" fill="#f472b6" opacity="0.7"/>
        <text x="105" y="148" text-anchor="middle" font-size="12" font-weight="900">甲組：未煮過（無測得蔗糖）</text>
        <!-- 乙組 -->
        <rect x="240" y="35" width="150" height="92" rx="8" fill="#fce7f3" stroke="#db2777" stroke-width="2"/>
        <path d="M265,48 L265,112 L365,112 L365,48 L340,48 L340,90 L290,90 L290,48 Z" fill="#fcd34d" stroke="#92400e" stroke-width="2"/>
        <rect x="292" y="66" width="46" height="22" fill="#f472b6" opacity="0.7"/>
        <text x="315" y="148" text-anchor="middle" font-size="12" font-weight="900" fill="#be185d">乙組：煮過（外液測得蔗糖！）</text>
      </svg>`;
    default:
      return getCrossExamSvg(type);
  }
}
