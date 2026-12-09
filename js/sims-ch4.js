// 第 4 章〈生物的協調作用〉互動模擬器與 6 張歷屆會考原創向量 SVG 配圖
// 模擬器：ch4-nervous-lab / ch4-endocrine-lab / ch4-plant-response / ch4-illusion

export function mountCh4Sim(container, type) {
  if (type === "ch4-nervous-lab") renderNervousLabSim(container);
  else if (type === "ch4-endocrine-lab") renderEndocrineLabSim(container);
  else if (type === "ch4-plant-response") renderPlantResponseSim(container);
  else if (type === "ch4-illusion") renderIllusionSim(container);
}

/* ==================== 1. 腦脊髓分工、路徑與反應時間實測 ==================== */
const BRAIN_PARTS = {
  cerebrum: {
    name: "大腦（最高中樞）",
    badge: "意識・感覺・思考・記憶・語言",
    desc: "負責產生所有「感覺」（看到、聽到、聞到香或臭、感到痛），並指揮有意識的運動、思考、記憶與學習。⚠️ 感覺是由<strong>大腦</strong>產生，不是由受器產生！",
    tip: "103、108、110、114 會考：聞榴槤覺得香或臭、決定接電話、練習可縮短時間的動作，通通由大腦控制！",
  },
  cerebellum: {
    name: "小腦（平衡大師）",
    badge: "協調全身肌肉・維持身體平衡",
    desc: "位於大腦後下方，專責協調全身肌肉活動與姿勢平衡，讓騎腳踏車、走平衡木、閉眼單腳站立等動作順暢穩定。",
    tip: "109 會考：閉眼從雙腳站立改為單腳樹式站立，維持身體平衡主要是由「小腦」調控！",
  },
  brainstem: {
    name: "腦幹（生命中樞）",
    badge: "心搏・呼吸・體溫・頸部以上反射",
    desc: "維持生命不可或缺的部位，控制呼吸、心搏、血壓與體溫；也負責吞嚥、咳嗽、打噴嚏、眨眼、瞳孔遇強光縮小、分泌唾液等「頸部以上與內臟反射」。",
    tip: "受傷會危及生命的「生命中樞」＝腦幹（植物人通常大腦受損但腦幹仍運作）。",
  },
  spinal: {
    name: "脊髓（傳導幹線＋四肢反射）",
    badge: "訊息傳導・頸部以下肢體反射",
    desc: "位於脊椎骨內，兼具兩大任務：① 傳遞腦與軀幹／四肢間的訊息；② 控制「頸部以下四肢反射」，例如手碰熱鍋立刻縮回、腳踩尖物立刻縮腳、膝反射！",
    tip: "經典連環考：手碰熱鍋瞬間縮回（脊髓反射，不經大腦）→ 接著感到燙並去沖冷水（大腦意識，經脊髓上行）！",
  },
};

const PATH_SCENARIOS = {
  hot_pull: {
    label: "🔥 手碰熱鍋瞬間縮回",
    kind: "反射作用（不經大腦！）",
    hub: "spinal",
    route: "手皮膚受器 → 感覺神經元 → 【脊髓】 → 運動神經元 → 手部肌肉（縮回）",
    usesBrain: false,
    usesSpinal: true,
    note: "為了緊急保護身體，訊號一到脊髓就立刻下令縮手，完全不經大腦思考！速度快且不需練習。",
  },
  hot_pain: {
    label: "💧 覺得好燙去沖冷水",
    kind: "意識行為（大腦＋脊髓）",
    hub: "cerebrum",
    route: "手皮膚受器 → 感覺神經元 → 脊髓 → 【大腦（感覺痛＋決定）】 → 脊髓 → 運動神經元 → 四肢肌肉",
    usesBrain: true,
    usesSpinal: true,
    note: "縮手後，訊息繼續經脊髓傳到「大腦」才產生痛覺，並由大腦決定起身走到水槽沖冷水。",
  },
  sing: {
    label: "🎵 聽歌跟著開口哼唱",
    kind: "意識行為（頸部以上，不經脊髓！）",
    hub: "cerebrum",
    route: "耳朵受器 → 感覺神經元（腦神經） → 【大腦】 → 運動神經元（腦神經） → 口部／聲帶肌肉",
    usesBrain: true,
    usesSpinal: false,
    note: "會考陷阱！受器（耳）與動器（嘴）都在頸部以上，經「腦神經」直接進出大腦，不需要經過脊髓！",
  },
  ruler: {
    label: "📏 眼看直尺落下伸手接住",
    kind: "意識行為（經大腦＋脊髓・可練習縮短）",
    hub: "cerebrum",
    route: "眼睛受器 → 感覺神經元 → 【大腦】 → 脊髓 → 運動神經元 → 手指肌肉",
    usesBrain: true,
    usesSpinal: true,
    note: "實驗 4-1-1 接尺測反應時間屬於大腦控制的「意識行為」，多練習幾次反應時間就會縮短！",
  },
};

