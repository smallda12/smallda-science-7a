// 跨科主題〈世界的各種大小樣貌〉互動模擬器與會考配圖（全部原創 SVG）
// 1. zoom 尺度縮放之旅　2. units 單位階梯換算　3. scalebar 比例尺測量器　4. biomimic 巨觀與微觀放大鏡

export function mountCrossSim(container, type) {
  if (type === "zoom") renderZoomSim(container);
  else if (type === "units") renderUnitsSim(container);
  else if (type === "scalebar") renderScalebarSim(container);
  else if (type === "biomimic") renderBiomimicSim(container);
}

/* ---------- 共用：數字格式 ---------- */
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sup = (n) => String(n).split("").map((c) => SUP[c] ?? c).join("");

// 科學記號：3 × 10⁻¹⁰
function sci(x) {
  if (x === 0) return "0";
  let e = Math.floor(Math.log10(Math.abs(x)));
  let m = Number((x / 10 ** e).toPrecision(4));
  if (Math.abs(m) >= 10) {
    m = Number((m / 10).toPrecision(4));
    e += 1;
  }
  if (e === 0) return String(m); // 10⁰ 對學生不直觀，直接寫數字
  return m === 1 ? `10${sup(e)}` : `${m} × 10${sup(e)}`;
}

// 一般寫法（太大或太小就只給科學記號）
const NF = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 10 });
function plain(x) {
  if (x !== 0 && (Math.abs(x) < 1e-9 || Math.abs(x) >= 1e15)) return null;
  return NF.format(x);
}

// 大倍數用萬、億、兆
function bigZh(r) {
  if (r >= 1e16) return `10${sup(Math.round(Math.log10(r)))}`;
  const units = [
    [1e12, "兆"],
    [1e8, "億"],
    [1e4, "萬"],
  ];
  for (const [v, w] of units) {
    if (r >= v) {
      const n = r / v;
      return `${n >= 100 ? Math.round(n) : Number(n.toPrecision(2))} ${w}`;
    }
  }
  return `${r >= 10 ? Math.round(r) : Number(r.toPrecision(2))}`;
}

/* ==================== 1. 尺度縮放之旅 ==================== */
const ZOOM = [
  { name: "金原子", size: "直徑約 0.3 奈米", m: 3e-10, unit: "奈米（nm）", tool: "特殊的電子顯微鏡", icon: "atom", fact: "原子是組成物質的基本粒子，小到要用特殊的電子顯微鏡才「看」得到。" },
  { name: "水分子", size: "約 0.4 奈米", m: 4e-10, unit: "奈米（nm）", tool: "特殊的電子顯微鏡", icon: "water", fact: "一個水分子由 2 個氫原子和 1 個氧原子組成，所以分子比原子大一點。" },
  { name: "病毒", size: "約 80 奈米", m: 8e-8, unit: "奈米（nm）", tool: "電子顯微鏡", icon: "virus", fact: "病毒比細菌小很多，一般光學顯微鏡看不清楚，要用電子顯微鏡。" },
  { name: "細菌", size: "約 3 微米", m: 3e-6, unit: "微米（μm）", tool: "光學顯微鏡", icon: "bacteria", fact: "細菌大多只有幾微米，用光學顯微鏡就看得到。" },
  { name: "細胞", size: "約 20 微米", m: 2e-5, unit: "微米（μm）", tool: "光學顯微鏡", icon: "cell", fact: "大多數細胞約幾微米到幾十微米，是第 1 章用複式顯微鏡觀察的主角。" },
  { name: "頭髮的直徑", size: "約 60 微米", m: 6e-5, unit: "微米（μm）", tool: "光學顯微鏡", icon: "hair", fact: "頭髮很長，但直徑只有約 60 微米，比人眼極限 0.1 毫米還細一點。" },
  { name: "非洲侏儒鼠", size: "身長約 5 公分", m: 0.05, unit: "公分（cm）", tool: "肉眼", icon: "mouse", fact: "最小的齧齒動物之一，身體大約只有一顆雞蛋那麼大。" },
  { name: "人", size: "約 1.6 公尺", m: 1.6, unit: "公尺（m）", tool: "肉眼", icon: "human", fact: "我們用自己的身體當參考，最容易想像其他東西有多大。" },
  { name: "藍鯨", size: "最長約 30 公尺", m: 30, unit: "公尺（m）", tool: "肉眼", icon: "whale", fact: "地球上最大的動物，大約 6 輛救護車接起來那麼長。" },
  { name: "台北 101", size: "高約 509.2 公尺", m: 509.2, unit: "公尺（m）", tool: "肉眼（站遠一點才看得到全貌）", icon: "tower", fact: "站在大樓裡反而看不到它的全貌——能不能看清楚，也跟觀察的位置有關。" },
  { name: "臺灣島", size: "長約 394 公里", m: 394000, unit: "公里（km）", tool: "從高空或衛星拍攝", icon: "taiwan", fact: "從南到北約 394 公里，要飛到很高的地方才拍得到整座島。" },
  { name: "地球", size: "直徑約 1.27×10⁷ 公尺", m: 1.27e7, unit: "公里（km）", tool: "從太空拍攝", icon: "earth", fact: "地球赤道一圈，大約要八千多萬人肩並肩才圍得起來！" },
  { name: "太陽系", size: "約 10¹³ 公尺", m: 1e13, unit: "公尺（用科學記號）", tool: "太空探測器、望遠鏡", icon: "solar", fact: "放到太陽系裡，地球就像一粒小小的粉末。" },
  { name: "銀河系", size: "寬約 10 萬光年（約 10²¹ 公尺）", m: 1e21, unit: "光年／科學記號", tool: "望遠鏡", icon: "galaxy", fact: "光走一年的距離叫 1 光年，光要走 10 萬年才穿得過銀河系。" },
  { name: "可觀測的宇宙", size: "約 920 億光年（約 10²⁷ 公尺）", m: 1e27, unit: "光年／科學記號", tool: "望遠鏡", icon: "universe", fact: "目前人類能觀測到的宇宙範圍，是自然界已知最大的尺度。" },
];
const EYE_LIMIT = 1e-4; // 人眼極限 0.1 毫米

