import { enhanceReader } from "./reader.js";
import { CURRICULUM } from "../data/curriculum.js";
import { SCIENCE_CH0 } from "../data/science-ch0.js";
import { SCIENCE_CH1 } from "../data/science-ch1.js";
import { SCIENCE_CROSS } from "../data/science-cross.js";
import { SCIENCE_CH2 } from "../data/science-ch2.js";
import { SCIENCE_CH3 } from "../data/science-ch3.js";
import { SCIENCE_CH4 } from "../data/science-ch4.js";
import { SCIENCE_CH5 } from "../data/science-ch5.js";
import { mountSimulator } from "./diagrams.js";
import { renderMindmapView } from "./mindmap.js";
import { renderAudioView, renderVideoView } from "./media.js";
import { renderFlashcardsView, renderQuizView, renderExamView } from "./study.js";
import { renderReviewView } from "./exam-review.js";

// 已上線單元：id 對應 curriculum.js；新增單元時在這裡登記資料檔即可
const CHAPTERS = {
  [SCIENCE_CH0.id]: SCIENCE_CH0,
  [SCIENCE_CH1.id]: SCIENCE_CH1,
  [SCIENCE_CROSS.id]: SCIENCE_CROSS,
  [SCIENCE_CH2.id]: SCIENCE_CH2,
  [SCIENCE_CH3.id]: SCIENCE_CH3,
  [SCIENCE_CH4.id]: SCIENCE_CH4,
  [SCIENCE_CH5.id]: SCIENCE_CH5,
};
const LAST_CHAPTER_KEY = "kangxuan_last_chapter_v1";

let chapter = CHAPTERS[pickInitialChapter()];
let progress = loadProgress();
let currentMode = "notes";
let activeSectionFilter = "all";
let speakRate = 1.0;

// 網址 #單元id 優先，其次是上次看的單元，都沒有就從第 1 章開始
function pickInitialChapter() {
  const fromHash = decodeURIComponent(location.hash.replace("#", ""));
  if (CHAPTERS[fromHash]) return fromHash;
  try {
    const last = localStorage.getItem(LAST_CHAPTER_KEY);
    if (CHAPTERS[last]) return last;
  } catch {}
  return SCIENCE_CH1.id;
}

// 第 1 章沿用舊的儲存鍵名，學生原本的熟練紀錄不會不見
function storageKey() {
  return chapter.storageKey || `kangxuan_${chapter.id}_progress_v1`;
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(storageKey());
    if (raw) return JSON.parse(raw);
  } catch {}
  return { mastered: [], quizBest: null, examBest: null };
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey(), JSON.stringify(progress));
  } catch {}
  updateHeroStats();
}

// 頁首標題、導言、分頁小字跟著單元換
function applyChapterChrome() {
  document.title = `國中自然 1 上・多元互動學習平台｜${chapter.code} ${chapter.title}`;
  document.getElementById("chapterTitle").textContent = `${chapter.code}｜${chapter.title}`;
  document.getElementById("chapterLead").textContent = chapter.lead;
  const examSmall = document.querySelector('.mode-tab[data-mode="exam"] small');
  if (examSmall) examSmall.textContent = chapter.examTabNote || `${chapter.exams.length} 題歷屆真題`;
  const mmSmall = document.querySelector('.mode-tab[data-mode="mindmap"] small');
  if (mmSmall) mmSmall.textContent = `全${chapter.unitWord || "章"}知識架構`;
}

