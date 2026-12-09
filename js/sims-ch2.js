// 第 2 章〈養分〉互動模擬器與 12 張歷屆會考原創向量 SVG 配圖
// 模擬器：ch2-sugar-test / ch2-enzyme-lab / ch2-leaf-photo / ch2-digestion

export function mountCh2Sim(container, type) {
  if (type === "ch2-sugar-test") renderSugarTestSim(container);
  else if (type === "ch2-enzyme-lab") renderEnzymeLabSim(container);
  else if (type === "ch2-leaf-photo") renderLeafPhotoSim(container);
  else if (type === "ch2-digestion") renderDigestionSim(container);
}

/* ==================== 1. 雙試劑食物醣類檢測實驗室 ==================== */
const FOOD_SAMPLES = {
  water: {
    name: "蒸餾水（對照組）",
    starch: false,
    sugarLevel: 0, // 0無 1低 2中 3高 4極高
    iodineColor: "#ca8a04",
    iodineText: "維持黃褐色（無澱粉）",
    benColor: "#38bdf8",
    benText: "維持淡藍色（無葡萄糖）",
    note: "純水不含澱粉也不含葡萄糖，在實驗 2-1 中擔任「對照組」，讓我們確認試劑原本的顏色。",
  },
  rice: {
    name: "熟米飯碎片",
    starch: true,
    sugarLevel: 0,
    iodineColor: "#1e1b4b",
    iodineText: "轉為藍黑色（含有澱粉！）",
    benColor: "#38bdf8",
    benText: "維持淡藍色（幾乎不含葡萄糖）",
    note: "米飯富含大分子「澱粉」，滴加碘液免加熱立刻變藍黑色；未經唾液分解前幾乎測不出葡萄糖。",
  },
  guava: {
    name: "芭樂果肉（去皮）",
    starch: false,
    sugarLevel: 2,
    iodineColor: "#ca8a04",
    iodineText: "維持黃褐色（未測出澱粉）",
    benColor: "#eab308",
    benText: "隔水加熱後變黃色（含中量葡萄糖！）",
    note: "芭樂果肉含葡萄糖，加入本氏液並隔水加熱後會由淡藍變綠或黃色。取樣須避開綠色外皮避免顏色干擾！",
  },
  grape: {
    name: "濃葡萄汁",
    starch: false,
    sugarLevel: 4,
    iodineColor: "#ca8a04",
    iodineText: "維持黃褐色（未測出澱粉）",
    benColor: "#dc2626",
    benText: "隔水加熱後變磚紅色（含高濃度葡萄糖！）",
    note: "葡萄含高濃度葡萄糖，本氏液隔水加熱會一路從藍→綠→黃→橙變到最深的磚紅色！",
  },
  chewed: {
    name: "嚼碎的白吐司（含唾液）",
    starch: true,
    sugarLevel: 2,
    iodineColor: "#312e81",
    iodineText: "轉為藍黑色（仍有部分殘留澱粉）",
    benColor: "#f97316",
    benText: "隔水加熱後變橙色（部分澱粉已分解成糖！）",
    note: "唾液澱粉酶把一部分澱粉分解成麥芽糖（可使本氏液變色），同時殘留未分解完的澱粉仍會讓碘液變藍黑——這也是 114 會考丙杯的情境！",
  },
};

function renderSugarTestSim(el) {
  const state = { food: "rice", reagent: "iodine", heated: false };

  function update() {
    const f = FOOD_SAMPLES[state.food];
    const isIodine = state.reagent === "iodine";
    let liquidColor, resultTitle, resultDesc;

    if (isIodine) {
      liquidColor = f.iodineColor;
      resultTitle = f.iodineText;
      resultDesc = f.starch
        ? "碘液原為黃褐色，遇澱粉免加熱直接轉成深藍黑色（糯米等支鏈澱粉可呈紫紅色）。"
        : "沒有檢測出澱粉，因此維持碘液原本的黃褐色。";
    } else if (!state.heated) {
      liquidColor = "#38bdf8";
      resultTitle = "維持淡藍色（⚠️ 尚未隔水加熱！）";
      resultDesc = f.sugarLevel > 0
        ? "注意！這個樣本明明含有糖，但本氏液「沒隔水加熱」幾乎不會變色！請按下「🔥 開啟隔水加熱」試試看！"
        : "本氏液原本是淡藍色，必須隔水加熱才能確認樣本到底有沒有葡萄糖。";
    } else {
      liquidColor = f.benColor;
      resultTitle = f.benText;
      resultDesc = f.sugarLevel > 0
        ? "本氏液隔水加熱後發生呈色變化！記住濃度由低到高順序：淡藍（無）→ 綠 → 黃 → 橙 → 紅（最高）。"
        : "隔水加熱後仍然維持原本的淡藍色，代表未測出葡萄糖等還原糖。";
    }

    const svg = isIodine
      ? `<svg viewBox="0 0 340 230" aria-label="碘液檢驗載玻片模擬">
          <rect width="340" height="230" rx="14" fill="#f8fafc"/>
          <!-- 白紙背景 -->
          <rect x="40" y="128" width="260" height="74" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
          <text x="170" y="195" text-anchor="middle" font-size="11" fill="#64748b">下方墊白紙，讓色差更清楚</text>
          <!-- 載玻片 -->
          <rect x="68" y="138" width="204" height="44" rx="4" fill="rgba(224,242,254,0.45)" stroke="#94a3b8" stroke-width="2"/>
          <!-- 待測液與碘液呈色 -->
          <ellipse cx="170" cy="160" rx="44" ry="15" fill="${liquidColor}" opacity="0.92"/>
          <!-- 滴管 -->
          <path d="M164,28 L176,28 L174,82 L171,106 L169,106 L166,82 Z" fill="#fef3c7" stroke="#92400e" stroke-width="2"/>
          <rect x="160" y="14" width="20" height="18" rx="6" fill="#b45309"/>
          <circle cx="170" cy="122" r="5" fill="#ca8a04"/>
          <text x="235" y="54" font-size="12" font-weight="800" fill="#92400e">碘液（原色黃褐）</text>
          <text x="235" y="72" font-size="11" fill="#475569">免加熱直接滴加</text>
        </svg>`
      : `<svg viewBox="0 0 340 230" aria-label="本氏液試管隔水加熱模擬">
          <rect width="340" height="230" rx="14" fill="#f8fafc"/>
          <!-- 燒杯（隔水加熱） -->
          ${
            state.heated
              ? `<rect x="108" y="78" width="124" height="106" rx="8" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>
                 <path d="M112,92 Q135,86 170,92 T228,92 L228,180 L112,180 Z" fill="#bae6fd" opacity="0.7"/>
                 <ellipse cx="170" cy="204" rx="34" ry="12" fill="#f97316"/>
                 <ellipse cx="170" cy="200" rx="20" ry="9" fill="#fde047"/>
                 <line x1="94" y1="186" x2="246" y2="186" stroke="#475569" stroke-width="4"/>
                 <text x="242" y="128" font-size="11" font-weight="700" fill="#0369a1">燒杯水面</text>
                 <text x="242" y="143" font-size="11" font-weight="700" fill="#0369a1">高於試管</text>`
              : `<rect x="120" y="182" width="100" height="12" rx="4" fill="#94a3b8"/>
                 <text x="170" y="212" text-anchor="middle" font-size="11" fill="#64748b">室溫放置中（尚未隔水加熱）</text>`
          }
          <!-- 試管 -->
          <rect x="150" y="34" width="40" height="136" rx="18" fill="#ffffff" stroke="#334155" stroke-width="2.5"/>
          <rect x="153" y="102" width="34" height="65" rx="14" fill="${liquidColor}"/>
          <line x1="146" y1="34" x2="194" y2="34" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
          <!-- 漸層圖例 -->
          <g transform="translate(16, 20)">
            <text x="0" y="12" font-size="10" font-weight="800" fill="#334155">糖濃度尺：</text>
            <rect x="0" y="18" width="16" height="14" rx="3" fill="#38bdf8"/><text x="20" y="29" font-size="10" fill="#334155">藍(無)</text>
            <rect x="0" y="36" width="16" height="14" rx="3" fill="#22c55e"/><text x="20" y="47" font-size="10" fill="#334155">綠(低)</text>
            <rect x="0" y="54" width="16" height="14" rx="3" fill="#eab308"/><text x="20" y="65" font-size="10" fill="#334155">黃(中)</text>
            <rect x="0" y="72" width="16" height="14" rx="3" fill="#f97316"/><text x="20" y="83" font-size="10" fill="#334155">橙(高)</text>
            <rect x="0" y="90" width="16" height="14" rx="3" fill="#dc2626"/><text x="20" y="101" font-size="10" fill="#334155">紅(極高)</text>
          </g>
        </svg>`;

    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">🧪 互動實驗室｜碘液與本氏液雙試劑醣類檢測</div>
          <div class="diagram-controls">
            <button class="sim-btn ${isIodine ? "active" : ""}" data-rg="iodine">滴加碘液（測澱粉）</button>
            <button class="sim-btn ${!isIodine ? "active" : ""}" data-rg="benedict">加入本氏液（測葡萄糖）</button>
            ${!isIodine ? `<button class="sim-btn ${state.heated ? "active" : ""}" data-heat="toggle">${state.heated ? "🔥 隔水加熱中" : "❄️ 未加熱（點我加熱）"}</button>` : ""}
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">${svg}</div>
          <div class="info-readout">
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
              ${Object.entries(FOOD_SAMPLES)
                .map(([k, v]) => `<button class="sim-btn ${state.food === k ? "active" : ""}" data-fd="${k}">${v.name}</button>`)
                .join("")}
            </div>
            <h4>檢測結果：${resultTitle}</h4>
            <p>${resultDesc}</p>
            <p style="margin-bottom:0;color:#0f766e;font-weight:700;">💡 ${f.note}</p>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-rg]").forEach((b) =>
      b.addEventListener("click", () => {
        state.reagent = b.dataset.rg;
        update();
      })
    );
    el.querySelectorAll("[data-fd]").forEach((b) =>
      b.addEventListener("click", () => {
        state.food = b.dataset.fd;
        update();
      })
    );
    const hb = el.querySelector("[data-heat]");
    if (hb) {
      hb.addEventListener("click", () => {
        state.heated = !state.heated;
        update();
      });
    }
  }
  update();
}

