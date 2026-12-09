// 第 5 章〈生物的恆定性〉互動模擬器與 11 張歷屆會考原創向量 SVG 配圖
// 模擬器：ch5-thermo / ch5-breathing / ch5-glucose-curve / ch5-urinary

export function mountCh5Sim(container, type) {
  if (type === "ch5-thermo") renderThermoSim(container);
  else if (type === "ch5-breathing") renderBreathingSim(container);
  else if (type === "ch5-glucose-curve") renderGlucoseCurveSim(container);
  else if (type === "ch5-urinary") renderUrinarySim(container);
}

/* ==================== 1. 內溫 vs 外溫動物與人體體溫調節模擬器 ==================== */
function renderThermoSim(el) {
  const state = { envTemp: 25, animal: "endo" }; // endo | ecto

  function update() {
    const t = state.envTemp;
    const isEndo = state.animal === "endo";
    const endoTemp = 37;
    const ectoTemp = Math.max(6, Math.min(39, t));

    // Map envTemp (5..40) -> x (58..298), bodyTemp (0..45) -> y (178..38)
    const mapX = (v) => 58 + ((v - 5) / 35) * 240;
    const mapY = (v) => 178 - (v / 45) * 140;
    const cx = mapX(t);
    const cyEndo = mapY(endoTemp);
    const cyEcto = mapY(ectoTemp);

    let statusTitle = "";
    let statusDesc = "";
    let capillaryW = 4;
    let sweatBadge = "";

    if (isEndo) {
      if (t >= 32) {
        capillaryW = 7;
        sweatBadge = "💦 排汗蒸發散熱＋血管擴張";
        statusTitle = `炎熱環境（${t}°C）｜開啟散熱模式（維持 ~37°C）`;
        statusDesc = "刺激腦內體溫控制中樞 → <strong>活動力下降</strong>減少產熱、<strong>皮膚微血管擴張（血流量增加）</strong>加速散熱、<strong>排汗蒸發</strong>帶走多餘熱量！（⚠️ 若無法流汗、皮膚熱乾潮紅則會中暑！）";
      } else if (t <= 14) {
        capillaryW = 2;
        sweatBadge = "🥶 肌肉顫抖產熱＋血管收縮";
        statusTitle = `寒冷環境（${t}°C）｜開啟產熱與保溫模式（維持 ~37°C）`;
        statusDesc = "刺激腦內體溫控制中樞 → <strong>肌肉收縮顫抖（打哆嗦）</strong>產熱、<strong>食慾上升</strong>攝取養分產熱、<strong>皮膚微血管收縮（血流量減少）</strong>降低熱量散失！";
      } else {
        capillaryW = 4;
        sweatBadge = "😊 產熱 ≈ 散熱（舒適平衡）";
        statusTitle = `舒適環境（${t}°C）｜人體體溫平穩維持約 37°C`;
        statusDesc = "鳥類與哺乳類屬於<strong>內溫動物</strong>，靠本身代謝產熱，並搭配毛髮、羽毛或皮下脂肪保溫，體溫幾乎不隨環境氣溫劇烈起伏。";
      }
    } else {
      if (t >= 34) {
        sweatBadge = "🪨 過熱！躲進石縫陰影降溫";
        statusTitle = `酷熱環境（${t}°C）｜外溫動物體溫升至 ~${ectoTemp}°C`;
        statusDesc = "兩生類、爬蟲類與大多數魚類屬於<strong>外溫動物</strong>，體溫隨環境變化！太熱時蛙類與蜥蜴會躲到石頭下或洞穴避免過熱。";
      } else if (t <= 14) {
        sweatBadge = "☀️ 偏冷！趴石頭曬太陽吸熱";
        statusTitle = `低溫環境（${t}°C）｜外溫動物體溫降至 ~${ectoTemp}°C`;
        statusDesc = "外溫動物主要從外界環境吸收熱量，氣溫太低時活動力大減（因此極區幾乎看不到兩生類與爬蟲類），日出時常趴在石頭上曬太陽回溫！";
      } else {
        sweatBadge = "🦎 體溫隨環境氣溫平緩變化";
        statusTitle = `溫和環境（${t}°C）｜外溫動物體溫約 ${ectoTemp}°C`;
        statusDesc = "觀察圖中藍色斜線：環境溫度愈高，外溫動物體溫就跟著上升；與紅色水平線的內溫動物形成鮮明對比（105 會考經典曲線）！";
      }
    }

    const svg = `<svg viewBox="0 0 340 235" aria-label="內溫與外溫動物體溫隨環境溫度變化曲線圖">
      <rect width="340" height="235" rx="14" fill="#f8fafc"/>
      <!-- 坐標軸 -->
      <line x1="54" y1="32" x2="54" y2="180" stroke="#334155" stroke-width="2"/>
      <line x1="54" y1="180" x2="312" y2="180" stroke="#334155" stroke-width="2"/>
      <text x="24" y="108" text-anchor="middle" font-size="11" font-weight="800" fill="#334155" writing-mode="tb">體溫 (°C)</text>
      <text x="182" y="206" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">環境溫度 (°C)</text>
      ${[10, 20, 30, 40].map((v) => `<text x="46" y="${mapY(v) + 4}" text-anchor="end" font-size="10" fill="#64748b">${v}</text>`).join("")}
      ${[5, 15, 25, 35].map((v) => `<text x="${mapX(v)}" y="193" text-anchor="middle" font-size="10" fill="#64748b">${v}</text>`).join("")}

      <!-- 內溫曲線（近水平 37°C） -->
      <line x1="${mapX(5)}" y1="${cyEndo}" x2="${mapX(40)}" y2="${cyEndo}" stroke="#ef4444" stroke-width="${isEndo ? 4 : 2}" opacity="${isEndo ? 1 : 0.35}"/>
      <text x="296" y="${cyEndo - 8}" text-anchor="end" font-size="10.5" font-weight="900" fill="#dc2626">內溫動物 (~37°C)</text>

      <!-- 外溫曲線（斜上升） -->
      <line x1="${mapX(5)}" y1="${mapY(6)}" x2="${mapX(40)}" y2="${mapY(39)}" stroke="#0284c7" stroke-width="${!isEndo ? 4 : 2}" opacity="${!isEndo ? 1 : 0.35}"/>
      <text x="148" y="${mapY(14) + 14}" font-size="10.5" font-weight="900" fill="#0369a1">外溫動物（隨環境變）</text>

      <!-- 目前環境溫度垂直輔助線與亮點 -->
      <line x1="${cx}" y1="34" x2="${cx}" y2="180" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 3"/>
      <circle cx="${cx}" cy="${isEndo ? cyEndo : cyEcto}" r="7.5" fill="${isEndo ? "#ef4444" : "#0284c7"}" stroke="#fff" stroke-width="2.5"/>

      <!-- 底部狀態徽章 -->
      <rect x="34" y="211" width="272" height="20" rx="10" fill="${isEndo ? "#fee2e2" : "#e0f2fe"}"/>
      <text x="170" y="225" text-anchor="middle" font-size="11" font-weight="900" fill="${isEndo ? "#991b1b" : "#075985"}">${sweatBadge}</text>
    </svg>`;

    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">🌡️ 互動現象模擬｜內溫 vs 外溫動物與人體體溫調節</div>
          <div class="diagram-controls">
            <button class="sim-btn ${isEndo ? "active" : ""}" data-an="endo">🐻 內溫動物（人類／哺乳／鳥）</button>
            <button class="sim-btn ${!isEndo ? "active" : ""}" data-an="ecto">🦎 外溫動物（蜥蜴／蛙／魚）</button>
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">${svg}</div>
          <div class="info-readout">
            <label style="display:block;font-weight:800;margin-bottom:8px;color:#0f172a;">
              🎚️ 拖動調整外界環境溫度：<span style="color:#0f766e;font-size:1.1rem;">${t}°C</span>
              <input id="ch5TempRange" type="range" min="5" max="40" value="${t}" style="width:100%;margin-top:6px;accent-color:#0f766e;" />
            </label>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
              <button class="sim-btn ${t === 10 ? "active" : ""}" data-qt="10">❄️ 寒流 10°C</button>
              <button class="sim-btn ${t === 25 ? "active" : ""}" data-qt="25">🌤️ 舒適 25°C</button>
              <button class="sim-btn ${t === 36 ? "active" : ""}" data-qt="36">☀️ 酷暑 36°C</button>
            </div>
            <h4>${statusTitle}</h4>
            <p>${statusDesc}</p>
            ${
              isEndo
                ? `<p style="margin-bottom:0;font-size:0.88rem;color:#475569;">皮膚微血管狀態：<span style="display:inline-block;width:44px;height:${capillaryW}px;background:#ef4444;border-radius:4px;vertical-align:middle;margin:0 6px;"></span><strong>${t >= 32 ? "擴張（血流量增加）" : t <= 14 ? "收縮（血流量減少）" : "正常適中"}</strong></p>`
                : `<p style="margin-bottom:0;color:#0f766e;font-weight:700;">💡 107 會考：魚類、兩生類、爬蟲類全屬「外溫動物」；只有鳥類與哺乳類屬「內溫動物」！</p>`
            }
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-an]").forEach((b) =>
      b.addEventListener("click", () => { state.animal = b.dataset.an; update(); })
    );
    el.querySelectorAll("[data-qt]").forEach((b) =>
      b.addEventListener("click", () => { state.envTemp = Number(b.dataset.qt); update(); })
    );
    const rng = el.querySelector("#ch5TempRange");
    if (rng) {
      rng.addEventListener("input", () => {
        state.envTemp = Number(rng.value);
        update();
      });
    }
  }
  update();
}