function loadChapter(id) {
  if (!CHAPTERS[id]) return;
  stopSpeech();
  chapter = CHAPTERS[id];
  progress = loadProgress();
  activeSectionFilter = "all";
  try {
    localStorage.setItem(LAST_CHAPTER_KEY, id);
  } catch {}
  if (location.hash.replace("#", "") !== id) history.replaceState(null, "", `#${id}`);
  applyChapterChrome();
  updateHeroStats();
  switchMode("notes");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateHeroStats() {
  const m = document.getElementById("statMastered");
  const q = document.getElementById("statQuizBest");
  const e = document.getElementById("statExamBest");
  if (m) m.textContent = `${progress.mastered.length} / ${chapter.flashcards.length}`;
  if (q) q.textContent = progress.quizBest === null ? "尚未測驗" : `${progress.quizBest} 分`;
  if (e) e.textContent = progress.examBest === null ? "尚未挑戰" : `${progress.examBest}%`;
}

/* ==================== 閱讀友善朗讀功能（支援逐段點讀與慢速 0.75x） ==================== */
function stopSpeech() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  document.querySelectorAll(".para-speak-btn.speaking").forEach((b) => {
    b.classList.remove("speaking");
    b.textContent = "🔊 唸這段";
  });
  const topBtn = document.getElementById("btnSpeak");
  if (topBtn) {
    topBtn.classList.remove("active");
    topBtn.textContent = "🔊 朗讀";
  }
}

function speakText(text, triggerBtn = null) {
  if (!("speechSynthesis" in window)) {
    alert("此瀏覽器不支援語音朗讀功能，請切換至「語音摘要」分頁聆聽！");
    return;
  }
  const wasSpeaking = triggerBtn && triggerBtn.classList.contains("speaking");
  stopSpeech();
  if (wasSpeaking) return;

  const clean = text.replace(/\s+/g, " ").trim().slice(0, 1800);
  const utter = new SpeechSynthesisUtterance(clean);
  utter.lang = "zh-TW";
  utter.rate = speakRate;
  utter.onend = () => stopSpeech();
  utter.onerror = () => stopSpeech();

  if (triggerBtn) {
    triggerBtn.classList.add("speaking");
    triggerBtn.textContent = "⏹ 停止唸讀";
  }
  window.speechSynthesis.speak(utter);
}

/* ==================== 脈絡重點視圖（含原創插畫、互動模擬器、實驗與科普） ==================== */
function renderNotesView(container) {
  const list =
    activeSectionFilter === "all"
      ? chapter.sections
      : chapter.sections.filter((s) => s.id === activeSectionFilter);

  container.innerHTML = `
    <div class="subnav" aria-label="章節小節快速篩選">
      <button class="subnav-btn ${activeSectionFilter === "all" ? "active" : ""}" data-sf="all">📚 ${chapter.allSectionsLabel || `顯示全章（${chapter.sections.length} 節）`}</button>
      ${chapter.sections
        .map((s) => `<button class="subnav-btn ${activeSectionFilter === s.id ? "active" : ""}" data-sf="${s.id}">${s.code} ${s.title}</button>`)
        .join("")}
    </div>

    ${list
      .map(
        (s) => `
      <article class="card" id="${s.id}">
        <div class="card-header">
          <div>
            <span class="section-pill">${s.code} 脈絡核心重點</span>
            <h2>${s.code}｜${s.title}</h2>
            <p class="muted" style="margin:6px 0 0;">💭 ${s.question}</p>
          </div>
          <button class="para-speak-btn" data-speak-sec="${s.id}" title="朗讀本節所有重點">🔊 唸這段</button>
        </div>

        ${
          s.illustration
            ? `<figure class="illus-figure">
                <img src="${s.illustration.src}" alt="${s.illustration.alt}" loading="lazy" />
                <figcaption class="illus-caption">
                  <span>${s.illustration.caption}</span>
                  <span class="section-pill" style="margin:0;">${s.illustration.badge}</span>
                </figcaption>
              </figure>`
            : ""
        }

        <div class="outline-grid">
          ${s.blocks
            .map(
              (b) => `
            <div class="concept-box ${b.kind}">
              <h4>${b.title}</h4>
              <ul>
                ${b.points.map((pt) => `<li>${pt}</li>`).join("")}
              </ul>
            </div>
          `
            )
            .join("")}
        </div>

        ${
          s.table
            ? `<h3>📊 ${s.table.title}</h3>
               <div class="table-wrap">
                 <table class="compare">
                   <thead><tr>${s.table.headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
                   <tbody>
                     ${s.table.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}
                   </tbody>
                 </table>
               </div>`
            : ""
        }

        ${s.simulator ? `<div data-sim-slot="${s.simulator}"></div>` : ""}

        ${
          s.experiment
            ? `<div class="concept-box" style="margin-top:16px;border-left-color:#7c3aed;background:#f5f3ff;">
                <h4>🧪 ${s.experiment.code}｜${s.experiment.title}</h4>
                <ul>
                  ${s.experiment.steps.map((st) => `<li>${st}</li>`).join("")}
                </ul>
              </div>`
            : ""
        }

        ${
          s.scienceReading
            ? `<h3>🔭 放眼看自然・科普閱讀與生活素養</h3>
               <div class="outline-grid">
                 ${s.scienceReading
                   .map(
                     (r) => `
                   <div class="concept-box phenomenon">
                     <span class="section-pill">${r.tag}</span>
                     <h4 style="margin-top:4px;">${r.title}</h4>
                     <p style="margin:0;font-size:0.93rem;">${r.content}</p>
                   </div>
                 `
                   )
                   .join("")}
               </div>`
            : ""
        }

        <div class="callout callout-trap">
          <div class="callout-ico">⚠️</div>
          <div><strong>段考／會考必避陷阱：</strong>${s.trap}</div>
        </div>
      </article>
    `
      )
      .join("")}
  `;

  // 掛載各節互動模擬器
  container.querySelectorAll("[data-sim-slot]").forEach((slot) => {
    mountSimulator(slot, slot.dataset.simSlot);
  });

  // 篩選按鈕
  enhanceReader(container);

  container.querySelectorAll("[data-sf]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeSectionFilter = btn.dataset.sf;
      renderNotesView(container);
    });
  });

  // 逐段點讀按鈕
  container.querySelectorAll("[data-speak-sec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const art = container.querySelector(`#${btn.dataset.speakSec}`);
      if (art) speakText(art.innerText, btn);
    });
  });

  // 背誦遮罩點擊揭曉
  container.querySelectorAll(".kw").forEach((kw) => {
    kw.addEventListener("click", () => {
      if (document.body.classList.contains("cloze-on")) {
        kw.classList.toggle("revealed");
      }
    });
  });
}