function renderNervousLabSim(el) {
  const state = {
    tab: "anatomy", // anatomy | reaction
    focus: "cerebrum",
    scenario: null,
    rxPhase: "idle", // idle | waiting | go | done | early
    rxStart: 0,
    rxMs: 0,
    rxRecords: [],
    timerId: null,
  };

  function clearRxTimer() {
    if (state.timerId) {
      clearTimeout(state.timerId);
      state.timerId = null;
    }
  }

  function update() {
    if (state.tab === "anatomy") {
      clearRxTimer();
      const sc = state.scenario ? PATH_SCENARIOS[state.scenario] : null;
      const activeHub = sc ? sc.hub : state.focus;
      const info = BRAIN_PARTS[activeHub];
      const hl = (k) => activeHub === k;

      const svg = `<svg viewBox="0 0 340 245" aria-label="人體中樞神經分工與路徑模擬圖">
        <rect width="340" height="245" rx="14" fill="#f8fafc"/>
        <!-- 頭部與軀幹柔和剪影 -->
        <path d="M122,18 C74,18 52,54 56,96 C58,118 70,132 76,144 L76,162 L44,178 L44,235 L206,235 L206,178 L174,162 L174,140 C192,126 202,102 200,76 C198,38 168,18 122,18 Z"
              fill="#fff7ed" stroke="#fed7aa" stroke-width="2"/>
        <!-- 大腦 -->
        <path d="M74,84 C68,54 92,32 132,32 C166,32 186,52 184,82 C182,100 164,104 146,102 C128,100 112,108 94,102 C82,98 76,92 74,84 Z"
              fill="${hl("cerebrum") ? "#fb7185" : "#fda4af"}"
              stroke="${hl("cerebrum") ? "#be123c" : "#e11d48"}"
              stroke-width="${hl("cerebrum") ? 4 : 2}"
              data-part="cerebrum" style="cursor:pointer"/>
        <path d="M92,56 Q114,48 134,58 M104,76 Q130,68 158,76 M142,48 Q162,54 170,68" fill="none" stroke="#be123c" stroke-width="1.5" opacity="0.45" pointer-events="none"/>
        <text x="128" y="73" text-anchor="middle" font-size="13" font-weight="900" fill="#881337" pointer-events="none">大腦</text>

        <!-- 小腦 -->
        <ellipse cx="158" cy="112" rx="22" ry="15"
                 fill="${hl("cerebellum") ? "#14b8a6" : "#5eead4"}"
                 stroke="${hl("cerebellum") ? "#0f766e" : "#0d9488"}"
                 stroke-width="${hl("cerebellum") ? 4 : 2}"
                 data-part="cerebellum" style="cursor:pointer"/>
        <text x="158" y="116" text-anchor="middle" font-size="11" font-weight="900" fill="#134e4a" pointer-events="none">小腦</text>

        <!-- 腦幹 -->
        <path d="M116,98 L138,98 L136,142 L118,142 Z"
              fill="${hl("brainstem") ? "#f59e0b" : "#fcd34d"}"
              stroke="${hl("brainstem") ? "#b45309" : "#d97706"}"
              stroke-width="${hl("brainstem") ? 4 : 2}"
              data-part="brainstem" style="cursor:pointer"/>
        <text x="127" y="121" text-anchor="middle" font-size="10.5" font-weight="900" fill="#78350f" pointer-events="none" writing-mode="tb">腦幹</text>

        <!-- 脊髓 -->
        <rect x="120" y="144" width="14" height="84" rx="6"
              fill="${hl("spinal") ? "#3b82f6" : "#93c5fd"}"
              stroke="${hl("spinal") ? "#1d4ed8" : "#2563eb"}"
              stroke-width="${hl("spinal") ? 4 : 2}"
              data-part="spinal" style="cursor:pointer"/>
        <text x="127" y="191" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a" pointer-events="none" writing-mode="tb">脊髓</text>

        <!-- 路徑指示標記（依情境點亮） -->
        <rect x="208" y="24" width="124" height="44" rx="10" fill="${sc && sc.usesBrain ? "#ffe4e6" : "#f1f5f9"}" stroke="${sc && sc.usesBrain ? "#e11d48" : "#cbd5e1"}" stroke-width="2"/>
        <text x="270" y="42" text-anchor="middle" font-size="10.5" font-weight="800" fill="#334155">是否經大腦？</text>
        <text x="270" y="59" text-anchor="middle" font-size="10.5" font-weight="900" fill="${sc ? (sc.usesBrain ? "#be123c" : "#0f766e") : "#64748b"}">${sc ? (sc.usesBrain ? "✅ 經大腦（意識）" : "❌ 不經大腦（反射）") : "點選情境觀察"}</text>

        <rect x="208" y="82" width="124" height="44" rx="10" fill="${sc && sc.usesSpinal ? "#dbeafe" : "#f1f5f9"}" stroke="${sc && sc.usesSpinal ? "#2563eb" : "#cbd5e1"}" stroke-width="2"/>
        <text x="270" y="100" text-anchor="middle" font-size="10.5" font-weight="800" fill="#334155">是否經脊髓？</text>
        <text x="270" y="117" text-anchor="middle" font-size="10.5" font-weight="900" fill="${sc ? (sc.usesSpinal ? "#1d4ed8" : "#b45309") : "#64748b"}">${sc ? (sc.usesSpinal ? "✅ 經過脊髓" : "❌ 不經脊髓") : "點擊圖中構造"}</text>

        <rect x="208" y="140" width="124" height="84" rx="10" fill="#f0fdf4" stroke="#86efac" stroke-width="1.5"/>
        <text x="270" y="160" text-anchor="middle" font-size="11" font-weight="900" fill="#166534">中樞速記口訣</text>
        <text x="270" y="178" text-anchor="middle" font-size="10.5" fill="#14532d">大腦＝意識感覺</text>
        <text x="270" y="194" text-anchor="middle" font-size="10.5" fill="#14532d">小腦＝協調平衡</text>
        <text x="270" y="210" text-anchor="middle" font-size="10.5" fill="#14532d">腦幹＝呼吸心搏</text>
      </svg>`;

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">🧠 互動現象模擬｜中樞神經分工、傳導路徑與反應時間實測</div>
            <div class="diagram-controls">
              <button class="sim-btn active" data-tab="anatomy">🧠 腦與脊髓＆神經路徑</button>
              <button class="sim-btn" data-tab="reaction">⚡ 實測我的反應時間（接尺）</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">${svg}</div>
            <div class="info-readout">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
                ${Object.keys(BRAIN_PARTS)
                  .map(
                    (k) => `<button class="sim-btn ${!sc && state.focus === k ? "active" : ""}" data-part="${k}">${BRAIN_PARTS[k].name.split("（")[0]}</button>`
                  )
                  .join("")}
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                ${Object.keys(PATH_SCENARIOS)
                  .map(
                    (k) => `<button class="sim-btn ${state.scenario === k ? "active" : ""}" data-sc="${k}">${PATH_SCENARIOS[k].label}</button>`
                  )
                  .join("")}
              </div>
              ${
                sc
                  ? `<h4>${sc.label}｜${sc.kind}</h4>
                     <p style="background:#f8fafc;border-left:4px solid #0f766e;padding:8px 10px;border-radius:6px;font-weight:700;font-size:0.9rem;">${sc.route}</p>
                     <p style="margin-bottom:0;">${sc.note}</p>`
                  : `<h4>${info.name}｜${info.badge}</h4>
                     <p>${info.desc}</p>
                     <p style="margin-bottom:0;color:#0f766e;font-weight:700;">💡 ${info.tip}</p>`
              }
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => {
          state.tab = b.dataset.tab;
          update();
        })
      );
      el.querySelectorAll("[data-part]").forEach((b) =>
        b.addEventListener("click", () => {
          state.scenario = null;
          state.focus = b.dataset.part;
          update();
        })
      );
      el.querySelectorAll("[data-sc]").forEach((b) =>
        b.addEventListener("click", () => {
          state.scenario = b.dataset.sc;
          state.focus = PATH_SCENARIOS[b.dataset.sc].hub;
          update();
        })
      );
    } else {
      // Tab B: 真實毫秒反應時間實測（對應實驗 4-1-1 接尺原理）
      const avgMs = state.rxRecords.length
        ? Math.round(state.rxRecords.reduce((a, b) => a + b, 0) / state.rxRecords.length)
        : null;
      const toCm = (ms) => (0.5 * 980 * (ms / 1000) * (ms / 1000)).toFixed(1);

      let boxBg = "#e0f2fe";
      let boxBorder = "#0284c7";
      let boxTitle = "👆 點擊此區域開始測驗";
      let boxSub = "等畫面由紅變綠時，立刻點下去！";
      let boxColor = "#0369a1";

      if (state.rxPhase === "waiting") {
        boxBg = "#fee2e2";
        boxBorder = "#dc2626";
        boxTitle = "🔴 預備…等變綠再點！";
        boxSub = "眼睛盯緊畫面，準備好手指…";
        boxColor = "#991b1b";
      } else if (state.rxPhase === "go") {
        boxBg = "#bbf7d0";
        boxBorder = "#16a34a";
        boxTitle = "🟢 立刻點擊！";
        boxSub = "快點下去！";
        boxColor = "#14532d";
      } else if (state.rxPhase === "early") {
        boxBg = "#fef3c7";
        boxBorder = "#d97706";
        boxTitle = "⚠️ 太快偷跑啦！";
        boxSub = "還沒變綠就點了，點我再試一次";
        boxColor = "#92400e";
      } else if (state.rxPhase === "done") {
        boxBg = "#f0fdf4";
        boxBorder = "#0f766e";
        boxTitle = `⏱️ 本次反應時間：${state.rxMs} 毫秒（${(state.rxMs / 1000).toFixed(3)} 秒）`;
        boxSub = `換算接尺掉落距離約 ${toCm(state.rxMs)} 公分｜點我進行下一次挑戰！`;
        boxColor = "#0f766e";
      }

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">⚡ 實驗 4-1-1 互動版｜我的大腦反應時間實測（接尺原理）</div>
            <div class="diagram-controls">
              <button class="sim-btn" data-tab="anatomy">🧠 腦與脊髓＆神經路徑</button>
              <button class="sim-btn active" data-tab="reaction">⚡ 實測我的反應時間（接尺）</button>
            </div>
          </div>
          <div class="diagram-body">
            <div>
              <button type="button" id="ch4RxPad"
                style="width:100%;min-height:190px;border-radius:14px;border:3px solid ${boxBorder};background:${boxBg};color:${boxColor};cursor:pointer;padding:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;transition:background .12s;">
                <span style="font-size:1.25rem;font-weight:900;">${boxTitle}</span>
                <span style="font-size:0.95rem;font-weight:700;">${boxSub}</span>
              </button>
            </div>
            <div class="info-readout">
              <h4>反應路徑：眼 → 感覺神經元 → 大腦 → 脊髓 → 運動神經元 → 手指</h4>
              <p>多測 3～5 次看看！因為這是<strong>大腦控制的意識行為</strong>，經由反覆練習可以縮短反應時間（110 會考考點）。</p>
              <p style="margin-bottom:8px;">
                <strong>目前紀錄（共 ${state.rxRecords.length} 次）</strong>：
                ${state.rxRecords.length ? state.rxRecords.map((m, i) => `第${i + 1}次 ${m}ms`).join("、") : "尚無紀錄，快點擊左側開始！"}
              </p>
              ${
                avgMs
                  ? `<p style="margin-bottom:8px;color:#0f766e;font-weight:800;">📊 平均反應時間：${avgMs} 毫秒（換算接尺約 ${toCm(avgMs)} cm）</p>
                     <button class="sim-btn" id="ch4RxClear">🔄 清除紀錄重新練習</button>`
                  : `<p style="margin-bottom:0;color:#64748b;font-size:0.88rem;">對照課本公式：尺掉落 15 cm ≈ 0.18 秒（180 ms）；掉落 20 cm ≈ 0.20 秒（200 ms）。</p>`
              }
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => {
          clearRxTimer();
          state.rxPhase = "idle";
          state.tab = b.dataset.tab;
          update();
        })
      );

      const pad = el.querySelector("#ch4RxPad");
      if (pad) {
        pad.addEventListener("click", () => {
          if (state.rxPhase === "idle" || state.rxPhase === "done" || state.rxPhase === "early") {
            clearRxTimer();
            state.rxPhase = "waiting";
            update();
            const delay = 1200 + Math.floor(Math.random() * 1800);
            state.timerId = setTimeout(() => {
              state.rxPhase = "go";
              state.rxStart = performance.now();
              update();
            }, delay);
          } else if (state.rxPhase === "waiting") {
            clearRxTimer();
            state.rxPhase = "early";
            update();
          } else if (state.rxPhase === "go") {
            const elapsed = Math.max(80, Math.round(performance.now() - state.rxStart));
            state.rxMs = elapsed;
            state.rxRecords = [...state.rxRecords.slice(-4), elapsed];
            state.rxPhase = "done";
            update();
          }
        });
      }
      const clr = el.querySelector("#ch4RxClear");
      if (clr) {
        clr.addEventListener("click", () => {
          clearRxTimer();
          state.rxRecords = [];
          state.rxPhase = "idle";
          update();
        });
      }
    }
  }
  update();
}