/* ==================== 2. 呼吸運動（肋骨橫膈＋寶特瓶模型）與實驗 5-2 ==================== */
function renderBreathingSim(el) {
  const state = { tab: "breath", phase: "inhale", exp: "cobalt" };

  function update() {
    if (state.tab === "breath") {
      const isIn = state.phase === "inhale";
      const svg = `<svg viewBox="0 0 340 235" aria-label="人體呼吸運動與寶特瓶模型對照模擬圖">
        <rect width="340" height="235" rx="14" fill="#f8fafc"/>
        <!-- 左半：人體胸腔與肺 -->
        <text x="92" y="24" text-anchor="middle" font-size="12" font-weight="900" fill="#0f172a">人體胸腔（${isIn ? "吸氣" : "呼氣"}）</text>
        <!-- 氣管 -->
        <rect x="86" y="34" width="12" height="32" rx="4" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
        <!-- 進出氣箭頭 -->
        <text x="92" y="54" text-anchor="middle" font-size="14" font-weight="900" fill="${isIn ? "#0284c7" : "#dc2626"}">${isIn ? "⬇" : "⬆"}</text>
        <!-- 胸腔外框（吸氣變大、呼氣變小） -->
        <path d="${isIn ? "M32,162 C30,86 58,56 92,56 C126,56 154,86 152,162" : "M44,154 C42,92 64,62 92,62 C120,62 142,92 140,154"}"
              fill="#e0f2fe" stroke="#0369a1" stroke-width="2.5" stroke-dasharray="5 3"/>
        <!-- 左右肺 -->
        <ellipse cx="70" cy="112" rx="${isIn ? 24 : 17}" ry="${isIn ? 38 : 30}" fill="#fda4af" stroke="#e11d48" stroke-width="2"/>
        <ellipse cx="114" cy="112" rx="${isIn ? 24 : 17}" ry="${isIn ? 38 : 30}" fill="#fda4af" stroke="#e11d48" stroke-width="2"/>
        <text x="70" y="116" text-anchor="middle" font-size="11" font-weight="900" fill="#881337">肺</text>
        <text x="114" y="116" text-anchor="middle" font-size="11" font-weight="900" fill="#881337">肺</text>
        <!-- 橫膈（吸氣下降平緩、呼氣上升拱起） -->
        <path d="${isIn ? "M32,164 Q92,168 152,164" : "M44,154 Q92,130 140,154"}" fill="none" stroke="#ea580c" stroke-width="5" stroke-linecap="round"/>
        <text x="92" y="186" text-anchor="middle" font-size="11" font-weight="900" fill="#c2410c">${isIn ? "橫膈下降 ⬇・肋骨上舉 ⬆" : "橫膈上升 ⬆・肋骨下降 ⬇"}</text>

        <!-- 右半：寶特瓶模型 -->
        <text x="252" y="24" text-anchor="middle" font-size="12" font-weight="900" fill="#0f172a">寶特瓶模型對照</text>
        <path d="M240,36 L264,36 L264,54 L296,82 L296,162 L208,162 L208,82 L240,54 Z" fill="#f1f5f9" stroke="#64748b" stroke-width="2.5"/>
        <!-- 瓶內氣球＝肺 -->
        <ellipse cx="252" cy="108" rx="${isIn ? 28 : 17}" ry="${isIn ? 34 : 23}" fill="#fb7185" stroke="#be123c" stroke-width="2"/>
        <text x="252" y="112" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">氣球</text>
        <!-- 底部氣球膜＝橫膈 -->
        <path d="${isIn ? "M208,162 Q252,184 296,162" : "M208,162 Q252,146 296,162"}" fill="none" stroke="#f59e0b" stroke-width="4.5" stroke-linecap="round"/>
        <text x="252" y="196" text-anchor="middle" font-size="11" font-weight="900" fill="#b45309">${isIn ? "下拉氣球膜 → 吸氣" : "放回氣球膜 → 呼氣"}</text>

        <text x="170" y="224" text-anchor="middle" font-size="11.5" font-weight="800" fill="${isIn ? "#0369a1" : "#b91c1c"}">
          ${isIn ? "✅ 胸腔變大 → 肺變大 → 空氣流入（吸氣）" : "✅ 胸腔變小 → 肺變小 → 氣體排出（呼氣）"}
        </text>
      </svg>`;

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">🫁 互動現象模擬｜人體呼吸運動（肋骨橫膈）與實驗 5-2</div>
            <div class="diagram-controls">
              <button class="sim-btn active" data-tab="breath">🫁 吸氣 vs 呼氣＆模型</button>
              <button class="sim-btn" data-tab="exp">🧪 實驗 5-2 試劑檢測</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">${svg}</div>
            <div class="info-readout">
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
                <button class="sim-btn ${isIn ? "active" : ""}" data-ph="inhale">🌬️ 模擬吸氣（胸腔變大）</button>
                <button class="sim-btn ${!isIn ? "active" : ""}" data-ph="exhale">💨 模擬呼氣（胸腔變小）</button>
              </div>
              <h4>${isIn ? "吸氣機制：肋骨上舉 ＋ 橫膈下降" : "呼氣機制：肋骨下降 ＋ 橫膈上升"}</h4>
              <p>${isIn ? "肺本身<strong>沒有肌肉</strong>！吸氣時肋骨上舉、橫膈下降，讓胸腔體積變大，肺也隨之擴大，外界空氣便流入肺泡。" : "呼氣時肋骨下降、橫膈上升，讓胸腔體積縮小，肺也隨之縮小，氣體由肺泡→支氣管→氣管排出體外（108、115 會考）！"}</p>
              <p style="margin-bottom:0;color:#0f766e;font-weight:700;">💡 寶特瓶對應：寶特瓶＝胸腔、瓶內氣球＝肺、底部氣球膜＝橫膈！</p>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => { state.tab = b.dataset.tab; update(); })
      );
      el.querySelectorAll("[data-ph]").forEach((b) =>
        b.addEventListener("click", () => { state.phase = b.dataset.ph; update(); })
      );
    } else {
      const expMeta = {
        cobalt: {
          label: "💧 氯化亞鈷試紙測水氣",
          title: "乾燥藍色 → 呼氣後變成粉紅色！",
          desc: "將乾燥呈「藍色」的氯化亞鈷試紙放在鼻子前呼氣數次，試紙遇到呼出氣體中的<strong>水蒸氣</strong>會變成<strong>粉紅色</strong>！（104 會考真題）",
          tip: "若試紙還沒用就潮溼變粉紅，可用吹風機或烘箱烘乾變回藍色再測！",
          svg: `
            <rect x="44" y="54" width="90" height="110" rx="10" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2.5"/>
            <text x="89" y="106" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">乾燥試紙</text>
            <text x="89" y="126" text-anchor="middle" font-size="12" font-weight="700" fill="#dbeafe">藍色</text>
            <text x="170" y="106" text-anchor="middle" font-size="13" font-weight="900" fill="#0f766e">呼氣(含水)</text>
            <text x="170" y="128" text-anchor="middle" font-size="22" font-weight="900" fill="#0f766e">➡</text>
            <rect x="206" y="54" width="90" height="110" rx="10" fill="#f9a8d4" stroke="#db2777" stroke-width="2.5"/>
            <text x="251" y="106" text-anchor="middle" font-size="13" font-weight="900" fill="#831843">遇水變色</text>
            <text x="251" y="126" text-anchor="middle" font-size="12" font-weight="700" fill="#9d174d">粉紅色！</text>
            <text x="170" y="206" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">氯化亞鈷試紙專測「水分」：藍 → 粉紅</text>
          `,
        },
        sprout: {
          label: "🌱 已萌芽綠豆（實驗組）",
          title: "加入 200 mL 水擠出氣體 → 澄清石灰水變混濁！",
          desc: "已萌芽綠豆正旺盛進行<strong>呼吸作用</strong>，在錐形瓶內累積大量 <strong>CO₂</strong>。30 分鐘後由漏斗加入 200 mL 水，把瓶內氣體「擠壓」進澄清石灰水試管，立刻產生白色混濁沉澱！",
          tip: "必考步驟問答：從漏斗加水的目的不是澆花，而是「將瓶內氣體擠入澄清石灰水」！",
          svg: `
            <path d="M84,56 L112,56 L112,80 L144,166 L52,166 L84,80 Z" fill="#e0f2fe" stroke="#0369a1" stroke-width="2.5"/>
            <circle cx="80" cy="146" r="7" fill="#22c55e"/><circle cx="98" cy="150" r="7" fill="#16a34a"/><circle cx="116" cy="145" r="7" fill="#4ade80"/>
            <text x="98" y="186" text-anchor="middle" font-size="11" font-weight="900" fill="#166534">甲：已萌芽綠豆</text>
            <path d="M104,56 L104,34 L242,34 L242,130" fill="none" stroke="#475569" stroke-width="3"/>
            <rect x="220" y="64" width="44" height="106" rx="14" fill="#f1f5f9" stroke="#475569" stroke-width="2.5"/>
            <rect x="223" y="96" width="38" height="71" rx="11" fill="#e2e8f0"/>
            <circle cx="236" cy="120" r="3" fill="#fff"/><circle cx="248" cy="134" r="3.5" fill="#fff"/><circle cx="238" cy="148" r="3" fill="#fff"/>
            <text x="242" y="186" text-anchor="middle" font-size="11" font-weight="900" fill="#b91c1c">變混濁（含 CO₂）！</text>
            <text x="170" y="214" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f766e">證明：植物呼吸作用也會釋出二氧化碳！</text>
          `,
        },
        dry: {
          label: "🫘 乾燥綠豆（對照組）",
          title: "乾燥綠豆呼吸極微弱 → 澄清石灰水維持澄清",
          desc: "乾燥種子處於休眠狀態，呼吸作用極緩慢，幾乎不產生明顯 CO₂；與甲瓶比較可確認「混濁確實來自萌芽綠豆旺盛的呼吸作用」！",
          tip: "對照組意義：排除空氣中原本微量 CO₂ 或器材因素造成的干擾。",
          svg: `
            <path d="M84,56 L112,56 L112,80 L144,166 L52,166 L84,80 Z" fill="#fefce8" stroke="#ca8a04" stroke-width="2.5"/>
            <circle cx="80" cy="150" r="6" fill="#65a30d"/><circle cx="98" cy="152" r="6" fill="#4d7c0f"/><circle cx="116" cy="150" r="6" fill="#65a30d"/>
            <text x="98" y="186" text-anchor="middle" font-size="11" font-weight="900" fill="#854d0e">乙：乾燥綠豆</text>
            <path d="M104,56 L104,34 L242,34 L242,130" fill="none" stroke="#475569" stroke-width="3"/>
            <rect x="220" y="64" width="44" height="106" rx="14" fill="#fff" stroke="#475569" stroke-width="2.5"/>
            <rect x="223" y="96" width="38" height="71" rx="11" fill="#e0f2fe" opacity="0.6"/>
            <text x="242" y="186" text-anchor="middle" font-size="11" font-weight="900" fill="#0369a1">幾乎維持澄清</text>
            <text x="170" y="214" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">乾燥種子呼吸作用極微弱，作為對照組</text>
          `,
        },
      }[state.exp];

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">🧪 實驗 5-2 互動模擬｜呼吸作用的觀察（氯化亞鈷＆澄清石灰水）</div>
            <div class="diagram-controls">
              <button class="sim-btn" data-tab="breath">🫁 吸氣 vs 呼氣＆模型</button>
              <button class="sim-btn active" data-tab="exp">🧪 實驗 5-2 試劑檢測</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">
              <svg viewBox="0 0 340 235" aria-label="實驗5-2呼吸作用觀察模擬圖">
                <rect width="340" height="235" rx="14" fill="#f8fafc"/>
                ${expMeta.svg}
              </svg>
            </div>
            <div class="info-readout">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                <button class="sim-btn ${state.exp === "cobalt" ? "active" : ""}" data-ex="cobalt">💧 氯化亞鈷測水</button>
                <button class="sim-btn ${state.exp === "sprout" ? "active" : ""}" data-ex="sprout">🌱 已萌芽綠豆</button>
                <button class="sim-btn ${state.exp === "dry" ? "active" : ""}" data-ex="dry">🫘 乾燥綠豆</button>
              </div>
              <h4>${expMeta.title}</h4>
              <p>${expMeta.desc}</p>
              <p style="margin-bottom:0;color:#0f766e;font-weight:700;">💡 ${expMeta.tip}</p>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => { state.tab = b.dataset.tab; update(); })
      );
      el.querySelectorAll("[data-ex]").forEach((b) =>
        b.addEventListener("click", () => { state.exp = b.dataset.ex; update(); })
      );
    }
  }
  update();
}

