// 第 3 章〈生物的運輸與防禦〉互動模擬器與 11 張歷屆會考原創向量 SVG 配圖
// 模擬器：ch3-vascular / ch3-transpiration / ch3-circulation / ch3-immunity

export function mountCh3Sim(container, type) {
  if (type === "ch3-vascular") renderVascularSim(container);
  else if (type === "ch3-transpiration") renderTranspirationSim(container);
  else if (type === "ch3-circulation") renderCirculationSim(container);
  else if (type === "ch3-immunity") renderImmunitySim(container);
}

/* ==================== 1. 植物維管束切面與環狀剝皮／中空實測 ==================== */
function renderVascularSim(el) {
  const state = { kind: "ring", damage: "normal" }; // kind: ring | scatter; damage: normal | bark | hollow

  function update() {
    const isRing = state.kind === "ring";
    let svg = "";
    let title = "";
    let desc = "";
    let survival = "";

    if (!isRing) {
      const dots = [
        [160, 58], [212, 74], [244, 114], [236, 162], [194, 188],
        [134, 188], [92, 158], [86, 108], [116, 72], [156, 102],
        [192, 128], [158, 152], [126, 126], [176, 84], [134, 92],
      ];
      svg = `<svg viewBox="0 0 320 230" aria-label="單子葉散生排列莖橫切面">
        <rect width="320" height="230" rx="14" fill="#f8fafc"/>
        <circle cx="160" cy="118" r="90" fill="#fef9c3" stroke="#65a30d" stroke-width="5"/>
        ${dots
          .map(
            ([x, y]) => `
          <g transform="translate(${x},${y})">
            <ellipse rx="10" ry="7" fill="#86efac" stroke="#15803d" stroke-width="1.5"/>
            <circle cx="-3" cy="0" r="3" fill="#f97316"/>
            <circle cx="3" cy="0" r="2.2" fill="#0284c7"/>
          </g>`
          )
          .join("")}
        <text x="160" y="222" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">玉米／水稻莖：維管束「散生排列」，通常無形成層</text>
      </svg>`;
      title = "散生排列（玉米、水稻、竹子等單子葉植物）";
      desc = "維管束散布於整個莖橫切面中，且<strong>沒有形成層</strong>，因此莖通常不會逐年明顯加粗，也沒有年輪。";
      survival = "💡 單獨看每一個小維管束，裡面依然是「韌皮部靠外側、木質部靠內側」喔！";
    } else {
      const isBark = state.damage === "bark";
      const isHollow = state.damage === "hollow";
      const bundles = Array.from({ length: 10 }, (_, i) => {
        const deg = i * 36;
        return `<g transform="translate(160,114) rotate(${deg})">
          ${!isBark ? `<path d="M-12,-68 Q0,-80 12,-68 L10,-58 L-10,-58 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/>` : ""}
          <path d="M-10,-56 L10,-56 L7,-34 L-7,-34 Z" fill="#fb923c" stroke="#9a3412" stroke-width="1.5"/>
        </g>`;
      }).join("");

      svg = `<svg viewBox="0 0 320 230" aria-label="雙子葉環狀排列莖橫切面與樹皮中空模擬">
        <rect width="320" height="230" rx="14" fill="#f8fafc"/>
        <!-- 外層樹皮 -->
        <circle cx="160" cy="114" r="88" fill="${isBark ? "#fef2f2" : "#92400e"}" stroke="${isBark ? "#dc2626" : "#451a03"}" stroke-width="${isBark ? 3 : 4}" stroke-dasharray="${isBark ? "8 5" : "none"}"/>
        <circle cx="160" cy="114" r="78" fill="#fef3c7"/>
        ${bundles}
        <!-- 形成層環 -->
        <circle cx="160" cy="114" r="57" fill="none" stroke="#eab308" stroke-width="3"/>
        <!-- 中心老化木質部或中空 -->
        <circle cx="160" cy="114" r="30" fill="${isHollow ? "#334155" : "#fed7aa"}" stroke="#9a3412" stroke-width="1.5"/>
        ${isHollow ? `<text x="160" y="118" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">樹幹中空</text>` : ""}
        <!-- 圖例 -->
        <rect x="12" y="14" width="10" height="10" fill="#22c55e"/><text x="26" y="23" font-size="10.5" font-weight="700">外：韌皮部</text>
        <rect x="12" y="30" width="10" height="10" fill="#eab308"/><text x="26" y="39" font-size="10.5" font-weight="700">中：形成層</text>
        <rect x="12" y="46" width="10" height="10" fill="#fb923c"/><text x="26" y="55" font-size="10.5" font-weight="700">內：木質部</text>
        <text x="160" y="220" text-anchor="middle" font-size="11.5" font-weight="800" fill="${isBark ? "#dc2626" : "#0f766e"}">
          ${isBark ? "❌ 樹皮含韌皮部遭環剝 → 根部缺養分餓死！" : isHollow ? "✅ 中心為老化無功能木質部 → 樹木仍存活！" : "榕樹／向日葵：維管束環狀排列（外韌、中形成層、內木）"}
        </text>
      </svg>`;

      if (isBark) {
        title = "🐿️ 情境測試：樹皮遭松鼠啃食一整圈（環狀剝皮）";
        desc = "<strong>樹皮包含韌皮部</strong>！外圈韌皮部被破壞後，葉片光合作用製造的養分無法向下送到根部，導致根部壞死、無法吸水，整株柳杉最後枯黃死亡。";
        survival = "⚠️ 存活結果：<strong>會逐漸枯死！</strong>（113 會考考點）";
      } else if (isHollow) {
        title = "🪵 情境測試：老楓樹／神木的樹幹正中心中空";
        desc = "樹幹最正中央是<strong>已經老化、失去運輸功能的舊木質部</strong>。只要外圍較新的木質部（運水）與樹皮內的韌皮部（運養分）仍完整，樹木就能照常生長！";
        survival = "✅ 存活結果：<strong>依然枝葉茂盛存活！</strong>";
      } else {
        title = "環狀排列（向日葵、榕樹、櫻花等雙子葉植物）";
        desc = "由外而內依序為：<strong>樹皮（含韌皮部）→ 形成層 → 木質部（木材）</strong>。形成層向外長新韌皮部、向內長新木質部，春夏寬淺、秋冬窄深形成年輪。";
        survival = "💡 試著切換上方「環狀剝皮」與「樹幹中空」按鈕，對比會考最愛考的兩大現象！";
      }
    }

    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">🪵 互動實驗｜植物莖維管束切面 ＆ 樹皮環剝 vs 中空生存測試</div>
          <div class="diagram-controls">
            <button class="sim-btn ${isRing ? "active" : ""}" data-vk="ring">環狀排列（雙子葉）</button>
            <button class="sim-btn ${!isRing ? "active" : ""}" data-vk="scatter">散生排列（單子葉）</button>
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">${svg}</div>
          <div class="info-readout">
            ${
              isRing
                ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                    <button class="sim-btn ${state.damage === "normal" ? "active" : ""}" data-vd="normal">🌳 正常樹幹</button>
                    <button class="sim-btn ${state.damage === "bark" ? "active" : ""}" data-vd="bark">🐿️ 環狀剝樹皮</button>
                    <button class="sim-btn ${state.damage === "hollow" ? "active" : ""}" data-vd="hollow">🪵 樹幹中心中空</button>
                  </div>`
                : ""
            }
            <h4>${title}</h4>
            <p>${desc}</p>
            <p style="margin-bottom:0;font-weight:700;color:${state.damage === "bark" && isRing ? "#dc2626" : "#0f766e"};">${survival}</p>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-vk]").forEach((b) =>
      b.addEventListener("click", () => {
        state.kind = b.dataset.vk;
        update();
      })
    );
    el.querySelectorAll("[data-vd]").forEach((b) =>
      b.addEventListener("click", () => {
        state.damage = b.dataset.vd;
        update();
      })
    );
  }
  update();
}

/* ==================== 2. 氣孔開閉、蒸散拉力與韌皮部雙向運輸模擬 ==================== */
function renderTranspirationSim(el) {
  const state = { env: "day", season: "summer" }; // env: day | night | dry; season: summer | spring

  function update() {
    const envMap = {
      day: {
        label: "☀️ 白天晴朗水分充足",
        stomaOpen: true,
        speed: "旺盛（強大向上蒸散拉力）",
        guardDesc: "保衛細胞<strong>吸水膨脹彎曲</strong> → 氣孔<strong>張開</strong>！水蒸氣大量散出，強力把木質部水柱從根一路拉到葉！",
      },
      night: {
        label: "🌙 夜晚無光照",
        stomaOpen: false,
        speed: "微弱（氣孔多數關閉）",
        guardDesc: "夜晚保衛細胞<strong>失水萎縮</strong> → 氣孔<strong>關閉</strong>，蒸散作用減緩，水分向上拉力變小。",
      },
      dry: {
        label: "🏜️ 白天極度乾燥缺水",
        stomaOpen: false,
        speed: "極弱（緊急閉孔保水）",
        guardDesc: "即使在白天，只要環境極度乾燥缺水，保衛細胞也會<strong>失水關閉氣孔</strong>，避免植物失水過多而枯萎！",
      },
    }[state.env];

    const isSummer = state.season === "summer";
    const porePath = envMap.stomaOpen
      ? `<path d="M242,52 C226,66 226,98 242,112 C236,96 236,68 242,52 Z" fill="#22c55e" stroke="#14532d" stroke-width="2"/>
         <path d="M266,52 C282,66 282,98 266,112 C272,96 272,68 266,52 Z" fill="#22c55e" stroke="#14532d" stroke-width="2"/>
         <ellipse cx="254" cy="82" rx="8" ry="20" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5" stroke-dasharray="3 2"/>
         <text x="254" y="132" text-anchor="middle" font-size="11" font-weight="900" fill="#0f766e">氣孔張開（吸水膨脹）</text>`
      : `<path d="M253,54 C236,64 236,100 253,110 Z" fill="#86efac" stroke="#14532d" stroke-width="2"/>
         <path d="M255,54 C272,64 272,100 255,110 Z" fill="#86efac" stroke="#14532d" stroke-width="2"/>
         <line x1="254" y1="54" x2="254" y2="110" stroke="#14532d" stroke-width="2"/>
         <text x="254" y="132" text-anchor="middle" font-size="11" font-weight="900" fill="#b45309">氣孔關閉（失水萎縮）</text>`;

    const svg = `<svg viewBox="0 0 340 220" aria-label="木質部單向運水、韌皮部雙向運養分與氣孔狀態模擬">
      <rect width="340" height="220" rx="14" fill="${state.env === "night" ? "#e2e8f0" : "#f8fafc"}"/>
      <!-- 土壤與根 -->
      <rect x="16" y="168" width="160" height="36" rx="6" fill="#d6b89c"/>
      <path d="M96,168 L64,192 M96,168 L96,196 M96,168 L128,192" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>
      <!-- 樹幹雙管道：左木質部（永遠向上）、右韌皮部（可上可下） -->
      <rect x="76" y="64" width="18" height="106" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>
      <rect x="98" y="64" width="18" height="106" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/>
      <!-- 木質部向上箭頭 -->
      <text x="85" y="100" text-anchor="middle" font-size="15" font-weight="900" fill="#0369a1">↑</text>
      <text x="85" y="132" text-anchor="middle" font-size="15" font-weight="900" fill="#0369a1">↑</text>
      <text x="85" y="160" text-anchor="middle" font-size="15" font-weight="900" fill="#0369a1">↑</text>
      <!-- 韌皮部雙向箭頭 -->
      <text x="107" y="100" text-anchor="middle" font-size="15" font-weight="900" fill="#c2410c">${isSummer ? "↓" : "↑"}</text>
      <text x="107" y="132" text-anchor="middle" font-size="15" font-weight="900" fill="#c2410c">${isSummer ? "↓" : "↑"}</text>
      <text x="107" y="160" text-anchor="middle" font-size="15" font-weight="900" fill="#c2410c">${isSummer ? "↓" : "↑"}</text>
      <!-- 樹冠（春夏葉茂 vs 初春木棉開花） -->
      ${
        isSummer
          ? `<ellipse cx="96" cy="46" rx="56" ry="26" fill="#22c55e" stroke="#15803d" stroke-width="2"/>
             <text x="96" y="50" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">綠葉製造養分</text>`
          : `<ellipse cx="96" cy="46" rx="56" ry="26" fill="#fb923c" stroke="#c2410c" stroke-width="2"/>
             <text x="96" y="50" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">木棉初春開花(無葉)</text>`
      }
      <text x="46" y="114" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0369a1">木質部</text>
      <text x="46" y="128" text-anchor="middle" font-size="9.5" fill="#0369a1">(單向運水)</text>
      <text x="148" y="114" text-anchor="middle" font-size="10.5" font-weight="800" fill="#c2410c">韌皮部</text>
      <text x="148" y="128" text-anchor="middle" font-size="9.5" fill="#c2410c">(雙向運養分)</text>
      <!-- 右側氣孔放大框 -->
      <rect x="184" y="24" width="140" height="128" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>
      <text x="254" y="42" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">葉片下表皮氣孔</text>
      ${porePath}
      <text x="254" y="182" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">蒸散拉力：${envMap.stomaOpen ? "強 💨" : "極弱"}</text>
    </svg>`;

    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">💧 互動模擬｜保衛細胞控氣孔、蒸散拉力 ＆ 韌皮部雙向運輸</div>
          <div class="diagram-controls">
            <button class="sim-btn ${state.env === "day" ? "active" : ""}" data-te="day">☀️ 白天晴朗</button>
            <button class="sim-btn ${state.env === "night" ? "active" : ""}" data-te="night">🌙 夜晚黑暗</button>
            <button class="sim-btn ${state.env === "dry" ? "active" : ""}" data-te="dry">🏜️ 白天缺水</button>
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">${svg}</div>
          <div class="info-readout">
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
              <button class="sim-btn ${isSummer ? "active" : ""}" data-ts="summer">🌿 春夏：葉製造養分（韌皮部 ↓）</button>
              <button class="sim-btn ${!isSummer ? "active" : ""}" data-ts="spring">🌺 初春：木棉無葉開花（韌皮部 ↑）</button>
            </div>
            <h4>${envMap.label}｜蒸散狀態：${envMap.speed}</h4>
            <p>${envMap.guardDesc}</p>
            <p style="margin-bottom:0;color:#c2410c;font-weight:700;">
              ${
                isSummer
                  ? "🌿 韌皮部方向（向下）：葉片光合作用製造的養分，向下運送到根部儲存。"
                  : "🌺 韌皮部方向（向上）：秋冬落葉後，初春根部儲存的養分分解並經韌皮部「向上」送到枝頭開花！"
              }
            </p>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-te]").forEach((b) =>
      b.addEventListener("click", () => {
        state.env = b.dataset.te;
        update();
      })
    );
    el.querySelectorAll("[data-ts]").forEach((b) =>
      b.addEventListener("click", () => {
        state.season = b.dataset.ts;
        update();
      })
    );
  }
  update();
}

/* ==================== 3. 人體體循環與肺循環互動路徑追蹤器 ==================== */
const CIRC_MODES = {
  systemic: {
    name: "🔴 體循環（大循環：送氧給全身）",
    path: "左心室（充氧血）→ 主動脈 → 全身組織微血管 → 上／下大靜脈（缺氧血）→ 右心房",
    exchange: "在全身微血管：血液把氧氣與養分給細胞，帶走細胞的二氧化碳與廢物（由鮮紅充氧血變成暗紅缺氧血）。",
    tip: "會考必背：手臂打點滴、肝臟或腦部流出的血液，全部走體循環最先回到「右心房」！",
  },
  pulmonary: {
    name: "🔵 肺循環（小循環：去肺部換氣）",
    path: "右心室（缺氧血）→ 肺動脈（缺氧血！）→ 肺部微血管 → 肺靜脈（充氧血！）→ 左心房",
    exchange: "在肺部微血管：血液排出二氧化碳、吸收肺泡中的氧氣（由缺氧血變回充氧血）。",
    tip: "超級陷阱：肺動脈流的是「缺氧血」、肺靜脈流的是「充氧血」！肺臟流出的血最先回到「左心房」！",
  },
  iv: {
    name: "💉 會考實戰：右手靜脈打點滴 / 肝臟流出",
    path: "靜脈血管 → 上／下大靜脈 → ① 右心房 → ② 右心室 → 肺動脈 → 肺微血管 → 肺靜脈 → ③ 左心房 → ④ 左心室 → 主動脈 → 全身",
    exchange: "無論從左手、右手靜脈打針，還是肝臟、下肢流出的血，一律經大靜脈最先抵達「右心房」，且必須先繞去肺臟換氣，才能回到左心再送到全身！",
    tip: "103、107、108、115 會考連年考這條路線：肝臟 → 心臟(右) → 肺臟 → 心臟(左) → 手臂！",
  },
};

function renderCirculationSim(el) {
  const state = { mode: "systemic" };

  function update() {
    const m = CIRC_MODES[state.mode];
    const hiSys = state.mode === "systemic" || state.mode === "iv";
    const hiPul = state.mode === "pulmonary" || state.mode === "iv";

    const svg = `<svg viewBox="0 0 360 245" aria-label="人體體循環與肺循環雙迴路示意圖">
      <rect width="360" height="245" rx="14" fill="#f8fafc"/>
      <!-- 肺部微血管（上方） -->
      <rect x="88" y="14" width="184" height="34" rx="14" fill="#fce7f3" stroke="${hiPul ? "#db2777" : "#cbd5e1"}" stroke-width="${hiPul ? 3 : 1.5}"/>
      <text x="180" y="35" text-anchor="middle" font-size="11.5" font-weight="900" fill="#9d174d">🫁 肺部微血管（排CO₂、拿O₂）</text>
      <!-- 全身組織微血管（下方） -->
      <rect x="86" y="198" width="188" height="34" rx="14" fill="#fef3c7" stroke="${hiSys ? "#d97706" : "#cbd5e1"}" stroke-width="${hiSys ? 3 : 1.5}"/>
      <text x="180" y="219" text-anchor="middle" font-size="11.5" font-weight="900" fill="#92400e">🏃 全身微血管（給O₂、帶CO₂）</text>

      <!-- 肺動脈：右心室(圖左) -> 肺部（缺氧血：藍） -->
      <path d="M126,144 L54,144 L54,31 L86,31" fill="none" stroke="#2563eb" stroke-width="${hiPul ? 5 : 2.5}" opacity="${hiPul ? 1 : 0.3}"/>
      <text x="48" y="88" text-anchor="end" font-size="10.5" font-weight="900" fill="#1d4ed8">肺動脈</text>
      <text x="48" y="101" text-anchor="end" font-size="9.5" fill="#1d4ed8">(缺氧血)</text>
      <!-- 肺靜脈：肺部 -> 左心房(圖右)（充氧血：紅） -->
      <path d="M274,31 L306,31 L306,96 L234,96" fill="none" stroke="#dc2626" stroke-width="${hiPul ? 5 : 2.5}" opacity="${hiPul ? 1 : 0.3}"/>
      <text x="312" y="64" font-size="10.5" font-weight="900" fill="#b91c1c">肺靜脈</text>
      <text x="312" y="77" font-size="9.5" fill="#b91c1c">(充氧血)</text>

      <!-- 主動脈：左心室(圖右) -> 全身（充氧血：紅） -->
      <path d="M234,144 L306,144 L306,215 L276,215" fill="none" stroke="#dc2626" stroke-width="${hiSys ? 5 : 2.5}" opacity="${hiSys ? 1 : 0.3}"/>
      <text x="312" y="178" font-size="10.5" font-weight="900" fill="#b91c1c">主動脈</text>
      <text x="312" y="191" font-size="9.5" fill="#b91c1c">(充氧血)</text>
      <!-- 大靜脈：全身 -> 右心房(圖左)（缺氧血：藍） -->
      <path d="M84,215 L54,215 L54,186 L86,186 L86,96 L126,96" fill="none" stroke="#2563eb" stroke-width="${hiSys ? 5 : 2.5}" opacity="${hiSys ? 1 : 0.3}"/>
      <text x="48" y="182" text-anchor="end" font-size="10.5" font-weight="900" fill="#1d4ed8">大靜脈</text>
      <text x="48" y="195" text-anchor="end" font-size="9.5" fill="#1d4ed8">(缺氧血)</text>

      <!-- 心臟四腔室（面對別人的方向：圖左＝右心，圖右＝左心） -->
      <rect x="126" y="74" width="54" height="44" rx="6" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>
      <text x="153" y="95" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1e3a8a">右心房</text>
      <text x="153" y="110" text-anchor="middle" font-size="9.5" fill="#1d4ed8">缺氧血</text>

      <rect x="126" y="122" width="54" height="46" rx="6" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2.5"/>
      <text x="153" y="144" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1e3a8a">右心室</text>
      <text x="153" y="159" text-anchor="middle" font-size="9.5" fill="#1d4ed8">缺氧血</text>

      <rect x="182" y="74" width="54" height="44" rx="6" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/>
      <text x="209" y="95" text-anchor="middle" font-size="11.5" font-weight="900" fill="#991b1b">左心房</text>
      <text x="209" y="110" text-anchor="middle" font-size="9.5" fill="#dc2626">充氧血</text>

      <rect x="182" y="122" width="54" height="46" rx="6" fill="#fecaca" stroke="#dc2626" stroke-width="2.5"/>
      <text x="209" y="144" text-anchor="middle" font-size="11.5" font-weight="900" fill="#991b1b">左心室</text>
      <text x="209" y="159" text-anchor="middle" font-size="9.5" fill="#dc2626">充氧血</text>

      <!-- 房室瓣標示 -->
      <line x1="138" y1="120" x2="168" y2="120" stroke="#0f172a" stroke-width="3"/>
      <line x1="194" y1="120" x2="224" y2="120" stroke="#0f172a" stroke-width="3"/>
      <text x="180" y="67" text-anchor="middle" font-size="10" font-weight="800" fill="#475569">（面向課本：圖左＝右心、圖右＝左心）</text>
    </svg>`;

    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">❤️ 互動追蹤器｜人體體循環、肺循環與靜脈注藥路徑</div>
          <div class="diagram-controls">
            <button class="sim-btn ${state.mode === "systemic" ? "active" : ""}" data-cm="systemic">🔴 體循環</button>
            <button class="sim-btn ${state.mode === "pulmonary" ? "active" : ""}" data-cm="pulmonary">🔵 肺循環</button>
            <button class="sim-btn ${state.mode === "iv" ? "active" : ""}" data-cm="iv">💉 靜脈注藥全路徑</button>
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">${svg}</div>
          <div class="info-readout">
            <h4>${m.name}</h4>
            <p><strong>路徑順序</strong>：${m.path}</p>
            <p><strong>氣體與物質交換</strong>：${m.exchange}</p>
            <p style="margin-bottom:0;color:#0f766e;font-weight:700;">💡 ${m.tip}</p>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-cm]").forEach((b) =>
      b.addEventListener("click", () => {
        state.mode = b.dataset.cm;
        update();
      })
    );
  }
  update();
}

/* ==================== 4. 人體三道防線與疫苗記憶性抗體曲線模擬 ==================== */
function renderImmunitySim(el) {
  const state = { scenario: "vaccine" }; // first | vaccine | diff

  const SCEN = {
    first: {
      title: "🦠 初次接觸病原體 A（尚未接種疫苗）",
      curve: "46,160 88,158 118,144 150,118 182,126 218,144 260,152 308,154",
      color: "#0ea5e9",
      desc: "第一次遇到病原體 A 時，第三道專一性防禦啟動<strong>較慢、產生的抗體量也較弱</strong>，病原體容易趁機繁殖造成明顯發病症狀，但痊癒後身體會留下記憶！",
      tag: "反應較慢、效果較弱",
    },
    vaccine: {
      title: "💉 接種疫苗 A 後，再次遇到相同病原體 A",
      curve: "46,160 76,158 102,126 128,140 164,148 182,146 196,46 226,38 268,66 308,92",
      color: "#16a34a",
      desc: "接種疫苗已先安全誘發專一性防禦的<strong>記憶性</strong>！當真正病原體 A 再次入侵（虛線處）時，特定白血球立刻大量增生並釋出大量抗體——<strong>反應更快、效果更強</strong>！",
      tag: "具記憶性：反應極快、效果超強！",
    },
    diff: {
      title: "🔀 接種疫苗 A 後，卻遇到「不同種」病原體 B",
      curve: "46,160 76,158 102,126 128,140 164,148 202,152 238,140 272,118 308,132",
      color: "#d97706",
      desc: "第三道防禦具有嚴格的<strong>專一性</strong>！疫苗 A 建立的記憶只能對抗病原體 A，遇到不同種的病原體 B 時，身體仍得從頭重新辨識，反應依然緩慢而微弱。",
      tag: "具專一性：不同病原體無加速效果",
    },
  };

  function update() {
    const s = SCEN[state.scenario];
    const showSecond = state.scenario !== "first";
    const svg = `<svg viewBox="0 0 340 205" aria-label="初次感染與接種疫苗後專一性防禦反應強度曲線圖">
      <rect width="340" height="205" rx="14" fill="#f8fafc"/>
      <line x1="46" y1="162" x2="318" y2="162" stroke="#334155" stroke-width="2"/>
      <line x1="46" y1="22" x2="46" y2="162" stroke="#334155" stroke-width="2"/>
      <text x="20" y="96" text-anchor="middle" font-size="11" font-weight="800" fill="#334155" transform="rotate(-90 20 96)">專一性防禦強度</text>
      <text x="182" y="196" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">時間</text>
      <!-- 標記事件線 -->
      <line x1="76" y1="26" x2="76" y2="162" stroke="#64748b" stroke-dasharray="4 3"/>
      <text x="76" y="177" text-anchor="middle" font-size="10" font-weight="800" fill="#334155">${state.scenario === "first" ? "初次感染A" : "接種疫苗A"}</text>
      ${
        showSecond
          ? `<line x1="182" y1="26" x2="182" y2="162" stroke="#dc2626" stroke-dasharray="4 3"/>
             <text x="182" y="177" text-anchor="middle" font-size="10" font-weight="800" fill="#dc2626">${state.scenario === "vaccine" ? "再遇相同A" : "遇到不同B"}</text>`
          : ""
      }
      <polyline points="${s.curve}" fill="none" stroke="${s.color}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="160" y="14" width="170" height="24" rx="6" fill="#fff" stroke="${s.color}" stroke-width="1.5"/>
      <text x="245" y="30" text-anchor="middle" font-size="10" font-weight="900" fill="${s.color}">${s.tag}</text>
    </svg>`;

    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">🛡️ 互動模擬｜第三道專一性防禦「記憶性」與疫苗原理</div>
          <div class="diagram-controls">
            <button class="sim-btn ${state.scenario === "first" ? "active" : ""}" data-im="first">🦠 初次感染 A</button>
            <button class="sim-btn ${state.scenario === "vaccine" ? "active" : ""}" data-im="vaccine">💉 疫苗 A → 再遇 A</button>
            <button class="sim-btn ${state.scenario === "diff" ? "active" : ""}" data-im="diff">🔀 疫苗 A → 遇不同 B</button>
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">${svg}</div>
          <div class="info-readout">
            <h4>${s.title}</h4>
            <p>${s.desc}</p>
            <p style="margin-bottom:0;color:#7c3aed;font-weight:700;">📌 口訣對照：第一道皮膜阻隔＋第二道發炎吞噬＝「非專一性」；第三道抗體與疫苗記憶＝「專一性」！</p>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-im]").forEach((b) =>
      b.addEventListener("click", () => {
        state.scenario = b.dataset.im;
        update();
      })
    );
  }
  update();
}

/* ==================== 5. 第 3 章歷屆會考原創向量 SVG 配圖（11 張） ==================== */
export function getCh3ExamSvg(type) {
  switch (type) {
    case "examCh3_105drill":
      return `<svg viewBox="0 0 340 155" aria-label="105會考榕樹樹幹鑽取甲乙丙三種組織功能表">
        <rect width="340" height="155" rx="12" fill="#f8fafc"/>
        <rect x="30" y="16" width="280" height="120" rx="6" fill="#fff" stroke="#334155" stroke-width="2"/>
        <rect x="30" y="16" width="280" height="30" fill="#dbeafe"/>
        ${[46, 76, 106].map((y) => `<line x1="30" y1="${y}" x2="310" y2="${y}" stroke="#94a3b8"/>`).join("")}
        <line x1="150" y1="16" x2="150" y2="136" stroke="#334155" stroke-width="1.5"/>
        <text x="90" y="36" text-anchor="middle" font-size="13" font-weight="900">取出的組織</text>
        <text x="230" y="36" text-anchor="middle" font-size="13" font-weight="900">主要功能</text>
        <text x="90" y="66" text-anchor="middle" font-size="14" font-weight="800">甲</text><text x="230" y="66" text-anchor="middle" font-size="13">運輸養分</text>
        <text x="90" y="96" text-anchor="middle" font-size="14" font-weight="800">乙</text><text x="230" y="96" text-anchor="middle" font-size="13">運輸水分</text>
        <text x="90" y="126" text-anchor="middle" font-size="14" font-weight="800">丙</text><text x="230" y="126" text-anchor="middle" font-size="13">細胞分裂</text>
      </svg>`;

    case "examCh3_104scale":
      return `<svg viewBox="0 0 360 190" aria-label="104會考莖部橫切面甲乙丙丁構造示意圖">
        <rect width="360" height="190" rx="12" fill="#f8fafc"/>
        <circle cx="180" cy="95" r="76" fill="#e6c8a0" stroke="#451a03" stroke-width="2.5"/>
        ${Array.from({ length: 8 }, (_, i) => {
          const deg = i * 45 + 22.5;
          return `<g transform="translate(180,95) rotate(${deg})">
            <path d="M-12,-58 Q0,-70 12,-58 L10,-48 L-10,-48 Z" fill="#fef9c3" stroke="#1e293b" stroke-width="1.5"/>
            <path d="M-10,-48 L10,-48 L7,-28 L-7,-28 Z" fill="#86efac" stroke="#1e293b" stroke-width="1.5"/>
          </g>`;
        }).join("")}
        <circle cx="180" cy="95" r="48" fill="none" stroke="#475569" stroke-width="3"/>
        <line x1="78" y1="68" x2="128" y2="68" stroke="#0f172a" stroke-width="1.8"/><text x="68" y="73" text-anchor="end" font-size="15" font-weight="900">甲</text>
        <line x1="78" y1="106" x2="138" y2="106" stroke="#0f172a" stroke-width="1.8"/><text x="68" y="111" text-anchor="end" font-size="15" font-weight="900">乙</text>
        <line x1="216" y1="62" x2="282" y2="62" stroke="#0f172a" stroke-width="1.8"/><text x="292" y="67" font-size="15" font-weight="900">丙</text>
        <line x1="186" y1="108" x2="282" y2="108" stroke="#0f172a" stroke-width="1.8"/><text x="292" y="113" font-size="15" font-weight="900">丁</text>
      </svg>`;

    case "examCh3_114transp":
      return `<svg viewBox="0 0 340 185" aria-label="114會考植物莖部剖面甲乙示意圖">
        <rect width="340" height="185" rx="12" fill="#f8fafc"/>
        <circle cx="195" cy="92" r="74" fill="#bbf7d0" stroke="#166534" stroke-width="2.5"/>
        <circle cx="195" cy="92" r="46" fill="#f1f5f9"/>
        ${Array.from({ length: 10 }, (_, i) => {
          const deg = i * 36;
          return `<g transform="translate(195,92) rotate(${deg})">
            <path d="M-10,-54 Q0,-66 10,-54 L8,-45 L-8,-45 Z" fill="#ffffff" stroke="#334155" stroke-width="1.5"/>
            <path d="M-8,-45 L8,-45 L6,-26 L-6,-26 Z" fill="#fb923c" stroke="#9a3412" stroke-width="1.5"/>
          </g>`;
        }).join("")}
        <circle cx="195" cy="92" r="46" fill="none" stroke="#fde047" stroke-width="3"/>
        <line x1="88" y1="68" x2="144" y2="68" stroke="#0f172a" stroke-width="1.8"/><text x="78" y="73" text-anchor="end" font-size="16" font-weight="900">甲</text>
        <line x1="88" y1="98" x2="158" y2="98" stroke="#0f172a" stroke-width="1.8"/><text x="78" y="103" text-anchor="end" font-size="16" font-weight="900">乙</text>
      </svg>`;

    case "examCh3_110glue":
      return `<svg viewBox="0 0 420 185" aria-label="110會考甲乙丙丁量筒與散失水分量長條圖">
        <rect width="420" height="185" rx="12" fill="#f8fafc"/>
        <!-- 圖(一) 封口量筒枝條 -->
        <rect x="64" y="76" width="26" height="80" fill="#e0f2fe" stroke="#334155" stroke-width="2"/>
        <rect x="60" y="70" width="34" height="8" rx="2" fill="#94a3b8"/>
        <line x1="77" y1="30" x2="77" y2="148" stroke="#78350f" stroke-width="3.5"/>
        <ellipse cx="62" cy="42" rx="14" ry="7" transform="rotate(-25 62 42)" fill="#22c55e"/>
        <ellipse cx="94" cy="40" rx="14" ry="7" transform="rotate(25 94 40)" fill="#22c55e"/>
        <text x="77" y="174" text-anchor="middle" font-size="12" font-weight="800">圖(一) 封口量筒</text>
        <!-- 圖(二) 散失水分長條圖 -->
        <line x1="186" y1="146" x2="392" y2="146" stroke="#334155" stroke-width="2"/>
        <line x1="186" y1="24" x2="186" y2="146" stroke="#334155" stroke-width="2"/>
        <text x="158" y="88" text-anchor="middle" font-size="11" font-weight="800" transform="rotate(-90 158 88)">散失的水分量</text>
        ${[
          ["甲", 96],
          ["乙", 68],
          ["丙", 34],
          ["丁", 10],
        ]
          .map(
            ([k, h], i) => `
          <rect x="${208 + i * 44}" y="${146 - h}" width="24" height="${h}" fill="#d8b4fe" stroke="#6b21a8" stroke-width="1.5"/>
          <text x="${220 + i * 44}" y="164" text-anchor="middle" font-size="13" font-weight="900">${k}</text>`
          )
          .join("")}
        <text x="290" y="178" text-anchor="middle" font-size="11" fill="#475569">圖(二) 實驗結果</text>
      </svg>`;

    case "examCh3_109stoma":
      return `<svg viewBox="0 0 420 185" aria-label="109會考植物運輸方向甲乙與氣孔狀態丙丁">
        <rect width="420" height="185" rx="12" fill="#f8fafc"/>
        <!-- 圖(一) 植物 -->
        <rect x="34" y="128" width="128" height="32" fill="#c79e72"/>
        <rect x="86" y="42" width="24" height="90" fill="#86efac" stroke="#15803d" stroke-width="2"/>
        <ellipse cx="64" cy="52" rx="22" ry="11" fill="#22c55e"/><ellipse cx="132" cy="52" rx="22" ry="11" fill="#22c55e"/>
        <text x="93" y="86" text-anchor="middle" font-size="15" font-weight="900" fill="#b45309">↓</text>
        <text x="93" y="116" text-anchor="middle" font-size="15" font-weight="900" fill="#b45309">↓</text>
        <text x="104" y="86" text-anchor="middle" font-size="15" font-weight="900" fill="#0369a1">↑</text>
        <text x="104" y="116" text-anchor="middle" font-size="15" font-weight="900" fill="#0369a1">↑</text>
        <line x1="60" y1="98" x2="88" y2="98" stroke="#0f172a" stroke-width="1.5"/><text x="52" y="102" text-anchor="end" font-size="14" font-weight="900">甲(↓)</text>
        <line x1="108" y1="98" x2="138" y2="98" stroke="#0f172a" stroke-width="1.5"/><text x="144" y="102" font-size="14" font-weight="900">乙(↑)</text>
        <text x="98" y="176" text-anchor="middle" font-size="12" font-weight="800">圖(一)</text>
        <!-- 圖(二) 氣孔丙開、丁關 -->
        <text x="255" y="46" text-anchor="middle" font-size="14" font-weight="900">丙（張開）</text>
        <ellipse cx="242" cy="100" rx="14" ry="30" fill="#86efac" stroke="#15803d" stroke-width="2"/>
        <ellipse cx="268" cy="100" rx="14" ry="30" fill="#86efac" stroke="#15803d" stroke-width="2"/>
        <ellipse cx="255" cy="100" rx="8" ry="18" fill="#ffffff" stroke="#14532d" stroke-width="2"/>
        <text x="355" y="46" text-anchor="middle" font-size="14" font-weight="900">丁（關閉）</text>
        <ellipse cx="346" cy="100" rx="12" ry="30" fill="#86efac" stroke="#15803d" stroke-width="2"/>
        <ellipse cx="364" cy="100" rx="12" ry="30" fill="#86efac" stroke="#15803d" stroke-width="2"/>
        <line x1="355" y1="70" x2="355" y2="130" stroke="#14532d" stroke-width="2.5"/>
        <text x="305" y="176" text-anchor="middle" font-size="12" font-weight="800">圖(二) 氣孔狀態</text>
      </svg>`;

    case "examCh3_108phloem":
      return `<svg viewBox="0 0 380 170" aria-label="108會考維管束管道甲內物質乙雙向流動示意圖">
        <rect width="380" height="170" rx="12" fill="#f8fafc"/>
        <text x="190" y="26" text-anchor="middle" font-size="13" font-weight="900" fill="#0f172a">維管束管道「甲」內，物質「乙」的可能流向</text>
        <rect x="92" y="44" width="68" height="92" rx="6" fill="#38bdf8" stroke="#15803d" stroke-width="4"/>
        <path d="M126,58 L126,118 M116,106 L126,120 L136,106" fill="none" stroke="#fde047" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="126" y="156" text-anchor="middle" font-size="12" font-weight="800">時間點一：向下流</text>
        <rect x="220" y="44" width="68" height="92" rx="6" fill="#38bdf8" stroke="#15803d" stroke-width="4"/>
        <path d="M254,120 L254,60 M244,72 L254,58 L264,72" fill="none" stroke="#fde047" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="254" y="156" text-anchor="middle" font-size="12" font-weight="800">時間點二：向上流</text>
      </svg>`;

    case "examCh3_114bleed":
      return `<svg viewBox="0 0 430 165" aria-label="114會考小花出血時間濾紙11黑點與判定表">
        <rect width="430" height="165" rx="12" fill="#f8fafc"/>
        <!-- 左：濾紙與 11 個遞減黑點 -->
        <circle cx="88" cy="78" r="56" fill="#fff" stroke="#334155" stroke-width="2"/>
        ${[
          [104, 108, 12], [74, 114, 10], [54, 96, 9], [50, 72, 8], [58, 52, 7],
          [74, 38, 6], [92, 36, 5.5], [108, 42, 4.5], [120, 52, 4], [128, 64, 3], [132, 76, 2.2],
        ]
          .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#0f172a"/>`)
          .join("")}
        <text x="88" y="152" text-anchor="middle" font-size="11.5" font-weight="800">濾紙（共 11 個 ●）</text>
        <!-- 右：參考判定表 -->
        <rect x="164" y="18" width="250" height="124" rx="6" fill="#fff" stroke="#334155" stroke-width="1.8"/>
        <rect x="164" y="18" width="250" height="26" fill="#e2e8f0"/>
        ${[44, 72, 100].map((y) => `<line x1="164" y1="${y}" x2="414" y2="${y}" stroke="#94a3b8"/>`).join("")}
        <line x1="234" y1="18" x2="234" y2="142" stroke="#94a3b8"/>
        <line x1="292" y1="18" x2="292" y2="142" stroke="#94a3b8"/>
        <text x="199" y="35" text-anchor="middle" font-size="11" font-weight="900">出血時間</text>
        <text x="263" y="35" text-anchor="middle" font-size="11" font-weight="900">判定</text>
        <text x="353" y="35" text-anchor="middle" font-size="11" font-weight="900">可能狀況</text>
        <text x="199" y="62" text-anchor="middle" font-size="11">低於1分鐘</text><text x="263" y="62" text-anchor="middle" font-size="11">過短</text><text x="353" y="62" text-anchor="middle" font-size="10.5">須進一步檢查</text>
        <text x="199" y="90" text-anchor="middle" font-size="11">1～5分鐘</text><text x="263" y="90" text-anchor="middle" font-size="11">容許範圍</text><text x="353" y="90" text-anchor="middle" font-size="10.5">無異常</text>
        <text x="199" y="122" text-anchor="middle" font-size="11" font-weight="800" fill="#dc2626">超過5分鐘</text><text x="263" y="122" text-anchor="middle" font-size="11" font-weight="800" fill="#dc2626">過長</text>
        <text x="353" y="116" text-anchor="middle" font-size="10" font-weight="800" fill="#dc2626">1.罹患 X 減少症</text>
        <text x="353" y="132" text-anchor="middle" font-size="10">2.其他凝血因子異常</text>
      </svg>`;

    case "examCh3_112fish":
      return `<svg viewBox="0 0 360 190" aria-label="112會考複式顯微鏡視野小魚尾鰭血流方向">
        <rect width="360" height="190" rx="12" fill="#f8fafc"/>
        <circle cx="156" cy="95" r="76" fill="#fff" stroke="#334155" stroke-width="2.5"/>
        <!-- 左側粗管（小動脈） -->
        <rect x="98" y="38" width="18" height="114" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
        <!-- 右側粗管（小靜脈） -->
        <rect x="196" y="38" width="18" height="114" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
        <!-- 中間三條橫向微血管 -->
        <rect x="116" y="54" width="80" height="10" fill="#e2e8f0" stroke="#475569" stroke-width="1.2"/>
        <rect x="116" y="90" width="80" height="10" fill="#e2e8f0" stroke="#475569" stroke-width="1.2"/>
        <rect x="116" y="126" width="80" height="10" fill="#e2e8f0" stroke="#475569" stroke-width="1.2"/>
        <!-- 血流箭頭 -->
        <text x="107" y="78" text-anchor="middle" font-size="16" font-weight="900" fill="#dc2626">↓</text>
        <text x="107" y="124" text-anchor="middle" font-size="16" font-weight="900" fill="#dc2626">↓</text>
        <text x="156" y="63" text-anchor="middle" font-size="13" font-weight="900" fill="#0f172a">→</text>
        <text x="156" y="99" text-anchor="middle" font-size="13" font-weight="900" fill="#0f172a">→</text>
        <text x="156" y="135" text-anchor="middle" font-size="13" font-weight="900" fill="#0f172a">→</text>
        <text x="205" y="78" text-anchor="middle" font-size="16" font-weight="900" fill="#1d4ed8">↑</text>
        <text x="205" y="124" text-anchor="middle" font-size="16" font-weight="900" fill="#1d4ed8">↑</text>
        <!-- 方位十字 -->
        <line x1="296" y1="42" x2="296" y2="96" stroke="#334155" stroke-width="2"/>
        <line x1="268" y1="69" x2="324" y2="69" stroke="#334155" stroke-width="2"/>
        <text x="296" y="34" text-anchor="middle" font-size="12" font-weight="900">上</text>
        <text x="296" y="112" text-anchor="middle" font-size="12" font-weight="900">下</text>
        <text x="256" y="73" text-anchor="middle" font-size="12" font-weight="900">左</text>
        <text x="336" y="73" text-anchor="middle" font-size="12" font-weight="900">右</text>
      </svg>`;

    case "examCh3_111vent":
      return `<svg viewBox="0 0 340 120" aria-label="111會考甲乙兩心室氧氣含量表">
        <rect width="340" height="120" rx="12" fill="#f8fafc"/>
        <rect x="30" y="14" width="280" height="92" rx="6" fill="#fff" stroke="#334155" stroke-width="2"/>
        <rect x="30" y="14" width="280" height="32" fill="#e2e8f0"/>
        <line x1="30" y1="46" x2="310" y2="46" stroke="#334155"/>
        <line x1="30" y1="76" x2="310" y2="76" stroke="#94a3b8"/>
        <line x1="130" y1="14" x2="130" y2="106" stroke="#334155"/>
        <text x="80" y="35" text-anchor="middle" font-size="13" font-weight="900">心室代號</text>
        <text x="220" y="35" text-anchor="middle" font-size="13" font-weight="900">O₂ 含量（mL / 100 mL）</text>
        <text x="80" y="66" text-anchor="middle" font-size="14" font-weight="800">甲</text><text x="220" y="66" text-anchor="middle" font-size="14" font-weight="800" fill="#dc2626">19.8</text>
        <text x="80" y="96" text-anchor="middle" font-size="14" font-weight="800">乙</text><text x="220" y="96" text-anchor="middle" font-size="14" font-weight="800" fill="#1d4ed8">15.2</text>
      </svg>`;

    case "examCh3_109wbc":
      return `<svg viewBox="0 0 430 135" aria-label="109會考肺炎病患與正常人甲乙丙三種血球數量表">
        <rect width="430" height="135" rx="12" fill="#f8fafc"/>
        <rect x="14" y="14" width="402" height="106" rx="6" fill="#fff" stroke="#334155" stroke-width="1.8"/>
        <rect x="14" y="14" width="402" height="32" fill="#e2e8f0"/>
        ${[46, 82].map((y) => `<line x1="14" y1="${y}" x2="416" y2="${y}" stroke="#94a3b8"/>`).join("")}
        ${[168, 250, 332].map((x) => `<line x1="${x}" y1="14" x2="${x}" y2="120" stroke="#94a3b8"/>`).join("")}
        <text x="91" y="35" text-anchor="middle" font-size="11.5" font-weight="900">血球種類（萬個/mm³）</text>
        <text x="209" y="35" text-anchor="middle" font-size="13" font-weight="900">甲</text>
        <text x="291" y="35" text-anchor="middle" font-size="13" font-weight="900">乙</text>
        <text x="374" y="35" text-anchor="middle" font-size="13" font-weight="900">丙</text>
        <text x="91" y="68" text-anchor="middle" font-size="11.5" font-weight="700">正常成年人範圍</text>
        <text x="209" y="68" text-anchor="middle" font-size="12">0.4 ～ 1.0</text>
        <text x="291" y="68" text-anchor="middle" font-size="12">20 ～ 45</text>
        <text x="374" y="68" text-anchor="middle" font-size="12">380 ～ 600</text>
        <text x="91" y="104" text-anchor="middle" font-size="11.5" font-weight="800">肺炎病患檢驗結果</text>
        <text x="209" y="104" text-anchor="middle" font-size="13" font-weight="900" fill="#dc2626">2.9（異常↑）</text>
        <text x="291" y="104" text-anchor="middle" font-size="13">38</text>
        <text x="374" y="104" text-anchor="middle" font-size="13">575</text>
      </svg>`;

    case "examCh3_105lymph":
      return `<svg viewBox="0 0 380 185" aria-label="105會考血液循環與淋巴循環甲乙丙管道示意圖">
        <rect width="380" height="185" rx="12" fill="#f8fafc"/>
        <defs><marker id="arr3" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#dc2626"/></marker></defs>
        <!-- 微血管箱 -->
        <rect x="34" y="76" width="84" height="32" rx="4" fill="#ea580c"/>
        <text x="76" y="97" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">微血管</text>
        <!-- 甲、乙、丙方框 -->
        <rect x="190" y="18" width="34" height="32" rx="4" fill="#fff" stroke="#0f172a" stroke-width="2"/><text x="207" y="40" text-anchor="middle" font-size="16" font-weight="900">甲</text>
        <rect x="190" y="76" width="34" height="32" rx="4" fill="#fff" stroke="#0f172a" stroke-width="2"/><text x="207" y="98" text-anchor="middle" font-size="16" font-weight="900">乙</text>
        <rect x="190" y="134" width="34" height="32" rx="4" fill="#fff" stroke="#0f172a" stroke-width="2"/><text x="207" y="156" text-anchor="middle" font-size="16" font-weight="900">丙</text>
        <!-- 心臟 -->
        <text x="316" y="98" text-anchor="middle" font-size="16" font-weight="900" fill="#0f172a">心臟</text>
        <!-- 實線血流箭頭 -->
        <path d="M76,76 L76,34 L186,34" fill="none" stroke="#dc2626" stroke-width="2.5" marker-end="url(#arr3)"/>
        <path d="M224,34 L316,34 L316,74" fill="none" stroke="#dc2626" stroke-width="2.5" marker-end="url(#arr3)"/>
        <path d="M316,108 L316,150 L228,150" fill="none" stroke="#dc2626" stroke-width="2.5" marker-end="url(#arr3)"/>
        <path d="M190,150 L76,150 L76,112" fill="none" stroke="#dc2626" stroke-width="2.5" marker-end="url(#arr3)"/>
        <path d="M207,76 L207,54" fill="none" stroke="#dc2626" stroke-width="2.5" marker-end="url(#arr3)"/>
        <!-- 虛線滲出箭頭 -->
        <line x1="118" y1="92" x2="186" y2="92" stroke="#dc2626" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#arr3)"/>
      </svg>`;

    default:
      return "";
  }
}