/* ==================== 2. 六大內分泌腺點擊圖鑑與血糖／緊急調控 ==================== */
const GLANDS = {
  pituitary: {
    name: "① 腦垂腺（內分泌總指揮）",
    hormone: "生長激素、多種促進激素",
    fn: "① 生長激素促進身體生長發育；② 分泌多種促進激素，調控甲狀腺、腎上腺、性腺等其他內分泌腺的活動。",
    abnormal: "幼年時期生長激素過少→侏儒症；過多→巨人症。",
    tip: "109 補考：腦垂腺分泌促進激素，由「循環系統（血液）」運送至「甲狀腺」作用！",
  },
  thyroid: {
    name: "② 甲狀腺（代謝油門）",
    hormone: "甲狀腺素",
    fn: "形狀如蝴蝶位在頸部氣管兩側，促進細胞代謝速率、體內養分消耗與個體生長發育。",
    abnormal: "成年分泌過多（亢進）→神經緊張、煩躁、體重減輕、眼球突出；幼年不足→生長遲緩、智力發展受損（呆小症）。",
    tip: "重點區分：甲狀腺素「加速代謝與生長」，不直接降血糖、不直接調血鈣！",
  },
  parathyroid: {
    name: "③ 副甲狀腺（血鈣管家）",
    hormone: "副甲狀腺素",
    fn: "嵌在甲狀腺背面的 4 顆小豆狀腺體，專責調節血液中「鈣」的濃度。",
    abnormal: "分泌過多→骨骼中的鈣流失至血液，造成「骨質疏鬆」；過少→血鈣過低導致肌肉痙攣抽搐。",
    tip: "113 會考真題：副甲狀腺激素由「血液」運送，過多會影響骨骼中的「鈣」含量導致骨質疏鬆！",
  },
  adrenal: {
    name: "④ 腎上腺（緊急救火隊）",
    hormone: "腎上腺素",
    fn: "位在兩顆腎臟上方。當遇到憤怒、恐懼、緊急危險或重大壓力時大量分泌：使<strong>心跳加速、呼吸加快加深、血壓升高、血糖升高</strong>，同時減緩腸胃消化，讓肌肉爆發出強大力量！",
    abnormal: "緊急應變時能「搬起平常搬不動的重物」，是典型的「神經＋內分泌」聯手反應。",
    tip: "注意：腎上腺素會使血糖「升高」（分解肝糖），讓全身細胞緊急獲得大量能量！",
  },
  islet: {
    name: "⑤ 胰島（血糖平衡雙俠）",
    hormone: "胰島素（降血糖）、升糖素（升血糖）",
    fn: "散布在胰臟內的小細胞群。飯後血糖升高→分泌<strong>胰島素</strong>促細胞利用血糖或轉成肝糖儲存在肝臟與肌肉（降血糖）；飢餓血糖低→分泌<strong>升糖素</strong>促肝糖分解為葡萄糖（升血糖）。",
    abnormal: "胰島素分泌不足或細胞對其反應不佳→血糖過高隨尿液排出，形成「糖尿病」。",
    tip: "112 會考：降血糖的胰島素是由「胰島」分泌，不是由「肝臟」分泌！",
  },
  gonad: {
    name: "⑥ 性腺（卵巢／睪丸）",
    hormone: "雌性激素（卵巢）／雄性激素（睪丸）",
    fn: "除了產生卵或精子外，分泌的性激素促使青春期出現第二性徵（如女性乳房發育、月經週期；男性長鬍鬚、喉結突出、聲音低沉）。",
    abnormal: "性腺活動同時受到「腦垂腺」分泌的促進激素所調控。",
    tip: "卵巢與睪丸同時兼具「生殖器官」與「內分泌腺」雙重角色！",
  },
};

const SUGAR_STATES = {
  meal: {
    label: "🍚 剛吃完豐盛午餐",
    level: 85,
    barColor: "#ef4444",
    status: "血糖濃度升高！",
    gland: "胰島",
    hormone: "胰島素分泌增加",
    effect: "促使細胞加速吸收利用葡萄糖，並將多餘葡萄糖轉變成「肝糖」儲存在肝臟與肌肉中 → 血糖逐漸下降回正常範圍。",
  },
  hungry: {
    label: "🏃 運動完肚子很餓",
    level: 28,
    barColor: "#3b82f6",
    status: "血糖濃度偏低！",
    gland: "胰島",
    hormone: "升糖素分泌增加",
    effect: "促使肝臟中儲存的「肝糖」分解成葡萄糖釋放到血液中 → 血糖逐漸上升回正常範圍，補充細胞能量。",
  },
  danger: {
    label: "⚡ 突遇緊急危險／上臺緊張",
    level: 78,
    barColor: "#f59e0b",
    status: "啟動緊急應變模式！",
    gland: "腎上腺",
    hormone: "腎上腺素大量分泌",
    effect: "心跳加速、呼吸加快加深、血壓升高、肝糖分解使<strong>血糖升高</strong>、腸胃蠕動減慢，讓肌肉獲得大量氧氣與能量全力衝刺！",
  },
};