function zoomIcon(kind) {
  const g = {
    atom: `<circle r="16" fill="#f59e0b"/><ellipse rx="78" ry="26" fill="none" stroke="#0ea5e9" stroke-width="3"/><ellipse rx="78" ry="26" fill="none" stroke="#0ea5e9" stroke-width="3" transform="rotate(60)"/><ellipse rx="78" ry="26" fill="none" stroke="#0ea5e9" stroke-width="3" transform="rotate(-60)"/><circle cx="78" cy="0" r="7" fill="#0369a1"/><circle cx="-39" cy="-67" r="7" fill="#0369a1"/><circle cx="-39" cy="67" r="7" fill="#0369a1"/>`,
    water: `<circle r="48" fill="#ef4444"/><circle cx="-52" cy="38" r="30" fill="#e2e8f0" stroke="#94a3b8" stroke-width="3"/><circle cx="52" cy="38" r="30" fill="#e2e8f0" stroke="#94a3b8" stroke-width="3"/><text y="8" text-anchor="middle" font-size="26" font-weight="900" fill="#fff">O</text><text x="-52" y="47" text-anchor="middle" font-size="22" font-weight="900" fill="#334155">H</text><text x="52" y="47" text-anchor="middle" font-size="22" font-weight="900" fill="#334155">H</text>`,
    virus: `${Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const x1 = Math.cos(a) * 52, y1 = Math.sin(a) * 52, x2 = Math.cos(a) * 76, y2 = Math.sin(a) * 76;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#be123c" stroke-width="5"/><circle cx="${x2}" cy="${y2}" r="8" fill="#e11d48"/>`;
    }).join("")}<circle r="55" fill="#fda4af" stroke="#be123c" stroke-width="4"/><circle cx="-14" cy="-10" r="9" fill="#fb7185"/><circle cx="16" cy="14" r="7" fill="#fb7185"/>`,
    bacteria: `<path d="M60 10 C 85 20, 80 50, 100 60" fill="none" stroke="#65a30d" stroke-width="4"/><path d="M-60 -10 C -85 -25, -80 -50, -100 -55" fill="none" stroke="#65a30d" stroke-width="4"/><rect x="-75" y="-32" width="150" height="64" rx="32" fill="#bef264" stroke="#4d7c0f" stroke-width="4"/><circle cx="-20" cy="-4" r="8" fill="#84cc16"/><circle cx="18" cy="8" r="6" fill="#84cc16"/>`,
    cell: `<path d="M-80 -20 C -70 -75, 30 -85, 70 -45 C 100 -10, 85 55, 30 72 C -30 90, -95 40, -80 -20 Z" fill="#fde68a" stroke="#d97706" stroke-width="4"/><circle cx="0" cy="0" r="24" fill="#c084fc" stroke="#7e22ce" stroke-width="3"/><circle cx="-4" cy="-4" r="8" fill="#7e22ce"/><ellipse cx="45" cy="30" rx="12" ry="6" fill="#f97316"/><ellipse cx="-45" cy="25" rx="10" ry="5" fill="#f97316"/>`,
    hair: `<rect x="-95" y="-26" width="190" height="52" rx="10" fill="#78350f"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${-85 + i * 21} -26 q 10 26 0 52" fill="none" stroke="#a16207" stroke-width="3"/>`).join("")}<line x1="-95" y1="44" x2="95" y2="44" stroke="#0f172a" stroke-width="2"/><text y="68" text-anchor="middle" font-size="16" font-weight="800" fill="#0f172a">直徑約 60 微米</text>`,
    mouse: `<ellipse cx="-20" cy="10" rx="58" ry="36" fill="#a8a29e"/><circle cx="-70" cy="-10" r="22" fill="#a8a29e"/><circle cx="-76" cy="-34" r="12" fill="#d6d3d1"/><circle cx="-80" cy="-12" r="4" fill="#0f172a"/><path d="M36 20 C 70 30, 80 -10, 100 -20" fill="none" stroke="#78716c" stroke-width="4"/><ellipse cx="62" cy="40" rx="26" ry="34" fill="#fef3c7" stroke="#d6d3d1" stroke-width="3"/>`,
    human: `<circle cy="-62" r="20" fill="#fcd34d"/><rect x="-22" y="-40" width="44" height="62" rx="12" fill="#0ea5e9"/><rect x="-20" y="22" width="16" height="58" rx="6" fill="#1e3a8a"/><rect x="4" y="22" width="16" height="58" rx="6" fill="#1e3a8a"/><rect x="-40" y="-36" width="14" height="52" rx="7" fill="#fcd34d"/><rect x="26" y="-36" width="14" height="52" rx="7" fill="#fcd34d"/>`,
    whale: `<path d="M-100 0 C -90 -40, 30 -50, 80 -10 C 92 0, 100 -10, 112 -28 L 108 6 L 118 28 C 100 18, 90 20, 80 22 C 20 50, -90 40, -100 0 Z" fill="#1d4ed8"/><path d="M-90 12 C -40 30, 30 30, 72 16" fill="none" stroke="#bfdbfe" stroke-width="3"/><circle cx="-70" cy="-6" r="4" fill="#fff"/>`,
    tower: `<rect x="-6" y="-100" width="12" height="20" fill="#475569"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${-20 - i * 0.5} ${-80 + i * 20} L ${20 + i * 0.5} ${-80 + i * 20} L ${26 + i * 0.5} ${-62 + i * 20} L ${-26 - i * 0.5} ${-62 + i * 20} Z" fill="#14b8a6" stroke="#0f766e" stroke-width="2"/>`).join("")}<rect x="-30" y="80" width="60" height="18" fill="#0f766e"/>`,
    taiwan: `<path d="M30 -95 C 52 -88, 55 -60, 44 -30 C 36 -5, 30 30, 14 60 C 6 78, -2 92, -8 96 C -14 80, -26 56, -34 30 C -42 4, -38 -30, -22 -58 C -10 -78, 8 -98, 30 -95 Z" fill="#22c55e" stroke="#15803d" stroke-width="4"/><path d="M10 -70 C 0 -30, -4 10, -8 60" fill="none" stroke="#166534" stroke-width="5" opacity="0.5"/>`,
    earth: `<circle r="85" fill="#3b82f6"/><path d="M-50 -55 C -20 -70, 10 -40, -10 -20 C -30 0, -60 -10, -62 -35 Z" fill="#22c55e"/><path d="M15 5 C 50 -10, 70 20, 50 45 C 30 65, 5 40, 15 5 Z" fill="#22c55e"/><path d="M-70 30 C -50 25, -40 50, -55 62 Z" fill="#22c55e"/><ellipse cx="-25" cy="-50" rx="40" ry="8" fill="#fff" opacity="0.5"/>`,
    solar: `<circle r="22" fill="#f59e0b"/>${[40, 58, 78, 98].map((r) => `<circle r="${r}" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 4"/>`).join("")}<circle cx="40" cy="0" r="5" fill="#a8a29e"/><circle cx="-41" cy="41" r="7" fill="#3b82f6"/><circle cx="55" cy="-55" r="7" fill="#ef4444"/><circle cx="-98" cy="0" r="10" fill="#d97706"/>`,
    galaxy: `${Array.from({ length: 140 }, (_, i) => {
      const arm = i % 2, t = (i / 140) * 4.2;
      const a = t * 1.4 + arm * Math.PI;
      const r = 8 + t * 21;
      const jx = ((i * 37) % 11) - 5, jy = ((i * 53) % 11) - 5;
      return `<circle cx="${(Math.cos(a) * r + jx).toFixed(1)}" cy="${(Math.sin(a) * r * 0.62 + jy).toFixed(1)}" r="${(2.6 - t * 0.35).toFixed(2)}" fill="#e0e7ff"/>`;
    }).join("")}<circle r="16" fill="#fef3c7" opacity="0.9"/>`,
    universe: `${Array.from({ length: 70 }, (_, i) => {
      const x = (((i * 73) % 190) - 95), y = (((i * 131) % 190) - 95);
      return x * x + y * y < 9200 ? `<circle cx="${x}" cy="${y}" r="${1 + (i % 3)}" fill="${i % 4 === 0 ? "#f0abfc" : "#c7d2fe"}"/>` : "";
    }).join("")}<path d="M-80 -20 C -40 -40, 0 10, 40 -10 S 80 30, 90 10 M -60 50 C -20 30, 20 60, 60 40 M -30 -80 C -10 -40, 20 -60, 30 -20" fill="none" stroke="#a5b4fc" stroke-width="2" opacity="0.6"/>`,
  }[kind];
  const dark = ["solar", "galaxy", "universe"].includes(kind);
  return { g, bg: dark ? "#0f172a" : kind === "earth" ? "#0b1120" : "#f8fafc" };
}

function renderZoomSim(el) {
  const state = { i: 7 }; // 從「人」開始
  const MIN = -10, MAX = 27;
  const X0 = 30, X1 = 610;
  const xOf = (lg) => X0 + ((lg - MIN) / (MAX - MIN)) * (X1 - X0);
  const marks = [
    [-9, "1 奈米"],
    [-6, "1 微米"],
    [-3, "1 毫米"],
    [0, "1 公尺"],
    [3, "1 公里"],
    [9, "10⁹ m"],
    [15, "10¹⁵ m"],
    [21, "10²¹ m"],
    [27, "10²⁷ m"],
  ];

  function update() {
    const it = ZOOM[state.i];
    const lg = Math.log10(it.m);
    const micro = it.m < EYE_LIMIT;
    const icon = zoomIcon(it.icon);
    const ratio = it.m / 1.6;
    const cmp =
      it.icon === "human"
        ? "這就是我們自己！"
        : ratio >= 1
        ? `大約是人的 <strong>${bigZh(ratio)} 倍</strong>`
        : `大約只有人的 <strong>${bigZh(1 / ratio)} 分之一</strong>`;

    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">🔭 尺度縮放之旅｜從原子到宇宙，拖拉滑桿換尺度</div>
          <div class="diagram-controls">
            <button class="sim-btn" data-step="-1" ${state.i === 0 ? "disabled" : ""}>◀ 再縮小</button>
            <button class="sim-btn" data-step="1" ${state.i === ZOOM.length - 1 ? "disabled" : ""}>再放大 ▶</button>
          </div>
        </div>
        <input type="range" min="0" max="${ZOOM.length - 1}" value="${state.i}" id="zoomRange" aria-label="選擇尺度" style="width:100%;accent-color:#0f766e;margin:4px 0 10px;" />
        <svg viewBox="0 0 640 92" style="width:100%;height:auto;display:block;margin-bottom:12px;" aria-label="以十的次方表示的尺度數線">
          <rect x="${X0}" y="30" width="${xOf(-4) - X0}" height="18" fill="#ede9fe"/>
          <rect x="${xOf(-4)}" y="30" width="${X1 - xOf(-4)}" height="18" fill="#ccfbf1"/>
          <text x="${(X0 + xOf(-4)) / 2}" y="24" text-anchor="middle" font-size="12" font-weight="900" fill="#6d28d9">微觀尺度</text>
          <text x="${(xOf(-4) + X1) / 2}" y="24" text-anchor="middle" font-size="12" font-weight="900" fill="#0f766e">巨觀尺度（肉眼看得到或更大）</text>
          <line x1="${xOf(-4)}" y1="26" x2="${xOf(-4)}" y2="54" stroke="#e11d48" stroke-width="2" stroke-dasharray="3 2"/>
          <text x="${xOf(-4)}" y="88" text-anchor="middle" font-size="10.5" font-weight="800" fill="#e11d48">人眼極限 0.1 毫米</text>
          ${Array.from({ length: MAX - MIN + 1 }, (_, k) => `<line x1="${xOf(MIN + k)}" y1="48" x2="${xOf(MIN + k)}" y2="52" stroke="#94a3b8" stroke-width="1"/>`).join("")}
          ${marks
            .map(([v, t]) => `<line x1="${xOf(v)}" y1="48" x2="${xOf(v)}" y2="56" stroke="#334155" stroke-width="1.5"/><text x="${xOf(v)}" y="70" text-anchor="middle" font-size="10.5" fill="#334155">${t}</text>`)
            .join("")}
          ${ZOOM.map((z, k) => `<circle cx="${xOf(Math.log10(z.m))}" cy="39" r="${k === state.i ? 0 : 3}" fill="#64748b"/>`).join("")}
          <circle cx="${xOf(lg)}" cy="39" r="8" fill="#f59e0b" stroke="#78350f" stroke-width="2"/>
        </svg>
        <div class="diagram-body">
          <div class="svg-stage" style="background:${icon.bg};">
            <svg viewBox="-120 -110 240 220" aria-label="${it.name}示意圖">
              <circle r="108" fill="none" stroke="${micro ? "#8b5cf6" : "#14b8a6"}" stroke-width="4" stroke-dasharray="6 5"/>
              <g>${icon.g}</g>
            </svg>
          </div>
          <div class="info-readout">
            <h4>${it.name}　<span class="section-pill" style="margin:0;background:${micro ? "#ede9fe" : "#ccfbf1"};color:${micro ? "#6d28d9" : "#0f766e"};">${micro ? "微觀尺度" : "巨觀尺度"}</span></h4>
            <p><strong>大小</strong>：${it.size}（≈ ${sci(it.m)} 公尺）</p>
            <p><strong>適合的單位</strong>：${it.unit}</p>
            <p><strong>怎麼觀察</strong>：${it.tool}</p>
            <p><strong>跟人比</strong>：${cmp}</p>
            <p style="margin-bottom:0;">💡 ${it.fact}</p>
          </div>
        </div>
        <p class="muted" style="margin:10px 0 0;font-size:0.85rem;">示意圖只表示「是什麼」，不是真實比例；真正的大小請看上方數線，數線上每一個小刻度代表大了 10 倍。</p>
      </div>
    `;
    el.querySelector("#zoomRange").addEventListener("input", (e) => {
      state.i = Number(e.target.value);
      update();
      el.querySelector("#zoomRange").focus();
    });
    el.querySelectorAll("[data-step]").forEach((b) =>
      b.addEventListener("click", () => {
        state.i = Math.min(ZOOM.length - 1, Math.max(0, state.i + Number(b.dataset.step)));
        update();
      })
    );
  }
  update();
}