/* ==================== 3. 血糖恆定雙向調節與全天曲線實驗室 ==================== */
const GLUCOSE_STAGES = [
  {
    id: "hungry",
    label: "🕚 11:00 飢餓低血糖",
    x: 78, y: 156,
    hormone: "胰島 → 升糖素分泌增加（抑制胰島素）",
    liver: "肝臟「肝糖 → 分解為葡萄糖」釋入血液",
    desc: "接近中午血糖濃度偏低，人會感到飢餓引起食慾；同時胰島分泌<strong>升糖素</strong>，促使肝臟將儲存的肝糖分解成葡萄糖，讓血糖緩緩回升（這也是餓過頭反而覺得還好的原因！）。",
  },
  {
    id: "meal",
    label: "🍚 12:30 飽餐後高血糖",
    x: 138, y: 58,
    hormone: "胰島 → 胰島素分泌增加",
    liver: "促進細胞吸收利用＋肝臟與肌肉「合成肝糖」",
    desc: "午餐醣類經消化吸收進入血液，血糖快速上升！此時<strong>胰島素</strong>大量分泌，指揮細胞利用葡萄糖並把多餘葡萄糖轉成肝糖儲存在肝臟與肌肉，使血糖降回正常範圍。",
  },
  {
    id: "stable",
    label: "📚 14:00 餐後穩定恆定",
    x: 208, y: 124,
    hormone: "胰島素 ＋ 升糖素共同拮抗平衡",
    liver: "血糖穩定維持在約 90 mg/dL 正常區間",
    desc: "透過胰島素（降）與升糖素（升）一減一加的精密合作，讓血液中葡萄糖濃度維持在約 90 mg/dL 左右的動態穩定範圍。",
  },
  {
    id: "run",
    label: "🏃 15:30 劇烈運動／緊急",
    x: 280, y: 74,
    hormone: "腎上腺 → 腎上腺素分泌增加",
    liver: "急速分解肝糖 → 血糖升高供應肌肉能量！",
    desc: "下午體育課全力衝刺（或遇緊急危險）時，<strong>腎上腺素</strong>分泌增加，除了心跳加速與血壓上升外，更能促使肝糖分解提高血糖，讓全身肌肉獲得充足能量！",
  },
];

