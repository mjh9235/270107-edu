/* ==========================================================================
   2차시(구글 비즈 활용 교육용 영상 제작) 전용 인터랙션 스크립트
   - 1차시에서 저장한 내 깃허브 정보(vibe-natural-profile)를 자동으로 이어받아
     STEP 5 안티그래비티 자동 시연 녹화 프롬프트와 STEP 7 엔딩 주소에 반영합니다.
   - 단계 이동, 진행률, 안전 서약 체크, 용어 사전, 프롬프트 복사, 테마 전환을 담당합니다.
   ========================================================================== */

// 1. 로컬 저장소 키 (테마와 1차시 프로필은 1차시와 공유하고, 2차시 진행 상태는 별도 저장)
const STORAGE_KEYS = {
  theme: "vibe-guide-theme",
  profile: "vibe-natural-profile", // 1차시에서 입력한 아이디·저장소 자동 연동
  viewMode: "vibe-s2-view-mode",
  currentStep: "vibe-s2-current-step",
  checks: "vibe-s2-checks",
  safetyChecks: "vibe-s2-safety-checks"
};

// 2. 단계 순서 및 상단 진행바 표시 제목 (STEP 1 ~ STEP 7 + FAQ)
const STEP_ORDER = ["1", "2", "3", "4", "5", "6", "7", "faq"];
const PROGRESS_STEPS = ["1", "2", "3", "4", "5", "6", "7"];

const STEP_TITLES = {
  "1": "STEP 1 · 구글 비즈 3분 이해 & 시작하기",
  "2": "STEP 2 · 저작권 · 초상권 필수 안전 수칙",
  "3": "STEP 3 · 구글 비즈 기본 기능 체험 (첫 30초 영상)",
  "4": "STEP 4 · 샘플 슬라이드 · PDF로 교육용 영상 제작",
  "5": "STEP 5 · 안티그래비티로 1차시 웹앱 자동 시연 녹화",
  "6": "STEP 6 · 자동 녹화 영상을 구글 비즈에서 편집 · 더빙",
  "7": "STEP 7 · 마무리 편집, MP4 저장 & 수업 공유",
  faq: "FAQ · 자주 묻는 질문 & 현장 긴급 대처 가이드"
};

// 3. 기본 예시 프로필 (1차시 입력값이 없을 때 안전하게 표시)
const DEFAULT_PROFILE = {
  username: "teacher-kim",
  repo: "my-class-web"
};

// 4. STEP 1 클릭형 용어 사전 데이터
const GLOSSARY_TERMS = {
  storyboard: {
    title: "스토리보드",
    en: "Storyboard",
    desc: "영상을 슬라이드처럼 ‘장면 단위’로 나누어 배치한 설계도입니다. 장면 순서를 드래그해서 쉽게 바꿀 수 있어요."
  },
  timeline: {
    title: "타임라인",
    en: "Timeline",
    desc: "화면 아래쪽에서 각 장면이 몇 초 동안 나오는지, 목소리와 배경음악이 언제 시작되는지 한눈에 조절하는 공간입니다."
  },
  voiceover: {
    title: "보이스오버",
    en: "Voiceover",
    desc: "화면 위에 입히는 설명 목소리(내레이션)입니다. 인공지능 음성으로 자동 생성하거나 선생님 목소리로 직접 녹음할 수 있어요."
  },
  teleprompter: {
    title: "텔레프롬프터",
    en: "Teleprompter",
    desc: "녹음할 때 화면 위에 대본이 천천히 올라오도록 띄워 주는 기능입니다. 대본을 외우지 않아도 자연스럽게 읽을 수 있어요."
  },
  stock: {
    title: "스톡 미디어",
    en: "Stock Media",
    desc: "구글 비즈 안에 기본으로 들어 있는 저작권 안전한 무료 영상·사진·아이콘·배경음악 모음입니다."
  }
};

// 5. 앱 상태
const state = {
  viewMode: "step",
  currentStep: "1"
};