/* ==================== 2. 酵素活性實驗室（溫度不可逆失活 ＆ 酸鹼性） ==================== */
function renderEnzymeLabSim(el) {
  const state = {
    tab: "temp", // temp | ph
    temp: 37,
    boiled: false,
    enz: "saliva", // saliva | stomach | intestine
    ph: 7,
  };

  function calcTempActivity(t, boiled) {
    if (boiled || t >= 70) return 0;
    if (t <= 0) return 4;
    if (t <= 37) return Math.round(5 + (t / 37) * 95);
    return Math.max(0, Math.round(100 * (1 - ((t - 37) / 33) ** 1.6)));
  }

  const ENZ_META = {
    saliva: { name: "唾液澱粉酶（口腔）", opt: 7, min: 5, max: 9, color: "#0ea5e9", desc: "最適合中性環境（pH≈7），在口腔初步分解澱粉。" },
    stomach: { name: "胃蛋白酶（胃）", opt: 2, min: 1, max: 5, color: "#ef4444", desc: "最適合強酸性環境（pH≈2），由胃液中的鹽酸活化，初步分解蛋白質。" },
    intestine: { name: "胰液／腸液酵素（小腸）", opt: 8, min: 6, max: 10, color: "#16a34a", desc: "最適合弱鹼性環境（pH≈8）；若遇到強酸（pH<5）會被永久破壞！" },
  };

  function calcPhActivity(enzKey, ph) {
    const m = ENZ_META[enzKey];
    const dist = Math.abs(ph - m.opt);
    if (ph < m.min || ph > m.max) return 0;
    return Math.max(0, Math.round(100 * (1 - (dist / Math.max(m.opt - m.min, m.max - m.opt)) ** 1.5)));
  }

  function update() {
    if (state.tab === "temp") {
      if (state.temp >= 70) state.boiled = true;
      const act = calcTempActivity(state.temp, state.boiled);
      const pts = [];
      for (let t = 0; t <= 100; t += 5) {
        const x = 42 + t * 2.7;
        const y = 165 - calcTempActivity(t, false) * 1.25;
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      const cx = 42 + state.temp * 2.7;
      const cy = 165 - act * 1.25;
      const shapeBroken = state.boiled;
      const statusText = shapeBroken
        ? "🔥 酵素已遭高溫永久破壞（變性）！就算現在把溫度降回 37°C，結構也回不來了，活性永遠是 0%。"
        : state.temp < 15
        ? "❄️ 低溫環境：酵素結構「完好無缺」，只是分子活動變慢！把滑桿拉回 37°C 就能立刻恢復 100% 活性。"
        : state.temp >= 32 && state.temp <= 42
        ? "✅ 最適溫度區間（約 35～40°C）：酵素與受質結合最快，催化速率最高！"
        : "⚠️ 溫度偏高：活性開始急速下滑，一旦超過 70°C 就會永久失活不可逆！";

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">🌡️ 互動現象模擬｜酵素活性實驗室（溫度不可逆失活 vs 酸鹼性）</div>
            <div class="diagram-controls">
              <button class="sim-btn active" data-tab="temp">🌡️ 溫度與不可逆失活</button>
              <button class="sim-btn" data-tab="ph">🧪 酸鹼性 pH 曲線</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">
              <svg viewBox="0 0 340 220" aria-label="溫度對酵素活性影響曲線圖">
                <rect width="340" height="220" rx="14" fill="#f8fafc"/>
                <!-- 軸線 -->
                <line x1="42" y1="165" x2="320" y2="165" stroke="#334155" stroke-width="2"/>
                <line x1="42" y1="26" x2="42" y2="165" stroke="#334155" stroke-width="2"/>
                <!-- 70度失活線 -->
                <line x1="231" y1="30" x2="231" y2="165" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="5 4"/>
                <text x="234" y="42" font-size="10" font-weight="800" fill="#dc2626">70°C 高溫失活線</text>
                <!-- 曲線 -->
                <polyline points="${pts.join(" ")}" fill="none" stroke="${shapeBroken ? "#94a3b8" : "#0f766e"}" stroke-width="3" stroke-dasharray="${shapeBroken ? "4 4" : "none"}"/>
                <!-- 目前點 -->
                <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="7" fill="${shapeBroken ? "#dc2626" : "#f59e0b"}" stroke="#fff" stroke-width="2"/>
                <!-- 酵素構形小圖 -->
                <g transform="translate(275, 92)">
                  ${
                    shapeBroken
                      ? `<path d="M-22,-14 L-8,-20 L4,-6 L18,-18 L24,6 L8,20 L-14,14 L-24,2 Z" fill="#fca5a5" stroke="#dc2626" stroke-width="2"/>
                         <text x="0" y="34" text-anchor="middle" font-size="10" font-weight="800" fill="#dc2626">構形崩塌</text>`
                      : `<path d="M-22,0 A22,22 0 1,1 22,0 A22,22 0 1,1 -22,0 Z" fill="#14b8a6" stroke="#0f766e" stroke-width="2"/>
                         <polygon points="0,-4 22,-16 22,12" fill="#f8fafc"/>
                         <text x="0" y="34" text-anchor="middle" font-size="10" font-weight="800" fill="#0f766e">凹槽完好</text>`
                  }
                </g>
                <text x="180" y="198" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">溫度：${state.temp}°C ｜ 目前活性：${act}%</text>
                <text x="18" y="100" text-anchor="middle" font-size="11" font-weight="700" fill="#334155" transform="rotate(-90 18 100)">酵素活性</text>
              </svg>
            </div>
            <div class="info-readout">
              <label style="display:block;font-weight:800;margin-bottom:6px;">調整水溫：${state.temp}°C ${state.boiled ? "（已遭高溫破壞！）" : ""}</label>
              <input id="tempRange" type="range" min="0" max="100" value="${state.temp}" style="width:100%;accent-color:#0f766e;" />
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 12px;">
                <button class="sim-btn" data-preset="ice">❄️ 先冰 4°C → 再回 37°C</button>
                <button class="sim-btn" data-preset="boil">🔥 先煮 90°C → 再降 37°C</button>
                <button class="sim-btn" data-preset="reset">↺ 換新酵素（37°C）</button>
              </div>
              <p style="margin-bottom:0;">${statusText}</p>
            </div>
          </div>
        </div>
      `;

      el.querySelector("#tempRange").addEventListener("input", (e) => {
        state.temp = Number(e.target.value);
        if (state.temp >= 70) state.boiled = true;
        update();
      });
      el.querySelectorAll("[data-preset]").forEach((b) =>
        b.addEventListener("click", () => {
          const p = b.dataset.preset;
          if (p === "ice") {
            state.boiled = false;
            state.temp = 37;
          } else if (p === "boil") {
            state.boiled = true;
            state.temp = 37;
          } else {
            state.boiled = false;
            state.temp = 37;
          }
          update();
        })
      );
    } else {
      const m = ENZ_META[state.enz];
      const act = calcPhActivity(state.enz, state.ph);
      const makeCurve = (key) => {
        const pts = [];
        for (let p = 1; p <= 11; p += 0.5) {
          const x = 42 + ((p - 1) / 10) * 265;
          const y = 165 - calcPhActivity(key, p) * 1.2;
          pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
        }
        return pts.join(" ");
      };
      const px = 42 + ((state.ph - 1) / 10) * 265;
      const py = 165 - act * 1.2;
      const envName = state.ph <= 3 ? "強酸性（如胃）" : state.ph <= 6 ? "弱酸性" : state.ph <= 7.5 ? "中性（如口腔）" : "鹼性（如小腸）";

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">🌡️ 互動現象模擬｜酵素活性實驗室（溫度不可逆失活 vs 酸鹼性）</div>
            <div class="diagram-controls">
              <button class="sim-btn" data-tab="temp">🌡️ 溫度與不可逆失活</button>
              <button class="sim-btn active" data-tab="ph">🧪 酸鹼性 pH 曲線</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">
              <svg viewBox="0 0 340 220" aria-label="酸鹼性對三種消化酵素活性曲線圖">
                <rect width="340" height="220" rx="14" fill="#f8fafc"/>
                <line x1="42" y1="165" x2="315" y2="165" stroke="#334155" stroke-width="2"/>
                <line x1="42" y1="26" x2="42" y2="165" stroke="#334155" stroke-width="2"/>
                ${Object.entries(ENZ_META)
                  .map(
                    ([k, v]) =>
                      `<polyline points="${makeCurve(k)}" fill="none" stroke="${v.color}" stroke-width="${state.enz === k ? 3.5 : 1.5}" opacity="${state.enz === k ? 1 : 0.35}"/>`
                  )
                  .join("")}
                <line x1="${px.toFixed(1)}" y1="30" x2="${px.toFixed(1)}" y2="165" stroke="#64748b" stroke-dasharray="4 3"/>
                <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="7" fill="${m.color}" stroke="#fff" stroke-width="2"/>
                <text x="68" y="182" font-size="10" fill="#ef4444" font-weight="700">pH 2 胃(酸)</text>
                <text x="195" y="182" font-size="10" fill="#0ea5e9" font-weight="700">pH 7 口腔(中)</text>
                <text x="258" y="182" font-size="10" fill="#16a34a" font-weight="700">pH 8 小腸(鹼)</text>
                <text x="180" y="205" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">目前環境：pH ${state.ph}（${envName}）｜活性 ${act}%</text>
              </svg>
            </div>
            <div class="info-readout">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                ${Object.entries(ENZ_META)
                  .map(([k, v]) => `<button class="sim-btn ${state.enz === k ? "active" : ""}" data-ez="${k}">${v.name.split("（")[0]}</button>`)
                  .join("")}
              </div>
              <label style="display:block;font-weight:800;margin-bottom:4px;">調整環境 pH 值：${state.ph}（${envName}）</label>
              <input id="phRange" type="range" min="1" max="11" step="0.5" value="${state.ph}" style="width:100%;accent-color:${m.color};" />
              <h4 style="margin-top:10px;">${m.name}</h4>
              <p style="margin-bottom:0;">${m.desc} ${
                state.enz === "intestine" && state.ph < 5
                  ? "<strong style='color:#dc2626;'>⚠️ 110 會考提醒：處於 pH<5 強酸環境會被完全破壞，後續進入鹼性小腸也無法復活！</strong>"
                  : ""
              }</p>
            </div>
          </div>
        </div>
      `;

      el.querySelector("#phRange").addEventListener("input", (e) => {
        state.ph = Number(e.target.value);
        update();
      });
      el.querySelectorAll("[data-ez]").forEach((b) =>
        b.addEventListener("click", () => {
          state.enz = b.dataset.ez;
          state.ph = ENZ_META[state.enz].opt;
          update();
        })
      );
    }

    el.querySelectorAll("[data-tab]").forEach((b) =>
      b.addEventListener("click", () => {
        state.tab = b.dataset.tab;
        update();
      })
    );
  }
  update();
}

/* ==================== 3. 葉片構造點擊解剖 ＆ 光合作用實驗四步驟 ==================== */
const LEAF_PARTS = {
  cuticle: { name: "角質層（非細胞）", chloro: "❌ 無葉綠體", desc: "位在上下表皮最外側的透明蠟質層，防止水分過度散失。實驗 2-3 先放沸水煮就是為了「軟化角質層」！" },
  epidermis: { name: "上、下表皮細胞", chloro: "❌ 無葉綠體（超級考點！）", desc: "排列緊密且透明無色，保護葉片內部免受病菌感染。⚠️ 表皮細胞沒有葉綠體，葉片呈綠色是透出內部葉肉細胞的顏色！" },
  mesophyll: { name: "葉肉細胞", chloro: "✅ 含大量葉綠體", desc: "位於上下表皮之間，富含大量綠色顆粒（葉綠體），是葉片進行光合作用製造葡萄糖的「主要場所」。" },
  vein: { name: "葉脈（維管束）", chloro: "❌ 無葉綠體", desc: "由輸導組織構成：木質部把根部吸收的水分與礦物質送上葉片；韌皮部把葉片製造的養分送往植物全身。" },
  guard: { name: "保衛細胞與氣孔", chloro: "✅ 保衛細胞含葉綠體！", desc: "兩兩成對、半月形的保衛細胞控制中間「氣孔」開閉。二氧化碳經氣孔進入葉片、氧氣與水蒸氣經氣孔散出（陸生植物多在下表皮）。" },
};

const PHOTO_STEPS = [
  {
    title: "步驟① 鋁箔遮光 5～7 天",
    leafBg: "#22c55e",
    midBg: "#64748b",
    midLabel: "鋁箔紙遮光",
    beaker: null,
    desc: "同一片葉子中段包鋁箔（操縱變因＝光照），讓遮光區耗盡原本儲存的澱粉；未遮光區持續照光行光合作用。",
  },
  {
    title: "步驟② 沸水煮數分鐘",
    leafBg: "#15803d",
    midBg: "#16a34a",
    midLabel: "角質層軟化",
    beaker: { label: "沸水（100°C）", fill: "#bae6fd" },
    desc: "撕掉鋁箔放入沸水加熱，目的是「軟化角質層」，讓後續酒精與碘液容易滲入葉肉細胞。",
  },
  {
    title: "步驟③ 酒精隔水加熱脫色",
    leafBg: "#fef9c3",
    midBg: "#fef9c3",
    midLabel: "葉片褪成黃白色",
    beaker: { label: "酒精（隔水加熱變綠）", fill: "#86efac" },
    desc: "葉綠素為脂溶性色素，可溶於酒精！褪色避免原有綠色干擾碘液判讀。⚠️ 酒精易燃，必須「隔水加熱」且燒杯不可加蓋！",
  },
  {
    title: "步驟④ 熱水漂洗 → 滴加碘液",
    leafBg: "#1e1b4b",
    midBg: "#ca8a04",
    midLabel: "遮光區：黃褐(無澱粉)",
    beaker: null,
    desc: "熱水洗去殘留酒精再滴碘液：照光區變「藍黑色」（有澱粉）；鋁箔遮光區維持「黃褐色」（無澱粉），證實光照為光合作用必要條件！",
  },
];

function renderLeafPhotoSim(el) {
  const state = { mode: "anatomy", part: "mesophyll", step: 0 };

  function update() {
    if (state.mode === "anatomy") {
      const p = LEAF_PARTS[state.part];
      const hl = (k) => (state.part === k ? "#f59e0b" : "#14532d");
      const sw = (k) => (state.part === k ? 4 : 1.5);
      const svg = `
        <svg viewBox="0 0 360 230" aria-label="葉片橫切面互動構造圖">
          <rect width="360" height="230" rx="14" fill="#f8fafc"/>
          <!-- 上角質層 -->
          <rect x="24" y="22" width="312" height="10" rx="4" fill="#fde68a" stroke="${hl("cuticle")}" stroke-width="${sw("cuticle")}" data-lp="cuticle" style="cursor:pointer"/>
          <!-- 上表皮 -->
          <g data-lp="epidermis" style="cursor:pointer">
            ${Array.from({ length: 8 }, (_, i) => `<rect x="${24 + i * 39}" y="32" width="39" height="24" fill="#e2e8f0" stroke="${hl("epidermis")}" stroke-width="${sw("epidermis")}"/>`).join("")}
          </g>
          <!-- 葉肉細胞 -->
          <g data-lp="mesophyll" style="cursor:pointer">
            ${Array.from({ length: 7 }, (_, i) => {
              const x = 32 + i * 43;
              return `<rect x="${x}" y="60" width="34" height="52" rx="12" fill="#86efac" stroke="${hl("mesophyll")}" stroke-width="${sw("mesophyll")}"/>
                      <circle cx="${x + 12}" cy="76" r="4" fill="#15803d"/><circle cx="${x + 24}" cy="92" r="4" fill="#15803d"/>`;
            }).join("")}
            <circle cx="72" cy="136" r="18" fill="#bbf7d0" stroke="${hl("mesophyll")}" stroke-width="${sw("mesophyll")}"/>
            <circle cx="288" cy="136" r="18" fill="#bbf7d0" stroke="${hl("mesophyll")}" stroke-width="${sw("mesophyll")}"/>
            <circle cx="230" cy="142" r="16" fill="#bbf7d0" stroke="${hl("mesophyll")}" stroke-width="${sw("mesophyll")}"/>
          </g>
          <!-- 葉脈（維管束） -->
          <g data-lp="vein" style="cursor:pointer">
            <circle cx="152" cy="126" r="28" fill="#fed7aa" stroke="${hl("vein")}" stroke-width="${sw("vein")}"/>
            <circle cx="152" cy="116" r="10" fill="#38bdf8"/>
            <circle cx="152" cy="137" r="10" fill="#f97316"/>
            <text x="152" y="130" text-anchor="middle" font-size="11" font-weight="900" fill="#7c2d12">葉脈</text>
          </g>
          <!-- 下表皮 -->
          <g data-lp="epidermis" style="cursor:pointer">
            ${[0, 1, 2, 5, 6, 7].map((i) => `<rect x="${24 + i * 39}" y="168" width="39" height="24" fill="#e2e8f0" stroke="${hl("epidermis")}" stroke-width="${sw("epidermis")}"/>`).join("")}
          </g>
          <!-- 保衛細胞與氣孔 -->
          <g data-lp="guard" style="cursor:pointer">
            <ellipse cx="158" cy="180" rx="15" ry="11" fill="#22c55e" stroke="${hl("guard")}" stroke-width="${sw("guard")}"/>
            <ellipse cx="200" cy="180" rx="15" ry="11" fill="#22c55e" stroke="${hl("guard")}" stroke-width="${sw("guard")}"/>
            <text x="179" y="214" text-anchor="middle" font-size="11" font-weight="800" fill="#0f766e">↑ 氣孔（保衛細胞控制）</text>
          </g>
          <!-- 下角質層 -->
          <rect x="24" y="192" width="117" height="7" rx="3" fill="#fde68a" stroke="${hl("cuticle")}" stroke-width="${sw("cuticle")}" data-lp="cuticle" style="cursor:pointer"/>
          <rect x="219" y="192" width="117" height="7" rx="3" fill="#fde68a" stroke="${hl("cuticle")}" stroke-width="${sw("cuticle")}" data-lp="cuticle" style="cursor:pointer"/>
        </svg>
      `;

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">🌿 互動探索｜葉片橫切面構造 ＆ 實驗 2-3 光合作用脫色</div>
            <div class="diagram-controls">
              <button class="sim-btn active" data-lm="anatomy">🔬 葉片構造解剖</button>
              <button class="sim-btn" data-lm="exp">🧪 實驗 2-3 四步驟演練</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">${svg}</div>
            <div class="info-readout">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                ${Object.entries(LEAF_PARTS)
                  .map(([k, v]) => `<button class="sim-btn ${state.part === k ? "active" : ""}" data-lp="${k}">${v.name.split("（")[0]}</button>`)
                  .join("")}
              </div>
              <h4>${p.name}</h4>
              <p style="font-weight:800;color:${p.chloro.startsWith("✅") ? "#15803d" : "#b45309"};margin:4px 0 8px;">${p.chloro}</p>
              <p style="margin-bottom:0;">${p.desc}</p>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-lp]").forEach((b) =>
        b.addEventListener("click", () => {
          state.part = b.dataset.lp;
          update();
        })
      );
    } else {
      const st = PHOTO_STEPS[state.step];
      const svg = `
        <svg viewBox="0 0 360 220" aria-label="光合作用探討四步驟葉片顏色變化">
          <rect width="360" height="220" rx="14" fill="#f8fafc"/>
          ${
            st.beaker
              ? `<rect x="70" y="34" width="220" height="148" rx="12" fill="${st.beaker.fill}" stroke="#0284c7" stroke-width="2.5" opacity="0.55"/>
                 <text x="180" y="56" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${st.beaker.label}</text>`
              : ""
          }
          <!-- 葉片 -->
          <path d="M88,116 Q180,50 278,116 Q180,182 88,116 Z" fill="${st.leafBg}" stroke="#14532d" stroke-width="3"/>
          <!-- 中段遮光區 -->
          <rect x="150" y="80" width="60" height="72" rx="4" fill="${st.midBg}" opacity="0.95"/>
          <line x1="72" y1="116" x2="274" y2="116" stroke="rgba(255,255,255,0.45)" stroke-width="2"/>
          <text x="180" y="202" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${st.title}（中段：${st.midLabel}）</text>
        </svg>
      `;

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">🌿 互動探索｜葉片橫切面構造 ＆ 實驗 2-3 光合作用脫色</div>
            <div class="diagram-controls">
              <button class="sim-btn" data-lm="anatomy">🔬 葉片構造解剖</button>
              <button class="sim-btn active" data-lm="exp">🧪 實驗 2-3 四步驟演練</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">${svg}</div>
            <div class="info-readout">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                ${PHOTO_STEPS.map((s, i) => `<button class="sim-btn ${state.step === i ? "active" : ""}" data-ps="${i}">步驟 ${i + 1}</button>`).join("")}
              </div>
              <h4>${st.title}</h4>
              <p style="margin-bottom:0;">${st.desc}</p>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-ps]").forEach((b) =>
        b.addEventListener("click", () => {
          state.step = Number(b.dataset.ps);
          update();
        })
      );
    }

    el.querySelectorAll("[data-lm]").forEach((b) =>
      b.addEventListener("click", () => {
        state.mode = b.dataset.lm;
        update();
      })
    );
  }
  update();
}