function renderGlucoseCurveSim(el) {
  const state = { idx: 1 };

  function update() {
    const cur = GLUCOSE_STAGES[state.idx];
    const svg = `<svg viewBox="0 0 340 230" aria-label="人體一日血糖濃度與激素調控曲線圖">
      <rect width="340" height="230" rx="14" fill="#f8fafc"/>
      <!-- 坐標軸 -->
      <line x1="52" y1="26" x2="52" y2="180" stroke="#334155" stroke-width="2"/>
      <line x1="52" y1="180" x2="318" y2="180" stroke="#334155" stroke-width="2"/>
      <text x="20" y="104" text-anchor="middle" font-size="10.5" font-weight="800" fill="#334155" writing-mode="tb">血糖濃度</text>
      <!-- 90 mg/dL 基準線 -->
      <line x1="52" y1="124" x2="314" y2="124" stroke="#0f766e" stroke-width="1.5" stroke-dasharray="5 3"/>
      <text x="48" y="128" text-anchor="end" font-size="10" font-weight="800" fill="#0f766e">90</text>
      <!-- 時間刻度 -->
      <text x="78" y="196" text-anchor="middle" font-size="10" fill="#475569">11:00</text>
      <text x="138" y="196" text-anchor="middle" font-size="10" fill="#475569">12:30</text>
      <text x="208" y="196" text-anchor="middle" font-size="10" fill="#475569">14:00</text>
      <text x="280" y="196" text-anchor="middle" font-size="10" fill="#475569">15:30</text>
      <!-- 血糖曲線 -->
      <path d="M58,136 Q68,156 78,156 Q104,154 118,96 Q128,58 138,58 Q160,58 182,118 Q196,128 208,124 Q236,120 256,104 Q270,74 280,74 Q296,74 310,110"
            fill="none" stroke="#e11d48" stroke-width="3.5" stroke-linecap="round"/>
      <!-- 四個可點選節點 -->
      ${GLUCOSE_STAGES.map(
        (s, i) => `
        <circle cx="${s.x}" cy="${s.y}" r="${state.idx === i ? 8 : 5.5}"
                fill="${state.idx === i ? "#0f766e" : "#fff"}"
                stroke="${state.idx === i ? "#0f766e" : "#e11d48"}"
                stroke-width="3" data-gi="${i}" style="cursor:pointer"/>
      `
      ).join("")}
      <text x="170" y="218" text-anchor="middle" font-size="10.2" font-weight="800" fill="#0f766e">目前：${cur.label}（可點擊圓點或按鈕切換）</text>
    </svg>`;

    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">📈 互動現象模擬｜人體血糖恆定曲線與三大激素調控</div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">${svg}</div>
          <div class="info-readout">
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
              ${GLUCOSE_STAGES.map(
                (s, i) => `<button class="sim-btn ${state.idx === i ? "active" : ""}" data-gi="${i}">${s.label}</button>`
              ).join("")}
            </div>
            <h4>${cur.hormone}</h4>
            <p style="background:#f0fdf4;border-left:4px solid #0f766e;padding:7px 10px;border-radius:6px;font-weight:800;font-size:0.9rem;">${cur.liver}</p>
            <p style="margin-bottom:0;">${cur.desc}</p>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-gi]").forEach((b) =>
      b.addEventListener("click", () => { state.idx = Number(b.dataset.gi); update(); })
    );
  }
  update();
}

/* ==================== 4. 泌尿系統、含氮廢物毒性與水分平衡模擬器 ==================== */
const URINARY_PARTS = {
  liver: {
    name: "肝臟（轉換站：氨 → 尿素）",
    desc: "蛋白質代謝會產生劇毒的「氨」，由血液送到<strong>肝臟</strong>轉換成毒性較低的<strong>尿素</strong>，再由血液送去腎臟！⚠️ 111 會考：血液流出肝臟後「尿素上升、氧氣下降」！",
  },
  kidney: {
    name: "腎臟（過濾站：形成尿液）",
    desc: "位在腹腔背側脊柱兩旁左右各一。過濾血液中的尿素、多餘水分與鹽類形成<strong>尿液</strong>，並將有用物質再吸收回血液！⚠️ 113 會考：腎臟是「形成尿液」，不是形成尿素！",
  },
  ureter: {
    name: "輸尿管（輸送通道）",
    desc: "左右各一條細長管道，負責把腎臟製造好的尿液向下輸送到膀胱。",
  },
  bladder: {
    name: "膀胱（儲尿倉庫）",
    desc: "具有彈性的囊狀構造，暫時儲存尿液；當尿量達到一定程度產生尿意時收縮排出。",
  },
  urethra: {
    name: "尿道（出口）",
    desc: "將膀胱內儲存的尿液排出體外的最後通道。",
  },
};

