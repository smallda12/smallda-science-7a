// 前導單元〈科學方法與進入實驗室〉互動模擬器與 3 張歷屆會考原創向量 SVG 配圖
// 模擬器：ch0-variables / ch0-lab-safety

export function mountCh0Sim(container, type) {
  if (type === "ch0-variables") renderVariablesSim(container);
  else if (type === "ch0-lab-safety") renderLabSafetySim(container);
}

/* ==================== 1. 控制變因法＆科學方法互動實驗室 ==================== */
const METHOD_STEPS = [
  { id: 1, title: "1. 觀察", desc: "使用感官或儀器了解事物特徵並記錄下來。", ex: "例：發現今天煮出來的米飯吃起來比平常硬很多！" },
  { id: 2, title: "2. 提出問題", desc: "根據觀察到的現象，提出明確且可驗證的問題。", ex: "例：為什麼米飯吃起來軟硬度會不一樣？" },
  { id: 3, title: "3. 文獻探討", desc: "查閱具公信力的書籍或網路資料，有時查完就已找到答案。", ex: "例：查詢食譜與煮飯指南，了解影響米飯口感的因素。" },
  { id: 4, title: "4. 提出假設", desc: "根據資料提出合理且可透過實驗檢驗的推測。", ex: "例：假設「水量越多，煮出來的米飯越軟」。" },
  { id: 5, title: "5. 設計與實驗", desc: "運用「控制變因法」設計實驗組與對照組，每次只改變 1 項操縱變因！", ex: "例：其他條件相同，對照組加 1 杯水、實驗組加 2 杯水。" },
  { id: 6, title: "6. 結果與討論", desc: "分析數據與圖表。⚠️ 若結果不符合假設，須「重新提出假設並再實驗」，絕不可篡改數據！", ex: "例：壓扁一粒米飯平均施力：1 杯水 184.2 gw vs 2 杯水 85.7 gw。" },
  { id: 7, title: "7. 結論與學說", desc: "結果符合假設即可提出結論；具獨特見解且經重複驗證成立→「學說」（遇不相符新證據仍須修正或捨棄）。", ex: "例：結論確認水量越多米飯越軟，以後固定水量就能煮出穩定口感！" },
];