function renderEndocrineLabSim(el) {
  const state = { tab: "glands", picked: "pituitary", sugar: "meal" };

  function update() {
    if (state.tab === "glands") {
      const info = GLANDS[state.picked];
      const hl = (k) => state.picked === k;

      const svg = `<svg viewBox="0 0 320 250" aria-label="人體六大內分泌腺位置互動圖">
        <rect width="320" height="250" rx="14" fill="#f8fafc"/>
        <!-- 友善人形剪影 -->
        <circle cx="115" cy="44" r="24" fill="#fff7ed" stroke="#cbd5e1" stroke-width="2"/>
        <path d="M98,68 L132,68 L158,92 L154,234 L76,234 L72,92 Z" fill="#fff7ed" stroke="#cbd5e1" stroke-width="2"/>
        <!-- 血液循環流向徽章 -->
        <rect x="190" y="18" width="118" height="44" rx="10" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.5"/>
        <text x="249" y="36" text-anchor="middle" font-size="11" font-weight="900" fill="#b91c1c">🩸 無導管腺體</text>
        <text x="249" y="53" text-anchor="middle" font-size="10.5" font-weight="700" fill="#991b1b">激素靠血液運送！</text>

        <!-- 1. 腦垂腺 -->
        <circle cx="115" cy="44" r="${hl("pituitary") ? 9 : 6.5}" fill="#a855f7" stroke="${hl("pituitary") ? "#581c87" : "#fff"}" stroke-width="${hl("pituitary") ? 3 : 1.5}" data-g="pituitary" style="cursor:pointer"/>
        <line x1="124" y1="44" x2="184" y2="80" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 2"/>
        <text x="190" y="84" font-size="11.5" font-weight="${hl("pituitary") ? 900 : 700}" fill="${hl("pituitary") ? "#7e22ce" : "#334155"}" data-g="pituitary" style="cursor:pointer">① 腦垂腺（腦底）</text>

        <!-- 2. 甲狀腺 -->
        <path d="M104,76 Q115,84 126,76 Q128,87 115,87 Q102,87 104,76 Z" fill="#ec4899" stroke="${hl("thyroid") ? "#831843" : "#be185d"}" stroke-width="${hl("thyroid") ? 3 : 1.5}" data-g="thyroid" style="cursor:pointer"/>
        <line x1="128" y1="82" x2="184" y2="108" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 2"/>
        <text x="190" y="112" font-size="11.5" font-weight="${hl("thyroid") ? 900 : 700}" fill="${hl("thyroid") ? "#be185d" : "#334155"}" data-g="thyroid" style="cursor:pointer">② 甲狀腺（氣管兩側）</text>

        <!-- 3. 副甲狀腺（4小點） -->
        <g data-g="parathyroid" style="cursor:pointer">
          <circle cx="107" cy="79" r="${hl("parathyroid") ? 3.5 : 2.3}" fill="#f59e0b" stroke="#78350f" stroke-width="1"/>
          <circle cx="123" cy="79" r="${hl("parathyroid") ? 3.5 : 2.3}" fill="#f59e0b" stroke="#78350f" stroke-width="1"/>
          <circle cx="108" cy="86" r="${hl("parathyroid") ? 3.5 : 2.3}" fill="#f59e0b" stroke="#78350f" stroke-width="1"/>
          <circle cx="122" cy="86" r="${hl("parathyroid") ? 3.5 : 2.3}" fill="#f59e0b" stroke="#78350f" stroke-width="1"/>
        </g>
        <line x1="125" y1="88" x2="184" y2="136" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 2"/>
        <text x="190" y="140" font-size="11.5" font-weight="${hl("parathyroid") ? 900 : 700}" fill="${hl("parathyroid") ? "#b45309" : "#334155"}" data-g="parathyroid" style="cursor:pointer">③ 副甲狀腺（4 顆）</text>

        <!-- 4. 腎上腺 -->
        <g data-g="adrenal" style="cursor:pointer">
          <ellipse cx="97" cy="148" rx="9" ry="12" fill="#fed7aa" stroke="#ea580c" stroke-width="1.2"/>
          <ellipse cx="133" cy="148" rx="9" ry="12" fill="#fed7aa" stroke="#ea580c" stroke-width="1.2"/>
          <path d="M89,138 Q97,130 105,138 Z" fill="#ef4444" stroke="${hl("adrenal") ? "#7f1d1d" : "#b91c1c"}" stroke-width="${hl("adrenal") ? 2.5 : 1}"/>
          <path d="M125,138 Q133,130 141,138 Z" fill="#ef4444" stroke="${hl("adrenal") ? "#7f1d1d" : "#b91c1c"}" stroke-width="${hl("adrenal") ? 2.5 : 1}"/>
        </g>
        <line x1="142" y1="138" x2="184" y2="164" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 2"/>
        <text x="190" y="168" font-size="11.5" font-weight="${hl("adrenal") ? 900 : 700}" fill="${hl("adrenal") ? "#b91c1c" : "#334155"}" data-g="adrenal" style="cursor:pointer">④ 腎上腺（腎上方）</text>

        <!-- 5. 胰島（胰臟內） -->
        <g data-g="islet" style="cursor:pointer">
          <ellipse cx="118" cy="166" rx="22" ry="8" fill="#facc15" stroke="${hl("islet") ? "#854d0e" : "#ca8a04"}" stroke-width="${hl("islet") ? 3 : 1.5}"/>
          <circle cx="110" cy="166" r="2.2" fill="#0f766e"/>
          <circle cx="119" cy="165" r="2.2" fill="#0f766e"/>
          <circle cx="128" cy="167" r="2.2" fill="#0f766e"/>
        </g>
        <line x1="140" y1="166" x2="184" y2="192" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 2"/>
        <text x="190" y="196" font-size="11.5" font-weight="${hl("islet") ? 900 : 700}" fill="${hl("islet") ? "#0f766e" : "#334155"}" data-g="islet" style="cursor:pointer">⑤ 胰島（胰臟內）</text>

        <!-- 6. 性腺 -->
        <g data-g="gonad" style="cursor:pointer">
          <circle cx="101" cy="206" r="${hl("gonad") ? 8 : 6}" fill="#0ea5e9" stroke="${hl("gonad") ? "#0c4a6e" : "#0284c7"}" stroke-width="${hl("gonad") ? 3 : 1.5}"/>
          <circle cx="129" cy="206" r="${hl("gonad") ? 8 : 6}" fill="#0ea5e9" stroke="${hl("gonad") ? "#0c4a6e" : "#0284c7"}" stroke-width="${hl("gonad") ? 3 : 1.5}"/>
        </g>
        <line x1="137" y1="206" x2="184" y2="220" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 2"/>
        <text x="190" y="224" font-size="11.5" font-weight="${hl("gonad") ? 900 : 700}" fill="${hl("gonad") ? "#0369a1" : "#334155"}" data-g="gonad" style="cursor:pointer">⑥ 性腺（卵巢／睪丸）</text>
      </svg>`;

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">⚗️ 互動構造探索｜六大內分泌腺點擊圖鑑與血糖調控</div>
            <div class="diagram-controls">
              <button class="sim-btn active" data-tab="glands">🧬 六大內分泌腺圖鑑</button>
              <button class="sim-btn" data-tab="sugar">🩸 血糖與緊急調控模擬</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">${svg}</div>
            <div class="info-readout">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                ${Object.keys(GLANDS)
                  .map(
                    (k) => `<button class="sim-btn ${state.picked === k ? "active" : ""}" data-g="${k}">${GLANDS[k].name.split("（")[0]}</button>`
                  )
                  .join("")}
              </div>
              <h4>${info.name}</h4>
              <p><strong>分泌激素</strong>：${info.hormone}</p>
              <p><strong>主要功能</strong>：${info.fn}</p>
              <p><strong>分泌異常／特點</strong>：${info.abnormal}</p>
              <p style="margin-bottom:0;color:#0f766e;font-weight:700;">💡 ${info.tip}</p>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => { state.tab = b.dataset.tab; update(); })
      );
      el.querySelectorAll("[data-g]").forEach((b) =>
        b.addEventListener("click", () => { state.picked = b.dataset.g; update(); })
      );
    } else {
      const s = SUGAR_STATES[state.sugar];
      const barW = Math.round((s.level / 100) * 230);
      const isDanger = state.sugar === "danger";
      const isMeal = state.sugar === "meal";

      const svg = `<svg viewBox="0 0 340 230" aria-label="血糖與緊急狀況激素調控模擬圖">
        <rect width="340" height="230" rx="14" fill="#f8fafc"/>
        <text x="170" y="28" text-anchor="middle" font-size="13" font-weight="900" fill="#0f172a">${s.label} → ${s.status}</text>

        <!-- 血糖計量條 -->
        <text x="55" y="54" font-size="11" font-weight="800" fill="#475569">血液中葡萄糖（血糖）濃度</text>
        <rect x="55" y="62" width="230" height="24" rx="12" fill="#e2e8f0"/>
        <rect x="55" y="62" width="${barW}" height="24" rx="12" fill="${s.barColor}"/>
        <line x1="170" y1="58" x2="170" y2="90" stroke="#0f766e" stroke-width="2" stroke-dasharray="4 2"/>
        <text x="170" y="103" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f766e">▲ 正常血糖平衡區</text>

        <!-- 腺體反應流程方塊 -->
        <rect x="20" y="122" width="88" height="58" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
        <text x="64" y="146" text-anchor="middle" font-size="11" font-weight="800" fill="#92400e">啟動腺體</text>
        <text x="64" y="167" text-anchor="middle" font-size="14" font-weight="900" fill="#78350f">${s.gland}</text>

        <text x="122" y="156" text-anchor="middle" font-size="18" font-weight="900" fill="#0f766e">→</text>

        <rect x="136" y="122" width="184" height="58" rx="10" fill="${isMeal ? "#dcfce7" : isDanger ? "#fee2e2" : "#dbeafe"}" stroke="${isMeal ? "#16a34a" : isDanger ? "#dc2626" : "#2563eb"}" stroke-width="2"/>
        <text x="228" y="145" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0f172a">${s.hormone}</text>
        <text x="228" y="166" text-anchor="middle" font-size="11.5" font-weight="800" fill="${isMeal ? "#166534" : isDanger ? "#991b1b" : "#1d4ed8"}">
          ${isMeal ? "血糖 ⬇（多餘轉存成肝糖）" : isDanger ? "心跳呼吸血壓血糖全 ⬆！" : "血糖 ⬆（肝糖分解為葡萄糖）"}
        </text>

        <text x="170" y="210" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">激素無導管，一律分泌後由「血液（循環系統）」運至目標器官</text>
      </svg>`;

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">🩸 互動現象模擬｜血糖平衡與緊急狀況激素調控</div>
            <div class="diagram-controls">
              <button class="sim-btn" data-tab="glands">🧬 六大內分泌腺圖鑑</button>
              <button class="sim-btn active" data-tab="sugar">🩸 血糖與緊急調控模擬</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">${svg}</div>
            <div class="info-readout">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                ${Object.keys(SUGAR_STATES)
                  .map(
                    (k) => `<button class="sim-btn ${state.sugar === k ? "active" : ""}" data-sg="${k}">${SUGAR_STATES[k].label}</button>`
                  )
                  .join("")}
              </div>
              <h4>${s.gland} → ${s.hormone}</h4>
              <p>${s.effect}</p>
              <p style="margin-bottom:0;color:#0f766e;font-weight:700;">💡 考前速記：降血糖只有「胰島素」一位；會讓血糖升高的有「升糖素」和緊急時的「腎上腺素」！</p>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => { state.tab = b.dataset.tab; update(); })
      );
      el.querySelectorAll("[data-sg]").forEach((b) =>
        b.addEventListener("click", () => { state.sugar = b.dataset.sg; update(); })
      );
    }
  }
  update();
}

/* ==================== 3. 植物向性（慢）vs 短時間感應（快）實驗室 ==================== */
const TROPISMS = {
  light_side: {
    label: "☀️ 右側照光（向光性）",
    title: "正向光性｜莖朝向有光的方向彎曲生長",
    time: "⏱ 耗時：數小時～數天（生長差異）",
    desc: "植物莖部具有<strong>向光性</strong>，當只有單側照光時，莖會慢慢朝向光源方向彎曲，讓葉片獲得更多陽光進行光合作用。",
    tip: "探索活動：不照光的幼苗呈黃色且細長；側邊開洞的幼苗會彎向洞口光源。",
  },
  horiz_dark: {
    label: "🌑 橫放暗箱（向地＆背地性）",
    title: "正向地性＋負向地性（背地性）｜無光時只受地球引力！",
    time: "⏱ 耗時：數小時～數天（生長差異）",
    desc: "把發芽幼苗橫放在完全黑暗的環境中，受地球引力影響：<strong>根向下彎曲生長（正向地性）</strong>以吸收水分礦物質，<strong>莖向上彎曲生長（負向地性／背地性）</strong>以尋找光源！",
    tip: "105 會考神題：只要看黑暗箱裡幼苗最後「背離哪一面」彎曲，那一面就是接觸水平地面的底面！",
  },
  remove_light: {
    label: "💡 移開光源（107 會考經典）",
    title: "移開光源後，甲乙兩盆橫放植物的莖全部「向上彎」！",
    time: "⏱ 耗時：數天後觀察彎曲方向",
    desc: "原本甲盆下方有燈、乙盆上方有燈；但題目把光源<strong>移開</strong>後，暗室中不再有光刺激，兩盆橫放盆栽都只受地球引力作用，因此甲、乙兩處的莖全都會因<strong>背地性（負向地性）</strong>而向上彎曲生長！",
    tip: "107 會考必考邏輯：光源移開＝無光＝只剩地球引力 → 莖必往上長！",
  },
  tendril: {
    label: "🌿 接觸竹竿（向觸性）",
    title: "向觸性｜葡萄、絲瓜、百香果卷鬚接觸支撐物後捲繞攀附",
    time: "⏱ 耗時：數小時～數天（生長差異）",
    desc: "攀緣植物的卷鬚或莖接觸到竹竿、棚架等固體支撐物時，會沿著物體盤旋攀附向上生長，爭取更充足的陽光。",
    tip: "向觸性是「向性（慢）」，而含羞草一碰就閉合是「觸發運動（快）」，千萬別搞混！",
  },
};

const FAST_MOVES = {
  mimosa: {
    label: "🌿 含羞草（觸發運動）",
    btnOn: "👆 輕觸葉片！",
    btnOff: "🔄 恢復張開狀態",
    openText: "未受觸碰：羽狀複葉平展張開",
    closedText: "受到觸碰：幾秒內小葉迅速閉合、葉柄下垂！",
    desc: "外力觸碰引起局部水分變化，只需<strong>幾秒鐘</strong>小葉就會成對閉合並下垂，有助於減少風雨或食草動物傷害；過一段時間會再張開。",
    tip: "109 補考、111 會考：含羞草觸發運動屬於「短時間感應」，1 分鐘內即可明顯觀察！",
  },
  oxalis: {
    label: "🍀 酢漿草（睡眠運動）",
    btnOn: "🌙 切換至傍晚黑夜",
    btnOff: "☀️ 切換回白天陽光",
    openText: "白天有陽光：三片倒心形小葉平展接受光照",
    closedText: "太陽下山後：葉片下垂閉合進入「睡眠」狀態！",
    desc: "酢漿草、合歡、花生等植物感應日夜光暗變化，白天葉片張開行光合作用，太陽下山後短時間內葉片向下垂合。",
    tip: "睡眠運動與向光性不同：它不是生長彎曲，每天日夜可重複開合，反應時間比向性短得多。",
  },
  flytrap: {
    label: "🪴 捕蠅草（捕蟲運動）",
    btnOn: "🪰 模擬昆蟲觸碰感應毛！",
    btnOff: "🔄 重置捕蟲葉張開",
    openText: "張開待命：鮮紅捕蟲葉敞開等待昆蟲降落",
    closedText: "⚡ 1 秒內迅速閉合！邊緣刺毛緊鎖捕獲昆蟲！",
    desc: "生長在貧瘠土壤的捕蠅草，當昆蟲連續觸碰葉面感應毛時，捕蟲葉在<strong>不到 1 秒內</strong>瞬間閉合捕蟲並消化補充含氮養分。",
    tip: "捕蟲運動是最快速的短時間植物感應之一，不需經過長時間生長！",
  },
};

