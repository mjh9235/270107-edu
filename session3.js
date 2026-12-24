/* ==========================================================================
   3차시(구글 워크스페이스 속 제미나이 사이드바) 전용 인터랙션 스크립트
   - 설정 드로어에서 입력한 '담당 교과/학년'과 '주요 업무 역할'을
     STEP 3~6의 모든 실전 프롬프트에 인라인 코드(<code>) 형태로 실시간 반영합니다.
   - 1·2차시와 동일한 단계별 보기(body.view-step + .is-current),
     진행률(0/6), 안전 서약, 용어 알약, FAQ 진입 시 전체 닫힘, 테마 동기화를 지원합니다.
   ========================================================================== */

// 1. 로컬 저장소 키 (테마는 전 차시 공통, 진행률과 교과 설정은 3차시 전용)
const STORAGE_KEYS = {
  theme: "vibe-guide-theme",
  profile: "vibe-s3-profile",
  viewMode: "vibe-s3-view-mode",
  currentStep: "vibe-s3-current-step",
  checks: "vibe-s3-checks",
  safetyChecks: "vibe-s3-safety-checks"
};

// 2. 단계 순서 및 상단 진행바 표시 제목 (STEP 1 ~ STEP 6 + FAQ)
const STEP_ORDER = ["1", "2", "3", "4", "5", "6", "faq"];
const PROGRESS_STEPS = ["1", "2", "3", "4", "5", "6"];

const STEP_TITLES = {
  "1": "STEP 1 · 제미나이 사이드바 3분 이해 & 열기",
  "2": "STEP 2 · 수업·업무 활용 전 학생 개인정보 보호 수칙",
  "3": "STEP 3 · 구글 문서 · 수업 활동지 & 지도안 초안 제작",
  "4": "STEP 4 · 구글 프레젠테이션 · 슬라이드 요약 & 발표자 노트",
  "5": "STEP 5 · 구글 스프레드시트 · 표 구조 & 수식 자동 완성",
  "6": "STEP 6 · 구글 드라이브 · 여러 자료 한 번에 비교·요약",
  faq: "FAQ · 자주 묻는 질문 & 긴급 대처 가이드"
};

// 3. 기본 예시 프로필
const DEFAULT_PROFILE = {
  subject: "중2 과학",
  role: "담임교사"
};