// 6. 주요 DOM 요소 참조
const el = {
  settingsDrawer: document.getElementById("settingsDrawer"),
  settingsBackdrop: document.getElementById("settingsBackdrop"),
  openSettingsBtn: document.getElementById("openSettingsBtn"),
  step5OpenSettingsBtn: document.getElementById("step5OpenSettingsBtn"),
  closeSettingsBtn: document.getElementById("closeSettingsBtn"),

  themeToggle: document.getElementById("themeToggle"),
  themeIcon: document.getElementById("themeIcon"),
  themeLabel: document.getElementById("themeLabel"),
  resetProgressBtn: document.getElementById("resetProgressBtn"),

  inputUsername: document.getElementById("inputUsername"),
  inputRepo: document.getElementById("inputRepo"),
  previewUrl: document.getElementById("previewUrl"),
  step5SiteUrl: document.getElementById("step5SiteUrl"),
  step7SiteUrl: document.getElementById("step7SiteUrl"),
  promptStep5Record: document.getElementById("prompt-step5-record"),

  currentStepCaption: document.getElementById("currentStepCaption"),
  progressPercent: document.getElementById("progressPercent"),
  completedCount: document.getElementById("completedCount"),
  totalCount: document.getElementById("totalCount"),
  progressBar: document.getElementById("progressBar"),
  progressFill: document.getElementById("progressFill"),
  stepPager: document.getElementById("stepPager"),
  prevStepBtn: document.getElementById("prevStepBtn"),
  nextStepBtn: document.getElementById("nextStepBtn"),
  stepPagerIndicator: document.getElementById("stepPagerIndicator"),
  celebrationBox: document.getElementById("celebrationBox"),

  safetyBadgeStatus: document.getElementById("safetyBadgeStatus"),
  safetyTabBadge: document.getElementById("safetyTabBadge"),

  glossaryTermTitle: document.getElementById("glossaryTermTitle"),
  glossaryTermEn: document.getElementById("glossaryTermEn"),
  glossaryTermDesc: document.getElementById("glossaryTermDesc"),

  toast: document.getElementById("toast")
};

// 7. 안전한 로컬 저장소 읽기/쓰기 도우미
function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {}
}

// 8. 토스트 알림 표시
let toastTimer = null;
function showToast(message) {
  if (!el.toast) return;
  el.toast.textContent = message;
  el.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.classList.remove("show");
  }, 2200);
}

// 9. 안전한 프로필 값 반환 (특수문자 정리로 주소 깨짐 방지)
function sanitizeSlug(value, fallback) {
  const cleaned = String(value || "").trim().replace(/[^a-zA-Z0-9._-]/g, "");
  return cleaned || fallback;
}

function getProfile() {
  return {
    username: sanitizeSlug(el.inputUsername?.value, DEFAULT_PROFILE.username),
    repo: sanitizeSlug(el.inputRepo?.value, DEFAULT_PROFILE.repo)
  };
}

// 10. 테마 적용 (라이트 / 다크 모드)
function applyTheme(theme) {
  const safe = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", safe);
  if (el.themeIcon) el.themeIcon.textContent = safe === "dark" ? "☀️" : "🌙";
  if (el.themeLabel) {
    el.themeLabel.textContent = safe === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환";
  }
  writeStorage(STORAGE_KEYS.theme, safe);
}

// 11. 설정 드로어 열기 / 닫기
function openSettingsDrawer() {
  el.settingsDrawer?.classList.remove("hidden");
  el.settingsBackdrop?.classList.remove("hidden");
  document.body.classList.add("modal-open");
}

function closeSettingsDrawer() {
  el.settingsDrawer?.classList.add("hidden");
  el.settingsBackdrop?.classList.add("hidden");
  document.body.classList.remove("modal-open");
}

// 12. 1차시 웹앱 주소 및 STEP 5 안티그래비티 자동 녹화 프롬프트 실시간 반영
function updatePersonalizedContent() {
  const { username, repo } = getProfile();
  const pagesUrl = `https://${username}.github.io/${repo}/`;

  if (el.previewUrl) el.previewUrl.textContent = pagesUrl;
  if (el.step5SiteUrl) el.step5SiteUrl.textContent = pagesUrl;
  if (el.step7SiteUrl) el.step7SiteUrl.textContent = pagesUrl;

  if (el.promptStep5Record) {
    // 보안상 안전하게 DOM 노드로 조립해, 설정에서 입력한 주소만 인라인 코드(<code>) 형태로 강조합니다.
    el.promptStep5Record.textContent = "";
    const urlCode = document.createElement("code");
    urlCode.textContent = pagesUrl;

    el.promptStep5Record.appendChild(document.createTextNode("내 1차시 수업 웹앱("));
    el.promptStep5Record.appendChild(urlCode);
    el.promptStep5Record.appendChild(
      document.createTextNode(
        `)의 사용 방법을 소개하는 시연 영상을 자동으로 녹화해 줘.\n` +
        `1) 브라우저를 16:9(1280x720) 크기로 열어 웹앱에 접속하고, 첫 화면을 3초간 보여 준 뒤\n` +
        `2) 핵심 기능([보여 주고 싶은 버튼·입력·결과 화면])을 천천히 순서대로 클릭·시연해 줘. (각 동작 사이에 2~3초 여유 두기)\n` +
        `3) 학생 실명·학번 등 개인정보는 절대 넣지 말고 가명이나 예시 데이터만 사용해 줘.\n` +
        `4) 녹화가 끝나면 구글 비즈에 바로 올릴 수 있도록 H.264 MP4 파일(demo-webapp.mp4)로 프로젝트 폴더에 저장해 줘.\n` +
        `5) 마지막으로 이 시연 흐름에 딱 맞는 다정한 말투의 60초 설명 대본(구글 비즈 텔레프롬프터용)도 함께 작성해 줘.`
      )
    );
  }
}