/* ==================== 2. 單位階梯換算 ==================== */
const UNITS = [
  { k: "km", name: "公里", e: 3 },
  { k: "m", name: "公尺", e: 0 },
  { k: "cm", name: "公分", e: -2 },
  { k: "mm", name: "毫米", e: -3 },
  { k: "μm", name: "微米", e: -6 },
  { k: "nm", name: "奈米", e: -9 },
];
const PRESETS = [
  { label: "頭髮直徑", v: 60, u: "μm" },
  { label: "金原子直徑", v: 0.3, u: "nm" },
  { label: "人眼極限", v: 0.1, u: "mm" },
  { label: "台北 101", v: 509.2, u: "m" },
  { label: "臺灣島長", v: 394, u: "km" },
];
const PICK = [
  { q: "病毒的大小", a: "奈米" },
  { q: "頭髮的直徑", a: "微米" },
  { q: "鉛筆的長度", a: "公分" },
  { q: "籃球場的長度", a: "公尺" },
  { q: "臺北到高雄的距離", a: "公里" },
  { q: "細菌的長度", a: "微米" },
  { q: "金原子的直徑", a: "奈米" },
  { q: "地球的直徑", a: "公里" },
];

function renderUnitsSim(el) {
  const state = { v: "60", u: "μm", pick: 0, score: 0, tries: 0, feedback: "" };

  function ladderSvg(sel) {
    const steps = ["× 1000", "× 100", "× 10", "× 1000", "× 1000"];
    return `<svg viewBox="0 0 300 300" aria-label="單位階梯：每往下一階數字要乘多少">
      <line x1="70" y1="20" x2="70" y2="280" stroke="#94a3b8" stroke-width="6"/>
      <line x1="200" y1="20" x2="200" y2="280" stroke="#94a3b8" stroke-width="6"/>
      ${UNITS.map((u, i) => {
        const y = 30 + i * 48;
        const on = u.k === sel;
        return `<rect x="62" y="${y - 14}" width="146" height="28" rx="8" fill="${on ? "#0f766e" : "#fff"}" stroke="#0f766e" stroke-width="2"/>
          <text x="135" y="${y + 6}" text-anchor="middle" font-size="16" font-weight="900" fill="${on ? "#fff" : "#0f172a"}">${u.name}（${u.k}）</text>`;
      }).join("")}
      ${steps.map((t, i) => {
        const y = 30 + i * 48 + 24;
        const big = t === "× 1000";
        return `<text x="214" y="${y + 5}" font-size="14" font-weight="900" fill="${big ? "#e11d48" : "#0369a1"}">↓ ${t}</text>`;
      }).join("")}
      <text x="8" y="160" font-size="12.5" font-weight="800" fill="#475569" transform="rotate(-90 8 160)" text-anchor="middle">往下＝單位變小，數字變大</text>
    </svg>`;
  }

  function update() {
    const v = Number(state.v);
    const ok = state.v.trim() !== "" && Number.isFinite(v) && v >= 0;
    const base = UNITS.find((u) => u.k === state.u);
    const meters = ok ? v * 10 ** base.e : 0;
    const item = PICK[state.pick % PICK.length];

    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">📏 單位階梯換算器｜輸入數字，一次換成六種單位</div>
          <div class="diagram-controls">
            ${PRESETS.map((p) => `<button class="sim-btn ${state.v === String(p.v) && state.u === p.u ? "active" : ""}" data-pv="${p.v}" data-pu="${p.u}">${p.label}</button>`).join("")}
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">${ladderSvg(state.u)}</div>
          <div class="info-readout">
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px;">
              <input id="uVal" type="number" min="0" step="any" value="${state.v}" aria-label="輸入數值"
                style="width:9em;font-size:1.05rem;padding:6px 10px;border:1.5px solid #94a3b8;border-radius:10px;font-family:inherit;" />
              <select id="uSel" aria-label="選擇單位" style="font-size:1.05rem;padding:6px 10px;border:1.5px solid #94a3b8;border-radius:10px;font-family:inherit;">
                ${UNITS.map((u) => `<option value="${u.k}" ${u.k === state.u ? "selected" : ""}>${u.name}（${u.k}）</option>`).join("")}
              </select>
            </div>
            ${
              ok
                ? `<table class="compare" style="margin:0;">
                    <tbody>
                      ${UNITS.map((u) => {
                        const x = meters / 10 ** u.e;
                        const p = plain(x);
                        return `<tr${u.k === state.u ? ' style="background:#ccfbf1;font-weight:800;"' : ""}><td>${u.name}</td><td>${p ?? "（太大或太小）"}</td><td>${sci(x)}</td></tr>`;
                      }).join("")}
                    </tbody>
                  </table>
                  <p style="margin:8px 0 0;">📌 換成公尺的科學記號：<strong>${sci(meters)} 公尺</strong></p>`
                : `<p>請輸入 0 或正數。</p>`
            }
          </div>
        </div>

        <div class="concept-box" style="margin-top:16px;">
          <h4>🎯 單位對對碰：下面這個東西，用哪個單位最適合？（答對 ${state.score} / 已作答 ${state.tries}）</h4>
          <p style="font-size:1.15rem;font-weight:900;margin:6px 0 10px;">「${item.q}」</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${["奈米", "微米", "公分", "公尺", "公里"].map((w) => `<button class="sim-btn" data-pick="${w}">${w}</button>`).join("")}
          </div>
          ${state.feedback ? `<p style="margin:10px 0 0;font-weight:800;">${state.feedback}</p>` : ""}
        </div>
      </div>
    `;

    const inp = el.querySelector("#uVal");
    inp.addEventListener("change", () => {
      state.v = inp.value;
      update();
    });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        state.v = inp.value;
        update();
      }
    });
    el.querySelector("#uSel").addEventListener("change", (e) => {
      state.u = e.target.value;
      update();
    });
    el.querySelectorAll("[data-pv]").forEach((b) =>
      b.addEventListener("click", () => {
        state.v = b.dataset.pv;
        state.u = b.dataset.pu;
        update();
      })
    );
    el.querySelectorAll("[data-pick]").forEach((b) =>
      b.addEventListener("click", () => {
        const right = b.dataset.pick === item.a;
        state.tries += 1;
        if (right) state.score += 1;
        state.feedback = right
          ? `✅ 答對了！「${item.q}」用「${item.a}」最剛好。換下一題！`
          : `❌ 用「${b.dataset.pick}」數字會太大或太小喔！「${item.q}」最適合用「${item.a}」。換下一題！`;
        state.pick += 1;
        update();
      })
    );
  }
  update();
}