function renderUrinarySim(el) {
  const state = { tab: "organ", part: "kidney", season: "winter" };

  function update() {
    if (state.tab === "organ") {
      const info = URINARY_PARTS[state.part];
      const hl = (k) => state.part === k;
      const isWin = state.season === "winter";

      const svg = `<svg viewBox="0 0 340 235" aria-label="人體肝臟與泌尿系統構造互動圖">
        <rect width="340" height="235" rx="14" fill="#f8fafc"/>
        <!-- 肝臟（右上標示氨→尿素） -->
        <path d="M222,26 C252,20 296,26 306,48 C302,64 268,68 232,62 C220,56 216,38 222,26 Z"
              fill="${hl("liver") ? "#dc2626" : "#f87171"}" stroke="${hl("liver") ? "#7f1d1d" : "#b91c1c"}" stroke-width="${hl("liver") ? 3.5 : 1.8}"
              data-up="liver" style="cursor:pointer"/>
        <text x="262" y="49" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff" pointer-events="none">肝臟(造尿素)</text>

        <!-- 主血管 -->
        <rect x="108" y="24" width="10" height="128" fill="#ef4444" opacity="0.85"/>
        <rect x="122" y="24" width="10" height="128" fill="#3b82f6" opacity="0.85"/>
        <!-- 左右腎臟 -->
        <ellipse cx="76" cy="86" rx="22" ry="30" fill="${hl("kidney") ? "#b45309" : "#d97706"}" stroke="${hl("kidney") ? "#451a03" : "#92400e"}" stroke-width="${hl("kidney") ? 4 : 2}" data-up="kidney" style="cursor:pointer"/>
        <ellipse cx="164" cy="86" rx="22" ry="30" fill="${hl("kidney") ? "#b45309" : "#d97706"}" stroke="${hl("kidney") ? "#451a03" : "#92400e"}" stroke-width="${hl("kidney") ? 4 : 2}" data-up="kidney" style="cursor:pointer"/>
        <text x="76" y="90" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff" pointer-events="none">腎臟</text>
        <text x="164" y="90" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff" pointer-events="none">腎臟</text>

        <!-- 輸尿管 -->
        <path d="M88,108 Q96,144 108,168" fill="none" stroke="${hl("ureter") ? "#0f766e" : "#eab308"}" stroke-width="${hl("ureter") ? 6 : 4}" data-up="ureter" style="cursor:pointer"/>
        <path d="M152,108 Q144,144 132,168" fill="none" stroke="${hl("ureter") ? "#0f766e" : "#eab308"}" stroke-width="${hl("ureter") ? 6 : 4}" data-up="ureter" style="cursor:pointer"/>
        <text x="48" y="142" font-size="10.5" font-weight="800" fill="#854d0e" data-up="ureter" style="cursor:pointer">輸尿管</text>

        <!-- 膀胱 -->
        <ellipse cx="120" cy="180" rx="26" ry="20" fill="${hl("bladder") ? "#facc15" : "#fde047"}" stroke="${hl("bladder") ? "#854d0e" : "#ca8a04"}" stroke-width="${hl("bladder") ? 3.5 : 2}" data-up="bladder" style="cursor:pointer"/>
        <text x="120" y="184" text-anchor="middle" font-size="11.5" font-weight="900" fill="#713f12" pointer-events="none">膀胱</text>

        <!-- 尿道 -->
        <rect x="116" y="200" width="8" height="22" rx="3" fill="${hl("urethra") ? "#0f766e" : "#eab308"}" data-up="urethra" style="cursor:pointer"/>
        <text x="150" y="216" font-size="10.5" font-weight="800" fill="#475569" data-up="urethra" style="cursor:pointer">尿道</text>

        <!-- 季節排尿比較小卡 -->
        <rect x="206" y="90" width="122" height="120" rx="10" fill="${isWin ? "#e0f2fe" : "#fef3c7"}" stroke="${isWin ? "#0284c7" : "#d97706"}" stroke-width="1.8"/>
        <text x="267" y="112" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0f172a">${isWin ? "❄️ 冬天（流汗少）" : "☀️ 夏天（流汗多）"}</text>
        <text x="267" y="136" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">汗腺排水：${isWin ? "很少" : "大量"}</text>
        <text x="267" y="158" text-anchor="middle" font-size="11.5" font-weight="900" fill="${isWin ? "#0369a1" : "#b45309"}">腎臟排尿量：${isWin ? "較多 ⬆" : "較少 ⬇"}</text>
        <text x="267" y="182" text-anchor="middle" font-size="10" fill="#475569">水分進出動態平衡</text>
        <text x="267" y="198" text-anchor="middle" font-size="10" fill="#475569">維持體內水分恆定</text>
      </svg>`;

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">💧 互動構造探索｜泌尿系統、肝腎分工與含氮廢物毒性</div>
            <div class="diagram-controls">
              <button class="sim-btn active" data-tab="organ">🫘 泌尿系統＆水分平衡</button>
              <button class="sim-btn" data-tab="waste">⚗️ 含氮廢物毒性比較</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">${svg}</div>
            <div class="info-readout">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
                ${Object.keys(URINARY_PARTS)
                  .map(
                    (k) => `<button class="sim-btn ${state.part === k ? "active" : ""}" data-up="${k}">${URINARY_PARTS[k].name.split("（")[0]}</button>`
                  )
                  .join("")}
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                <button class="sim-btn ${isWin ? "active" : ""}" data-se="winter">❄️ 冬天模式</button>
                <button class="sim-btn ${!isWin ? "active" : ""}" data-se="summer">☀️ 夏天模式</button>
              </div>
              <h4>${info.name}</h4>
              <p>${info.desc}</p>
              <p style="margin-bottom:0;color:#0f766e;font-weight:700;">💡 考前陷阱：肛門排出糞便稱為「排遺」，<strong>不是</strong>排泄作用！</p>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => { state.tab = b.dataset.tab; update(); })
      );
      el.querySelectorAll("[data-up]").forEach((b) =>
        b.addEventListener("click", () => { state.part = b.dataset.up; update(); })
      );
      el.querySelectorAll("[data-se]").forEach((b) =>
        b.addEventListener("click", () => { state.season = b.dataset.se; update(); })
      );
    } else {
      const svg = `<svg viewBox="0 0 340 230" aria-label="三種含氮廢物毒性與代表生物比較圖">
        <rect width="340" height="230" rx="14" fill="#f8fafc"/>
        <text x="170" y="28" text-anchor="middle" font-size="13" font-weight="900" fill="#0f172a">蛋白質代謝含氮廢物：毒性由大到小</text>
        <!-- 氨 -->
        <rect x="28" y="50" width="240" height="36" rx="8" fill="#ef4444"/>
        <text x="40" y="73" font-size="12.5" font-weight="900" fill="#fff">1. 氨（毒性最大！）</text>
        <text x="276" y="73" font-size="11" font-weight="800" fill="#991b1b">魚・單細胞</text>
        <!-- 尿素 -->
        <rect x="28" y="102" width="160" height="36" rx="8" fill="#f59e0b"/>
        <text x="40" y="125" font-size="12.5" font-weight="900" fill="#fff">2. 尿素（毒性較小）</text>
        <text x="198" y="125" font-size="11" font-weight="800" fill="#92400e">哺乳類（混尿液）</text>
        <!-- 尿酸 -->
        <rect x="28" y="154" width="96" height="36" rx="8" fill="#10b981"/>
        <text x="40" y="177" font-size="12.5" font-weight="900" fill="#fff">3. 尿酸</text>
        <text x="134" y="177" font-size="11" font-weight="800" fill="#065f46">毒性最小｜昆蟲・鳥類（混糞便）</text>
        <text x="170" y="214" text-anchor="middle" font-size="11" font-weight="900" fill="#0f766e">必背順序（毒性＆需水量）：氨 ＞ 尿素 ＞ 尿酸</text>
      </svg>`;

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">⚗️ 含氮廢物超級比一比｜氨 vs 尿素 vs 尿酸</div>
            <div class="diagram-controls">
              <button class="sim-btn" data-tab="organ">🫘 泌尿系統＆水分平衡</button>
              <button class="sim-btn active" data-tab="waste">⚗️ 含氮廢物毒性比較</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">${svg}</div>
            <div class="info-readout">
              <h4>為什麼不同生物排出的含氮廢物不同？</h4>
              <p><strong>蛋白質</strong>分解成胺基酸並代謝後會產生劇毒的「氨」：水中單細胞生物與大多數魚類周圍水多，直接以擴散作用排氨；哺乳類在<strong>肝臟</strong>轉為尿素由腎臟隨尿液排出；昆蟲與鳥類為節省水分與減重，轉成幾乎不溶於水的<strong>尿酸</strong>混在糞便中排出！</p>
              <p style="margin-bottom:0;color:#0f766e;font-weight:700;">💡 109 會考：產生含氮廢物的養分＝蛋白質；把氨轉成尿素的器官＝肝臟！</p>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => { state.tab = b.dataset.tab; update(); })
      );
    }
  }
  update();
}