function renderPlantResponseSim(el) {
  const state = { tab: "tropism", trop: "light_side", fast: "mimosa", triggered: false };

  function update() {
    if (state.tab === "tropism") {
      const t = TROPISMS[state.trop];
      let sceneSvg = "";
      if (state.trop === "light_side") {
        sceneSvg = `
          <!-- 太陽在右側 -->
          <circle cx="290" cy="48" r="22" fill="#fde047" stroke="#f59e0b" stroke-width="2.5"/>
          <path d="M262,56 L220,76 M266,70 L232,96 M258,42 L216,52" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="5 3"/>
          <text x="290" y="86" text-anchor="middle" font-size="11" font-weight="900" fill="#b45309">單側光源</text>
          <!-- 花盆與向右彎曲的莖 -->
          <polygon points="88,162 152,162 142,208 98,208" fill="#d97706" stroke="#92400e" stroke-width="2"/>
          <rect x="82" y="152" width="76" height="12" rx="3" fill="#b45309"/>
          <path d="M120,152 Q122,102 184,78" fill="none" stroke="#16a34a" stroke-width="6" stroke-linecap="round"/>
          <ellipse cx="186" cy="70" rx="18" ry="9" transform="rotate(-24 186 70)" fill="#22c55e" stroke="#15803d" stroke-width="1.5"/>
          <ellipse cx="164" cy="94" rx="16" ry="8" transform="rotate(18 164 94)" fill="#4ade80" stroke="#15803d" stroke-width="1.5"/>
          <text x="170" y="226" text-anchor="middle" font-size="11.5" font-weight="800" fill="#166534">莖朝向右側光源彎曲（正向光性）</text>
        `;
      } else if (state.trop === "horiz_dark") {
        sceneSvg = `
          <rect x="26" y="20" width="288" height="176" rx="12" fill="#1e293b" stroke="#475569" stroke-width="2"/>
          <text x="170" y="42" text-anchor="middle" font-size="11.5" font-weight="800" fill="#e2e8f0">完全黑暗環境（只受地球引力 ↓）</text>
          <!-- 水平種子 -->
          <ellipse cx="164" cy="116" rx="18" ry="12" fill="#fde68a" stroke="#d97706" stroke-width="2"/>
          <!-- 莖向上彎 -->
          <path d="M180,114 Q224,112 228,68" fill="none" stroke="#4ade80" stroke-width="6" stroke-linecap="round"/>
          <ellipse cx="228" cy="60" rx="12" ry="7" fill="#22c55e"/>
          <text x="262" y="76" font-size="11.5" font-weight="900" fill="#86efac">莖向上</text>
          <text x="262" y="92" font-size="10.5" fill="#bbf7d0">(背地性)</text>
          <!-- 根向下彎 -->
          <path d="M146,118 Q104,120 100,168" fill="none" stroke="#fef3c7" stroke-width="5" stroke-linecap="round"/>
          <path d="M100,152 L88,164 M102,158 L112,172" stroke="#fde68a" stroke-width="2"/>
          <text x="64" y="152" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fde047">根向下</text>
          <text x="64" y="168" text-anchor="middle" font-size="10.5" fill="#fef08a">(向地性)</text>
          <text x="170" y="220" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">地球引力方向 ⬇：根順引力向下、莖背引力向上</text>
        `;
      } else if (state.trop === "remove_light") {
        sceneSvg = `
          <rect x="18" y="18" width="304" height="178" rx="12" fill="#1e293b"/>
          <text x="170" y="38" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fde047">暗室中「移開光源」後 → 只受地球引力！</text>
          <!-- 甲盆 -->
          <rect x="44" y="88" width="44" height="44" rx="4" fill="#b45309" stroke="#fde68a" stroke-width="1.5"/>
          <text x="66" y="114" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">甲</text>
          <path d="M88,110 Q122,110 126,64" fill="none" stroke="#4ade80" stroke-width="5" stroke-linecap="round"/>
          <text x="126" y="56" text-anchor="middle" font-size="12" font-weight="900" fill="#86efac">⬆ 向上彎</text>
          <text x="90" y="160" text-anchor="middle" font-size="10" fill="#94a3b8" text-decoration="line-through">原下方光源（已移開）</text>
          <!-- 乙盆 -->
          <rect x="192" y="88" width="44" height="44" rx="4" fill="#b45309" stroke="#fde68a" stroke-width="1.5"/>
          <text x="214" y="114" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">乙</text>
          <path d="M236,110 Q270,110 274,64" fill="none" stroke="#4ade80" stroke-width="5" stroke-linecap="round"/>
          <text x="274" y="56" text-anchor="middle" font-size="12" font-weight="900" fill="#86efac">⬆ 向上彎</text>
          <text x="242" y="160" text-anchor="middle" font-size="10" fill="#94a3b8" text-decoration="line-through">原上方光源（已移開）</text>
          <text x="170" y="220" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f766e">結論：無光刺激時，甲與乙的莖都只靠「背地性」向上生長！</text>
        `;
      } else {
        sceneSvg = `
          <!-- 竹竿 -->
          <rect x="158" y="24" width="22" height="176" rx="4" fill="#d97706" stroke="#92400e" stroke-width="2"/>
          <line x1="158" y1="76" x2="180" y2="76" stroke="#78350f" stroke-width="2.5"/>
          <line x1="158" y1="136" x2="180" y2="136" stroke="#78350f" stroke-width="2.5"/>
          <!-- 捲繞卷鬚 -->
          <path d="M84,186 C126,174 148,162 184,154 C202,148 144,136 154,122 C164,108 198,108 184,92 C170,78 144,74 156,58 C166,44 196,46 184,32"
                fill="none" stroke="#16a34a" stroke-width="5" stroke-linecap="round"/>
          <ellipse cx="118" cy="148" rx="18" ry="11" transform="rotate(-20 118 148)" fill="#4ade80" stroke="#15803d" stroke-width="1.5"/>
          <ellipse cx="214" cy="96" rx="18" ry="11" transform="rotate(20 214 96)" fill="#4ade80" stroke="#15803d" stroke-width="1.5"/>
          <text x="170" y="222" text-anchor="middle" font-size="11.5" font-weight="800" fill="#166534">葡萄／絲瓜卷鬚接觸竹竿後盤旋捲繞（向觸性）</text>
        `;
      }

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">🌱 互動現象模擬｜植物向性（慢）vs 短時間感應（快）</div>
            <div class="diagram-controls">
              <button class="sim-btn active" data-tab="tropism">⏳ 植物向性（數小時～數天）</button>
              <button class="sim-btn" data-tab="fast">⚡ 短時間感應（幾秒～幾分鐘）</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">
              <svg viewBox="0 0 340 235" aria-label="植物向性模擬圖">
                <rect width="340" height="235" rx="14" fill="#f8fafc"/>
                ${sceneSvg}
              </svg>
            </div>
            <div class="info-readout">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                ${Object.keys(TROPISMS)
                  .map(
                    (k) => `<button class="sim-btn ${state.trop === k ? "active" : ""}" data-tr="${k}">${TROPISMS[k].label}</button>`
                  )
                  .join("")}
              </div>
              <span class="section-pill" style="background:#fef3c7;color:#92400e;">${t.time}</span>
              <h4 style="margin-top:6px;">${t.title}</h4>
              <p>${t.desc}</p>
              <p style="margin-bottom:0;color:#0f766e;font-weight:700;">💡 ${t.tip}</p>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => { state.tab = b.dataset.tab; state.triggered = false; update(); })
      );
      el.querySelectorAll("[data-tr]").forEach((b) =>
        b.addEventListener("click", () => { state.trop = b.dataset.tr; update(); })
      );
    } else {
      const f = FAST_MOVES[state.fast];
      const trig = state.triggered;
      let fastSvg = "";

      if (state.fast === "mimosa") {
        fastSvg = `
          <rect width="340" height="235" rx="14" fill="#f0fdf4"/>
          <line x1="170" y1="204" x2="170" y2="112" stroke="#15803d" stroke-width="5" stroke-linecap="round"/>
          <!-- 左側羽葉 -->
          <g transform="${trig ? "rotate(-28 170 124)" : "rotate(0 170 124)"}">
            <line x1="170" y1="124" x2="72" y2="102" stroke="#16a34a" stroke-width="3.5"/>
            ${[90, 112, 134, 152]
              .map((x, i) => {
                const y = 106 + i * 4.5;
                return trig
                  ? `<ellipse cx="${x}" cy="${y - 4}" rx="4" ry="11" fill="#4ade80" stroke="#15803d" stroke-width="1"/>`
                  : `<ellipse cx="${x}" cy="${y - 12}" rx="6" ry="12" fill="#22c55e" stroke="#15803d" stroke-width="1"/>
                     <ellipse cx="${x}" cy="${y + 12}" rx="6" ry="12" fill="#22c55e" stroke="#15803d" stroke-width="1"/>`;
              })
              .join("")}
          </g>
          <!-- 右側羽葉 -->
          <g transform="${trig ? "rotate(28 170 124)" : "rotate(0 170 124)"}">
            <line x1="170" y1="124" x2="268" y2="102" stroke="#16a34a" stroke-width="3.5"/>
            ${[188, 208, 228, 250]
              .map((x, i) => {
                const y = 119 - i * 4.5;
                return trig
                  ? `<ellipse cx="${x}" cy="${y - 4}" rx="4" ry="11" fill="#4ade80" stroke="#15803d" stroke-width="1"/>`
                  : `<ellipse cx="${x}" cy="${y - 12}" rx="6" ry="12" fill="#22c55e" stroke="#15803d" stroke-width="1"/>
                     <ellipse cx="${x}" cy="${y + 12}" rx="6" ry="12" fill="#22c55e" stroke="#15803d" stroke-width="1"/>`;
              })
              .join("")}
          </g>
          <text x="170" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="${trig ? "#dc2626" : "#166534"}">${trig ? "⚡ 觸碰後：小葉閉合下垂！" : "🌿 含羞草：葉片自然平展"}</text>
          <text x="170" y="222" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">${trig ? f.closedText : f.openText}</text>
        `;
      } else if (state.fast === "oxalis") {
        fastSvg = `
          <rect width="340" height="235" rx="14" fill="${trig ? "#1e293b" : "#fefce8"}"/>
          ${trig ? `<circle cx="282" cy="46" r="18" fill="#fde68a"/><circle cx="290" cy="40" r="16" fill="#1e293b"/>` : `<circle cx="282" cy="46" r="20" fill="#fde047" stroke="#f59e0b" stroke-width="2"/>`}
          <line x1="170" y1="200" x2="170" y2="112" stroke="#16a34a" stroke-width="5" stroke-linecap="round"/>
          ${
            trig
              ? `<path d="M170,112 C148,136 144,166 158,174 C166,178 170,152 170,112 Z" fill="#22c55e" stroke="#14532d" stroke-width="2"/>
                 <path d="M170,112 C192,136 196,166 182,174 C174,178 170,152 170,112 Z" fill="#22c55e" stroke="#14532d" stroke-width="2"/>`
              : `<ellipse cx="132" cy="108" rx="34" ry="16" transform="rotate(-12 132 108)" fill="#22c55e" stroke="#15803d" stroke-width="2"/>
                 <ellipse cx="208" cy="108" rx="34" ry="16" transform="rotate(12 208 108)" fill="#22c55e" stroke="#15803d" stroke-width="2"/>
                 <ellipse cx="170" cy="82" rx="22" ry="26" fill="#4ade80" stroke="#15803d" stroke-width="2"/>`
          }
          <text x="150" y="38" text-anchor="middle" font-size="13" font-weight="900" fill="${trig ? "#fde68a" : "#854d0e"}">${trig ? "🌙 夜晚：葉片下垂閉合（睡眠運動）" : "☀️ 白天：葉片平展張開"}</text>
          <text x="170" y="222" text-anchor="middle" font-size="11.5" font-weight="800" fill="${trig ? "#cbd5e1" : "#334155"}">${trig ? f.closedText : f.openText}</text>
        `;
      } else {
        fastSvg = `
          <rect width="340" height="235" rx="14" fill="#f0fdf4"/>
          <line x1="170" y1="202" x2="170" y2="146" stroke="#15803d" stroke-width="6" stroke-linecap="round"/>
          ${
            trig
              ? `<path d="M116,120 Q170,74 224,120 Q170,156 116,120 Z" fill="#22c55e" stroke="#14532d" stroke-width="3"/>
                 <line x1="132" y1="100" x2="144" y2="116" stroke="#14532d" stroke-width="2.5"/>
                 <line x1="154" y1="90" x2="162" y2="112" stroke="#14532d" stroke-width="2.5"/>
                 <line x1="178" y1="90" x2="174" y2="112" stroke="#14532d" stroke-width="2.5"/>
                 <line x1="200" y1="100" x2="190" y2="116" stroke="#14532d" stroke-width="2.5"/>
                 <text x="170" y="64" text-anchor="middle" font-size="13.5" font-weight="900" fill="#dc2626">⚡ 啪！1 秒內瞬間閉合捕蟲！</text>`
              : `<path d="M170,146 C112,138 96,92 126,74 C150,64 166,94 170,146 Z" fill="#fb7185" stroke="#15803d" stroke-width="4"/>
                 <path d="M170,146 C228,138 244,92 214,74 C190,64 174,94 170,146 Z" fill="#fb7185" stroke="#15803d" stroke-width="4"/>
                 <circle cx="170" cy="84" r="7" fill="#334155"/><text x="170" y="66" text-anchor="middle" font-size="12" font-weight="900" fill="#334155">🪰 昆蟲靠近中…</text>`
          }
          <text x="170" y="222" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">${trig ? f.closedText : f.openText}</text>
        `;
      }

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">⚡ 互動現象模擬｜植物短時間感應（觸發・睡眠・捕蟲）</div>
            <div class="diagram-controls">
              <button class="sim-btn" data-tab="tropism">⏳ 植物向性（數小時～數天）</button>
              <button class="sim-btn active" data-tab="fast">⚡ 短時間感應（幾秒～幾分鐘）</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">
              <svg viewBox="0 0 340 235" aria-label="植物短時間感應模擬圖">${fastSvg}</svg>
            </div>
            <div class="info-readout">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                ${Object.keys(FAST_MOVES)
                  .map(
                    (k) => `<button class="sim-btn ${state.fast === k ? "active" : ""}" data-fm="${k}">${FAST_MOVES[k].label}</button>`
                  )
                  .join("")}
              </div>
              <div style="margin-bottom:10px;">
                <button class="sim-btn ${trig ? "" : "active"}" id="ch4FastToggle" style="font-weight:900;padding:9px 16px;">
                  ${trig ? f.btnOff : f.btnOn}
                </button>
              </div>
              <p>${f.desc}</p>
              <p style="margin-bottom:0;color:#0f766e;font-weight:700;">💡 ${f.tip}</p>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => { state.tab = b.dataset.tab; state.triggered = false; update(); })
      );
      el.querySelectorAll("[data-fm]").forEach((b) =>
        b.addEventListener("click", () => { state.fast = b.dataset.fm; state.triggered = false; update(); })
      );
      const tog = el.querySelector("#ch4FastToggle");
      if (tog) tog.addEventListener("click", () => { state.triggered = !state.triggered; update(); });
    }
  }
  update();
}