/* ==================== 3. 比例尺測量器 ==================== */
// bar：比例尺線段在圖上的長度（SVG 單位）；times：物體是線段的幾倍；real：線段代表的真實長度（微米）
const SPECIMENS = [
  { id: "para", name: "草履蟲", real: 40, times: 5, bar: 64 },
  { id: "cheek", name: "口腔皮膜細胞", real: 10, times: 6, bar: 52 },
  { id: "pollen", name: "花粉粒", real: 20, times: 2.5, bar: 80 },
];

function specimenSvg(sp, x0, cy) {
  const L = sp.bar * sp.times;
  if (sp.id === "para") {
    return `<path d="M ${x0} ${cy} C ${x0 + L * 0.08} ${cy - 46}, ${x0 + L * 0.7} ${cy - 58}, ${x0 + L} ${cy - 6} C ${x0 + L * 0.92} ${cy + 40}, ${x0 + L * 0.3} ${cy + 54}, ${x0} ${cy} Z" fill="#bae6fd" stroke="#0369a1" stroke-width="3"/>
      ${Array.from({ length: 34 }, (_, i) => {
        const t = i / 33;
        const x = x0 + L * t;
        const top = cy - 50 * Math.sin(Math.PI * Math.min(1, t * 1.05)) + 4;
        return `<line x1="${x}" y1="${top}" x2="${x - 4}" y2="${top - 7}" stroke="#0369a1" stroke-width="1.4"/>`;
      }).join("")}
      <ellipse cx="${x0 + L * 0.5}" cy="${cy - 4}" rx="${L * 0.09}" ry="16" fill="#7dd3fc" stroke="#0369a1" stroke-width="2"/>
      <path d="M ${x0 + L * 0.38} ${cy + 10} q 18 10 34 0" fill="none" stroke="#0369a1" stroke-width="2.5"/>
      <circle cx="${x0 + L * 0.22}" cy="${cy - 6}" r="9" fill="none" stroke="#0284c7" stroke-width="2"/>
      <circle cx="${x0 + L * 0.8}" cy="${cy - 10}" r="9" fill="none" stroke="#0284c7" stroke-width="2"/>`;
  }
  if (sp.id === "cheek") {
    return `<path d="M ${x0} ${cy - 10} L ${x0 + L * 0.2} ${cy - 70} L ${x0 + L * 0.62} ${cy - 82} L ${x0 + L} ${cy - 30} L ${x0 + L * 0.9} ${cy + 50} L ${x0 + L * 0.42} ${cy + 76} L ${x0 + L * 0.08} ${cy + 46} Z"
        fill="#fbcfe8" stroke="#be185d" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="${x0 + L * 0.5}" cy="${cy - 4}" r="17" fill="#6366f1" opacity="0.85"/>
      ${[0.25, 0.7, 0.35, 0.78].map((t, i) => `<circle cx="${x0 + L * t}" cy="${cy + (i % 2 ? 26 : -34)}" r="3" fill="#be185d" opacity="0.6"/>`).join("")}`;
  }
  const r = L / 2;
  const cx = x0 + r;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fde047" stroke="#a16207" stroke-width="3"/>
    ${Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2;
      return `<line x1="${cx + Math.cos(a) * r}" y1="${cy + Math.sin(a) * r}" x2="${cx + Math.cos(a) * (r + 12)}" y2="${cy + Math.sin(a) * (r + 12)}" stroke="#a16207" stroke-width="3" stroke-linecap="round"/>`;
    }).join("")}
    ${Array.from({ length: 9 }, (_, i) => `<circle cx="${cx + Math.cos(i * 0.7) * r * 0.55 * ((i % 3) / 2 + 0.4)}" cy="${cy + Math.sin(i * 0.7) * r * 0.55 * ((i % 3) / 2 + 0.4)}" r="5" fill="#eab308"/>`).join("")}`;
}

function renderScalebarSim(el) {
  const state = { sp: 0, rx: 40, ry: 200, a1: "", a2: "", a3: "", checked: false, showAns: false };
  const W = 560, H = 300, X0 = 100, CY = 120;

  function update() {
    const sp = SPECIMENS[state.sp];
    const L = sp.bar * sp.times;
    const ansTimes = sp.times;
    const ansReal = sp.real * sp.times;
    const ansMag = 10000 / sp.real;
    const n = Math.ceil(sp.times) + 2;
    const close = (a, b) => a.trim() !== "" && Math.abs(Number(a) - b) <= Math.max(0.05 * b, 0.01);
    const r1 = close(state.a1, ansTimes), r2 = close(state.a2, ansReal), r3 = close(state.a3, ansMag);
    const mark = (r) => (state.checked ? (r ? "✅" : "❌") : "");

    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">📐 比例尺測量器｜拖動黃色量尺，量量看是比例尺的幾倍</div>
          <div class="diagram-controls">
            ${SPECIMENS.map((s, i) => `<button class="sim-btn ${state.sp === i ? "active" : ""}" data-sp="${i}">${s.name}</button>`).join("")}
          </div>
        </div>
        <div class="svg-stage" style="background:#0f172a;">
          <svg id="sbSvg" viewBox="0 0 ${W} ${H}" style="touch-action:none;user-select:none;-webkit-user-select:none;" aria-label="${sp.name}顯微鏡照片示意與比例尺">
            <rect width="${W}" height="${H}" rx="14" fill="#ecfeff"/>
            ${specimenSvg(sp, X0, CY)}
            <line x1="${W - 30 - sp.bar}" y1="${H - 22}" x2="${W - 30}" y2="${H - 22}" stroke="#0f172a" stroke-width="5"/>
            <text x="${W - 30 - sp.bar / 2}" y="${H - 32}" text-anchor="middle" font-size="15" font-weight="900" fill="#0f172a">${sp.real} μm</text>
            <g id="sbRuler" transform="translate(${state.rx},${state.ry})" style="cursor:grab;">
              <rect x="-6" y="-4" width="${sp.bar * n + 12}" height="34" rx="6" fill="#fde047" stroke="#a16207" stroke-width="2" opacity="0.92"/>
              ${Array.from({ length: n + 1 }, (_, i) => `<line x1="${i * sp.bar}" y1="-4" x2="${i * sp.bar}" y2="14" stroke="#713f12" stroke-width="2"/><text x="${i * sp.bar}" y="27" text-anchor="middle" font-size="12" font-weight="900" fill="#713f12">${i}</text>`).join("")}
              ${Array.from({ length: n }, (_, i) => `<line x1="${i * sp.bar + sp.bar / 2}" y1="-4" x2="${i * sp.bar + sp.bar / 2}" y2="6" stroke="#713f12" stroke-width="1.5"/>`).join("")}
            </g>
            ${state.showAns ? `<line x1="${X0}" y1="${CY + 96}" x2="${X0 + L}" y2="${CY + 96}" stroke="#e11d48" stroke-width="3"/><line x1="${X0}" y1="${CY - 90}" x2="${X0}" y2="${CY + 104}" stroke="#e11d48" stroke-width="1.5" stroke-dasharray="4 3"/><line x1="${X0 + L}" y1="${CY - 90}" x2="${X0 + L}" y2="${CY + 104}" stroke="#e11d48" stroke-width="1.5" stroke-dasharray="4 3"/>` : ""}
          </svg>
        </div>
        <p class="muted" style="margin:8px 0 12px;font-size:0.88rem;">量尺上每一格（0→1、1→2…）都跟右下角的比例尺線段一樣長。把量尺的 0 對準${sp.name}的最左端，看最右端落在第幾格。假設照片印出來時，比例尺線段長 <strong>1 公分</strong>（1 公分＝10000 微米）。</p>
        <div class="outline-grid">
          <div class="concept-box">
            <h4>① ${sp.name}是比例尺的幾倍？ ${mark(r1)}</h4>
            <input data-a="a1" type="number" step="any" value="${state.a1}" aria-label="倍數" style="width:7em;font-size:1rem;padding:5px 8px;border:1.5px solid #94a3b8;border-radius:8px;" /> 倍
          </div>
          <div class="concept-box">
            <h4>② 真實長度約多少微米？ ${mark(r2)}</h4>
            <input data-a="a2" type="number" step="any" value="${state.a2}" aria-label="真實長度" style="width:7em;font-size:1rem;padding:5px 8px;border:1.5px solid #94a3b8;border-radius:8px;" /> 微米
          </div>
          <div class="concept-box">
            <h4>③ 照片的放大倍率是幾倍？ ${mark(r3)}</h4>
            <input data-a="a3" type="number" step="any" value="${state.a3}" aria-label="放大倍率" style="width:7em;font-size:1rem;padding:5px 8px;border:1.5px solid #94a3b8;border-radius:8px;" /> 倍
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button class="btn-primary" id="sbCheck">✔ 對答案</button>
          <button class="btn-outline" id="sbShow">${state.showAns ? "隱藏解答" : "💡 看解答"}</button>
        </div>
        ${
          state.showAns
            ? `<div class="explain-box">① 量尺顯示${sp.name}長 <strong>${ansTimes} 格</strong>，是比例尺的 ${ansTimes} 倍。<br/>② 真實長度 ＝ ${sp.real} 微米 × ${ansTimes} ＝ <strong>${ansReal} 微米</strong>。<br/>③ 放大倍率 ＝ 10000 微米 ÷ ${sp.real} 微米 ＝ <strong>${ansMag} 倍</strong>。</div>`
            : ""
        }
      </div>
    `;

    el.querySelectorAll("[data-sp]").forEach((b) =>
      b.addEventListener("click", () => {
        Object.assign(state, { sp: Number(b.dataset.sp), rx: 40, ry: 200, a1: "", a2: "", a3: "", checked: false, showAns: false });
        update();
      })
    );
    el.querySelectorAll("[data-a]").forEach((inp) =>
      inp.addEventListener("input", () => {
        state[inp.dataset.a] = inp.value;
        state.checked = false;
      })
    );
    el.querySelector("#sbCheck").addEventListener("click", () => {
      state.checked = true;
      update();
    });
    el.querySelector("#sbShow").addEventListener("click", () => {
      state.showAns = !state.showAns;
      update();
    });

    // 拖曳量尺：只改 transform，不重畫整個面板
    const svg = el.querySelector("#sbSvg");
    const ruler = el.querySelector("#sbRuler");
    let drag = null;
    const toSvg = (e) => {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    };
    ruler.addEventListener("pointerdown", (e) => {
      e.preventDefault(); // 避免拖曳時反白選到刻度數字
      const p = toSvg(e);
      drag = { dx: p.x - state.rx, dy: p.y - state.ry };
      ruler.setPointerCapture(e.pointerId);
      ruler.style.cursor = "grabbing";
    });
    ruler.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const p = toSvg(e);
      state.rx = Math.round(Math.min(W - 40, Math.max(-sp.bar * (n - 1), p.x - drag.dx)));
      state.ry = Math.round(Math.min(H - 34, Math.max(4, p.y - drag.dy)));
      ruler.setAttribute("transform", `translate(${state.rx},${state.ry})`);
    });
    const end = () => {
      drag = null;
      ruler.style.cursor = "grab";
    };
    ruler.addEventListener("pointerup", end);
    ruler.addEventListener("pointercancel", end);
  }
  update();
}