// 4. STEP 1 클릭형 용어 사전 데이터
const GLOSSARY_TERMS = {
  sidebar: {
    title: "사이드바",
    en: "Side panel",
    desc: "구글 문서·프레젠테이션·스프레드시트·드라이브 오른쪽 상단의 반짝이(✦) 아이콘을 누르면 열리는 인공지능 대화창입니다."
  },
  mention: {
    title: "@멘션",
    en: "@ mention",
    desc: "사이드바 입력창에 @ 기호를 입력해 내 구글 드라이브의 특정 문서·PDF·슬라이드를 질문에 직접 연결하는 기능입니다."
  },
  context: {
    title: "컨텍스트",
    en: "Context",
    desc: "인공지능이 답변할 때 참고하는 ‘현재 문서의 배경과 맥락’입니다. 사이드바는 지금 열린 파일을 자동으로 읽어 맥락을 이해합니다."
  },
  summary: {
    title: "요약",
    en: "Summarize",
    desc: "긴 수업 자료나 회의록의 핵심 내용만 몇 줄 또는 글머리 기호로 빠르게 압축해서 보여 주는 기능입니다."
  },
  prompt: {
    title: "프롬프트",
    en: "Prompt",
    desc: "인공지능에게 건네는 질문이나 요청 문장입니다. 대상·목적·형식을 함께 적으면 훨씬 정확한 결과를 얻을 수 있어요."
  },
  hallucination: {
    title: "환각 현상",
    en: "Hallucination",
    desc: "인공지능이 사실이 아닌 내용이나 틀린 수식을 그럴듯하게 만들어 내는 현상입니다. 중요한 내용은 반드시 교사가 교차 확인해야 합니다."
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
  step3OpenSettingsBtn: document.getElementById("step3OpenSettingsBtn"),
  closeSettingsBtn: document.getElementById("closeSettingsBtn"),

  // 개인 계정 실험실 안내 모달
  openLabsModalBtn: document.getElementById("openLabsModalBtn"),
  closeLabsModalBtn: document.getElementById("closeLabsModalBtn"),
  labsModalCancelBtn: document.getElementById("labsModalCancelBtn"),
  labsModal: document.getElementById("labsModal"),
  labsModalBackdrop: document.getElementById("labsModalBackdrop"),

  themeToggle: document.getElementById("themeToggle"),
  themeIcon: document.getElementById("themeIcon"),
  themeLabel: document.getElementById("themeLabel"),
  resetProgressBtn: document.getElementById("resetProgressBtn"),

  inputSubject: document.getElementById("inputSubject"),
  inputRole: document.getElementById("inputRole"),
  previewProfile: document.getElementById("previewProfile"),

  promptStep3Worksheet: document.getElementById("prompt-step3-worksheet"),
  promptStep3Rewrite: document.getElementById("prompt-step3-rewrite"),
  promptStep4Slides: document.getElementById("prompt-step4-slides"),
  promptStep5Sheets: document.getElementById("prompt-step5-sheets"),
  promptStep6Drive: document.getElementById("prompt-step6-drive"),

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

// 7. 안전한 로컬 저장소 읽기/쓰기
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

// 8. 토스트 알림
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

// 9. 안전한 프로필 반환
function getProfile() {
  const subject = String(el.inputSubject?.value || "").trim() || DEFAULT_PROFILE.subject;
  const role = String(el.inputRole?.value || "").trim() || DEFAULT_PROFILE.role;
  return { subject, role };
}

// 10. XSS 안전하게 맞춤 값만 <code> 알약으로 감싸 프롬프트를 조립하는 도우미 함수
function renderPromptWithCodes(targetEl, parts) {
  if (!targetEl) return;
  targetEl.textContent = "";
  parts.forEach((part) => {
    if (part && typeof part === "object" && "code" in part) {
      const codeEl = document.createElement("code");
      codeEl.textContent = part.code;
      targetEl.appendChild(codeEl);
    } else {
      targetEl.appendChild(document.createTextNode(String(part)));
    }
  });
}

// 11. 테마 적용 (라이트 / 다크)
function applyTheme(theme) {
  const safe = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", safe);
  if (el.themeIcon) el.themeIcon.textContent = safe === "dark" ? "☀️" : "🌙";
  if (el.themeLabel) {
    el.themeLabel.textContent = safe === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환";
  }
  writeStorage(STORAGE_KEYS.theme, safe);
}

// 12. 설정 드로어 열기 / 닫기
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

// 12-1. 개인 계정 실험실 안내 모달 열기 / 닫기
function openLabsModal() {
  el.labsModal?.classList.remove("hidden");
  el.labsModalBackdrop?.classList.remove("hidden");
  document.body.classList.add("modal-open");
}

function closeLabsModal() {
  el.labsModal?.classList.add("hidden");
  el.labsModalBackdrop?.classList.add("hidden");
  document.body.classList.remove("modal-open");
}

// 13. 교과·학년·업무 역할을 STEP 3~6 프롬프트에 실시간 반영
function updatePersonalizedContent() {
  const { subject, role } = getProfile();

  if (el.previewProfile) {
    el.previewProfile.textContent = `${subject} · ${role}`;
  }

  // STEP 3-1: 구글 문서 활동지 초안
  renderPromptWithCodes(el.promptStep3Worksheet, [
    { code: subject },
    " 수업을 위한 1차시 탐구 활동지 초안을 한국어로 만들어 줘.\n" +
    "1) 오늘의 핵심 질문 1개\n" +
    "2) 개념을 쉽게 정리하는 빈칸 채우기 3문항\n" +
    "3) 모둠 토의 질문 2개\n" +
    "4) 수업 끝 확인 퀴즈(객관식 2문항 + 서술형 1문항)\n" +
    "표와 글머리 기호를 사용해 학생들이 바로 써 볼 수 있게 깔끔하게 구성해 줘."
  ]);

  // STEP 3-2: 구글 문서 수준별 다듬기
  renderPromptWithCodes(el.promptStep3Rewrite, [
    "이 문서의 내용을 ",
    { code: subject },
    " 학습이 조금 어려운 학생도 한눈에 이해할 수 있도록 더 쉬운 일상 비유와 짧은 문장으로 바꿔 줘.\n" +
    "어려운 용어 옆에는 괄호로 쉬운 뜻을 덧붙여 줘."
  ]);

  // STEP 4: 구글 프레젠테이션
  renderPromptWithCodes(el.promptStep4Slides, [
    "현재 ",
    { code: subject },
    " 수업 프레젠테이션을 분석해 아래 두 가지를 작성해 줘.\n" +
    "1) 학생의 흥미를 끄는 도입 질문 슬라이드 1장 분량의 제목과 핵심 문구 3줄\n" +
    "2) 각 슬라이드에서 선생님이 다정하게 설명할 30초 분량의 발표자 노트(대본) 초안\n" +
    "한국어로 간결하고 자연스럽게 정리해 줘."
  ]);

  // STEP 5: 구글 스프레드시트
  renderPromptWithCodes(el.promptStep5Sheets, [
    { code: subject },
    " ",
    { code: role },
    " 업무에 쓸 수 있는 간단한 평가·설문 집계표를 설계해 줘.\n" +
    "A열은 번호(1~25번), B열은 가명(학생 A 등), C열~E열은 항목별 점수(10점 만점)라고 가정하고,\n" +
    "1) 개인별 총점·평균 수식\n" +
    "2) 8점 이상 인원수를 세는 COUNTIF 수식\n" +
    "3) 한눈에 볼 수 있는 추천 차트 종류 1가지를 한국어로 쉽게 알려 줘."
  ]);

  // STEP 6: 구글 드라이브
  renderPromptWithCodes(el.promptStep6Drive, [
    "선택한 자료들을 함께 비교·분석해서 아래 형식으로 정리해 줘.\n" +
    "1) ",
    { code: subject },
    " · ",
    { code: role },
    " 입장에서 꼭 챙겨야 할 핵심 요약 3줄\n" +
    "2) 문서별 주요 내용 비교표\n" +
    "3) 이번 주 안에 바로 실행할 체크리스트 3가지\n" +
    "근거가 되는 파일 이름을 함께 표시해 줘."
  ]);
}

// 14. 단계별 보기 / 전체 보기 렌더링 (1·2차시와 동일한 body.view-step + .is-current 방식)
function renderStepVisibility() {
  const cards = document.querySelectorAll(".step-card[data-step]");
  const isAll = state.viewMode === "all";

  cards.forEach((card) => {
    const stepKey = card.getAttribute("data-step");
    card.classList.toggle("is-current", stepKey === state.currentStep);
  });

  document.querySelectorAll(".step-nav-item[data-nav-step]").forEach((dot) => {
    const key = dot.getAttribute("data-nav-step");
    const active = key === state.currentStep;
    dot.classList.toggle("active", active);
    dot.setAttribute("aria-current", active ? "step" : "false");
  });

  if (el.currentStepCaption) {
    el.currentStepCaption.textContent = STEP_TITLES[state.currentStep] || STEP_TITLES["1"];
  }

  if (el.stepPager) {
    el.stepPager.classList.toggle("hidden", isAll);
  }

  const idx = STEP_ORDER.indexOf(state.currentStep);
  if (el.prevStepBtn) el.prevStepBtn.disabled = idx <= 0;

  if (el.stepPagerIndicator) {
    el.stepPagerIndicator.textContent =
      state.currentStep === "faq"
        ? "FAQ · 도우미"
        : `STEP ${state.currentStep} / ${PROGRESS_STEPS.length}`;
  }

  if (el.nextStepBtn) {
    if (state.currentStep === "faq") {
      el.nextStepBtn.textContent = "STEP 1로 돌아가기";
    } else if (state.currentStep === "6") {
      el.nextStepBtn.textContent = "완료하고 FAQ 보기 →";
    } else {
      el.nextStepBtn.textContent = "완료하고 다음 단계로 →";
    }
  }
}

function goToStep(stepKey, shouldScroll = true) {
  if (!STEP_ORDER.includes(stepKey)) return;
  const isEnteringFaq = stepKey === "faq" && state.currentStep !== "faq";
  state.currentStep = stepKey;
  writeStorage(STORAGE_KEYS.currentStep, stepKey);

  // FAQ로 진입할 때마다 이전 열림 상태를 초기화해 항상 모든 질문이 닫힌 상태로 시작합니다.
  if (stepKey === "faq" || isEnteringFaq) {
    document.querySelectorAll("#faq .faq-item").forEach((item) => {
      item.open = false;
      item.removeAttribute("open");
    });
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

  document.body.classList.toggle("view-step", safe === "step");
  document.body.classList.toggle("view-all", safe === "all");

  document.querySelectorAll("[data-view-switch]").forEach((btn) => {
    const active = btn.getAttribute("data-view-switch") === safe;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  renderStepVisibility();
}

// 15. 진행률 계산 및 상단 도트 완료 표시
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

// 16. STEP 2 안전 서약 체크리스트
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

  if (checkedCount === inputs.length && inputs.length > 0) {
    const step2Box = document.querySelector('.step-checkbox[data-step-check="2"]');
    if (step2Box && !step2Box.checked) {
      step2Box.checked = true;
      updateProgressUI();
      showToast("수업·업무 안전 서약을 모두 완료했습니다!");
    }
  }
}

// 17. STEP 1 클릭형 용어 알약(Chip)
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

// 18. STEP 2 탭 전환 (aria-selected 정확히 동기화)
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

// 19. 프롬프트 원클릭 복사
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
        showToast("프롬프트를 복사했습니다. 사이드바에 바로 붙여넣으세요!");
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

// 20. 전체 초기화
function init() {
  applyTheme(readStorage(STORAGE_KEYS.theme, "light"));

  const savedProfile = readStorage(STORAGE_KEYS.profile, {});
  if (el.inputSubject) el.inputSubject.value = savedProfile.subject || "";
  if (el.inputRole) el.inputRole.value = savedProfile.role || "";
  updatePersonalizedContent();

  const savedChecks = readStorage(STORAGE_KEYS.checks, {});
  document.querySelectorAll(".step-checkbox[data-step-check]").forEach((box) => {
    const key = box.getAttribute("data-step-check");
    box.checked = Boolean(savedChecks[key]);
    box.addEventListener("change", updateProgressUI);
  });
  updateProgressUI();

  const savedSafety = readStorage(STORAGE_KEYS.safetyChecks, {});
  document.querySelectorAll(".safety-check-input").forEach((input) => {
    const idx = input.getAttribute("data-safety-index");
    input.checked = Boolean(savedSafety[idx]);
    input.addEventListener("change", updateSafetyChecklistUI);
  });
  updateSafetyChecklistUI();

  // 시작 단계 복원 (?start=1 파라미터 우선 적용)
  const params = new URLSearchParams(window.location.search);
  const startParam = params.get("start");
  if (startParam && STEP_ORDER.includes(startParam)) {
    state.currentStep = startParam;
    writeStorage(STORAGE_KEYS.currentStep, startParam);
  } else {
    const savedStep = readStorage(STORAGE_KEYS.currentStep, "1");
    state.currentStep = STEP_ORDER.includes(savedStep) ? savedStep : "1";
  }

  if (state.currentStep === "faq") {
    document.querySelectorAll("#faq .faq-item").forEach((item) => {
      item.open = false;
      item.removeAttribute("open");
    });
  }

  applyViewMode(readStorage(STORAGE_KEYS.viewMode, "step"));
  initGlossaryChips();
  initTabs();
  initCopyButtons();

  // 설정 드로어 이벤트
  el.openSettingsBtn?.addEventListener("click", openSettingsDrawer);
  el.step3OpenSettingsBtn?.addEventListener("click", openSettingsDrawer);
  el.closeSettingsBtn?.addEventListener("click", closeSettingsDrawer);
  el.settingsBackdrop?.addEventListener("click", closeSettingsDrawer);

  // 개인 계정 실험실 안내 모달 이벤트
  el.openLabsModalBtn?.addEventListener("click", openLabsModal);
  el.closeLabsModalBtn?.addEventListener("click", closeLabsModal);
  el.labsModalCancelBtn?.addEventListener("click", closeLabsModal);
  el.labsModalBackdrop?.addEventListener("click", closeLabsModal);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeSettingsDrawer();
      closeLabsModal();
    }
  });

  // 테마 / 보기 방식 이벤트
  el.themeToggle?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    applyTheme(cur === "dark" ? "light" : "dark");
  });

  document.querySelectorAll("[data-view-switch]").forEach((btn) => {
    btn.addEventListener("click", () => applyViewMode(btn.getAttribute("data-view-switch")));
  });

  // 맞춤 설정 실시간 저장 & 반영
  [el.inputSubject, el.inputRole].forEach((input) => {
    input?.addEventListener("input", () => {
      writeStorage(STORAGE_KEYS.profile, {
        subject: el.inputSubject?.value || "",
        role: el.inputRole?.value || ""
      });
      updatePersonalizedContent();
    });
  });

  // 상단 도트 이동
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

    const currentBox = document.querySelector(`.step-checkbox[data-step-check="${state.currentStep}"]`);
    if (currentBox && !currentBox.checked) {
      currentBox.checked = true;
      updateProgressUI();
    }

    if (idx >= 0 && idx < STEP_ORDER.length - 1) {
      goToStep(STEP_ORDER[idx + 1], true);
    }
  });

  // 3차시 진행률 초기화 (내 교과·역할 설정값은 유지)
  el.resetProgressBtn?.addEventListener("click", () => {
    if (!window.confirm("3차시 체크리스트와 안전 서약 진행률을 초기화할까요? (내 교과·역할 설정은 유지됩니다)")) {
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
    showToast("3차시 진행률을 초기화했습니다.");
  });
}

document.addEventListener("DOMContentLoaded", init);