/* ==================== 5. 第 5 章歷屆會考題原創向量 SVG 配圖（11 張） ==================== */
export function getCh5ExamSvg(type) {
  switch (type) {
    case "examCh5_112temp":
      return `<svg viewBox="0 0 430 175" aria-label="112會考小杉十天早上體溫紀錄折線圖">
        <rect width="430" height="175" rx="12" fill="#f8fafc"/>
        <line x1="56" y1="20" x2="56" y2="140" stroke="#334155" stroke-width="2"/>
        <line x1="56" y1="140" x2="352" y2="140" stroke="#334155" stroke-width="2"/>
        <text x="22" y="80" text-anchor="middle" font-size="11" font-weight="800" fill="#334155" writing-mode="tb">體溫 (°C)</text>
        <text x="204" y="166" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">時間（天）</text>
        <text x="48" y="34" text-anchor="end" font-size="10.5" fill="#475569">39</text>
        <text x="48" y="84" text-anchor="end" font-size="10.5" fill="#475569">37</text>
        <text x="48" y="132" text-anchor="end" font-size="10.5" fill="#475569">35</text>
        <!-- 恆定範圍 36.5~37.5 -->
        <rect x="57" y="68" width="290" height="28" fill="#dcfce7" opacity="0.65"/>
        <line x1="57" y1="68" x2="347" y2="68" stroke="#16a34a" stroke-width="1.2" stroke-dasharray="4 3"/>
        <line x1="57" y1="96" x2="347" y2="96" stroke="#16a34a" stroke-width="1.2" stroke-dasharray="4 3"/>
        <text x="354" y="86" font-size="10.5" font-weight="800" fill="#15803d">恆定範圍</text>
        <!-- 1~10 天折線：第6、7天高燒超出恆定範圍 -->
        <polyline points="82,82 110,74 138,86 166,78 194,92 222,42 250,54 278,86 306,74 334,82"
                  fill="none" stroke="#0f172a" stroke-width="2.2"/>
        ${[
          [82,82],[110,74],[138,86],[166,78],[194,92],[222,42],[250,54],[278,86],[306,74],[334,82],
        ]
          .map(
            ([x, y], i) => `
          <circle cx="${x}" cy="${y}" r="3.5" fill="${i === 5 || i === 6 ? "#dc2626" : "#0f172a"}"/>
          <text x="${x}" y="153" text-anchor="middle" font-size="10" fill="#334155">${i + 1}</text>
        `
          )
          .join("")}
      </svg>`;

    case "examCh5_109snack":
      return `<svg viewBox="0 0 440 165" aria-label="109會考手部皮膚溫度與四品牌零食熔化溫度表">
        <rect width="440" height="165" rx="12" fill="#f8fafc"/>
        <!-- 左：兩氣溫手溫 -->
        <rect x="14" y="16" width="186" height="134" rx="10" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="62" y="38" text-anchor="middle" font-size="11.5" font-weight="900" fill="#b45309">氣溫 27°C</text>
        <circle cx="62" cy="64" r="10" fill="#fed7aa" stroke="#334155" stroke-width="1.5"/>
        <rect x="52" y="76" width="20" height="44" rx="6" fill="#fed7aa" stroke="#334155" stroke-width="1.5"/>
        <text x="62" y="138" text-anchor="middle" font-size="12" font-weight="900" fill="#dc2626">手溫 33°C</text>
        <line x1="108" y1="24" x2="108" y2="142" stroke="#cbd5e1" stroke-dasharray="4 3"/>
        <text x="154" y="38" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0369a1">氣溫 17°C</text>
        <circle cx="154" cy="64" r="10" fill="#fed7aa" stroke="#334155" stroke-width="1.5"/>
        <rect x="144" y="76" width="20" height="44" rx="6" fill="#fed7aa" stroke="#334155" stroke-width="1.5"/>
        <text x="154" y="138" text-anchor="middle" font-size="12" font-weight="900" fill="#0284c7">手溫 30°C</text>
        <!-- 右：熔化溫度表 -->
        <rect x="216" y="16" width="210" height="28" rx="6" fill="#7c3aed"/>
        <text x="262" y="35" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff">品牌</text>
        <text x="358" y="35" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff">開始熔化的溫度</text>
        ${[
          ["甲", "27°C", 44],
          ["乙", "31°C", 70],
          ["丙", "35°C", 96],
          ["丁", "39°C", 122],
        ]
          .map(
            ([b, t, y], i) => `
          <rect x="216" y="${y}" width="210" height="26" fill="${i % 2 === 0 ? "#fff" : "#f5f3ff"}" stroke="#e2e8f0"/>
          <text x="262" y="${y + 18}" text-anchor="middle" font-size="12" font-weight="900">${b}</text>
          <text x="358" y="${y + 18}" text-anchor="middle" font-size="12" font-weight="800">${t}</text>
        `
          )
          .join("")}
      </svg>`;

    case "examCh5_107park":
      return `<svg viewBox="0 0 360 155" aria-label="107會考園區動物標示牌">
        <rect width="360" height="155" rx="12" fill="#f8fafc"/>
        <text x="112" y="28" text-anchor="middle" font-size="12.5" font-weight="900" fill="#334155">左方</text>
        <text x="248" y="28" text-anchor="middle" font-size="12.5" font-weight="900" fill="#334155">右方</text>
        <!-- 左箭頭牌 -->
        <polygon points="174,44 74,44 50,70 74,96 174,96" fill="#fde68a" stroke="#92400e" stroke-width="2.5"/>
        <text x="118" y="66" text-anchor="middle" font-size="13.5" font-weight="900" fill="#451a03">魚類</text>
        <text x="118" y="86" text-anchor="middle" font-size="13.5" font-weight="900" fill="#451a03">兩生類</text>
        <!-- 右箭頭牌 -->
        <polygon points="186,68 286,68 310,94 286,120 186,120" fill="#fde68a" stroke="#92400e" stroke-width="2.5"/>
        <text x="242" y="90" text-anchor="middle" font-size="13.5" font-weight="900" fill="#451a03">哺乳類</text>
        <text x="242" y="110" text-anchor="middle" font-size="13.5" font-weight="900" fill="#451a03">爬蟲類</text>
        <!-- 中央木柱 -->
        <rect x="174" y="30" width="12" height="114" rx="4" fill="#78350f"/>
      </svg>`;

    case "examCh5_105curve":
      return `<svg viewBox="0 0 320 175" aria-label="105會考某動物體溫隨環境溫度變化圖">
        <rect width="320" height="175" rx="12" fill="#f8fafc"/>
        <line x1="68" y1="20" x2="68" y2="142" stroke="#334155" stroke-width="2"/>
        <line x1="68" y1="142" x2="282" y2="142" stroke="#334155" stroke-width="2"/>
        <text x="24" y="82" text-anchor="middle" font-size="11" font-weight="800" fill="#334155" writing-mode="tb">體溫 (°C)</text>
        <text x="176" y="168" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">環境溫度 (°C)</text>
        <text x="58" y="146" text-anchor="end" font-size="10.5">0</text>
        <text x="58" y="112" text-anchor="end" font-size="10.5">10</text>
        <text x="58" y="78" text-anchor="end" font-size="10.5">20</text>
        <text x="58" y="44" text-anchor="end" font-size="10.5">30</text>
        <text x="128" y="156" text-anchor="middle" font-size="10.5">10</text>
        <text x="188" y="156" text-anchor="middle" font-size="10.5">20</text>
        <text x="248" y="156" text-anchor="middle" font-size="10.5">30</text>
        <line x1="98" y1="125" x2="248" y2="44" stroke="#0284c7" stroke-width="3"/>
        ${[
          [98,125],[128,109],[158,93],[188,77],[218,60],[248,44],
        ].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#0ea5e9" stroke="#0369a1" stroke-width="1.5"/>`).join("")}
      </svg>`;

    case "examCh5_115brain":
      return `<svg viewBox="0 0 340 180" aria-label="115會考人體中樞神經甲乙丙丁示意圖">
        <rect width="340" height="180" rx="12" fill="#f8fafc"/>
        <!-- 大腦甲 -->
        <path d="M118,74 C112,42 138,24 176,24 C210,24 230,44 228,72 C226,88 208,92 188,90 C168,88 148,96 130,90 C122,86 120,80 118,74 Z" fill="#60a5fa" stroke="#1d4ed8" stroke-width="2"/>
        <!-- 小腦乙 -->
        <ellipse cx="204" cy="100" rx="20" ry="14" fill="#34d399" stroke="#047857" stroke-width="2"/>
        <!-- 腦幹丙 -->
        <path d="M164,88 L182,88 L180,126 L166,126 Z" fill="#fb7185" stroke="#be123c" stroke-width="2"/>
        <!-- 脊髓丁 -->
        <rect x="167" y="128" width="12" height="42" rx="4" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
        <!-- 指標 -->
        <line x1="130" y1="48" x2="88" y2="48" stroke="#0f172a" stroke-width="1.5"/>
        <text x="80" y="53" text-anchor="end" font-size="14" font-weight="900">甲</text>
        <line x1="224" y1="102" x2="262" y2="102" stroke="#0f172a" stroke-width="1.5"/>
        <text x="270" y="107" font-size="14" font-weight="900">乙</text>
        <line x1="164" y1="108" x2="112" y2="108" stroke="#0f172a" stroke-width="1.5"/>
        <text x="104" y="113" text-anchor="end" font-size="14" font-weight="900">丙</text>
        <line x1="179" y1="150" x2="238" y2="150" stroke="#0f172a" stroke-width="1.5"/>
        <text x="246" y="155" font-size="14" font-weight="900">丁</text>
      </svg>`;

    case "examCh5_115lung":
      return `<svg viewBox="0 0 320 175" aria-label="115會考盡力吸氣與呼氣後肺部氣體量長條圖">
        <rect width="320" height="175" rx="12" fill="#f8fafc"/>
        <line x1="76" y1="22" x2="76" y2="142" stroke="#334155" stroke-width="2"/>
        <line x1="76" y1="142" x2="280" y2="142" stroke="#334155" stroke-width="2"/>
        <text x="26" y="82" text-anchor="middle" font-size="10.5" font-weight="800" fill="#334155" writing-mode="tb">肺容納氣體量(L)</text>
        <text x="68" y="30" text-anchor="end" font-size="10.5">6.0</text>
        <text x="68" y="58" text-anchor="end" font-size="10.5">4.5</text>
        <text x="68" y="86" text-anchor="end" font-size="10.5">3.0</text>
        <text x="68" y="114" text-anchor="end" font-size="10.5">1.5</text>
        <text x="68" y="145" text-anchor="end" font-size="10.5">0</text>
        <rect x="116" y="30" width="38" height="112" rx="4" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>
        <text x="135" y="162" text-anchor="middle" font-size="12.5" font-weight="900">動作甲</text>
        <rect x="208" y="118" width="38" height="24" rx="4" fill="#fb923c" stroke="#c2410c" stroke-width="2"/>
        <text x="227" y="162" text-anchor="middle" font-size="12.5" font-weight="900">動作乙</text>
      </svg>`;

    case "examCh5_114aspar":
      return `<svg viewBox="0 0 300 185" aria-label="114會考蘆筍甲綠色地上部與乙白色地下部示意圖">
        <rect width="300" height="185" rx="12" fill="#f8fafc"/>
        <!-- 土壤 -->
        <rect x="36" y="110" width="228" height="62" rx="6" fill="#a16207" opacity="0.75"/>
        <text x="224" y="138" font-size="12.5" font-weight="900" fill="#fef3c7">土壤</text>
        <!-- 根 -->
        <path d="M148,150 L114,166 M148,150 L132,168 M152,150 L172,168 M152,150 L190,164" stroke="#78350f" stroke-width="2"/>
        <!-- 地下白色莖乙 -->
        <rect x="142" y="110" width="16" height="44" rx="4" fill="#fef9c3" stroke="#ca8a04" stroke-width="1.5"/>
        <!-- 地上綠色莖甲 -->
        <path d="M142,110 L144,34 L150,20 L156,34 L158,110 Z" fill="#4ade80" stroke="#15803d" stroke-width="2"/>
        <!-- 指標 -->
        <line x1="142" y1="62" x2="104" y2="62" stroke="#0f172a" stroke-width="1.5"/>
        <text x="96" y="67" text-anchor="end" font-size="13.5" font-weight="900" fill="#15803d">甲（綠色）</text>
        <line x1="142" y1="132" x2="104" y2="132" stroke="#0f172a" stroke-width="1.5"/>
        <text x="96" y="137" text-anchor="end" font-size="13.5" font-weight="900" fill="#fef3c7">乙（白色）</text>
      </svg>`;

    case "examCh5_104diaph":
      return `<svg viewBox="0 0 380 175" aria-label="104會考呼吸運動橫膈甲高與乙低位置示意圖">
        <rect width="380" height="175" rx="12" fill="#f8fafc"/>
        <!-- 甲（橫膈高） -->
        <path d="M48,136 C46,66 72,34 102,34 C132,34 158,66 156,136" fill="#fed7aa" stroke="#334155" stroke-width="2"/>
        <rect x="97" y="22" width="10" height="28" fill="#cbd5e1" stroke="#334155" stroke-width="1.5"/>
        <path d="M48,132 Q102,108 156,132" fill="none" stroke="#ea580c" stroke-width="4.5"/>
        <text x="102" y="160" text-anchor="middle" font-size="14" font-weight="900">甲（橫膈高）</text>
        <!-- 乙（橫膈低） -->
        <path d="M224,146 C222,66 248,34 278,34 C308,34 334,66 332,146" fill="#fed7aa" stroke="#334155" stroke-width="2"/>
        <rect x="273" y="22" width="10" height="28" fill="#cbd5e1" stroke="#334155" stroke-width="1.5"/>
        <path d="M224,142 Q278,134 332,142" fill="none" stroke="#ea580c" stroke-width="4.5"/>
        <text x="278" y="160" text-anchor="middle" font-size="14" font-weight="900">乙（橫膈低）</text>
        <!-- 水平基準虛線 -->
        <line x1="32" y1="135" x2="348" y2="135" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="4 3"/>
        <text x="190" y="92" text-anchor="middle" font-size="12" font-weight="800" fill="#475569">肺</text>
        <text x="190" y="128" text-anchor="middle" font-size="12" font-weight="900" fill="#c2410c">橫膈</text>
      </svg>`;

    case "examCh5_114sugar":
      return `<svg viewBox="0 0 360 180" aria-label="114會考吃食物甲與食物乙後平均血糖濃度變化曲線">
        <rect width="360" height="180" rx="12" fill="#f8fafc"/>
        <line x1="62" y1="20" x2="62" y2="146" stroke="#334155" stroke-width="2"/>
        <line x1="62" y1="146" x2="328" y2="146" stroke="#334155" stroke-width="2"/>
        <text x="20" y="84" text-anchor="middle" font-size="10" font-weight="800" fill="#334155" writing-mode="tb">平均血糖(mg/dL)</text>
        <text x="195" y="172" text-anchor="middle" font-size="10.5" font-weight="800" fill="#334155">餐後時間（分鐘）</text>
        <text x="54" y="34" text-anchor="end" font-size="10">180</text>
        <text x="54" y="64" text-anchor="end" font-size="10">150</text>
        <text x="54" y="94" text-anchor="end" font-size="10">120</text>
        <text x="54" y="124" text-anchor="end" font-size="10">90</text>
        <text x="62" y="159" text-anchor="middle" font-size="10">0</text>
        <text x="142" y="159" text-anchor="middle" font-size="10">50</text>
        <text x="222" y="159" text-anchor="middle" font-size="10">100</text>
        <text x="302" y="159" text-anchor="middle" font-size="10">150</text>
        <!-- 甲（快速衝高至 ~168） -->
        <path d="M62,121 Q90,114 114,46 Q134,34 166,86 Q204,112 310,121" fill="none" stroke="#dc2626" stroke-width="3"/>
        <!-- 乙（較晚上升至 ~120） -->
        <path d="M62,121 Q118,120 156,102 Q178,86 206,108 Q242,116 310,121" fill="none" stroke="#0284c7" stroke-width="3"/>
        <line x1="254" y1="30" x2="274" y2="30" stroke="#dc2626" stroke-width="3"/><text x="280" y="34" font-size="11.5" font-weight="900" fill="#dc2626">食物甲</text>
        <line x1="254" y1="48" x2="274" y2="48" stroke="#0284c7" stroke-width="3"/><text x="280" y="52" font-size="11.5" font-weight="900" fill="#0284c7">食物乙</text>
      </svg>`;

    case "examCh5_113kidney":
      return `<svg viewBox="0 0 340 185" aria-label="113會考泌尿系統與甲乙血管丙器官示意圖">
        <rect width="340" height="185" rx="12" fill="#f8fafc"/>
        <!-- 甲（靜脈，左灰藍）與乙（動脈，右紅） -->
        <rect x="154" y="18" width="12" height="104" fill="#94a3b8" stroke="#334155" stroke-width="1.5"/>
        <rect x="174" y="18" width="12" height="104" fill="#fca5a5" stroke="#b91c1c" stroke-width="1.5"/>
        <!-- 兩側腎臟（丙） -->
        <ellipse cx="116" cy="72" rx="20" ry="28" fill="#fde68a" stroke="#92400e" stroke-width="2"/>
        <ellipse cx="224" cy="72" rx="20" ry="28" fill="#fde68a" stroke="#92400e" stroke-width="2"/>
        <line x1="136" y1="68" x2="154" y2="68" stroke="#334155" stroke-width="3"/>
        <line x1="186" y1="68" x2="204" y2="68" stroke="#b91c1c" stroke-width="3"/>
        <!-- 輸尿管與膀胱 -->
        <path d="M128,94 Q138,128 158,144" fill="none" stroke="#ca8a04" stroke-width="3"/>
        <path d="M212,94 Q202,128 182,144" fill="none" stroke="#ca8a04" stroke-width="3"/>
        <ellipse cx="170" cy="154" rx="22" ry="16" fill="#fef08a" stroke="#a16207" stroke-width="2"/>
        <!-- 指標甲乙丙 -->
        <line x1="154" y1="30" x2="96" y2="30" stroke="#0f172a" stroke-width="1.5"/>
        <text x="88" y="35" text-anchor="end" font-size="13.5" font-weight="900">甲</text>
        <line x1="186" y1="30" x2="244" y2="30" stroke="#0f172a" stroke-width="1.5"/>
        <text x="252" y="35" font-size="13.5" font-weight="900">乙（含氧較多）</text>
        <line x1="96" y1="74" x2="64" y2="74" stroke="#0f172a" stroke-width="1.5"/>
        <text x="56" y="79" text-anchor="end" font-size="13.5" font-weight="900">丙</text>
      </svg>`;

    case "examCh5_111liver":
      return `<svg viewBox="0 0 360 118" aria-label="111會考血液流出甲器官後尿素與氧氣濃度變化表">
        <rect width="360" height="118" rx="12" fill="#f8fafc"/>
        <rect x="24" y="16" width="312" height="30" rx="6" fill="#0f766e"/>
        <text x="106" y="36" text-anchor="middle" font-size="12.5" font-weight="900" fill="#fff">物質</text>
        <text x="252" y="36" text-anchor="middle" font-size="12.5" font-weight="900" fill="#fff">流出甲器官後濃度變化</text>
        <rect x="24" y="48" width="312" height="28" fill="#fff" stroke="#cbd5e1"/>
        <text x="106" y="67" text-anchor="middle" font-size="12.5" font-weight="800">尿素</text>
        <text x="252" y="67" text-anchor="middle" font-size="12.5" font-weight="900" fill="#dc2626">上升 ⬆</text>
        <rect x="24" y="76" width="312" height="28" fill="#f1f5f9" stroke="#cbd5e1"/>
        <text x="106" y="95" text-anchor="middle" font-size="12.5" font-weight="800">氧氣</text>
        <text x="252" y="95" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0284c7">下降 ⬇</text>
      </svg>`;

    default:
      return "";
  }
}