// 13. 단계별 보기 / 전체 보기 렌더링 (1차시와 동일한 body.view-step + .is-current 방식)
function renderStepVisibility() {
  const cards = document.querySelectorAll(".step-card[data-step]");
  const isAll = state.viewMode === "all";

  cards.forEach((card) => {
    const stepKey = card.getAttribute("data-step");
    card.classList.toggle("is-current", stepKey === state.currentStep);
  });

  // 상단 도트 활성화
  document.querySelectorAll(".step-nav-item[data-nav-step]").forEach((dot) => {
    const key = dot.getAttribute("data-nav-step");
    const active = key === state.currentStep;
    dot.classList.toggle("active", active);
    dot.setAttribute("aria-current", active ? "step" : "false");
  });

  // 상단 현재 단계 캡션 갱신
  if (el.currentStepCaption) {
    el.currentStepCaption.textContent = STEP_TITLES[state.currentStep] || STEP_TITLES["1"];
  }

  // 하단 페이저 표시 여부 및 버튼 문구
  if (el.stepPager) {
    el.stepPager.classList.toggle("hidden", isAll);
  }

  const idx = STEP_ORDER.indexOf(state.currentStep);
  if (el.prevStepBtn) {
    el.prevStepBtn.disabled = idx <= 0;
  }

  if (el.stepPagerIndicator) {
    el.stepPagerIndicator.textContent =
      state.currentStep === "faq"
        ? "FAQ · 도우미"
        : `STEP ${state.currentStep} / ${PROGRESS_STEPS.length}`;
  }

  if (el.nextStepBtn) {
    if (state.currentStep === "faq") {
      el.nextStepBtn.textContent = "STEP 1로 돌아가기";
    } else if (state.currentStep === "7") {
      el.nextStepBtn.textContent = "완료하고 FAQ 보기 →";
    } else {
      el.nextStepBtn.textContent = "완료하고 다음 단계로 →";
    }
  }
}