/* ==================== 模式切換引擎 ==================== */
function switchMode(mode, jumpSecId = null) {
  stopSpeech();
  currentMode = mode;
  document.querySelectorAll(".mode-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.mode === mode);
  });

  const ws = document.getElementById("workspace");
  if (mode === "notes") {
    if (jumpSecId) activeSectionFilter = jumpSecId;
    renderNotesView(ws);
    if (jumpSecId) {
      setTimeout(() => {
        const target = document.getElementById(jumpSecId);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  } else if (mode === "mindmap") {
    renderMindmapView(ws, chapter, (secId) => switchMode("notes", secId));
  } else if (mode === "audio") {
    renderAudioView(ws, chapter, (secId) => switchMode("notes", secId));
  } else if (mode === "video") {
    renderVideoView(ws, chapter);
  } else if (mode === "flashcards") {
    renderFlashcardsView(ws, chapter, progress, saveProgress);
  } else if (mode === "quiz") {
    renderQuizView(ws, chapter, progress, saveProgress);
  } else if (mode === "exam") {
    renderExamView(ws, chapter, progress, saveProgress);
  } else if (mode === "review") {
    renderReviewView(ws, CURRICULUM, CHAPTERS, { currentChapter: chapter, speakText, stopSpeech });
  }
}

/* ==================== 全冊章節彈窗與工具列初始化 ==================== */
function renderCourseGrid() {
  const modal = document.getElementById("courseModal");
  const grid = document.getElementById("courseGrid");
  grid.innerHTML = CURRICULUM.map((c) => {
    const ready = c.status === "ready" && CHAPTERS[c.id];
    const isCurrent = c.id === chapter.id;
    return `
    <div class="course-item ${ready ? "ready" : ""}" data-cid="${c.id}" ${ready ? 'role="button" tabindex="0"' : ""}
      style="${isCurrent ? "border-color:var(--primary);box-shadow:0 0 0 2px var(--primary) inset;" : ""}">
      <span class="section-pill" style="${ready ? "" : "background:#e2e8f0;color:#475569;"}">
        ${c.code}｜${isCurrent ? "📍 目前單元" : ready ? "✅ 已上線" : "⏳ 預備建置"}
      </span>
      <h4>${c.title}</h4>
      <p class="muted" style="margin:0;font-size:0.86rem;">${c.summary}</p>
    </div>
  `;
  }).join("");

  grid.querySelectorAll(".course-item.ready").forEach((el) => {
    const go = () => {
      modal.classList.add("hidden");
      if (el.dataset.cid === chapter.id) switchMode("notes");
      else loadChapter(el.dataset.cid);
    };
    el.addEventListener("click", go);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go();
      }
    });
  });
}