/* ==================== 4. 巨觀與微觀放大鏡 ==================== */
function hexPath(cx, cy, r) {
  return (
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      return `${i ? "L" : "M"}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    }).join(" ") + " Z"
  );
}
function hexGrid(r, x0, y0, x1, y1, style) {
  const w = Math.sqrt(3) * r, h = 1.5 * r;
  let out = "";
  for (let row = 0, y = y0; y < y1 + r; row++, y += h) {
    for (let x = x0 + (row % 2 ? w / 2 : 0); x < x1 + w; x += w) out += `<path d="${hexPath(x, y, r)}" ${style}/>`;
  }
  return out;
}

const BIO = {
  feather: {
    name: "鳥的飛行羽毛",
    levels: [
      {
        tool: "肉眼",
        see: "一根完整的羽毛，排列得很密；用手指撥開後，又會自己黏回去。",
        why: "只看得到「黏在一起」，還不知道為什麼會黏。",
        svg: `<path d="M60 230 C 140 160, 250 90, 345 30" fill="none" stroke="#475569" stroke-width="5"/>
          <path d="M75 220 C 120 120, 250 40, 345 30 C 330 90, 230 190, 75 220 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>
          ${Array.from({ length: 16 }, (_, i) => {
            const t = 0.12 + i * 0.05;
            const x = 60 + 285 * t, y = 230 - 200 * t;
            return `<line x1="${x}" y1="${y}" x2="${x - 18 - i}" y2="${y - 40 + i}" stroke="#94a3b8" stroke-width="1.5"/><line x1="${x}" y1="${y}" x2="${x + 30 - i}" y2="${y + 20 - i}" stroke="#94a3b8" stroke-width="1.5"/>`;
          }).join("")}
          <path d="M190 130 l 12 -4 l 6 12" fill="none" stroke="#e11d48" stroke-width="3"/>
          <text x="228" y="160" font-size="15" font-weight="900" fill="#e11d48">撥開又黏回去？</text>`,
      },
      {
        tool: "放大鏡（約 10 倍）",
        see: "中間是一根<strong>羽軸</strong>，兩旁長出一片一片平行的<strong>羽枝</strong>。",
        why: "羽枝排得很整齊，但還是看不出它們怎麼連在一起。",
        svg: `<rect x="40" y="20" width="22" height="220" rx="8" fill="#94a3b8"/>
          ${Array.from({ length: 11 }, (_, i) => `<line x1="62" y1="${28 + i * 20}" x2="370" y2="${-30 + i * 20}" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>`).join("")}
          <rect x="48" y="226" width="80" height="26" rx="8" fill="#0f172a"/><text x="88" y="244" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">羽軸</text>
          <rect x="280" y="226" width="80" height="26" rx="8" fill="#0f766e"/><text x="320" y="244" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">羽枝</text>`,
      },
      {
        tool: "複式顯微鏡（約 100 倍以上）",
        see: "羽枝上還有更細的<strong>羽小枝</strong>；一邊的羽小枝末端有小小的<strong>倒鉤</strong>，勾住隔壁那一排羽小枝。",
        why: "答案找到了！倒鉤勾住羽小枝，羽枝才能維持整齊，風吹不亂。這跟魔鬼氈「勾子勾細環」的道理很像。",
        svg: `<line x1="20" y1="60" x2="380" y2="40" stroke="#475569" stroke-width="12" stroke-linecap="round"/>
          <line x1="20" y1="210" x2="380" y2="190" stroke="#475569" stroke-width="12" stroke-linecap="round"/>
          ${Array.from({ length: 9 }, (_, i) => {
            const x = 50 + i * 38;
            return `<path d="M${x} ${58 - i * 2} L ${x + 18} ${132 - i * 2} q 4 10 -8 10" fill="none" stroke="#0f766e" stroke-width="3.5" stroke-linecap="round"/>
              <path d="M${x + 10} ${206 - i * 2} L ${x + 22} ${128 - i * 2}" fill="none" stroke="#7c3aed" stroke-width="3.5" stroke-linecap="round"/>`;
          }).join("")}
          <circle cx="64" cy="137" r="15" fill="none" stroke="#e11d48" stroke-width="3"/>
          <rect x="88" y="150" width="122" height="24" rx="6" fill="#fff" opacity="0.92"/>
          <text x="96" y="168" font-size="14" font-weight="900" fill="#e11d48">倒鉤勾住羽小枝</text>
          <text x="300" y="28" font-size="14" font-weight="900" fill="#0f172a">羽枝</text>
          <text x="300" y="234" font-size="14" font-weight="900" fill="#0f172a">羽枝</text>`,
      },
    ],
  },
  lotus: {
    name: "蓮花的葉子",
    levels: [
      {
        tool: "肉眼",
        see: "水落在蓮葉上，縮成一顆顆圓滾滾的<strong>水珠</strong>，葉子一斜就滾走。",
        why: "看得到「不沾水」，但看不出葉面有什麼秘密。",
        svg: `<circle cx="200" cy="130" r="112" fill="#4ade80" stroke="#15803d" stroke-width="4"/>
          ${Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return `<line x1="200" y1="130" x2="${200 + Math.cos(a) * 108}" y2="${130 + Math.sin(a) * 108}" stroke="#16a34a" stroke-width="2"/>`;
          }).join("")}
          <circle cx="200" cy="130" r="8" fill="#15803d"/>
          ${[[150, 90, 16], [250, 110, 22], [180, 185, 13], [255, 180, 10], [120, 150, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 4}" fill="#fff"/>`).join("")}`,
      },
      {
        tool: "顯微鏡（約 10～15 微米的突起）",
        see: "葉面不是平的，而是布滿許多<strong>小突起</strong>；水珠只碰到突起的頂端，底下都是空氣。",
        why: "水珠和葉面接觸的地方很少，所以水珠會保持圓球形，輕輕一滾就掉。",
        svg: `<rect x="10" y="190" width="380" height="60" fill="#16a34a"/>
          ${Array.from({ length: 13 }, (_, i) => `<path d="M${14 + i * 29} 190 q 14 -44 28 0" fill="#4ade80" stroke="#15803d" stroke-width="2"/>`).join("")}
          <circle cx="200" cy="100" r="62" fill="#bae6fd" stroke="#0284c7" stroke-width="3" opacity="0.92"/>
          <circle cx="178" cy="78" r="14" fill="#fff" opacity="0.8"/>
          <text x="200" y="180" text-anchor="middle" font-size="13" font-weight="900" fill="#0f172a">空氣</text>
          <circle cx="80" cy="146" r="7" fill="#78350f"/><circle cx="300" cy="148" r="6" fill="#78350f"/>`,
      },
      {
        tool: "電子顯微鏡（奈米尺度）",
        see: "每個突起上還長滿更小的<strong>蠟質顆粒</strong>，讓葉面非常<strong>疏水</strong>；髒汙沾到水珠上，就跟著水珠一起滾走。",
        why: "這就是「蓮葉自潔效應」。防潑水外套、防潑水雨傘就是模仿這種疏水結構。",
        svg: `<rect x="10" y="200" width="380" height="50" fill="#16a34a"/>
          ${[90, 300].map((cx) => `<path d="M${cx - 70} 200 q 70 -150 140 0" fill="#4ade80" stroke="#15803d" stroke-width="3"/>${Array.from({ length: 13 }, (_, i) => {
            const a = Math.PI * (0.08 + i * 0.07);
            return `<circle cx="${(cx - Math.cos(a) * 66).toFixed(1)}" cy="${(200 - Math.sin(a) * 75).toFixed(1)}" r="6" fill="#f0fdf4" stroke="#15803d" stroke-width="1.5"/>`;
          }).join("")}`).join("")}
          <path d="M60 110 C 60 30, 340 30, 340 110 L 330 122 L 70 122 Z" fill="#bae6fd" stroke="#0284c7" stroke-width="3" opacity="0.9"/>
          <circle cx="200" cy="66" r="10" fill="#78350f"/>
          <text x="214" y="60" font-size="13" font-weight="900" fill="#78350f">髒汙黏在水珠上</text>
          <text x="196" y="175" text-anchor="middle" font-size="13" font-weight="900" fill="#0f172a">蠟質小顆粒</text>`,
      },
    ],
  },
  velcro: {
    name: "魔鬼氈",
    levels: [
      {
        tool: "肉眼",
        see: "鞋子上的魔鬼氈，一面摸起來刺刺的、一面毛毛的，壓在一起就黏住。",
        why: "知道它會黏，但看不出是怎麼黏的。",
        svg: `<rect x="30" y="60" width="340" height="60" rx="12" fill="#1e293b"/>
          ${Array.from({ length: 40 }, (_, i) => `<circle cx="${42 + (i % 20) * 16.5}" cy="${76 + Math.floor(i / 20) * 28}" r="3" fill="#475569"/>`).join("")}
          <rect x="30" y="150" width="340" height="60" rx="12" fill="#334155"/>
          ${Array.from({ length: 60 }, (_, i) => `<path d="M${38 + (i % 30) * 11} ${162 + Math.floor(i / 30) * 24} q 5 -8 10 0" fill="none" stroke="#94a3b8" stroke-width="2"/>`).join("")}
          <text x="200" y="45" text-anchor="middle" font-size="14" font-weight="900" fill="#0f172a">刺刺的一面</text>
          <text x="200" y="240" text-anchor="middle" font-size="14" font-weight="900" fill="#0f172a">毛毛的一面</text>`,
      },
      {
        tool: "放大鏡",
        see: "刺刺的那一面是一排排小<strong>勾子</strong>；毛毛的那一面是許多小<strong>細環</strong>。",
        why: "兩面的形狀不一樣，剛好可以互相配合。",
        svg: `<rect x="20" y="20" width="360" height="24" fill="#1e293b"/>
          ${Array.from({ length: 11 }, (_, i) => `<path d="M${40 + i * 32} 44 L ${40 + i * 32} 110 q 0 16 -14 12" fill="none" stroke="#0f766e" stroke-width="4" stroke-linecap="round"/>`).join("")}
          <rect x="20" y="216" width="360" height="24" fill="#334155"/>
          ${Array.from({ length: 12 }, (_, i) => `<ellipse cx="${36 + i * 30}" cy="176" rx="14" ry="40" fill="none" stroke="#7c3aed" stroke-width="3"/>`).join("")}
          <text x="388" y="80" text-anchor="end" font-size="14" font-weight="900" fill="#0f766e">勾子</text>
          <text x="388" y="132" text-anchor="end" font-size="14" font-weight="900" fill="#7c3aed">細環</text>`,
      },
      {
        tool: "顯微鏡",
        see: "壓在一起時，<strong>勾子勾住細環</strong>，很多個勾子一起出力，就黏得很牢。",
        why: "靈感來自牛蒡種子前端的倒鉤：它會勾在動物的毛上被帶走。好黏又好撕，所以鞋子、書包都在用。",
        svg: `<rect x="20" y="20" width="360" height="26" fill="#1e293b"/>
          <rect x="20" y="214" width="360" height="26" fill="#334155"/>
          ${[90, 200, 310].map((x) => `<ellipse cx="${x - 8}" cy="160" rx="26" ry="56" fill="none" stroke="#7c3aed" stroke-width="5"/><path d="M${x} 46 L ${x} 108 C ${x} 140, ${x - 40} 140, ${x - 36} 112" fill="none" stroke="#0f766e" stroke-width="6" stroke-linecap="round"/>`).join("")}
          <circle cx="184" cy="122" r="22" fill="none" stroke="#e11d48" stroke-width="3"/>
          <text x="212" y="96" font-size="14" font-weight="900" fill="#e11d48">勾子勾住細環</text>`,
      },
    ],
  },
  eye: {
    name: "蜻蜓的複眼",
    levels: [
      {
        tool: "肉眼",
        see: "蜻蜓頭上有兩顆又大又圓的眼睛。",
        why: "看起來就是「一顆眼睛」。",
        svg: `<ellipse cx="200" cy="170" rx="70" ry="50" fill="#475569"/>
          <circle cx="140" cy="110" r="62" fill="#0ea5e9" stroke="#0369a1" stroke-width="4"/>
          <circle cx="260" cy="110" r="62" fill="#0ea5e9" stroke="#0369a1" stroke-width="4"/>
          <circle cx="120" cy="88" r="16" fill="#e0f2fe" opacity="0.7"/><circle cx="240" cy="88" r="16" fill="#e0f2fe" opacity="0.7"/>`,
      },
      {
        tool: "放大鏡",
        see: "眼睛表面好像有細細的格紋。",
        why: "開始覺得「這不是一整顆眼睛」，但還看不清楚。",
        svg: `<defs><clipPath id="eyeClip1"><circle cx="200" cy="130" r="115"/></clipPath></defs>
          <circle cx="200" cy="130" r="115" fill="#38bdf8"/>
          <g clip-path="url(#eyeClip1)">${hexGrid(9, 80, 10, 320, 250, 'fill="none" stroke="#0369a1" stroke-width="1" opacity="0.55"')}</g>
          <circle cx="200" cy="130" r="115" fill="none" stroke="#0369a1" stroke-width="4"/>`,
      },
      {
        tool: "顯微鏡",
        see: "複眼由許多<strong>六角形的小眼</strong>緊密排在一起，每個小眼都是一個小單位。",
        why: "每個小眼只能分辨明暗和顏色，許多小眼的訊息拼起來才成為畫面；視野很寬，難怪蜻蜓很難抓。",
        svg: `${hexGrid(30, 0, 0, 400, 260, 'fill="#7dd3fc" stroke="#0369a1" stroke-width="3"')}
          <path d="${hexPath(200, 135, 30)}" fill="#f59e0b" stroke="#b45309" stroke-width="4"/>
          <text x="200" y="141" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">小眼</text>`,
      },
    ],
  },
};