/* ==================== 4. 三盆水溫覺疲勞與 15 秒真實負片後像體驗 ==================== */
const AFTER_PATTERNS = {
  red: { label: "🔴 紅色愛心 → 青色", fill: "#ef4444", comp: "#06b6d4", compName: "青色（藍綠色）", shape: "heart" },
  green: { label: "🟢 綠色葉片 → 洋紅", fill: "#22c55e", comp: "#ec4899", compName: "洋紅色（品紅）", shape: "circle" },
  blue: { label: "🔵 藍色星星 → 黃色", fill: "#2563eb", comp: "#eab308", compName: "黃色", shape: "star" },
};

function renderIllusionSim(el) {
  const state = { tab: "water", step: 1, pat: "red", phase: "ready", secLeft: 15, timer: null };

  function stopTimer() {
    if (state.timer) {
      clearInterval(state.timer);
      state.timer = null;
    }
  }

  function update() {
    if (state.tab === "water") {
      stopTimer();
      const s2 = state.step === 2;
      const svg = `<svg viewBox="0 0 340 230" aria-label="三盆水溫度感覺疲勞實驗模擬">
        <rect width="340" height="230" rx="14" fill="#f8fafc"/>
        <!-- 左：冰水 -->
        <rect x="20" y="96" width="88" height="68" rx="10" fill="#bae6fd" stroke="#0284c7" stroke-width="2.5"/>
        <text x="64" y="136" text-anchor="middle" font-size="13" font-weight="900" fill="#0369a1">冰水 10°C</text>
        <!-- 中：溫水 -->
        <rect x="126" y="96" width="88" height="68" rx="10" fill="#fef9c3" stroke="#ca8a04" stroke-width="2.5"/>
        <text x="170" y="136" text-anchor="middle" font-size="13" font-weight="900" fill="#854d0e">溫水 25°C</text>
        <!-- 右：熱水 -->
        <rect x="232" y="96" width="88" height="68" rx="10" fill="#fecaca" stroke="#dc2626" stroke-width="2.5"/>
        <text x="276" y="136" text-anchor="middle" font-size="13" font-weight="900" fill="#991b1b">熱水 40°C</text>

        ${
          !s2
            ? `<!-- 步驟一：左右手分開泡 -->
               <rect x="38" y="34" width="52" height="54" rx="12" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/>
               <text x="64" y="66" text-anchor="middle" font-size="12" font-weight="900" fill="#7c2d12">左手</text>
               <rect x="250" y="34" width="52" height="54" rx="12" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/>
               <text x="276" y="66" text-anchor="middle" font-size="12" font-weight="900" fill="#7c2d12">右手</text>
               <text x="170" y="200" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">步驟 1：左手泡冰水、右手泡熱水約 1 分鐘</text>`
            : `<!-- 步驟二：兩手同時放溫水 -->
               <rect x="126" y="38" width="40" height="52" rx="10" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/>
               <text x="146" y="68" text-anchor="middle" font-size="11.5" font-weight="900" fill="#7c2d12">左手</text>
               <rect x="174" y="38" width="40" height="52" rx="10" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/>
               <text x="194" y="68" text-anchor="middle" font-size="11.5" font-weight="900" fill="#7c2d12">右手</text>
               <rect x="16" y="18" width="102" height="32" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
               <text x="67" y="39" text-anchor="middle" font-size="11.5" font-weight="900" fill="#b91c1c">左手覺得「熱」!</text>
               <rect x="222" y="18" width="102" height="32" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
               <text x="273" y="39" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1d4ed8">右手覺得「涼」!</text>
               <text x="170" y="200" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f766e">步驟 2：同一盆 25°C 溫水，兩手感覺竟完全相反！</text>`
        }
      </svg>`;

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">👁️ 實驗 4-1-2 體驗室｜感覺疲勞（三盆水）與負片後像</div>
            <div class="diagram-controls">
              <button class="sim-btn active" data-tab="water">🌡️ 三盆水溫覺實驗</button>
              <button class="sim-btn" data-tab="after">🎨 15 秒真實負片後像</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">${svg}</div>
            <div class="info-readout">
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
                <button class="sim-btn ${!s2 ? "active" : ""}" data-st="1">步驟 1：分開浸泡冰水與熱水</button>
                <button class="sim-btn ${s2 ? "active" : ""}" data-st="2">步驟 2：同時放入中間溫水！</button>
              </div>
              <h4>為什麼同一盆溫水，兩手感覺卻相反？</h4>
              <p>皮膚對溫度的感受是<strong>相對的</strong>，且受器長時間處於相同刺激下會產生<strong>感覺疲勞</strong>！左手剛適應冰水，遇 25°C 就覺得溫熱；右手剛適應熱水，遇 25°C 就覺得冰涼。</p>
              <p style="margin-bottom:0;color:#0f766e;font-weight:700;">💡 結論：人體溫度感覺並不精準可靠，精確測溫必須靠「溫度計」！</p>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => { state.tab = b.dataset.tab; state.phase = "ready"; update(); })
      );
      el.querySelectorAll("[data-st]").forEach((b) =>
        b.addEventListener("click", () => { state.step = Number(b.dataset.st); update(); })
      );
    } else {
      const p = AFTER_PATTERNS[state.pat];
      const drawShape = (fill, opacity = 1) => {
        if (p.shape === "heart") {
          return `<path d="M170,164 C112,126 104,74 138,64 C156,58 168,74 170,84 C172,74 184,58 202,64 C236,74 228,126 170,164 Z" fill="${fill}" opacity="${opacity}"/>`;
        } else if (p.shape === "star") {
          return `<polygon points="170,50 188,96 236,98 198,128 210,174 170,148 130,174 142,128 104,98 152,96" fill="${fill}" opacity="${opacity}"/>`;
        }
        return `<circle cx="170" cy="114" r="56" fill="${fill}" opacity="${opacity}"/>`;
      };

      let svgContent = "";
      if (state.phase === "blank") {
        svgContent = `
          <rect width="340" height="230" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
          <circle cx="170" cy="114" r="4" fill="#0f172a"/>
          <text x="170" y="206" text-anchor="middle" font-size="10.8" font-weight="800" fill="#0f766e">👀 繼續盯著中央黑點！你看見淡淡的「${p.compName}」了嗎？</text>
        `;
      } else if (state.phase === "preview") {
        svgContent = `
          <rect width="340" height="230" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
          ${drawShape(p.comp, 0.45)}
          <circle cx="170" cy="114" r="4" fill="#0f172a"/>
          <text x="170" y="206" text-anchor="middle" font-size="10.8" font-weight="800" fill="#0f766e">示意效果：形狀相同，顏色變成互補色「${p.compName}」！</text>
        `;
      } else {
        svgContent = `
          <rect width="340" height="230" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
          ${drawShape(p.fill, 1)}
          <circle cx="170" cy="114" r="4.5" fill="#0f172a" stroke="#fff" stroke-width="1.5"/>
          <text x="170" y="208" text-anchor="middle" font-size="12" font-weight="900" fill="#334155">
            ${state.phase === "staring" ? `⏱️ 眼睛別眨、盯緊中央黑點！倒數 ${state.secLeft} 秒…` : "點右側「開始 15 秒凝視實驗」親眼體驗負片後像！"}
          </text>
        `;
      }

      el.innerHTML = `
        <div class="diagram-panel">
          <div class="diagram-head">
            <div class="diagram-title">🎨 實驗 4-1-2 實戰｜15 秒真實負片後像（視覺暫留＋疲勞）</div>
            <div class="diagram-controls">
              <button class="sim-btn" data-tab="water">🌡️ 三盆水溫覺實驗</button>
              <button class="sim-btn active" data-tab="after">🎨 15 秒真實負片後像</button>
            </div>
          </div>
          <div class="diagram-body">
            <div class="svg-stage">
              <svg viewBox="0 0 340 230" aria-label="負片後像互補色互動體驗">${svgContent}</svg>
            </div>
            <div class="info-readout">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
                ${Object.keys(AFTER_PATTERNS)
                  .map(
                    (k) => `<button class="sim-btn ${state.pat === k ? "active" : ""}" data-pat="${k}">${AFTER_PATTERNS[k].label}</button>`
                  )
                  .join("")}
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
                <button class="sim-btn active" id="ch4StartStare">⏱️ 開始 15 秒凝視實驗</button>
                <button class="sim-btn" id="ch4PreviewComp">👁️ 直接看互補色示意</button>
              </div>
              <h4>正片後像 vs 負片後像</h4>
              <p><strong>正片後像</strong>（如仙女棒軌跡、電影動畫）：僅「視覺暫留」，形狀與顏色都與原物相同。<br/>
                 <strong>負片後像</strong>（本實驗）：同時有「視覺暫留＋視覺疲勞」，形狀相同但顏色變<strong>互補色</strong>（紅↔青、綠↔洋紅、藍↔黃）！</p>
            </div>
          </div>
        </div>
      `;

      el.querySelectorAll("[data-tab]").forEach((b) =>
        b.addEventListener("click", () => { stopTimer(); state.tab = b.dataset.tab; update(); })
      );
      el.querySelectorAll("[data-pat]").forEach((b) =>
        b.addEventListener("click", () => { stopTimer(); state.pat = b.dataset.pat; state.phase = "ready"; update(); })
      );
      const stBtn = el.querySelector("#ch4StartStare");
      if (stBtn) {
        stBtn.addEventListener("click", () => {
          stopTimer();
          state.phase = "staring";
          state.secLeft = 15;
          update();
          state.timer = setInterval(() => {
            state.secLeft -= 1;
            if (state.secLeft <= 0) {
              stopTimer();
              state.phase = "blank";
            }
            update();
          }, 1000);
        });
      }
      const pvBtn = el.querySelector("#ch4PreviewComp");
      if (pvBtn) {
        pvBtn.addEventListener("click", () => {
          stopTimer();
          state.phase = state.phase === "preview" ? "ready" : "preview";
          update();
        });
      }
    }
  }
  update();
}

/* ==================== 5. 第 4 章歷屆會考題原創向量 SVG 配圖（6 張） ==================== */
export function getCh4ExamSvg(type) {
  switch (type) {
    case "examCh4_114":
      return `<svg viewBox="0 0 430 175" aria-label="114會考小明與阿華神經傳導比較表">
        <rect width="430" height="175" rx="12" fill="#f8fafc"/>
        <rect x="16" y="14" width="398" height="32" rx="6" fill="#0f766e"/>
        <text x="86" y="35" text-anchor="middle" font-size="12.5" font-weight="900" fill="#fff">比較項目</text>
        <text x="218" y="35" text-anchor="middle" font-size="12.5" font-weight="900" fill="#fff">小明（原地尖叫）</text>
        <text x="350" y="35" text-anchor="middle" font-size="12.5" font-weight="900" fill="#fff">阿華（追著跑）</text>
        <rect x="16" y="48" width="398" height="28" fill="#fff" stroke="#e2e8f0"/>
        <text x="86" y="67" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">受器</text>
        <text x="218" y="67" text-anchor="middle" font-size="12" fill="#0f172a">嘴巴</text>
        <text x="350" y="67" text-anchor="middle" font-size="12" fill="#0f172a">腳</text>
        <rect x="16" y="76" width="398" height="28" fill="#f1f5f9" stroke="#e2e8f0"/>
        <text x="86" y="95" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">動器</text>
        <text x="218" y="95" text-anchor="middle" font-size="12" fill="#0f172a">僅腺體</text>
        <text x="350" y="95" text-anchor="middle" font-size="12" fill="#0f172a">僅肌肉</text>
        <rect x="16" y="104" width="398" height="28" fill="#fff" stroke="#e2e8f0"/>
        <text x="86" y="123" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">控制的中樞</text>
        <text x="218" y="123" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">大腦</text>
        <text x="350" y="123" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">大腦</text>
        <rect x="16" y="132" width="398" height="28" fill="#f1f5f9" stroke="#e2e8f0"/>
        <text x="86" y="151" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">傳導的神經</text>
        <text x="218" y="151" text-anchor="middle" font-size="12" fill="#0f172a">僅感覺神經</text>
        <text x="350" y="151" text-anchor="middle" font-size="12" fill="#0f172a">僅運動神經</text>
      </svg>`;

    case "examCh4_110":
      return `<svg viewBox="0 0 420 112" aria-label="110會考阿煌重複完成5次相同動作時間紀錄表">
        <rect width="420" height="112" rx="12" fill="#f8fafc"/>
        <rect x="16" y="16" width="388" height="36" rx="6" fill="#0284c7"/>
        <text x="64" y="39" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">次數</text>
        <text x="132" y="39" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">第 1 次</text>
        <text x="196" y="39" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">第 2 次</text>
        <text x="260" y="39" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">第 3 次</text>
        <text x="324" y="39" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">第 4 次</text>
        <text x="380" y="39" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">第 5 次</text>
        <rect x="16" y="54" width="388" height="40" fill="#fff" stroke="#cbd5e1"/>
        <text x="64" y="79" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">時間(秒)</text>
        <text x="132" y="79" text-anchor="middle" font-size="14" font-weight="900" fill="#0f172a">59</text>
        <text x="196" y="79" text-anchor="middle" font-size="14" font-weight="900" fill="#0f172a">48</text>
        <text x="260" y="79" text-anchor="middle" font-size="14" font-weight="900" fill="#0f172a">30</text>
        <text x="324" y="79" text-anchor="middle" font-size="14" font-weight="900" fill="#0f172a">35</text>
        <text x="380" y="79" text-anchor="middle" font-size="14" font-weight="900" fill="#0f766e">25</text>
      </svg>`;

    case "examCh4_109":
      return `<svg viewBox="0 0 380 175" aria-label="109會考小芳閉眼雙腳站立轉單腳樹式站立示意圖">
        <rect width="380" height="175" rx="12" fill="#f8fafc"/>
        <!-- 甲動作：雙腳直立 -->
        <circle cx="96" cy="40" r="14" fill="#fed7aa" stroke="#334155" stroke-width="2"/>
        <path d="M90,39 L94,39 M98,39 L102,39" stroke="#334155" stroke-width="1.8"/>
        <line x1="96" y1="54" x2="96" y2="104" stroke="#0f766e" stroke-width="4" stroke-linecap="round"/>
        <line x1="96" y1="68" x2="72" y2="92" stroke="#0f766e" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="96" y1="68" x2="120" y2="92" stroke="#0f766e" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="96" y1="104" x2="84" y2="146" stroke="#334155" stroke-width="4" stroke-linecap="round"/>
        <line x1="96" y1="104" x2="108" y2="146" stroke="#334155" stroke-width="4" stroke-linecap="round"/>
        <text x="96" y="166" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0f172a">甲動作（閉眼雙腳站立）</text>

        <text x="190" y="96" text-anchor="middle" font-size="24" font-weight="900" fill="#d97706">➡</text>

        <!-- 乙動作：單腳樹式 -->
        <circle cx="284" cy="40" r="14" fill="#fed7aa" stroke="#334155" stroke-width="2"/>
        <path d="M278,39 L282,39 M286,39 L290,39" stroke="#334155" stroke-width="1.8"/>
        <line x1="284" y1="54" x2="284" y2="104" stroke="#0f766e" stroke-width="4" stroke-linecap="round"/>
        <line x1="284" y1="68" x2="248" y2="66" stroke="#0f766e" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="284" y1="68" x2="320" y2="66" stroke="#0f766e" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="284" y1="104" x2="284" y2="146" stroke="#334155" stroke-width="4" stroke-linecap="round"/>
        <path d="M284,104 L308,118 L286,128" fill="none" stroke="#334155" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="284" y="166" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0f766e">乙動作（閉眼單腳平衡）</text>
      </svg>`;

    case "examCh4_109plant":
      return `<svg viewBox="0 0 460 175" aria-label="109會考補考四組植物感應觀察紀錄表">
        <rect width="460" height="175" rx="12" fill="#f8fafc"/>
        <rect x="12" y="14" width="436" height="30" rx="6" fill="#15803d"/>
        <text x="52" y="34" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff">組別</text>
        <text x="116" y="34" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff">植物</text>
        <text x="196" y="34" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff">設定主題</text>
        <text x="344" y="34" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fff">觀察紀錄</text>

        <rect x="12" y="46" width="436" height="29" fill="#fff" stroke="#e2e8f0"/>
        <text x="52" y="65" text-anchor="middle" font-size="11.5" font-weight="800">第一組</text>
        <text x="116" y="65" text-anchor="middle" font-size="11.5">綠豆</text>
        <text x="196" y="65" text-anchor="middle" font-size="11.5">向地性</text>
        <text x="344" y="65" text-anchor="middle" font-size="11.5">2 天內根往下彎曲生長</text>

        <rect x="12" y="75" width="436" height="29" fill="#f1f5f9" stroke="#e2e8f0"/>
        <text x="52" y="94" text-anchor="middle" font-size="11.5" font-weight="800">第二組</text>
        <text x="116" y="94" text-anchor="middle" font-size="11.5">豌豆</text>
        <text x="196" y="94" text-anchor="middle" font-size="11.5">向光性</text>
        <text x="344" y="94" text-anchor="middle" font-size="11.5">1 分鐘內莖朝光源彎曲</text>

        <rect x="12" y="104" width="436" height="29" fill="#fff" stroke="#e2e8f0"/>
        <text x="52" y="123" text-anchor="middle" font-size="11.5" font-weight="800">第三組</text>
        <text x="116" y="123" text-anchor="middle" font-size="11.5">含羞草</text>
        <text x="196" y="123" text-anchor="middle" font-size="11.5">觸發運動</text>
        <text x="344" y="123" text-anchor="middle" font-size="11.5">1 分鐘內小葉迅速閉合</text>

        <rect x="12" y="133" width="436" height="29" fill="#f1f5f9" stroke="#e2e8f0"/>
        <text x="52" y="152" text-anchor="middle" font-size="11.5" font-weight="800">第四組</text>
        <text x="116" y="152" text-anchor="middle" font-size="11.5">捕蠅草</text>
        <text x="196" y="152" text-anchor="middle" font-size="11.5">捕蟲運動</text>
        <text x="344" y="152" text-anchor="middle" font-size="11.5">1 分鐘內捕蟲葉迅速閉合</text>
      </svg>`;

    case "examCh4_107":
      return `<svg viewBox="0 0 430 185" aria-label="107會考暗室橫放盆栽移開光源後莖生長方向示意圖">
        <rect width="430" height="185" rx="12" fill="#f8fafc"/>
        <!-- 左側：暗室盆栽甲、乙 -->
        <rect x="16" y="16" width="248" height="154" rx="10" fill="#1e293b"/>
        <text x="140" y="34" text-anchor="middle" font-size="11" font-weight="800" fill="#e2e8f0">暗室中橫放盆栽（原照光後移開光源）</text>
        <!-- 甲（原光源在下） -->
        <rect x="34" y="64" width="38" height="38" rx="4" fill="#b45309"/>
        <text x="53" y="88" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">甲</text>
        <line x1="72" y1="83" x2="114" y2="83" stroke="#4ade80" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="98" cy="126" r="10" fill="#fde047" stroke="#f59e0b" stroke-width="1.5"/>
        <text x="98" y="152" text-anchor="middle" font-size="10" fill="#fde68a">原下方光源</text>
        <!-- 乙（原光源在上） -->
        <rect x="150" y="96" width="38" height="38" rx="4" fill="#b45309"/>
        <text x="169" y="120" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">乙</text>
        <line x1="188" y1="115" x2="230" y2="115" stroke="#4ade80" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="216" cy="64" r="10" fill="#fde047" stroke="#f59e0b" stroke-width="1.5"/>
        <text x="216" y="50" text-anchor="middle" font-size="10" fill="#fde68a">原上方光源</text>

        <!-- 右側：方向代號 ① ② ③ -->
        <rect x="280" y="16" width="134" height="154" rx="10" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="347" y="38" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0f172a">移開光源後</text>
        <text x="347" y="54" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">莖的生長方向代號</text>
        <path d="M306,112 Q334,112 340,76" fill="none" stroke="#16a34a" stroke-width="4" stroke-linecap="round"/>
        <text x="364" y="82" font-size="12.5" font-weight="900" fill="#15803d">① 向上</text>
        <line x1="306" y1="112" x2="352" y2="112" stroke="#64748b" stroke-width="3.5" stroke-dasharray="4 3"/>
        <text x="364" y="116" font-size="12.5" font-weight="900" fill="#475569">② 水平</text>
        <path d="M306,112 Q334,112 340,148" fill="none" stroke="#d97706" stroke-width="4" stroke-linecap="round"/>
        <text x="364" y="152" font-size="12.5" font-weight="900" fill="#b45309">③ 向下</text>
      </svg>`;

    case "examCh4_105":
      return `<svg viewBox="0 0 360 185" aria-label="105會考黑暗箱子中幼苗彎向丁面示意圖">
        <rect width="360" height="185" rx="12" fill="#f8fafc"/>
        <!-- 黑暗箱子四面 -->
        <rect x="92" y="34" width="176" height="116" fill="#1e293b" stroke="#475569" stroke-width="3"/>
        <text x="180" y="25" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0f172a">甲面</text>
        <text x="180" y="170" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0f172a">丙面（固定點）</text>
        <text x="70" y="97" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0f172a">乙面</text>
        <text x="290" y="97" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0f172a">丁面</text>
        <!-- 丙面溼棉花與鐵絲固定 -->
        <rect x="150" y="132" width="60" height="16" rx="6" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>
        <text x="180" y="144" text-anchor="middle" font-size="9.5" font-weight="800" fill="#334155">溼棉花</text>
        <!-- 幼苗：從丙面直上後向右彎向丁面 -->
        <path d="M180,132 L180,96 Q182,78 232,78" fill="none" stroke="#4ade80" stroke-width="5.5" stroke-linecap="round"/>
        <ellipse cx="236" cy="72" rx="11" ry="6" transform="rotate(-15 236 72)" fill="#22c55e"/>
        <ellipse cx="236" cy="84" rx="11" ry="6" transform="rotate(15 236 84)" fill="#22c55e"/>
        <text x="206" y="60" text-anchor="middle" font-size="11" font-weight="800" fill="#fde047">莖彎向丁面 ➡</text>
      </svg>`;

    default:
      return "";
  }
}