function initCourseModal() {
  const modal = document.getElementById("courseModal");
  document.getElementById("btnCourseMap").addEventListener("click", () => {
    renderCourseGrid();
    modal.classList.remove("hidden");
  });
  document.getElementById("btnCloseCourseModal").addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
}

function initA11yToolbar() {
  const sizes = ["font-sm", "font-md", "font-lg"];
  let sizeIdx = 1;
  const applySize = () => {
    document.body.classList.remove(...sizes);
    document.body.classList.add(sizes[sizeIdx]);
  };

  document.getElementById("btnFontDec").addEventListener("click", () => {
    sizeIdx = Math.max(0, sizeIdx - 1);
    applySize();
  });
  document.getElementById("btnFontReset").addEventListener("click", () => {
    sizeIdx = 1;
    applySize();
  });
  document.getElementById("btnFontInc").addEventListener("click", () => {
    sizeIdx = Math.min(2, sizeIdx + 1);
    applySize();
  });

  const warmBtn = document.getElementById("btnWarmMode");
  warmBtn.addEventListener("click", () => {
    const on = document.body.classList.toggle("warm-mode");
    warmBtn.classList.toggle("active", on);
  });

  const relaxBtn = document.getElementById("btnRelaxSpace");
  relaxBtn.addEventListener("click", () => {
    const on = document.body.classList.toggle("relax-space");
    relaxBtn.classList.toggle("active", on);
  });

  const clozeBtn = document.getElementById("btnCloze");
  clozeBtn.addEventListener("click", () => {
    const on = document.body.classList.toggle("cloze-on");
    clozeBtn.classList.toggle("active", on);
    if (!on) document.querySelectorAll(".kw.revealed").forEach((k) => k.classList.remove("revealed"));
  });

  const rateBtn = document.getElementById("btnSpeakRate");
  rateBtn.addEventListener("click", () => {
    speakRate = speakRate === 1.0 ? 0.75 : 1.0;
    rateBtn.textContent = speakRate === 1.0 ? "🐢 1.0x" : "🐢 0.75x";
    rateBtn.classList.toggle("active", speakRate === 0.75);
  });

  const speakBtn = document.getElementById("btnSpeak");
  speakBtn.addEventListener("click", () => {
    if (speakBtn.classList.contains("active")) {
      stopSpeech();
      return;
    }
    const ws = document.getElementById("workspace");
    speakText(ws.innerText);
    speakBtn.classList.add("active");
    speakBtn.textContent = "⏹ 停止";
  });
}

function init() {
  applyChapterChrome();
  updateHeroStats();
  initCourseModal();
  window.addEventListener("hashchange", () => {
    const id = decodeURIComponent(location.hash.replace("#", ""));
    if (CHAPTERS[id] && id !== chapter.id) loadChapter(id);
  });
  initA11yToolbar();

  document.querySelectorAll(".mode-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchMode(tab.dataset.mode));
  });
  document.getElementById("btnHome").addEventListener("click", () => {
    activeSectionFilter = "all";
    switchMode("notes");
  });

  switchMode("notes");
}

init();