function renderBiomimicSim(el) {
  const state = { k: "feather", lv: 0 };
  function update() {
    const sub = BIO[state.k];
    const L = sub.levels[state.lv];
    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">🔍 巨觀與微觀放大鏡｜同一個東西，放大後看到的原因不一樣</div>
          <div class="diagram-controls">
            ${Object.entries(BIO).map(([k, v]) => `<button class="sim-btn ${state.k === k ? "active" : ""}" data-bk="${k}">${v.name}</button>`).join("")}
          </div>
        </div>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:2px 0 12px;">
          <span style="font-weight:800;">🔎 放大程度：</span>
          ${sub.levels.map((x, i) => `<button class="sim-btn ${state.lv === i ? "active" : ""}" data-lv="${i}">${["① 肉眼", "② 放大", "③ 再放大"][i]}</button>`).join("")}
          <input type="range" min="0" max="2" value="${state.lv}" id="bioRange" aria-label="放大程度" style="flex:1;min-width:140px;accent-color:#0f766e;" />
        </div>
        <div class="diagram-body">
          <div class="svg-stage"><svg viewBox="0 0 400 260" aria-label="${sub.name}：${L.tool}">${L.svg}</svg></div>
          <div class="info-readout">
            <h4>${sub.name}｜${L.tool}</h4>
            <p><strong>看到什麼</strong>：${L.see}</p>
            <p style="margin-bottom:0;"><strong>能解釋什麼</strong>：${L.why}</p>
            <span class="section-pill" style="margin-top:10px;background:${state.lv === 0 ? "#ccfbf1" : "#ede9fe"};color:${state.lv === 0 ? "#0f766e" : "#6d28d9"};">${state.lv === 0 ? "巨觀尺度的觀察" : "微觀尺度的觀察"}</span>
          </div>
        </div>
      </div>
    `;
    el.querySelectorAll("[data-bk]").forEach((b) => b.addEventListener("click", () => { state.k = b.dataset.bk; state.lv = 0; update(); }));
    el.querySelectorAll("[data-lv]").forEach((b) => b.addEventListener("click", () => { state.lv = Number(b.dataset.lv); update(); }));
    el.querySelector("#bioRange").addEventListener("input", (e) => {
      state.lv = Number(e.target.value);
      update();
      el.querySelector("#bioRange").focus();
    });
  }
  update();
}

/* ==================== 會考配圖（原創向量重繪） ==================== */
export function getCrossExamSvg(type) {
  if (type === "examX115") {
    // 115 會考：圖（一）尺度數線、圖（二）顯微鏡畫面與 20 μm 比例尺（標籤錯開兩排，避免擠在一起）
    const X0 = 40, X1 = 520, D = (X1 - X0) / 7, LINE = 140;
    const xOf = (lg) => X0 + (lg + 9) * D; // lg：以公尺為單位的 log10，1 nm＝-9
    const ticks = ["1 nm", "10 nm", "100 nm", "1 μm", "10 μm", "100 μm", "1 mm", "1 cm"];
    const items = [
      { a: Math.log10(5e-9), b: null, size: "5 nm", name: "血紅素蛋白", c: "#dc2626", row: 0 },
      { a: Math.log10(20e-9), b: Math.log10(300e-9), size: "20～300 nm", name: "病毒", c: "#7c3aed", row: 1 },
      { a: Math.log10(0.5e-6), b: -6, size: "0.5～1 μm", name: "粒線體", c: "#ea580c", row: 0 },
      { a: -5, b: Math.log10(30e-6), size: "10～30 μm", name: "細胞", c: "#0f766e", row: 1 },
    ];
    const mark = (it) => {
      const xa = xOf(it.a), xb = it.b === null ? xa : xOf(it.b), xm = (xa + xb) / 2;
      const ty = it.row === 0 ? 44 : 84;
      return `${it.b === null ? `<circle cx="${xa}" cy="${LINE - 16}" r="6" fill="${it.c}"/>` : `<line x1="${xa}" y1="${LINE - 16}" x2="${xb}" y2="${LINE - 16}" stroke="${it.c}" stroke-width="6" stroke-linecap="round"/>`}
        <line x1="${xm}" y1="${ty + 22}" x2="${xm}" y2="${LINE - 24}" stroke="${it.c}" stroke-width="1.5" stroke-dasharray="3 2"/>
        <text x="${xm}" y="${ty}" text-anchor="middle" font-size="14" font-weight="800">${it.size}</text>
        <text x="${xm}" y="${ty + 17}" text-anchor="middle" font-size="14" font-weight="800">${it.name}</text>`;
    };
    const blobs = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 7; c++) {
        const cx = 76 + c * 66 + (r % 2) * 30, cy = 236 + r * 32;
        if (cx > 500) continue;
        const pts = Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2;
          const rr = 15 + (((r * 7 + c * 3 + i) * 13) % 5);
          return `${(cx + Math.cos(a) * rr * 1.25).toFixed(1)},${(cy + Math.sin(a) * rr * 0.62).toFixed(1)}`;
        }).join(" ");
        blobs.push(`<polygon points="${pts}" fill="#9ca3af" stroke="#4b5563" stroke-width="1.5"/>`);
      }
    }
    return `<svg viewBox="0 0 560 380" style="max-height:440px;" aria-label="115會考尺度數線與顯微鏡畫面示意圖">
      <rect width="560" height="380" rx="12" fill="#f8fafc"/>
      <text x="280" y="22" text-anchor="middle" font-size="15" font-weight="900">圖（一）</text>
      <line x1="${X0}" y1="${LINE}" x2="${X1}" y2="${LINE}" stroke="#0f172a" stroke-width="2"/>
      ${ticks.map((t, i) => `<line x1="${X0 + i * D}" y1="${LINE - 6}" x2="${X0 + i * D}" y2="${LINE + 6}" stroke="#0f172a" stroke-width="2"/><text x="${X0 + i * D}" y="${LINE + 24}" text-anchor="middle" font-size="13">${t}</text>`).join("")}
      ${items.map(mark).join("")}
      <path d="M ${xOf(-2.75)} ${LINE - 16} C ${xOf(-2.55)} ${LINE - 30}, ${xOf(-2.25)} ${LINE - 30}, ${xOf(-2.15)} ${LINE - 18} C ${xOf(-2.25)} ${LINE - 6}, ${xOf(-2.55)} ${LINE - 4}, ${xOf(-2.75)} ${LINE - 16} Z" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
      <text x="${xOf(-2.45)}" y="${LINE - 40}" text-anchor="middle" font-size="14" font-weight="800">斑馬魚幼魚</text>
      <text x="280" y="196" text-anchor="middle" font-size="15" font-weight="900">圖（二）</text>
      <rect x="40" y="206" width="480" height="140" rx="8" fill="#e5e7eb" stroke="#6b7280"/>
      ${blobs.join("")}
      <rect x="52" y="318" width="70" height="24" rx="4" fill="#e5e7eb" opacity="0.92"/>
      <line x1="58" y1="336" x2="${58 + 38}" y2="336" stroke="#0f172a" stroke-width="4"/>
      <text x="${58 + 19}" y="328" text-anchor="middle" font-size="13" font-weight="900">20 μm</text>
      <rect x="430" y="322" width="80" height="22" rx="4" fill="#fff" opacity="0.92"/>
      <line x1="434" y1="332" x2="412" y2="310" stroke="#0f172a" stroke-width="1.5"/>
      <text x="438" y="338" font-size="13" font-weight="900">灰色斑塊</text>
      <text x="280" y="368" text-anchor="middle" font-size="11.5" fill="#64748b">（依原題重新繪製的示意圖）</text>
    </svg>`;
  }
  if (type === "examX111") {
    return `<svg viewBox="0 0 460 140" aria-label="111會考體積尺度數線示意圖">
      <rect width="460" height="140" rx="12" fill="#f8fafc"/>
      <text x="30" y="58" font-size="16" font-weight="900">小</text>
      <line x1="56" y1="52" x2="410" y2="52" stroke="#0f172a" stroke-width="2.5"/>
      <path d="M410 44 L 426 52 L 410 60 Z" fill="#0f172a"/>
      <text x="434" y="58" font-size="16" font-weight="900">大</text>
      <text x="390" y="32" font-size="14" font-weight="900">體積</text>
      ${[[70, "甲"], [120, "乙"], [320, "丙"], [360, "丁"]].map(([x, t]) => `<line x1="${x}" y1="96" x2="${x}" y2="58" stroke="#0f172a" stroke-width="2"/><path d="M${x - 6} 66 L ${x} 56 L ${x + 6} 66" fill="none" stroke="#0f172a" stroke-width="2"/><text x="${x}" y="118" text-anchor="middle" font-size="16" font-weight="900">${t}</text>`).join("")}
    </svg>`;
  }
  if (type === "examXcell") {
    const bar = 50, L = bar * 5, x0 = 70, cy = 110;
    return `<svg viewBox="0 0 420 220" aria-label="口腔皮膜細胞照片與比例尺示意圖">
      <rect width="420" height="220" rx="12" fill="#fdf2f8"/>
      <path d="M ${x0} ${cy - 8} L ${x0 + L * 0.22} ${cy - 66} L ${x0 + L * 0.64} ${cy - 76} L ${x0 + L} ${cy - 22} L ${x0 + L * 0.88} ${cy + 46} L ${x0 + L * 0.4} ${cy + 72} L ${x0 + L * 0.06} ${cy + 42} Z" fill="#fbcfe8" stroke="#be185d" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="${x0 + L * 0.5}" cy="${cy - 2}" r="15" fill="#6366f1" opacity="0.85"/>
      <line x1="${420 - 30 - bar}" y1="200" x2="${420 - 30}" y2="200" stroke="#0f172a" stroke-width="4"/>
      <text x="${420 - 30 - bar / 2}" y="190" text-anchor="middle" font-size="13" font-weight="900">10 μm</text>
    </svg>`;
  }
  if (type === "examXvb") {
    return `<svg viewBox="0 0 480 220" aria-label="兩張不同放大倍率照片的比例尺比較示意圖">
      <rect width="480" height="220" rx="12" fill="#f8fafc"/>
      <rect x="16" y="16" width="214" height="188" rx="10" fill="#e2e8f0"/>
      <rect x="250" y="16" width="214" height="188" rx="10" fill="#e2e8f0"/>
      <text x="123" y="40" text-anchor="middle" font-size="14" font-weight="900">甲</text>
      <text x="357" y="40" text-anchor="middle" font-size="14" font-weight="900">乙</text>
      ${Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return `<line x1="${123 + Math.cos(a) * 50}" y1="${108 + Math.sin(a) * 50}" x2="${123 + Math.cos(a) * 60}" y2="${108 + Math.sin(a) * 60}" stroke="#475569" stroke-width="4"/>`;
      }).join("")}
      <circle cx="123" cy="108" r="52" fill="#cbd5e1" stroke="#475569" stroke-width="3"/>
      <line x1="68" y1="186" x2="178" y2="186" stroke="#0f172a" stroke-width="4"/>
      <text x="123" y="178" text-anchor="middle" font-size="12.5" font-weight="900">100 nm</text>
      <rect x="322" y="96" width="70" height="24" rx="12" fill="#cbd5e1" stroke="#475569" stroke-width="3"/>
      <line x1="330" y1="186" x2="365" y2="186" stroke="#0f172a" stroke-width="4"/>
      <text x="348" y="178" text-anchor="middle" font-size="12.5" font-weight="900">1 μm</text>
    </svg>`;
  }
  return "";
}