function goToStep(stepKey, shouldScroll = true) {
  if (!STEP_ORDER.includes(stepKey)) return;
  state.currentStep = stepKey;
  writeStorage(STORAGE_KEYS.currentStep, stepKey);
  // FAQ로 진입할 때마다 이전 열림 상태를 초기화해 항상 모든 질문이 닫힌 상태로 시작합니다.
  if (stepKey === "faq") {
    document.querySelectorAll("#faq .faq-item[open]").forEach((item) => item.removeAttribute("open"));
  }
  renderStepVisibility();

  if (shouldScroll) {
    if (state.viewMode === "all") {
      const target = document.querySelector(`.step-card[data-step="${stepKey}"]`);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }
}

function applyViewMode(mode) {
  const safe = mode === "all" ? "all" : "step";
  state.viewMode = safe;
  writeStorage(STORAGE_KEYS.viewMode, safe);

  // 1차시 styles.css와 동일한 body 클래스(view-step / view-all) 적용
  document.body.classList.toggle("view-step", safe === "step");
  document.body.classList.toggle("view-all", safe === "all");

  document.querySelectorAll("[data-view-switch]").forEach((btn) => {
    const active = btn.getAttribute("data-view-switch") === safe;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  renderStepVisibility();
}

// 14. 진행률 계산 및 상단 도트 완료 표시
function updateProgressUI() {
  const checks = {};
  let doneCount = 0;

  document.querySelectorAll(".step-checkbox[data-step-check]").forEach((box) => {
    const key = box.getAttribute("data-step-check");
    checks[key] = box.checked;
    if (box.checked) doneCount += 1;

    const dot = document.querySelector(`.step-nav-item[data-nav-step="${key}"]`);
    dot?.classList.toggle("done", box.checked);
  });

  writeStorage(STORAGE_KEYS.checks, checks);

  const total = PROGRESS_STEPS.length;
  const percent = Math.round((doneCount / total) * 100);
  if (el.progressPercent) el.progressPercent.textContent = `${percent}%`;
  if (el.completedCount) el.completedCount.textContent = String(doneCount);
  if (el.totalCount) el.totalCount.textContent = String(total);
  if (el.progressBar) el.progressBar.setAttribute("aria-valuenow", String(percent));
  if (el.progressFill) el.progressFill.style.width = `${percent}%`;

  if (el.celebrationBox) {
    el.celebrationBox.classList.toggle("hidden", doneCount < total);
  }
}

// 15. STEP 2 저작권·초상권 안전 서약 체크리스트
function updateSafetyChecklistUI() {
  const inputs = Array.from(document.querySelectorAll(".safety-check-input"));
  const saved = {};
  let checkedCount = 0;

  inputs.forEach((input) => {
    const idx = input.getAttribute("data-safety-index");
    saved[idx] = input.checked;
    if (input.checked) checkedCount += 1;
    input.closest(".safety-check-item")?.classList.toggle("is-checked", input.checked);
  });

  writeStorage(STORAGE_KEYS.safetyChecks, saved);

  if (el.safetyBadgeStatus) {
    el.safetyBadgeStatus.textContent =
      checkedCount === inputs.length
        ? `✅ ${checkedCount} / ${inputs.length} 서약 완료!`
        : `${checkedCount} / ${inputs.length} 확인됨`;
    el.safetyBadgeStatus.classList.toggle("is-done", checkedCount === inputs.length);
  }

  if (el.safetyTabBadge) {
    el.safetyTabBadge.textContent = `${checkedCount}/${inputs.length}`;
  }

  // 4개 모두 서약하면 STEP 2 완료 체크박스도 자동 체크
  if (checkedCount === inputs.length && inputs.length > 0) {
    const step2Box = document.querySelector('.step-checkbox[data-step-check="2"]');
    if (step2Box && !step2Box.checked) {
      step2Box.checked = true;
      updateProgressUI();
      showToast("저작권·초상권 안전 서약을 모두 완료했습니다!");
    }
  }
}

// 16. STEP 1 클릭형 용어 알약(Chip) 초기화
function initGlossaryChips() {
  const chips = document.querySelectorAll(".glossary-chip[data-term]");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.getAttribute("data-term");
      const data = GLOSSARY_TERMS[key];
      if (!data) return;

      chips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle("active", active);
        c.setAttribute("aria-selected", String(active));
      });

      if (el.glossaryTermTitle) el.glossaryTermTitle.textContent = data.title;
      if (el.glossaryTermEn) el.glossaryTermEn.textContent = data.en;
      if (el.glossaryTermDesc) el.glossaryTermDesc.textContent = data.desc;
    });
  });
}

// 17. STEP 2 탭 전환 초기화
function initTabs() {
  document.querySelectorAll(".tab-group").forEach((group) => {
    const buttons = group.querySelectorAll(".tab-btn[data-tab-target]");
    const panels = group.querySelectorAll(".tab-panel");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-tab-target");
        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        panels.forEach((p) => {
          p.classList.toggle("active", p.id === targetId);
        });
      });
    });
  });
}

// 18. 프롬프트 및 주소 원클릭 복사 기능
function initCopyButtons() {
  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-copy-target");
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      const text = targetEl.textContent || "";
      try {
        await navigator.clipboard.writeText(text);
        const originalText = btn.textContent;
        btn.textContent = "복사 완료!";
        btn.classList.add("copied");
        showToast("프롬프트를 복사했습니다. 바로 붙여넣어 사용하세요!");
        setTimeout(() => {
          btn.textContent = originalText;
          btn.classList.remove("copied");
        }, 1600);
      } catch (e) {
        showToast("복사에 실패했습니다. 텍스트를 직접 드래그해 복사해 주세요.");
      }
    });
  });
}