/* ==================== 4. 人體消化道旅程互動模擬器 ==================== */
const DIG_STATIONS = [
  {
    id: "mouth",
    name: "① 口腔",
    ph: "中性（pH≈7）",
    juice: "唾液（唾腺分泌）",
    starch: "✔ 唾液澱粉酶「初步分解」澱粉 → 麥芽糖（所以米飯越嚼越甜！）",
    protein: "✘ 僅牙齒咀嚼切碎，無化學分解。",
    lipid: "✘ 僅牙齒咀嚼混合，無化學分解。",
    absorb: "幾乎不吸收養分。",
  },
  {
    id: "esophagus",
    name: "② 咽與食道",
    ph: "中性",
    juice: "無消化液",
    starch: "✘ 管壁肌肉蠕動向下推送，無新增消化液。",
    protein: "✘ 管壁肌肉蠕動向下推送，無消化作用。",
    lipid: "✘ 管壁肌肉蠕動向下推送，無消化作用。",
    absorb: "不吸收養分。",
  },
  {
    id: "stomach",
    name: "③ 胃",
    ph: "強酸性（含鹽酸，pH≈2）",
    juice: "胃液（胃腺分泌：鹽酸＋胃酵素）",
    starch: "✘ 強酸使唾液澱粉酶失活，胃液不分解澱粉。",
    protein: "✔ 胃酸殺菌並活化胃酵素 →「初步分解」蛋白質！",
    lipid: "✘ 胃液無法分解脂質。",
    absorb: "僅吸收極少部分水分與酒精，非主要吸收場所。",
  },
  {
    id: "small",
    name: "④ 小腸（含肝膽胰注入）",
    ph: "鹼性（pH≈8）",
    juice: "膽汁（肝造／膽囊存，無酵素）＋胰液（全能）＋腸液（醣、蛋白）",
    starch: "✔ 胰液與腸液徹底分解成小分子「葡萄糖」！",
    protein: "✔ 胰液與腸液徹底分解成小分子「胺基酸」！",
    lipid: "✔ 先由膽汁乳化成小脂肪球（無酵素！），再由胰液徹底分解成「脂肪酸＋甘油」！",
    absorb: "⭐ 最主要吸收場所！指狀「絨毛」大幅增加表面積，吸收小分子養分與大部分水分入微血管。",
  },
  {
    id: "large",
    name: "⑤ 大腸與肛門",
    ph: "偏中性",
    juice: "無消化液",
    starch: "✘ 已消化吸收完畢，無法消化的纖維素隨殘渣推進。",
    protein: "✘ 已在小腸吸收完畢。",
    lipid: "✘ 已在小腸吸收完畢。",
    absorb: "吸收「剩餘」水分，將食物殘渣形成糞便由肛門排出（稱為「排遺」，不是排泄！）。",
  },
];