function renderVariablesSim(el) {
  const state = {
    tab: "vars", // vars | steps
    waterDiff: true,
    riceDiff: false,
    timeDiff: false,
    stepIdx: 4,
  };

  function update() {
    if (state.tab === "vars") {
      const changed = [];
      if (state.waterDiff) changed.push("水量");
      if (state.riceDiff) changed.push("米的重量");
      if (state.timeDiff) changed.push("加熱時間");

      const isFair = changed.length === 1 && state.waterDiff;
      const isNone = changed.length === 0;
      const statusColor = isFair ? "#15803d" : "#dc2626";
      const statusBg = isFair ? "#dcfce7" : "#fee2e2";
      const statusTitle = isFair
        ? "✅ 實驗設計完全合格！（操縱變因＝水量，僅 1 項）"
        : isNone
        ? "⚠️ 兩組條件完全一樣，沒有操縱變因可以比較！"
        : `❌ 違反控制變因法！同時改變了 ${changed.length} 項（${changed.join("、")}）`;

      const svg = `<svg viewBox="0 0 340 230" aria-label="水量對米飯軟硬度控制變因實驗模擬圖">
        <rect width="340" height="230" rx="14" fill="#f8fafc"/>
        <!-- 對照組 -->
        <rect x="20" y="20" width="136" height="146" rx="12" fill="#fff" stroke="#64748b" stroke-width="2"/>
        <text x="88" y="42" text-anchor="middle" font-size="12.5" font-weight="900" fill="#334155">對照組（平常基準）</text>
        <text x="88" y="68" text-anchor="middle" font-size="12" font-weight="800" fill="#0369a1">💧 水量：1 杯水</text>
        <text x="88" y="92" text-anchor="middle" font-size="11.5" fill="#475569">🍚 米重：100 克</text>
        <text x="88" y="114" text-anchor="middle" font-size="11.5" fill="#475569">⏱️ 加熱：20 分鐘</text>
        <rect x="34" y="128" width="108" height="26" rx="8" fill="#f1f5f9"/>
        <text x="88" y="145" text-anchor="middle" font-size="11" font-weight="900" fill="#0f172a">平均 184.2 gw</text>

        <!-- 實驗組 -->
        <rect x="184" y="20" width="136" height="146" rx="12" fill="#fff" stroke="${isFair ? "#16a34a" : "#ef4444"}" stroke-width="2.5"/>
        <text x="252" y="42" text-anchor="middle" font-size="12.5" font-weight="900" fill="${isFair ? "#166534" : "#b91c1c"}">實驗組（驗證假設）</text>
        <text x="252" y="68" text-anchor="middle" font-size="12" font-weight="900" fill="${state.waterDiff ? "#0f766e" : "#64748b"}">💧 水量：${state.waterDiff ? "2 杯水" : "1 杯水"}</text>
        <text x="252" y="92" text-anchor="middle" font-size="11.5" font-weight="${state.riceDiff ? 900 : 400}" fill="${state.riceDiff ? "#dc2626" : "#475569"}">🍚 米重：${state.riceDiff ? "200 克 ⚠️" : "100 克"}</text>
        <text x="252" y="114" text-anchor="middle" font-size="11.5" font-weight="${state.timeDiff ? 900 : 400}" fill="${state.timeDiff ? "#dc2626" : "#475569"}">⏱️ 加熱：${state.timeDiff ? "35 分鐘 ⚠️" : "20 分鐘"}</text>
        <rect x="198" y="128" width="108" height="26" rx="8" fill="${isFair ? "#dcfce7" : "#fee2e2"}"/>
        <text x="252" y="145" text-anchor="middle" font-size="11" font-weight="900" fill="${isFair ? "#15803d" : "#b91c1c"}">${isFair ? "平均 85.7 gw（較軟）" : "無法判定原因！"}</text>

        <!-- 底部判定列 -->
        <rect x="20" y="180" width="300" height="36" rx="10" fill="${statusBg}"/>
        <text x="170" y="203" text-anchor="middle" font-size="11" font-weight="900" fill="${statusColor}">
          ${isFair ? "✅ 僅改變「水量」1 項 → 可確認水量越多、飯越軟！" : isNone ? "⚠️ 請改變「水量」來驗證假設！" : "❌ 控制變因沒固定，無法確認是哪個因素影響結果！"}
        </text>
      </svg>`;

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">🔬 互動實驗設計｜控制變因法＆科學方法七步驟</div>
            <div class="diagram-controls">
              <button class="sim-btn active" data-tab="vars">🍚 變因設計檢查器</button>
              <button class="sim-btn" data-tab="steps">🔄 科學方法七步驟</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">${svg}</div>
            <div class="info-readout">
              <h4 style="margin-bottom:8px;">試著調整「實驗組」條件，檢驗是否合乎控制變因法：</h4>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                <button class="sim-btn ${state.waterDiff ? "active" : ""}" data-tg="waterDiff">💧 水量：${state.waterDiff ? "2杯（改變）" : "1杯（相同）"}</button>
                <button class="sim-btn ${state.riceDiff ? "active" : ""}" data-tg="riceDiff">🍚 米重：${state.riceDiff ? "200g（改變！）" : "100g（固定）"}</button>
                <button class="sim-btn ${state.timeDiff ? "active" : ""}" data-tg="timeDiff">⏱️ 時間：${state.timeDiff ? "35分（改變！）" : "20分（固定）"}</button>
              </div>
              <p style="font-weight:800;color:${statusColor};margin-bottom:8px;">${statusTitle}</p>
              <p style="margin-bottom:0;font-size:0.9rem;"><strong>三大變因口訣</strong>：刻意改變的唯一 1 項＝<strong>操縱變因</strong>（水量）；保持不變的條件＝<strong>控制變因</strong>（米重、時間、電鍋）；觀察測量的結果＝<strong>應變變因</strong>（米飯軟硬度）。</p>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => { state.tab = b.dataset.tab; update(); })
      );
      el.querySelectorAll("[data-tg]").forEach((b) =>
        b.addEventListener("click", () => { state[b.dataset.tg] = !state[b.dataset.tg]; update(); })
      );
    } else {
      const cur = METHOD_STEPS[state.stepIdx];
      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">🔄 科學方法七大步驟互動流程</div>
            <div class="diagram-controls">
              <button class="sim-btn" data-tab="vars">🍚 變因設計檢查器</button>
              <button class="sim-btn active" data-tab="steps">🔄 科學方法七步驟</button>
            </div>
          </div>
          <div class="diagram-body">
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${METHOD_STEPS.map(
                (s, i) => `<button class="sim-btn ${state.stepIdx === i ? "active" : ""}" data-si="${i}" style="text-align:left;padding:8px 12px;">${s.title}</button>`
              ).join("")}
            </div>
            <div class="info-readout">
              <h4>${cur.title}</h4>
              <p>${cur.desc}</p>
              <p style="background:#f0fdf4;border-left:4px solid #0f766e;padding:8px 10px;border-radius:6px;font-weight:700;">${cur.ex}</p>
              <p style="margin-bottom:0;color:#b45309;font-weight:700;font-size:0.88rem;">⚠️ 重點：實驗結果不支持假設時，要回到「步驟 4 重新提出假設」再實驗，不可修改數據！</p>
            </div>
          </div>
        </div>
      `;
      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => { state.tab = b.dataset.tab; update(); })
      );
      el.querySelectorAll("[data-si]").forEach((b) =>
        b.addEventListener("click", () => { state.stepIdx = Number(b.dataset.si); update(); })
      );
    }
  }
  update();
}

/* ==================== 2. 量筒讀數視角＆酒精燈與實驗室安全模擬器 ==================== */
const SAFETY_CASES = {
  amount: {
    label: "🧪 酒精量 1/2～2/3",
    ok: true,
    title: "✅ 正確！使用前檢查酒精量在 1/2～2/3 且瓶口乾燥",
    desc: "酒精過少易在瓶內積聚酒精蒸氣引發危險，過滿則點燃時容易溢出起火；不足時應先請老師協助添加，不可自行傾倒！",
  },
  ignite: {
    label: "🔥 用酒精燈引燃另一盞",
    ok: false,
    title: "❌ 極度危險！嚴禁以點燃的酒精燈去引燃另一盞酒精燈",
    desc: "傾斜已點燃的酒精燈會讓液態酒精流出並瞬間起火！正確做法是「一律使用打火機或火柴點燃」。",
  },
  cap: {
    label: "🧯 用燈罩蓋熄酒精燈",
    ok: true,
    title: "✅ 正確！熄滅或調整燈芯前一律以燈罩蓋熄",
    desc: "用燈罩蓋熄能隔絕氧氣安全滅火；絕不可用嘴吹熄（可能將火焰吹入瓶內引爆！）。",
  },
  cloth: {
    label: "💧 溢出著火用溼抹布覆蓋",
    ok: true,
    title: "✅ 正確！酒精溢出著火立即以「溼抹布覆蓋」隔絕氧氣",
    desc: "千萬不可直接潑水！酒精與水互溶且密度比水小，潑水只會讓燃燒的酒精四處流竄擴大火勢！",
  },
  tube: {
    label: "📐 試管傾斜且管口不對人",
    ok: true,
    title: "✅ 正確！試管加熱須傾斜、管口不可朝向自己或同學",
    desc: "傾斜試管可增大受熱面積並減少液體暴沸噴濺風險；燒杯加熱則須墊「陶瓷纖維網」或採「隔水加熱」讓受熱均勻！",
  },
};

function renderLabSafetySim(el) {
  const state = { tab: "cyl", view: "eye", sc: "ignite" };

  function update() {
    if (state.tab === "cyl") {
      const vMeta = {
        high: { label: "⬆️ 俯視（由上往下看）", eyeY: 54, read: "26.5 mL（偏大 ❌）", color: "#dc2626", desc: "由上往下俯視時，視線切過凹液面最低點後對到背後較高的刻度，導致讀數<strong>偏大</strong>！" },
        eye: { label: "👁️ 平視液面中央處", eyeY: 112, read: "25.0 mL（準確 ✅）", color: "#15803d", desc: "讀取量筒刻度時，<strong>視線必須與液面中央處等高</strong>，才能讀出正確體積 25.0 mL！" },
        low: { label: "⬇️ 仰視（由下往上看）", eyeY: 168, read: "23.5 mL（偏小 ❌）", color: "#dc2626", desc: "由下往上仰視時，視線切過凹液面後對到背後較低的刻度，導致讀數<strong>偏小</strong>！" },
      }[state.view];

      const svg = `<svg viewBox="0 0 340 230" aria-label="量筒平視與俯視仰視讀數模擬圖">
        <rect width="340" height="230" rx="14" fill="#f8fafc"/>
        <!-- 量筒 -->
        <rect x="172" y="28" width="54" height="170" rx="4" fill="#fff" stroke="#334155" stroke-width="2.5"/>
        <rect x="160" y="196" width="78" height="8" rx="3" fill="#64748b"/>
        <!-- 液體與凹液面 (25mL 在 y=112) -->
        <path d="M174,104 Q199,118 224,104 L224,196 L174,196 Z" fill="#bae6fd" opacity="0.85"/>
        <path d="M174,104 Q199,118 224,104" fill="none" stroke="#0284c7" stroke-width="2.5"/>
        <!-- 刻度 -->
        <line x1="210" y1="62" x2="225" y2="62" stroke="#334155" stroke-width="1.5"/><text x="232" y="66" font-size="11" font-weight="800">30</text>
        <line x1="210" y1="112" x2="225" y2="112" stroke="#0f766e" stroke-width="2"/><text x="232" y="116" font-size="11.5" font-weight="900" fill="#0f766e">25</text>
        <line x1="210" y1="162" x2="225" y2="162" stroke="#334155" stroke-width="1.5"/><text x="232" y="166" font-size="11" font-weight="800">20</text>
        <!-- 眼睛與視線 -->
        <ellipse cx="64" cy="${vMeta.eyeY}" rx="18" ry="11" fill="#fff" stroke="${vMeta.color}" stroke-width="2.5"/>
        <circle cx="70" cy="${vMeta.eyeY}" r="5.5" fill="${vMeta.color}"/>
        <line x1="82" y1="${vMeta.eyeY}" x2="224" y2="${state.view === "high" ? 96 : state.view === "low" ? 128 : 112}" stroke="${vMeta.color}" stroke-width="2" stroke-dasharray="5 3"/>
        <text x="64" y="${vMeta.eyeY + 26}" text-anchor="middle" font-size="11" font-weight="900" fill="${vMeta.color}">${vMeta.label.split("（")[0]}</text>
        <!-- 讀數結果 -->
        <rect x="24" y="206" width="292" height="20" rx="8" fill="${state.view === "eye" ? "#dcfce7" : "#fee2e2"}"/>
        <text x="170" y="220" text-anchor="middle" font-size="11.5" font-weight="900" fill="${vMeta.color}">讀出刻度：${vMeta.read}</text>
      </svg>`;

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">🧪 實驗器材模擬｜量筒讀數視角＆酒精燈安全操作</div>
            <div class="diagram-controls">
              <button class="sim-btn active" data-tab="cyl">📏 量筒讀數實驗</button>
              <button class="sim-btn" data-tab="safe">🔥 酒精燈與加熱安全</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">${svg}</div>
            <div class="info-readout">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                <button class="sim-btn ${state.view === "high" ? "active" : ""}" data-vw="high">⬆️ 俯視</button>
                <button class="sim-btn ${state.view === "eye" ? "active" : ""}" data-vw="eye">👁️ 平視液面中央</button>
                <button class="sim-btn ${state.view === "low" ? "active" : ""}" data-vw="low">⬇️ 仰視</button>
              </div>
              <h4>${vMeta.label} → ${vMeta.read}</h4>
              <p>${vMeta.desc}</p>
              <p style="margin-bottom:0;color:#b91c1c;font-weight:800;">⚠️ 量筒三不鐵則：只用來測體積！不可「配製溶液」、不可「進行化學反應」、不可「加熱」！</p>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => { state.tab = b.dataset.tab; update(); })
      );
      el.querySelectorAll("[data-vw]").forEach((b) =>
        b.addEventListener("click", () => { state.view = b.dataset.vw; update(); })
      );
    } else {
      const c = SAFETY_CASES[state.sc];
      const svg = `<svg viewBox="0 0 340 220" aria-label="酒精燈與加熱安全診斷圖">
        <rect width="340" height="220" rx="14" fill="${c.ok ? "#f0fdf4" : "#fef2f2"}"/>
        <circle cx="170" cy="86" r="46" fill="${c.ok ? "#bbf7d0" : "#fecaca"}" stroke="${c.ok ? "#16a34a" : "#dc2626"}" stroke-width="4"/>
        <text x="170" y="102" text-anchor="middle" font-size="42">${c.ok ? "✅" : "⚠️"}</text>
        <text x="170" y="160" text-anchor="middle" font-size="13.5" font-weight="900" fill="${c.ok ? "#166534" : "#991b1b"}">${c.label}</text>
        <text x="170" y="188" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">${c.ok ? "符合實驗室安全守則！" : "危險動作！考試最愛考的錯誤示範！"}</text>
      </svg>`;

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">🔥 實驗室安全診斷｜酒精燈與加熱注意事項</div>
            <div class="diagram-controls">
              <button class="sim-btn" data-tab="cyl">📏 量筒讀數實驗</button>
              <button class="sim-btn active" data-tab="safe">🔥 酒精燈與加熱安全</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">${svg}</div>
            <div class="info-readout">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                ${Object.keys(SAFETY_CASES)
                  .map(
                    (k) => `<button class="sim-btn ${state.sc === k ? "active" : ""}" data-sc="${k}">${SAFETY_CASES[k].label}</button>`
                  )
                  .join("")}
              </div>
              <h4>${c.title}</h4>
              <p style="margin-bottom:0;">${c.desc}</p>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => { state.tab = b.dataset.tab; update(); })
      );
      el.querySelectorAll("[data-sc]").forEach((b) =>
        b.addEventListener("click", () => { state.sc = b.dataset.sc; update(); })
      );
    }
  }
  update();
}

/* ==================== 3. 前導單元歷屆會考題原創向量 SVG 配圖（3 張） ==================== */
export function getCh0ExamSvg(type) {
  switch (type) {
    case "examCh0_113mint":
      return `<svg viewBox="0 0 430 142" aria-label="113會考甲乙丙三品牌薄荷種子發芽數據表">
        <rect width="430" height="142" rx="12" fill="#f8fafc"/>
        <rect x="16" y="14" width="398" height="28" rx="6" fill="#0f766e"/>
        <text x="58" y="33" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">品牌</text>
        <text x="128" y="33" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">路線</text>
        <text x="234" y="33" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">灑落的種子數</text>
        <text x="356" y="33" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">發芽的種子數</text>
        ${[
          ["甲", "L甲", "500", "100", 44],
          ["乙", "L乙", "400", "80", 72],
          ["丙", "L丙", "350", "80", 100],
        ]
          .map(
            ([b, r, s, g, y], i) => `
          <rect x="16" y="${y}" width="398" height="28" fill="${i % 2 === 0 ? "#fff" : "#f1f5f9"}" stroke="#cbd5e1"/>
          <text x="58" y="${y + 19}" text-anchor="middle" font-size="12" font-weight="900">${b}</text>
          <text x="128" y="${y + 19}" text-anchor="middle" font-size="12">${r}</text>
          <text x="234" y="${y + 19}" text-anchor="middle" font-size="12" font-weight="800">${s}</text>
          <text x="356" y="${y + 19}" text-anchor="middle" font-size="12" font-weight="800" fill="#0f766e">${g}</text>
        `
          )
          .join("")}
      </svg>`;

    case "examCh0_112wash":
      return `<svg viewBox="0 0 470 155" aria-label="112會考小白菜五種洗滌方法對檢測用酵素抑制率表">
        <rect width="470" height="155" rx="12" fill="#f8fafc"/>
        <rect x="12" y="14" width="446" height="28" rx="6" fill="#0284c7"/>
        <text x="58" y="33" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff">組別</text>
        <text x="132" y="33" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff">甲</text>
        <text x="206" y="33" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff">乙</text>
        <text x="280" y="33" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff">丙</text>
        <text x="354" y="33" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff">丁</text>
        <text x="424" y="33" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff">戊</text>

        <rect x="12" y="44" width="446" height="54" fill="#fff" stroke="#cbd5e1"/>
        <text x="58" y="75" text-anchor="middle" font-size="11" font-weight="800">洗滌方法</text>
        <text x="132" y="75" text-anchor="middle" font-size="10.5">不洗滌</text>
        <text x="206" y="67" text-anchor="middle" font-size="10.5">清水</text>
        <text x="206" y="83" text-anchor="middle" font-size="10.5">浸泡洗滌</text>
        <text x="280" y="67" text-anchor="middle" font-size="10.5">清水＋食鹽</text>
        <text x="280" y="83" text-anchor="middle" font-size="10.5">浸泡洗滌</text>
        <text x="354" y="67" text-anchor="middle" font-size="10.5">清水＋洗滌劑</text>
        <text x="354" y="83" text-anchor="middle" font-size="10.5">浸泡洗滌</text>
        <text x="424" y="67" text-anchor="middle" font-size="10.5">清水</text>
        <text x="424" y="83" text-anchor="middle" font-size="10.5">直接沖洗</text>

        <rect x="12" y="98" width="446" height="36" fill="#f1f5f9" stroke="#cbd5e1"/>
        <text x="58" y="120" text-anchor="middle" font-size="10.5" font-weight="800">酵素抑制率</text>
        <text x="132" y="120" text-anchor="middle" font-size="11.5" font-weight="900">44.74%</text>
        <text x="206" y="120" text-anchor="middle" font-size="11.5" font-weight="900">34.21%</text>
        <text x="280" y="120" text-anchor="middle" font-size="11.5" font-weight="900">42.11%</text>
        <text x="354" y="120" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0369a1">18.42%</text>
        <text x="424" y="120" text-anchor="middle" font-size="11.5" font-weight="900" fill="#15803d">2.52%</text>
        <text x="235" y="149" text-anchor="middle" font-size="10.5" fill="#475569">※ 對檢測用酵素的抑制率越高，代表小白菜的農藥殘留量越高</text>
      </svg>`;

    case "examCh0_110silver":
      return `<svg viewBox="0 0 430 185" aria-label="110會考銀幣抑制牛奶細菌生長實驗條件與結果表">
        <rect width="430" height="185" rx="12" fill="#f8fafc"/>
        <rect x="16" y="14" width="398" height="28" rx="6" fill="#7c3aed"/>
        <text x="108" y="33" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff">實驗條件與結果</text>
        <text x="232" y="33" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">甲</text>
        <text x="304" y="33" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">乙</text>
        <text x="376" y="33" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">丙</text>
        ${[
          ["倒入牛奶量", "300 mL", "300 mL", "300 mL", 44],
          ["是否放入銀幣", "否", "是", "否", 71],
          ["靜置溫度", "室溫", "室溫", "冰箱冷藏", 98],
          ["靜置時間", "3 小時", "3 小時", "3 小時", 125],
          ["平均細菌數(CFU/g)", "5.1×10⁴", "未檢測出", "未檢測出", 152],
        ]
          .map(
            ([k, a, b, c, y], i) => `
          <rect x="16" y="${y}" width="398" height="27" fill="${i % 2 === 0 ? "#fff" : "#f5f3ff"}" stroke="#cbd5e1"/>
          <text x="108" y="${y + 18}" text-anchor="middle" font-size="11" font-weight="800">${k}</text>
          <text x="232" y="${y + 18}" text-anchor="middle" font-size="11.5" font-weight="${i === 4 ? 900 : 500}" fill="${i === 4 ? "#dc2626" : "#0f172a"}">${a}</text>
          <text x="304" y="${y + 18}" text-anchor="middle" font-size="11.5" font-weight="${i === 4 ? 900 : 500}" fill="${i === 4 ? "#15803d" : "#0f172a"}">${b}</text>
          <text x="376" y="${y + 18}" text-anchor="middle" font-size="11.5" font-weight="${i === 4 ? 900 : 500}" fill="${i === 4 ? "#15803d" : "#0f172a"}">${c}</text>
        `
          )
          .join("")}
      </svg>`;

    default:
      return "";
  }
}