// 19. 전체 초기화
function init() {
  // 저장된 테마 복원
  applyTheme(readStorage(STORAGE_KEYS.theme, "light"));

  // 1차시에서 입력해 둔 프로필 자동 복원
  const savedProfile = readStorage(STORAGE_KEYS.profile, {});
  if (el.inputUsername) el.inputUsername.value = savedProfile.username || "";
  if (el.inputRepo) el.inputRepo.value = savedProfile.repo || "";
  updatePersonalizedContent();

  // 2차시 단계 체크 복원
  const savedChecks = readStorage(STORAGE_KEYS.checks, {});
  document.querySelectorAll(".step-checkbox[data-step-check]").forEach((box) => {
    const key = box.getAttribute("data-step-check");
    box.checked = Boolean(savedChecks[key]);
    box.addEventListener("change", updateProgressUI);
  });
  updateProgressUI();

  // 2차시 안전 서약 체크 복원
  const savedSafety = readStorage(STORAGE_KEYS.safetyChecks, {});
  document.querySelectorAll(".safety-check-input").forEach((input) => {
    const idx = input.getAttribute("data-safety-index");
    input.checked = Boolean(savedSafety[idx]);
    input.addEventListener("change", updateSafetyChecklistUI);
  });
  updateSafetyChecklistUI();

  // 시작 단계 복원 (?start=1 파라미터가 있으면 최우선으로 적용하고 저장값도 갱신)
  const params = new URLSearchParams(window.location.search);
  const startParam = params.get("start");
  if (startParam && STEP_ORDER.includes(startParam)) {
    state.currentStep = startParam;
    writeStorage(STORAGE_KEYS.currentStep, startParam);
  } else {
    const savedStep = readStorage(STORAGE_KEYS.currentStep, "1");
    state.currentStep = STEP_ORDER.includes(savedStep) ? savedStep : "1";
  }

  applyViewMode(readStorage(STORAGE_KEYS.viewMode, "step"));
  initGlossaryChips();
  initTabs();
  initCopyButtons();

  // 설정 드로어 이벤트
  el.openSettingsBtn?.addEventListener("click", openSettingsDrawer);
  el.step5OpenSettingsBtn?.addEventListener("click", openSettingsDrawer);
  el.closeSettingsBtn?.addEventListener("click", closeSettingsDrawer);
  el.settingsBackdrop?.addEventListener("click", closeSettingsDrawer);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSettingsDrawer();
  });

  // 테마 / 보기 방식 이벤트
  el.themeToggle?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    applyTheme(cur === "dark" ? "light" : "dark");
  });

  document.querySelectorAll("[data-view-switch]").forEach((btn) => {
    btn.addEventListener("click", () => applyViewMode(btn.getAttribute("data-view-switch")));
  });

  // 1차시 웹앱 정보 수정 시 기존 1차시 저장 정보(gitName/gitEmail 등)를 보존하며 병합 저장
  [el.inputUsername, el.inputRepo].forEach((input) => {
    input?.addEventListener("input", () => {
      const existing = readStorage(STORAGE_KEYS.profile, {});
      writeStorage(STORAGE_KEYS.profile, {
        ...existing,
        username: el.inputUsername?.value || "",
        repo: el.inputRepo?.value || ""
      });
      updatePersonalizedContent();
    });
  });

  // 상단 도트 클릭 이동
  document.querySelectorAll(".step-nav-item[data-nav-step]").forEach((dot) => {
    dot.addEventListener("click", () => {
      goToStep(dot.getAttribute("data-nav-step"), true);
    });
  });

  // 하단 이전/다음 이동 버튼
  el.prevStepBtn?.addEventListener("click", () => {
    const idx = STEP_ORDER.indexOf(state.currentStep);
    if (idx > 0) goToStep(STEP_ORDER[idx - 1], true);
  });

  el.nextStepBtn?.addEventListener("click", () => {
    const idx = STEP_ORDER.indexOf(state.currentStep);
    if (state.currentStep === "faq") {
      goToStep("1", true);
      return;
    }

    // 현재 단계 자동 완료 체크
    const currentBox = document.querySelector(`.step-checkbox[data-step-check="${state.currentStep}"]`);
    if (currentBox && !currentBox.checked) {
      currentBox.checked = true;
      updateProgressUI();
    }

    if (idx >= 0 && idx < STEP_ORDER.length - 1) {
      goToStep(STEP_ORDER[idx + 1], true);
    }
  });

  // 2차시 진행률 초기화
  el.resetProgressBtn?.addEventListener("click", () => {
    if (!window.confirm("2차시 체크리스트와 안전 서약 진행률을 초기화할까요? (1차시 저장 정보는 유지됩니다)")) {
      return;
    }
    try {
      localStorage.removeItem(STORAGE_KEYS.checks);
      localStorage.removeItem(STORAGE_KEYS.safetyChecks);
      localStorage.removeItem(STORAGE_KEYS.currentStep);
    } catch (e) {}

    document.querySelectorAll(".step-checkbox").forEach((box) => {
      box.checked = false;
    });
    document.querySelectorAll(".safety-check-input").forEach((input) => {
      input.checked = false;
    });
    updateProgressUI();
    updateSafetyChecklistUI();
    goToStep("1", true);
    closeSettingsDrawer();
    showToast("2차시 진행률을 초기화했습니다.");
  });
}

document.addEventListener("DOMContentLoaded", init);