function renderDigestionSim(el) {
  const state = { food: "all", idx: 3 }; // 預設從最重要的「小腸」看起

  function update() {
    const st = DIG_STATIONS[state.idx];
    const hi = (id) => (st.id === id ? "#f59e0b" : "#334155");
    const hw = (id) => (st.id === id ? 4 : 2);
    const showAux = st.id === "small";

    const foodRows =
      state.food === "starch"
        ? `<p><strong>🍚 澱粉變化</strong>：${st.starch}</p>`
        : state.food === "protein"
        ? `<p><strong>🥩 蛋白質變化</strong>：${st.protein}</p>`
        : state.food === "lipid"
        ? `<p><strong>🥑 脂質變化</strong>：${st.lipid}</p>`
        : `<p style="margin:6px 0;"><strong>🍚 澱粉</strong>：${st.starch}</p>
           <p style="margin:6px 0;"><strong>🥩 蛋白質</strong>：${st.protein}</p>
           <p style="margin:6px 0;"><strong>🥑 脂質</strong>：${st.lipid}</p>`;

    const svg = `
      <svg viewBox="0 0 320 250" aria-label="人體消化道與肝膽胰互動示意圖">
        <rect width="320" height="250" rx="14" fill="#f8fafc"/>
        <!-- 口腔 -->
        <ellipse cx="155" cy="24" rx="22" ry="11" fill="${st.id === "mouth" ? "#fde68a" : "#fed7aa"}" stroke="${hi("mouth")}" stroke-width="${hw("mouth")}" data-ds="0" style="cursor:pointer"/>
        <text x="195" y="28" font-size="11" font-weight="800" fill="#0f172a">口腔</text>
        <!-- 食道 -->
        <rect x="149" y="35" width="12" height="42" rx="4" fill="${st.id === "esophagus" ? "#fde68a" : "#fed7aa"}" stroke="${hi("esophagus")}" stroke-width="${hw("esophagus")}" data-ds="1" style="cursor:pointer"/>
        <text x="172" y="60" font-size="11" font-weight="700" fill="#475569">咽與食道</text>
        <!-- 肝臟與膽囊（食物不經過！） -->
        <path d="M74,80 L146,80 L132,116 L76,108 Z" fill="${showAux ? "#b91c1c" : "#d97757"}" stroke="${showAux ? "#f59e0b" : "#7c2d12"}" stroke-width="${showAux ? 3 : 1.5}" opacity="0.9"/>
        <ellipse cx="118" cy="116" rx="10" ry="6" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/>
        <text x="66" y="95" text-anchor="end" font-size="11" font-weight="800" fill="#991b1b">肝臟</text>
        <text x="66" y="109" text-anchor="end" font-size="9.5" fill="#991b1b">(不經食物)</text>
        <!-- 胃 -->
        <path d="M155,77 C195,74 214,104 198,124 C184,140 156,134 150,120" fill="${st.id === "stomach" ? "#fca5a5" : "#fecaca"}" stroke="${hi("stomach")}" stroke-width="${hw("stomach")}" data-ds="2" style="cursor:pointer"/>
        <text x="218" y="108" font-size="11" font-weight="800" fill="#0f172a">胃</text>
        <!-- 胰臟（食物不經過！） -->
        <ellipse cx="186" cy="142" rx="28" ry="8" fill="${showAux ? "#facc15" : "#fef08a"}" stroke="${showAux ? "#b45309" : "#a16207"}" stroke-width="${showAux ? 2.5 : 1.5}"/>
        <text x="220" y="146" font-size="10" font-weight="800" fill="#a16207">胰臟(不經食物)</text>
        <!-- 大腸（外框） -->
        <path d="M104,218 L104,158 L206,158 L206,214 L158,214 L158,236" fill="none" stroke="${st.id === "large" ? "#b45309" : "#d6b89c"}" stroke-width="${st.id === "large" ? 16 : 13}" stroke-linecap="round" stroke-linejoin="round" data-ds="4" style="cursor:pointer"/>
        <text x="220" y="216" font-size="11" font-weight="800" fill="#78350f">大腸與肛門</text>
        <!-- 小腸（中央盤繞） -->
        <path d="M148,134 C132,146 122,164 148,170 C178,176 178,186 142,190 C122,193 130,204 166,204" fill="none" stroke="${st.id === "small" ? "#f97316" : "#fdba74"}" stroke-width="${st.id === "small" ? 13 : 10}" stroke-linecap="round" data-ds="3" style="cursor:pointer"/>
        <text x="90" y="182" text-anchor="end" font-size="11" font-weight="900" fill="#c2410c">小腸</text>
        <text x="90" y="196" text-anchor="end" font-size="9.5" font-weight="800" fill="#c2410c">(主戰場)</text>
      </svg>
    `;

    el.innerHTML = `
      <div class="diagram-panel">
        <div class="diagram-head">
          <div class="diagram-title">🍽️ 互動模擬｜跟著食物走一趟人體消化道旅程</div>
          <div class="diagram-controls">
            <button class="sim-btn ${state.food === "all" ? "active" : ""}" data-df="all">🍱 綜合便當</button>
            <button class="sim-btn ${state.food === "starch" ? "active" : ""}" data-df="starch">🍚 澱粉</button>
            <button class="sim-btn ${state.food === "protein" ? "active" : ""}" data-df="protein">🥩 蛋白質</button>
            <button class="sim-btn ${state.food === "lipid" ? "active" : ""}" data-df="lipid">🥑 脂質</button>
          </div>
        </div>
        <div class="diagram-body">
          <div class="svg-stage">${svg}</div>
          <div class="info-readout">
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
              ${DIG_STATIONS.map((s, i) => `<button class="sim-btn ${state.idx === i ? "active" : ""}" data-ds="${i}">${s.name}</button>`).join("")}
            </div>
            <h4>${st.name}｜環境：${st.ph}</h4>
            <p style="margin:4px 0 8px;"><strong>注入消化液</strong>：${st.juice}</p>
            ${foodRows}
            <p style="margin:8px 0 0;color:#0f766e;font-weight:700;">📌 吸收狀況：${st.absorb}</p>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-df]").forEach((b) =>
      b.addEventListener("click", () => {
        state.food = b.dataset.df;
        update();
      })
    );
    el.querySelectorAll("[data-ds]").forEach((b) =>
      b.addEventListener("click", () => {
        state.idx = Number(b.dataset.ds);
        update();
      })
    );
  }
  update();
}

/* ==================== 5. 第 2 章歷屆會考原創向量 SVG 配圖（12 張） ==================== */
export function getCh2ExamSvg(type) {
  switch (type) {
    case "examCh2_112":
      return `<svg viewBox="0 0 380 210" aria-label="112會考葡萄糖液試管倒置於澱粉液燒杯裝置圖">
        <rect width="380" height="210" rx="12" fill="#f8fafc"/>
        <!-- 鐵架台 -->
        <rect x="46" y="182" width="160" height="8" rx="3" fill="#334155"/>
        <rect x="64" y="28" width="8" height="156" fill="#334155"/>
        <rect x="64" y="46" width="88" height="8" fill="#475569"/>
        <!-- 燒杯與澱粉液 -->
        <path d="M98,64 L106,178 L206,178 L214,64" fill="none" stroke="#1e293b" stroke-width="3"/>
        <rect x="105" y="106" width="102" height="70" fill="#e0f2fe"/>
        <!-- 倒置試管與葡萄糖液 -->
        <path d="M138,162 L138,34 A18,18 0 0,1 174,34 L174,162" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>
        <rect x="140" y="92" width="32" height="70" fill="#fef08a"/>
        <!-- 密封膜 -->
        <path d="M136,162 Q156,172 176,162" fill="none" stroke="#dc2626" stroke-width="4"/>
        <!-- 標註線 -->
        <line x1="174" y1="42" x2="236" y2="42" stroke="#334155" stroke-width="1.5"/><text x="242" y="46" font-size="13" font-weight="800" fill="#0f172a">試管</text>
        <line x1="212" y1="78" x2="236" y2="78" stroke="#334155" stroke-width="1.5"/><text x="242" y="82" font-size="13" font-weight="800" fill="#0f172a">燒杯</text>
        <line x1="194" y1="122" x2="236" y2="122" stroke="#334155" stroke-width="1.5"/><text x="242" y="126" font-size="13" font-weight="800" fill="#0369a1">澱粉液（無法過膜）</text>
        <line x1="164" y1="144" x2="236" y2="144" stroke="#334155" stroke-width="1.5"/><text x="242" y="148" font-size="13" font-weight="800" fill="#a16207">葡萄糖液（可過膜）</text>
        <line x1="172" y1="166" x2="236" y2="166" stroke="#dc2626" stroke-width="1.5"/><text x="242" y="170" font-size="13" font-weight="800" fill="#dc2626">密封膜</text>
      </svg>`;

    case "examCh2_114":
      return `<svg viewBox="0 0 360 175" aria-label="114會考甲乙丙三杯澱粉液碘液與本氏液檢測結果表">
        <rect width="360" height="175" rx="12" fill="#f8fafc"/>
        <rect x="40" y="18" width="280" height="112" rx="6" fill="#fff" stroke="#334155" stroke-width="2"/>
        <rect x="40" y="18" width="280" height="28" fill="#e2e8f0"/>
        <line x1="40" y1="46" x2="320" y2="46" stroke="#334155" stroke-width="1.5"/>
        <line x1="40" y1="74" x2="320" y2="74" stroke="#94a3b8" stroke-width="1"/>
        <line x1="40" y1="102" x2="320" y2="102" stroke="#94a3b8" stroke-width="1"/>
        <line x1="120" y1="18" x2="120" y2="130" stroke="#334155" stroke-width="1.5"/>
        <line x1="220" y1="18" x2="220" y2="130" stroke="#334155" stroke-width="1.5"/>
        <text x="80" y="37" text-anchor="middle" font-size="13" font-weight="900">代號</text>
        <text x="170" y="37" text-anchor="middle" font-size="13" font-weight="900">碘液</text>
        <text x="270" y="37" text-anchor="middle" font-size="13" font-weight="900">本氏液</text>
        <text x="80" y="65" text-anchor="middle" font-size="14" font-weight="800">甲</text><text x="170" y="66" text-anchor="middle" font-size="16" font-weight="900" fill="#0f766e">＋</text><text x="270" y="66" text-anchor="middle" font-size="16" font-weight="900" fill="#64748b">－</text>
        <text x="80" y="93" text-anchor="middle" font-size="14" font-weight="800">乙</text><text x="170" y="94" text-anchor="middle" font-size="16" font-weight="900" fill="#64748b">－</text><text x="270" y="94" text-anchor="middle" font-size="16" font-weight="900" fill="#0f766e">＋</text>
        <text x="80" y="121" text-anchor="middle" font-size="14" font-weight="800">丙</text><text x="170" y="122" text-anchor="middle" font-size="16" font-weight="900" fill="#0f766e">＋</text><text x="270" y="122" text-anchor="middle" font-size="16" font-weight="900" fill="#0f766e">＋</text>
        <text x="180" y="156" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">＋ 代表有變色　　－ 代表無變色</text>
      </svg>`;

    case "examCh2_113":
      return `<svg viewBox="0 0 420 170" aria-label="113會考工廠原料加工製程表">
        <rect width="420" height="170" rx="12" fill="#f8fafc"/>
        <rect x="20" y="16" width="380" height="138" rx="6" fill="#fff" stroke="#334155" stroke-width="2"/>
        <rect x="20" y="16" width="380" height="28" fill="#e2e8f0"/>
        <rect x="20" y="100" width="380" height="27" fill="#fef2f2"/>
        ${[44, 72, 100, 127].map((y) => `<line x1="20" y1="${y}" x2="400" y2="${y}" stroke="#94a3b8"/>`).join("")}
        ${[90, 200, 300].map((x) => `<line x1="${x}" y1="16" x2="${x}" y2="154" stroke="#94a3b8"/>`).join("")}
        <text x="55" y="35" text-anchor="middle" font-size="13" font-weight="900">步驟</text>
        <text x="145" y="35" text-anchor="middle" font-size="13" font-weight="900">開始的時間</text>
        <text x="250" y="35" text-anchor="middle" font-size="13" font-weight="900">操作溫度</text>
        <text x="350" y="35" text-anchor="middle" font-size="13" font-weight="900">操作時間</text>
        ${[
          ["一", "10:00", "25°C", "20 分鐘", "#0f172a"],
          ["二", "10:20", "35°C", "10 分鐘", "#0f172a"],
          ["三", "10:30", "85°C", "20 分鐘", "#dc2626"],
          ["四", "10:50", "35°C", "10 分鐘", "#0f172a"],
        ]
          .map(
            (r, i) => `
          <text x="55" y="${63 + i * 27}" text-anchor="middle" font-size="13" font-weight="800" fill="${r[4]}">${r[0]}</text>
          <text x="145" y="${63 + i * 27}" text-anchor="middle" font-size="13" font-weight="700" fill="${r[4]}">${r[1]}</text>
          <text x="250" y="${63 + i * 27}" text-anchor="middle" font-size="13" font-weight="900" fill="${r[4]}">${r[2]}</text>
          <text x="350" y="${63 + i * 27}" text-anchor="middle" font-size="13" font-weight="700" fill="${r[4]}">${r[3]}</text>`
          )
          .join("")}
      </svg>`;

    case "examCh2_110": {
      const bars = [
        { k: "(A)", h: [52, 0, 30] },
        { k: "(B)", h: [52, 0, 74] },
        { k: "(C)", h: [52, 0, 0] },
        { k: "(D)", h: [52, 74, 30] },
      ];
      return `<svg viewBox="0 0 460 155" aria-label="110會考酵素在口腔胃小腸活性四選項長條圖">
        <rect width="460" height="155" rx="12" fill="#f8fafc"/>
        ${bars
          .map((b, idx) => {
            const ox = 16 + idx * 110;
            return `<g transform="translate(${ox}, 14)">
              <text x="6" y="14" font-size="13" font-weight="900" fill="#0f172a">${b.k}</text>
              <line x1="22" y1="24" x2="22" y2="108" stroke="#334155" stroke-width="2"/>
              <line x1="22" y1="108" x2="102" y2="108" stroke="#334155" stroke-width="2"/>
              <text x="11" y="70" text-anchor="middle" font-size="10" fill="#475569" transform="rotate(-90 11 70)">酵素活性</text>
              ${b.h
                .map((hv, bi) =>
                  hv > 0
                    ? `<rect x="${30 + bi * 24}" y="${108 - hv}" width="14" height="${hv}" fill="#c084fc" stroke="#6b21a8" stroke-width="1.5"/>`
                    : ""
                )
                .join("")}
              <text x="37" y="124" text-anchor="middle" font-size="10" font-weight="700">口腔</text>
              <text x="61" y="124" text-anchor="middle" font-size="10" font-weight="700">胃</text>
              <text x="85" y="124" text-anchor="middle" font-size="10" font-weight="700">小腸</text>
            </g>`;
          })
          .join("")}
      </svg>`;
    }

    case "examCh2_109":
      return `<svg viewBox="0 0 420 175" aria-label="109會考甲乙丙丁四位同學三種酵素主成分說明表">
        <rect width="420" height="175" rx="12" fill="#f8fafc"/>
        <rect x="18" y="14" width="384" height="146" rx="6" fill="#fff" stroke="#334155" stroke-width="2"/>
        <rect x="18" y="14" width="384" height="30" fill="#e2e8f0"/>
        ${[44, 73, 102, 131].map((y) => `<line x1="18" y1="${y}" x2="402" y2="${y}" stroke="#94a3b8"/>`).join("")}
        ${[92, 195, 298].map((x) => `<line x1="${x}" y1="14" x2="${x}" y2="160" stroke="#94a3b8"/>`).join("")}
        <text x="55" y="34" text-anchor="middle" font-size="12" font-weight="900">同學</text>
        <text x="143" y="34" text-anchor="middle" font-size="12" font-weight="900">澱粉酶主成分</text>
        <text x="246" y="34" text-anchor="middle" font-size="12" font-weight="900">脂肪酶主成分</text>
        <text x="350" y="34" text-anchor="middle" font-size="12" font-weight="900">蛋白酶主成分</text>
        ${[
          ["甲", "澱粉", "脂肪", "蛋白質"],
          ["乙", "醣類", "脂肪酸", "胺基酸"],
          ["丙", "澱粉", "澱粉", "澱粉"],
          ["丁", "蛋白質", "蛋白質", "蛋白質"],
        ]
          .map(
            (r, i) => `
          <text x="55" y="${64 + i * 29}" text-anchor="middle" font-size="13" font-weight="800">${r[0]}</text>
          <text x="143" y="${64 + i * 29}" text-anchor="middle" font-size="13">${r[1]}</text>
          <text x="246" y="${64 + i * 29}" text-anchor="middle" font-size="13">${r[2]}</text>
          <text x="350" y="${64 + i * 29}" text-anchor="middle" font-size="13">${r[3]}</text>`
          )
          .join("")}
      </svg>`;

    case "examCh2_108":
      return `<svg viewBox="0 0 400 205" aria-label="108會考綠茶與紅茶四步驟溫度調控示意圖">
        <rect width="400" height="205" rx="12" fill="#f8fafc"/>
        <line x1="66" y1="168" x2="310" y2="168" stroke="#334155" stroke-width="2"/>
        <line x1="66" y1="22" x2="66" y2="168" stroke="#334155" stroke-width="2"/>
        <line x1="66" y1="92" x2="306" y2="92" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 4"/>
        <text x="58" y="96" text-anchor="end" font-size="12" font-weight="900" fill="#dc2626">70</text>
        <text x="58" y="172" text-anchor="end" font-size="12" fill="#334155">0</text>
        <text x="22" y="95" text-anchor="middle" font-size="12" font-weight="800" fill="#334155" transform="rotate(-90 22 95)">溫度 (°C)</text>
        <!-- 步驟標籤 -->
        ${["I", "II", "III", "IV"].map((s, i) => `<text x="${105 + i * 62}" y="188" text-anchor="middle" font-size="13" font-weight="800">${s}</text>`).join("")}
        <text x="322" y="188" font-size="12" font-weight="800">步驟</text>
        <!-- 綠茶（綠色菱形）：I>70, II<70, III>70, IV<70 -->
        ${[
          [105, 36],
          [167, 130],
          [229, 76],
          [291, 146],
        ]
          .map(([x, y]) => `<polygon points="${x},${y - 7} ${x + 7},${y} ${x},${y + 7} ${x - 7},${y}" fill="#16a34a"/>`)
          .join("")}
        <!-- 紅茶（紅色圓點）：I<70, II<70, III>70, IV<70 -->
        ${[
          [105, 140],
          [167, 140],
          [229, 64],
          [291, 156],
        ]
          .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#dc2626"/>`)
          .join("")}
        <!-- 圖例 -->
        <rect x="318" y="64" width="68" height="54" rx="6" fill="#fff" stroke="#cbd5e1"/>
        <polygon points="332,76 338,82 332,88 326,82" fill="#16a34a"/><text x="344" y="86" font-size="12" font-weight="800">綠茶</text>
        <circle cx="332" cy="104" r="5.5" fill="#dc2626"/><text x="344" y="108" font-size="12" font-weight="800">紅茶</text>
      </svg>`;

    case "examCh2_107":
      return `<svg viewBox="0 0 340 185" aria-label="107會考澱粉濃度隨時間變化折線圖">
        <rect width="340" height="185" rx="12" fill="#f8fafc"/>
        <line x1="68" y1="150" x2="296" y2="150" stroke="#334155" stroke-width="2"/>
        <line x1="68" y1="22" x2="68" y2="150" stroke="#334155" stroke-width="2"/>
        <text x="28" y="88" text-anchor="middle" font-size="12" font-weight="800" fill="#334155" transform="rotate(-90 28 88)">澱粉濃度</text>
        <text x="182" y="172" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">時間</text>
        <text x="58" y="155" text-anchor="end" font-size="12">0</text>
        <polyline points="68,42 108,54 148,84 188,105 228,124 268,138" fill="none" stroke="#dc2626" stroke-width="3"/>
        ${[
          [68, 42],
          [108, 54],
          [148, 84],
          [188, 105],
          [228, 124],
          [268, 138],
        ]
          .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#dc2626"/>`)
          .join("")}
      </svg>`;

    case "examCh2_106photo":
      return `<svg viewBox="0 0 430 140" aria-label="106會考甲細胞與乙細胞生理作用比較表">
        <rect width="430" height="140" rx="12" fill="#f8fafc"/>
        <rect x="16" y="14" width="398" height="112" rx="6" fill="#fff" stroke="#334155" stroke-width="2"/>
        <rect x="16" y="14" width="398" height="44" fill="#e2e8f0"/>
        <line x1="16" y1="58" x2="414" y2="58" stroke="#334155" stroke-width="1.5"/>
        <line x1="16" y1="92" x2="414" y2="92" stroke="#94a3b8"/>
        <line x1="100" y1="14" x2="100" y2="126" stroke="#334155" stroke-width="1.5"/>
        <line x1="256" y1="14" x2="256" y2="126" stroke="#334155" stroke-width="1.5"/>
        <text x="58" y="40" text-anchor="middle" font-size="12" font-weight="900">細胞</text>
        <text x="178" y="33" text-anchor="middle" font-size="11" font-weight="900">葡萄糖＋氧氣 →</text>
        <text x="178" y="49" text-anchor="middle" font-size="11" font-weight="900">水＋二氧化碳</text>
        <text x="335" y="33" text-anchor="middle" font-size="11" font-weight="900">水＋二氧化碳 →</text>
        <text x="335" y="49" text-anchor="middle" font-size="11" font-weight="900">葡萄糖＋氧氣＋水</text>
        <text x="58" y="79" text-anchor="middle" font-size="13" font-weight="800">甲細胞</text>
        <text x="178" y="79" text-anchor="middle" font-size="14" font-weight="900" fill="#0f766e">有</text>
        <text x="335" y="79" text-anchor="middle" font-size="14" font-weight="900" fill="#64748b">無</text>
        <text x="58" y="113" text-anchor="middle" font-size="13" font-weight="800">乙細胞</text>
        <text x="178" y="113" text-anchor="middle" font-size="14" font-weight="900" fill="#0f766e">有</text>
        <text x="335" y="113" text-anchor="middle" font-size="14" font-weight="900" fill="#0f766e">有</text>
      </svg>`;

    case "examCh2_104":
      return `<svg viewBox="0 0 380 210" aria-label="104會考葉片進出能量與物質示意圖">
        <rect width="380" height="210" rx="12" fill="#f8fafc"/>
        <!-- 太陽 -->
        <circle cx="56" cy="54" r="18" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
        <text x="56" y="90" text-anchor="middle" font-size="12" font-weight="800" fill="#b45309">陽光</text>
        <!-- 樹與葉片 -->
        <line x1="120" y1="158" x2="290" y2="158" stroke="#78350f" stroke-width="2"/>
        <rect x="197" y="112" width="16" height="48" fill="#a16207"/>
        <path d="M197,160 L170,180 M205,160 L205,186 M213,160 L240,180" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="205" cy="84" rx="66" ry="42" fill="#d6b89c" stroke="#78350f" stroke-width="2"/>
        <path d="M156,88 Q205,56 254,84 Q205,112 156,88 Z" fill="#86efac" stroke="#15803d" stroke-width="2.5"/>
        <text x="205" y="90" text-anchor="middle" font-size="13" font-weight="900" fill="#14532d">葉片</text>
        <!-- 箭頭 -->
        <defs><marker id="arr2" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#0f172a"/></marker></defs>
        <line x1="80" y1="62" x2="176" y2="82" stroke="#0f172a" stroke-width="2.2" marker-end="url(#arr2)"/>
        <line x1="216" y1="26" x2="208" y2="72" stroke="#0f172a" stroke-width="2.2" marker-end="url(#arr2)"/>
        <text x="220" y="22" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">二氧化碳</text>
        <line x1="205" y1="184" x2="205" y2="98" stroke="#0f172a" stroke-width="2.2" marker-end="url(#arr2)"/>
        <text x="205" y="202" text-anchor="middle" font-size="12" font-weight="800" fill="#0369a1">水</text>
        <line x1="230" y1="80" x2="300" y2="54" stroke="#0f172a" stroke-width="2.2" marker-end="url(#arr2)"/>
        <text x="322" y="56" font-size="12" font-weight="900" fill="#15803d">氧氣</text>
      </svg>`;

    case "examCh2_115":
      return `<svg viewBox="0 0 380 185" aria-label="115會考蛋白質與X物質濃度隨時間變化圖">
        <rect width="380" height="185" rx="12" fill="#f8fafc"/>
        <line x1="56" y1="148" x2="262" y2="148" stroke="#334155" stroke-width="2"/>
        <line x1="56" y1="24" x2="56" y2="148" stroke="#334155" stroke-width="2"/>
        <text x="24" y="88" text-anchor="middle" font-size="12" font-weight="800" fill="#334155" transform="rotate(-90 24 88)">濃度</text>
        <text x="158" y="170" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">時間</text>
        <text x="46" y="153" text-anchor="end" font-size="12">0</text>
        <!-- 蛋白質（實線下降） -->
        <path d="M56,42 Q94,118 242,134" fill="none" stroke="#1d4ed8" stroke-width="3"/>
        <!-- X 物質（虛線上升） -->
        <path d="M56,148 Q94,68 242,50" fill="none" stroke="#ea580c" stroke-width="3" stroke-dasharray="6 4"/>
        <!-- 圖例 -->
        <line x1="274" y1="68" x2="304" y2="68" stroke="#1d4ed8" stroke-width="3"/><text x="310" y="72" font-size="12" font-weight="800" fill="#1d4ed8">蛋白質</text>
        <line x1="274" y1="96" x2="304" y2="96" stroke="#ea580c" stroke-width="3" stroke-dasharray="6 4"/><text x="310" y="100" font-size="12" font-weight="800" fill="#ea580c">X 物質</text>
      </svg>`;

    case "examCh2_109dig":
      return `<svg viewBox="0 0 420 110" aria-label="109會考澱粉轉變為多個小分子X示意圖">
        <rect width="420" height="110" rx="12" fill="#f8fafc"/>
        <rect x="28" y="34" width="96" height="42" rx="6" fill="#fef08a" stroke="#a16207" stroke-width="2"/>
        <text x="76" y="61" text-anchor="middle" font-size="16" font-weight="900" fill="#713f12">澱粉</text>
        <text x="164" y="62" text-anchor="middle" font-size="22" font-weight="900" fill="#334155">→ →</text>
        ${[
          [206, 40],
          [242, 26],
          [278, 42],
          [314, 26],
          [350, 42],
        ]
          .map(
            ([x, y]) =>
              `<rect x="${x}" y="${y}" width="28" height="32" rx="4" fill="#fed7aa" stroke="#c2410c" stroke-width="2"/><text x="${x + 14}" y="${y + 22}" text-anchor="middle" font-size="15" font-weight="900" fill="#9a3412">X</text>`
          )
          .join("")}
        <text x="392" y="60" font-size="18" font-weight="900" fill="#64748b">…</text>
      </svg>`;

    case "examCh2_106bile":
      return `<svg viewBox="0 0 380 215" aria-label="106會考肝臟膽囊胃胰臟小腸與甲處導管示意圖">
        <rect width="380" height="215" rx="12" fill="#f8fafc"/>
        <!-- 肝臟 -->
        <path d="M56,28 C118,22 186,28 228,44 C204,78 134,92 64,104 C50,82 48,50 56,28 Z" fill="#991b1b" stroke="#450a0a" stroke-width="2"/>
        <text x="122" y="66" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">肝臟</text>
        <!-- 膽囊 -->
        <ellipse cx="96" cy="116" rx="16" ry="10" transform="rotate(-24 96 116)" fill="#22c55e" stroke="#14532d" stroke-width="2"/>
        <text x="64" y="138" text-anchor="middle" font-size="11" font-weight="800" fill="#14532d">膽囊</text>
        <!-- 膽管（甲處阻塞！） -->
        <path d="M110,112 L134,104 L148,142" fill="none" stroke="#15803d" stroke-width="6" stroke-linecap="round"/>
        <circle cx="139" cy="118" r="10" fill="none" stroke="#dc2626" stroke-width="3" stroke-dasharray="3 2"/>
        <line x1="129" y1="120" x2="108" y2="152" stroke="#dc2626" stroke-width="2"/>
        <text x="98" y="168" text-anchor="middle" font-size="15" font-weight="900" fill="#dc2626">甲（阻塞處）</text>
        <!-- 胃 -->
        <path d="M250,48 L266,48 L266,82 C298,86 308,134 274,154 C244,170 202,158 184,136 L160,136 C168,118 204,116 232,120 C248,118 250,94 250,48 Z" fill="#fdba74" stroke="#9a3412" stroke-width="2"/>
        <text x="262" y="128" text-anchor="middle" font-size="13" font-weight="900" fill="#7c2d12">胃</text>
        <!-- 十二指腸（小腸前段） -->
        <path d="M168,124 C140,124 134,166 156,184 L178,196 L190,178 L168,166 C158,158 160,142 176,140" fill="#fed7aa" stroke="#9a3412" stroke-width="2"/>
        <text x="184" y="206" text-anchor="middle" font-size="11" font-weight="800" fill="#7c2d12">小腸</text>
        <!-- 胰臟與胰管 -->
        <path d="M188,162 C226,158 274,164 316,154 C308,176 260,188 188,178 Z" fill="#fef08a" stroke="#a16207" stroke-width="2"/>
        <path d="M162,162 L192,168" stroke="#ca8a04" stroke-width="4"/>
        <text x="256" y="175" text-anchor="middle" font-size="12" font-weight="800" fill="#854d0e">胰臟</text>
      </svg>`;

    default:
      return "";
  }
}
