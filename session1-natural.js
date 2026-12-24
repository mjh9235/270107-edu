/* ==========================================================================
   1차시(자연어 전용) · 완전 초보 바이브코더 교사용 연수 페이지 상호작용 스크립트
   - 외부 서버 전송 0%: 모든 설정·메모·체크 상태는 내 브라우저(localStorage)에만 저장됩니다.
   - 핵심 기능:
     1) 생각 나누기 질문 카드 토글 + 개인 생각 메모 자동 저장
     2) 학생 개인정보·보안 안전 서약 체크리스트 상태 관리
     3) 내 GitHub 정보 맞춤 설정 → 모든 자연어 프롬프트·배포 주소 실시간 자동 치환
     4) 단계별 보기 / 전체 보기 전환, 진행률 표시, 복사 버튼, 라이트/다크 모드 동기화
   ========================================================================== */

// 1. 브라우저 저장소(localStorage) 키 이름 정의 (기존 session1.html과 충돌하지 않게 별도 키 사용)
const STORAGE_KEYS = {
  theme: "vibe-guide-theme",
  os: "vibe-natural-os",
  viewMode: "vibe-natural-view-mode",
  currentStep: "vibe-natural-current-step",
  checks: "vibe-natural-step-checks",
  safetyChecks: "vibe-natural-safety-checks",
  memos: "vibe-natural-think-memos",
  submitted: "vibe-natural-submitted-questions",
  demoThoughts: "vibe-natural-demo-thoughts",
  profile: "vibe-natural-profile"
};

// 2. 단계 순서 및 상단 점 인디케이터 안내 문구
const STEP_ORDER = ["0", "1", "2", "3", "4", "5", "6", "7", "faq"];

const STEP_CAPTIONS = {
  "0": "STEP 0 · 생각 열기 (왜 깃허브? 왜 안티그래비티?)",
  "1": "STEP 1 · 깃허브(GitHub) 3분 이해 & 전체 흐름",
  "2": "STEP 2 · [필수] 학생 자료·개인정보 절대 보호 가이드",
  "3": "STEP 3 · 폴더 준비 & 자연어로 AI 규칙 만들기",
  "4": "STEP 4 · 자연어 한 줄로 첫 수업 웹페이지 만들기",
  "5": "STEP 5 · GitHub 빈 저장소 & GitHub Desktop 로그인",
  "6": "STEP 6 · 자연어로 보안 점검 & 자동 배포 연결",
  "7": "STEP 7 · 말 한마디로 수정하고 자동 재배포 체험",
  faq: "FAQ · 자주 묻는 질문 & 긴급 대처 가이드"
};

// 3. 기본 사용자 입력 예시값 (학생 실명이 아닌 안전한 가명/예시)
const DEFAULT_PROFILE = {
  username: "teacher-kim",
  repo: "my-class-web",
  gitName: "김선생",
  gitEmail: "example@gmail.com"
};

// 4. OS별 참고 안내 사전 (접이식 참고 명령어 및 강력 새로고침 단축키에만 사용)
const OS_REF = {
  windows: {
    installLabel: "Windows PowerShell · Git 설치 (참고용)",
    installCmd: "winget install --id Git.Git -e --source winget",
    configLabel: "Windows PowerShell · 작성자 정보 등록 (참고용)",
    refreshKey: "Ctrl + F5",
    faqRefreshHtml: "<code>Ctrl + Shift + R</code> 또는 <code>Ctrl + F5</code>"
  },
  macos: {
    installLabel: "macOS 터미널 · Git 설치 (참고용)",
    installCmd: "xcode-select --install",
    configLabel: "macOS 터미널 · 작성자 정보 등록 (참고용)",
    refreshKey: "Cmd + Shift + R",
    faqRefreshHtml: "<code>Cmd + Shift + R</code>"
  }
};

// 5. 접이식 참고용 GEMINI.md 표준 전문 (개인정보 보호 최우선 + 자연어 초보 교사용)
const GEMINI_RULES_TEXT = `# 프로젝트 개발 규칙 (완전 초보 바이브코더 교사용)

1. **무조건 친절한 한국어로 답변할 것**
   - 모든 설명과 코드 주석은 코딩 초보 교사가 이해하기 쉽게 자연스러운 한국어로 작성할 것.

2. **안전성 우선 (사전 동의 필수)**
   - 기존에 잘 작동하는 코드를 크게 수정하거나 파일을 삭제하기 전에는 반드시 "이렇게 변경해도 될까요?"라고 물어보고 승인을 받은 뒤 진행할 것.

3. **학생 개인정보 및 보안 최우선 (절대 원칙)**
   - 학생의 실명, 학번, 반·번호, 얼굴 사진, 성적, 생활기록부, 학부모 연락처 등 개인정보는 절대 코드나 파일에 포함하지 말 것.
   - 예시 데이터가 필요할 때는 반드시 가명 또는 번호만 사용할 것.
   - 비밀번호, API 키, \`.env\` 파일은 절대 GitHub에 올라가지 않도록 \`.gitignore\`로 차단하고 커밋 전 매번 검사할 것.

4. **단계별 진행 & 생략 없는 전체 코드 제공**
   - 한 번에 너무 많은 기능을 바꾸지 말고 한 단계씩 확인받으며 진행할 것.

5. **GitHub 자동 배포 지원**
   - 수정이 끝나고 보안 점검을 통과하면, 변경 내용을 알기 쉬운 \`[항목]\` 말머리의 한글 커밋 메시지로 커밋할 것.`;

// 6. 접이식 참고용 .gitignore 내용
const GITIGNORE_TEXT = `# 환경 변수 및 비밀 키 파일 (절대 GitHub에 올리지 않기!)
.env
.env.*
*.pem
*.key
serviceAccountKey.json

# 학생 명단·개인정보 임시 파일 실수 업로드 차단
*학생명단*
*개인정보*
*.xlsx
*.xls
*.csv

# 운영체제 및 에디터 임시 파일
.DS_Store
Thumbs.db
desktop.ini
.vscode/
.idea/
*.log`;

// 7. 접이식 참고용 .github/workflows/deploy.yml 내용
const DEPLOY_YML_TEXT = `# 워크플로우 이름 (GitHub Actions 탭에 표시됩니다)
name: Deploy static site to GitHub Pages

# 언제 실행할지 정합니다
on:
  # main 브랜치에 코드가 올라올 때마다 자동 실행
  push:
    branches: ["main"]
  # GitHub Actions 탭에서 수동 실행 버튼도 활성화
  workflow_dispatch:

# GitHub Pages 배포에 필요한 최소 권한만 부여합니다 (보안 원칙)
permissions:
  contents: read
  pages: write
  id-token: write

# 동시에 여러 번 올려도 충돌하지 않도록 순서대로 처리
concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      # 1단계: 저장소 파일 가져오기
      - name: Checkout repository
        uses: actions/checkout@v4

      # 2단계: GitHub Pages 배포 환경 준비
      - name: Setup Pages
        uses: actions/configure-pages@v5

      # 3단계: 프로젝트 폴더의 정적 파일을 배포 묶음으로 업로드
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: '.'

      # 4단계: 실제 무료 웹사이트 주소(github.io)로 공개 배포
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4`;

// 8. 현재 페이지 상태
const state = {
  os: "windows",
  viewMode: "step",
  currentStep: "0"
};

// 9. DOM 요소 참조 모음
const el = {
  themeToggle: document.getElementById("themeToggle"),
  themeIcon: document.getElementById("themeIcon"),
  themeLabel: document.getElementById("themeLabel"),
  progressPercent: document.getElementById("progressPercent"),
  completedCount: document.getElementById("completedCount"),
  totalCount: document.getElementById("totalCount"),
  progressBar: document.getElementById("progressBar"),
  progressFill: document.getElementById("progressFill"),
  resetProgressBtn: document.getElementById("resetProgressBtn"),
  celebrationBox: document.getElementById("celebrationBox"),
  toast: document.getElementById("toast"),
  downloadGeminiBtn: document.getElementById("downloadGeminiBtn"),

  // 설정 드로어
  openSettingsBtn: document.getElementById("openSettingsBtn"),
  step5OpenSettingsBtn: document.getElementById("step5OpenSettingsBtn"),
  closeSettingsBtn: document.getElementById("closeSettingsBtn"),
  settingsDrawer: document.getElementById("settingsDrawer"),
  settingsBackdrop: document.getElementById("settingsBackdrop"),
  currentStepCaption: document.getElementById("currentStepCaption"),

  // 단계별 보기 하단 이동 바
  prevStepBtn: document.getElementById("prevStepBtn"),
  nextStepBtn: document.getElementById("nextStepBtn"),
  stepPagerIndicator: document.getElementById("stepPagerIndicator"),

  // 맞춤 설정 입력칸
  inputUsername: document.getElementById("inputUsername"),
  inputRepo: document.getElementById("inputRepo"),
  inputGitName: document.getElementById("inputGitName"),
  inputGitEmail: document.getElementById("inputGitEmail"),

  // 맞춤 정보 자동 치환 영역
  previewUrl: document.getElementById("previewUrl"),
  inlineFolderName: document.getElementById("inlineFolderName"),
  inlineRepoName: document.getElementById("inlineRepoName"),
  cmdRepoUrl: document.getElementById("cmd-repo-url"),
  inlineRepoPage: document.getElementById("inlineRepoPage"),
  finalSiteUrl: document.getElementById("finalSiteUrl"),
  step7SiteUrl: document.getElementById("step7SiteUrl"),
  promptStep6All: document.getElementById("prompt-step6-all"),

  // 참고 코드 영역
  geminiRulesContent: document.getElementById("geminiRulesContent"),
  gitignoreContent: document.getElementById("gitignoreContent"),
  deployYmlContent: document.getElementById("deployYmlContent"),
  refGitInstallLabel: document.getElementById("refGitInstallLabel"),
  refGitInstall: document.getElementById("refGitInstall"),
  refGitConfigLabel: document.getElementById("refGitConfigLabel"),
  refGitConfig: document.getElementById("refGitConfig"),
  cmdFirstPush: document.getElementById("cmd-first-push"),
  step7RefreshKey: document.getElementById("step7RefreshKey"),
  faqRefreshKey: document.getElementById("faqRefreshKey"),

  // 생각 나누기 메모 & 안전 체크리스트
  memoGithub: document.getElementById("memoGithub"),
  memoStatusGithub: document.getElementById("memoStatusGithub"),
  memoAntigravity: document.getElementById("memoAntigravity"),
  memoStatusAntigravity: document.getElementById("memoStatusAntigravity"),
  safetyBadgeStatus: document.getElementById("safetyBadgeStatus")
};

// 10. 안전한 브라우저 저장소 도우미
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
  } catch (e) {
    // 시크릿 모드 등으로 저장이 제한되어도 화면 동작은 정상 유지합니다.
  }
}

// 11. 토스트 알림 표시
let toastTimer = null;
function showToast(message) {
  if (!el.toast) return;
  el.toast.textContent = message;
  el.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.classList.remove("show");
  }, 2400);
}

// 12. 입력값 정제 (안전한 영문 아이디/저장소 이름 유지)
function sanitizeId(value, fallback) {
  const cleaned = (value || "").trim().replace(/[^a-zA-Z0-9._-]/g, "");
  return cleaned || fallback;
}

function sanitizeText(value, fallback) {
  const cleaned = (value || "").trim().replace(/["`$\\]/g, "");
  return cleaned || fallback;
}

function getProfile() {
  return {
    username: sanitizeId(el.inputUsername?.value, DEFAULT_PROFILE.username),
    repo: sanitizeId(el.inputRepo?.value, DEFAULT_PROFILE.repo),
    gitName: sanitizeText(el.inputGitName?.value, DEFAULT_PROFILE.gitName),
    gitEmail: sanitizeText(el.inputGitEmail?.value, DEFAULT_PROFILE.gitEmail)
  };
}

// 13. 라이트 / 다크 모드 적용 (다른 차시 페이지와 동일한 키로 동기화)
function applyTheme(theme) {
  const safeTheme = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", safeTheme);
  if (el.themeIcon) el.themeIcon.textContent = safeTheme === "dark" ? "☀️" : "🌙";
  if (el.themeLabel) {
    el.themeLabel.textContent = safeTheme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환";
  }
  writeStorage(STORAGE_KEYS.theme, safeTheme);
}

// 14. 설정 드로어 열기 / 닫기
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

// 15. OS 전환 (접이식 참고 명령어 및 단축키 갱신)
function applyOs(osKey) {
  const safeOs = osKey === "macos" ? "macos" : "windows";
  state.os = safeOs;
  writeStorage(STORAGE_KEYS.os, safeOs);

  document.querySelectorAll("[data-os-switch]").forEach((btn) => {
    const active = btn.getAttribute("data-os-switch") === safeOs;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  const ref = OS_REF[safeOs];
  if (el.refGitInstallLabel) el.refGitInstallLabel.textContent = ref.installLabel;
  if (el.refGitInstall) el.refGitInstall.textContent = ref.installCmd;
  if (el.refGitConfigLabel) el.refGitConfigLabel.textContent = ref.configLabel;
  if (el.step7RefreshKey) el.step7RefreshKey.textContent = ref.refreshKey;
  if (el.faqRefreshKey) el.faqRefreshKey.innerHTML = ref.faqRefreshHtml;
}

// 16. 내 GitHub 정보에 맞춰 자연어 프롬프트·주소·참고 코드 실시간 업데이트
function updatePersonalizedContent() {
  const { username, repo, gitName, gitEmail } = getProfile();
  const repoPageUrl = `https://github.com/${username}/${repo}`;
  const repoGitUrl = `${repoPageUrl}.git`;
  const pagesUrl = `https://${username}.github.io/${repo}/`;

  if (el.previewUrl) el.previewUrl.textContent = pagesUrl;
  if (el.inlineFolderName) el.inlineFolderName.textContent = repo;
  if (el.inlineRepoName) el.inlineRepoName.textContent = repo;
  if (el.cmdRepoUrl) el.cmdRepoUrl.textContent = repoGitUrl;
  if (el.inlineRepoPage) el.inlineRepoPage.textContent = repoPageUrl;
  if (el.finalSiteUrl) el.finalSiteUrl.textContent = pagesUrl;
  if (el.step7SiteUrl) el.step7SiteUrl.textContent = pagesUrl;

  // STEP 6 핵심 자연어 프롬프트 (내 저장소 주소 자동 반영)
  if (el.promptStep6All) {
    el.promptStep6All.textContent =
      `이제 이 수업 웹페이지를 GitHub에 올려서 자동 배포하려고 해. 아래 순서대로 처리해 줘.\n` +
      `1. 먼저 프로젝트 전체에 학생 이름·학번·사진·연락처 같은 개인정보나 비밀번호·API 키가 없는지 보안 검사를 해줘.\n` +
      `2. 민감한 파일이 실수로 올라가지 않도록 .gitignore 파일을 만들어 줘.\n` +
      `3. 앞으로 내가 수정해서 올릴 때마다 GitHub Pages로 자동 배포되도록 .github/workflows/deploy.yml 파일을 만들어 줘.\n` +
      `4. 이 폴더를 Git으로 초기화하고 원격 저장소(${repoGitUrl})와 연결한 뒤, 첫 한글 커밋을 완료해 줘.`;
  }

  // 접이식 참고 명령어 업데이트
  if (el.refGitConfig) {
    el.refGitConfig.textContent =
      `git config --global user.name "${gitName}"\n` +
      `git config --global user.email "${gitEmail}"`;
  }

  if (el.cmdFirstPush) {
    el.cmdFirstPush.textContent =
      `git init\n` +
      `git add .\n` +
      `git commit -m "[초기설정] 우리 반 첫 수업 웹페이지 제작 및 자동 배포 설정"\n` +
      `git branch -M main\n` +
      `git remote add origin ${repoGitUrl}\n` +
      `git push -u origin main`;
  }
}

// 17. 보기 방식 전환 (단계별 보기 ↔ 전체 보기)
function applyViewMode(mode) {
  const safeMode = mode === "all" ? "all" : "step";
  state.viewMode = safeMode;
  writeStorage(STORAGE_KEYS.viewMode, safeMode);

  document.body.classList.toggle("view-step", safeMode === "step");
  document.body.classList.toggle("view-all", safeMode === "all");

  document.querySelectorAll("[data-view-switch]").forEach((btn) => {
    const active = btn.getAttribute("data-view-switch") === safeMode;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  renderCurrentStep(false);
}

// 18. 현재 단계 렌더링 & 하단 이동 바 동기화
function renderCurrentStep(shouldScroll = false) {
  const cards = document.querySelectorAll(".step-card[data-step]");
  cards.forEach((card) => {
    const stepKey = card.getAttribute("data-step");
    card.classList.toggle("is-current", stepKey === state.currentStep);
  });

  document.querySelectorAll(".step-nav-item[data-nav-step]").forEach((btn) => {
    const active = btn.getAttribute("data-nav-step") === state.currentStep;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-current", active ? "step" : "false");
  });

  if (el.currentStepCaption) {
    el.currentStepCaption.textContent = STEP_CAPTIONS[state.currentStep] || "";
  }

  const idx = STEP_ORDER.indexOf(state.currentStep);
  if (el.prevStepBtn) el.prevStepBtn.disabled = idx <= 0;

  if (el.stepPagerIndicator) {
    el.stepPagerIndicator.textContent =
      state.currentStep === "faq" ? "FAQ · 도우미" : `STEP ${state.currentStep} / 7`;
  }

  if (el.nextStepBtn) {
    if (idx >= STEP_ORDER.length - 1) {
      el.nextStepBtn.textContent = "STEP 0으로 돌아가기 ↺";
    } else if (state.currentStep === "7") {
      el.nextStepBtn.textContent = "자주 묻는 질문(FAQ) 보기 →";
    } else {
      el.nextStepBtn.textContent = "완료하고 다음 단계로 →";
    }
  }

  if (shouldScroll) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function goToStep(stepKey, shouldScroll = true) {
  if (!STEP_ORDER.includes(stepKey)) return;
  state.currentStep = stepKey;
  writeStorage(STORAGE_KEYS.currentStep, stepKey);
  renderCurrentStep(shouldScroll);

  if (state.viewMode === "all" && shouldScroll) {
    const targetId = stepKey === "faq" ? "faq" : `step-${stepKey}`;
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// 19. 단계별 진행률 계산 및 저장
function updateProgressUI() {
  const checkboxes = Array.from(document.querySelectorAll(".step-checkbox"));
  const total = checkboxes.length;
  let completed = 0;
  const saved = {};

  checkboxes.forEach((box) => {
    const key = box.getAttribute("data-step-check");
    const isChecked = box.checked;
    saved[key] = isChecked;
    if (isChecked) completed += 1;

    // 상단 점 인디케이터 및 카드에 완료 상태 스타일 연동 (.done / .is-done)
    const dot = document.querySelector(`.step-nav-item[data-nav-step="${key}"]`);
    if (dot) dot.classList.toggle("done", isChecked);
    const card = document.getElementById(`step-${key}`);
    if (card) card.classList.toggle("is-done", isChecked);
  });

  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  if (el.progressPercent) el.progressPercent.textContent = `${percent}%`;
  if (el.completedCount) el.completedCount.textContent = String(completed);
  if (el.totalCount) el.totalCount.textContent = String(total);
  if (el.progressFill) el.progressFill.style.width = `${percent}%`;
  if (el.progressBar) el.progressBar.setAttribute("aria-valuenow", String(percent));

  if (el.celebrationBox) {
    el.celebrationBox.classList.toggle("hidden", completed < total);
  }

  writeStorage(STORAGE_KEYS.checks, saved);
}

// 20. STEP 2 개인정보 안전 서약 체크리스트 관리
function updateSafetyChecklistUI() {
  const inputs = Array.from(document.querySelectorAll(".safety-check-input"));
  const total = inputs.length;
  let checkedCount = 0;
  const saved = {};

  inputs.forEach((input) => {
    const idx = input.getAttribute("data-safety-index");
    saved[idx] = input.checked;
    if (input.checked) checkedCount += 1;
    input.closest(".safety-check-item")?.classList.toggle("checked", input.checked);
  });

  const allDone = checkedCount === total && total > 0;
  if (el.safetyBadgeStatus) {
    el.safetyBadgeStatus.classList.toggle("is-complete", allDone);
    el.safetyBadgeStatus.textContent = allDone
      ? "🛡️ 개인정보·보안 수칙 확인 완료!"
      : `${checkedCount} / ${total} 확인됨`;
  }

  // 탭 버튼 옆 미니 진행 배지(0/4 → ✓)도 함께 동기화합니다.
  const tabBadge = document.getElementById("safetyTabBadge");
  if (tabBadge) {
    tabBadge.classList.toggle("is-complete", allDone);
    tabBadge.textContent = allDone ? "✓ 완료" : `${checkedCount}/${total}`;
  }

  writeStorage(STORAGE_KEYS.safetyChecks, saved);
}

// 21. STEP 0 생각 메모 제출 → 질문별 핵심 생각 잠금 해제 (Firebase Firestore + 로컬 체험 모드 자동 지원)
let firestoreDb = null;

function getFirestoreDb() {
  if (firestoreDb) return firestoreDb;
  if (
    typeof window.isFirebaseConfigured === "function" &&
    window.isFirebaseConfigured() &&
    typeof firebase !== "undefined" &&
    typeof firebase.firestore === "function"
  ) {
    if (!firebase.apps.length) {
      firebase.initializeApp(window.FIREBASE_CONFIG);
    }
    firestoreDb = firebase.firestore();
    return firestoreDb;
  }
  return null;
}

// 제출된 질문의 '핵심 생각' 잠금을 해제하고 배지·버튼 상태를 갱신합니다.
function setQuestionUnlocked(questionId, unlocked) {
  const isGithub = questionId === "github";
  const lockBox = document.getElementById(isGithub ? "lockGithub" : "lockAntigravity");
  const answerBox = document.getElementById(isGithub ? "thinkAnswerGithub" : "thinkAnswerAntigravity");
  const badge = document.getElementById(isGithub ? "submittedBadgeGithub" : "submittedBadgeAntigravity");
  const btn = document.getElementById(isGithub ? "submitGithubBtn" : "submitAntigravityBtn");

  if (lockBox) lockBox.classList.toggle("hidden", unlocked);
  if (answerBox) answerBox.classList.toggle("hidden", !unlocked);
  if (badge) badge.classList.toggle("hidden", !unlocked);
  if (btn) btn.textContent = unlocked ? "추가 생각 제출하기" : "제출하고 핵심 생각 보기";
}

// 메모를 Firebase Firestore(설정 시) 또는 로컬 브라우저(체험 모드)에 완전 익명으로 저장합니다.
async function saveAnonymousThought(questionId, text) {
  const db = getFirestoreDb();
  if (db) {
    await db.collection("thought_memos").add({
      questionId,
      text,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    return "live";
  }

  // Firebase 설정 전: 현재 브라우저(localStorage)에만 안전하게 저장하여 즉시 테스트 가능
  const list = readStorage(STORAGE_KEYS.demoThoughts, []);
  const safeList = Array.isArray(list) ? list : [];
  safeList.unshift({
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    questionId,
    text,
    createdAtMs: Date.now()
  });
  writeStorage(STORAGE_KEYS.demoThoughts, safeList.slice(0, 200));
  return "demo";
}

function initThinkSection() {
  const savedMemos = readStorage(STORAGE_KEYS.memos, { github: "", antigravity: "" });
  const savedSubmitted = readStorage(STORAGE_KEYS.submitted, { github: false, antigravity: false });

  const configs = [
    {
      id: "github",
      textarea: document.getElementById("memoGithub"),
      countEl: document.getElementById("charCountGithub"),
      errorEl: document.getElementById("errorGithub"),
      submitBtn: document.getElementById("submitGithubBtn")
    },
    {
      id: "antigravity",
      textarea: document.getElementById("memoAntigravity"),
      countEl: document.getElementById("charCountAntigravity"),
      errorEl: document.getElementById("errorAntigravity"),
      submitBtn: document.getElementById("submitAntigravityBtn")
    }
  ];

  configs.forEach(({ id, textarea, countEl, errorEl, submitBtn }) => {
    if (!textarea) return;

    // 이전 입력 초안과 제출(잠금 해제) 상태 복원
    textarea.value = savedMemos[id] || "";
    const updateCount = () => {
      if (countEl) countEl.textContent = `${textarea.value.length} / 500`;
    };
    updateCount();
    setQuestionUnlocked(id, Boolean(savedSubmitted[id]));

    textarea.addEventListener("input", () => {
      updateCount();
      if (errorEl) errorEl.classList.add("hidden");
      const cur = readStorage(STORAGE_KEYS.memos, { github: "", antigravity: "" });
      cur[id] = textarea.value;
      writeStorage(STORAGE_KEYS.memos, cur);
    });

    submitBtn?.addEventListener("click", async () => {
      const text = textarea.value.trim();
      if (!text) {
        if (errorEl) {
          errorEl.textContent = "간단한 한 줄이라도 나의 생각을 먼저 입력해 주세요!";
          errorEl.classList.remove("hidden");
        }
        textarea.focus();
        return;
      }

      if (text.length > 500) {
        if (errorEl) {
          errorEl.textContent = "메모는 최대 500자까지 작성할 수 있습니다.";
          errorEl.classList.remove("hidden");
        }
        return;
      }

      if (errorEl) errorEl.classList.add("hidden");
      submitBtn.disabled = true;
      submitBtn.textContent = "제출 중...";

      try {
        const mode = await saveAnonymousThought(id, text);
        const curSubmitted = readStorage(STORAGE_KEYS.submitted, { github: false, antigravity: false });
        curSubmitted[id] = true;
        writeStorage(STORAGE_KEYS.submitted, curSubmitted);

        setQuestionUnlocked(id, true);

        if (mode === "live") {
          showToast("제출 완료! 핵심 생각이 열렸습니다. 생각 모아보기에도 공유되었어요 ✨");
        } else {
          showToast("제출 완료! 핵심 생각이 열렸습니다. (로컬 체험 모드) ✨");
        }
      } catch (err) {
        if (errorEl) {
          errorEl.textContent = "제출 중 잠시 문제가 발생했습니다. 인터넷 연결을 확인한 뒤 다시 눌러 주세요.";
          errorEl.classList.remove("hidden");
        }
        const curSubmitted = readStorage(STORAGE_KEYS.submitted, { github: false, antigravity: false });
        setQuestionUnlocked(id, Boolean(curSubmitted[id]));
      } finally {
        submitBtn.disabled = false;
      }
    });
  });
}

// 22. 클립보드 복사 기능 (프롬프트 & 코드 공통)
async function copyTextById(targetId) {
  const targetEl = document.getElementById(targetId);
  if (!targetEl) return;
  const text = targetEl.textContent || "";

  try {
    await navigator.clipboard.writeText(text);
    showToast("복사되었습니다! 안티그래비티 채팅창에 붙여넣어 보세요 ✨");
  } catch (e) {
    // 구형 브라우저 대비 임시 textarea 복사
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
    showToast("복사되었습니다! ✨");
  }
}

// 23. GEMINI.md 파일 다운로드 기능
function downloadGeminiFile() {
  const blob = new Blob([GEMINI_RULES_TEXT], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "GEMINI.md";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("GEMINI.md 파일이 다운로드되었습니다! 📁");
}

// 24. 탭 전환 (STEP 4 예시 A / 예시 B) & STEP 1 클릭형 용어 알약(Chip)
const GLOSSARY_TERMS = {
  repo: {
    title: "저장소",
    en: "Repository",
    desc: "내 프로젝트 파일들을 모아두는 깃허브 속 ‘전용 폴더’입니다. 수업 과목별 폴더를 만드는 것과 똑같아요."
  },
  commit: {
    title: "커밋",
    en: "Commit",
    desc: "지금까지 작업한 내용에 “여기까지 완료!” 하고 저장 도장을 찍는 것입니다. 나중에 실수해도 이 도장 시점으로 돌아올 수 있어요."
  },
  push: {
    title: "푸시",
    en: "Push",
    desc: "내 컴퓨터에 도장 찍어둔 파일을 깃허브 인터넷 보관함으로 밀어 올리는(업로드하는) 작업입니다."
  },
  deploy: {
    title: "배포",
    en: "Deploy",
    desc: "깃허브에 올려둔 코드를 실제 학생과 동료 선생님이 접속할 수 있는 인터넷 웹사이트 주소로 공개하는 과정입니다."
  },
  vibe: {
    title: "바이브코딩",
    en: "Vibe Coding",
    desc: "어려운 프로그래밍 문법을 직접 외워 치지 않고, AI와 자연어로 대화하며 원하는 앱과 웹페이지를 만드는 방식입니다."
  },
  public: {
    title: "Public (공개 저장소)",
    en: "Public Repository",
    desc: "무료 웹사이트 배포(GitHub Pages)가 가능한 대신 전 세계 누구나 파일을 볼 수 있는 설정입니다. 그래서 학생 개인정보는 절대 올리면 안 됩니다!"
  }
};

function initGlossaryChips() {
  const chips = document.querySelectorAll(".glossary-chip[data-term]");
  const titleEl = document.getElementById("glossaryTermTitle");
  const enEl = document.getElementById("glossaryTermEn");
  const descEl = document.getElementById("glossaryTermDesc");
  if (!chips.length || !titleEl || !enEl || !descEl) return;

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.getAttribute("data-term");
      const info = GLOSSARY_TERMS[key];
      if (!info) return;

      chips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle("active", active);
        c.setAttribute("aria-selected", String(active));
      });

      titleEl.textContent = info.title;
      enEl.textContent = info.en;
      descEl.textContent = info.desc;
    });
  });
}

function initTabs() {
  document.querySelectorAll(".tab-group").forEach((group) => {
    const buttons = group.querySelectorAll(".tab-btn");
    const panels = group.querySelectorAll(".tab-panel");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-tab-target");
        buttons.forEach((b) => b.classList.toggle("active", b === btn));
        panels.forEach((p) => p.classList.toggle("active", p.id === targetId));
      });
    });
  });
}

// 25. 페이지 초기화 (DOM 로드 완료 시 실행)
function init() {
  // 참고용 정적 텍스트 주입
  if (el.geminiRulesContent) el.geminiRulesContent.textContent = GEMINI_RULES_TEXT;
  if (el.gitignoreContent) el.gitignoreContent.textContent = GITIGNORE_TEXT;
  if (el.deployYmlContent) el.deployYmlContent.textContent = DEPLOY_YML_TEXT;

  // 저장된 테마·OS·보기 방식 복원
  applyTheme(readStorage(STORAGE_KEYS.theme, "light"));
  applyOs(readStorage(STORAGE_KEYS.os, "windows"));

  // 저장된 프로필 복원
  const savedProfile = readStorage(STORAGE_KEYS.profile, {});
  if (el.inputUsername) el.inputUsername.value = savedProfile.username || "";
  if (el.inputRepo) el.inputRepo.value = savedProfile.repo || "";
  if (el.inputGitName) el.inputGitName.value = savedProfile.gitName || "";
  if (el.inputGitEmail) el.inputGitEmail.value = savedProfile.gitEmail || "";
  updatePersonalizedContent();

  // 저장된 단계 체크 상태 복원
  const savedChecks = readStorage(STORAGE_KEYS.checks, {});
  document.querySelectorAll(".step-checkbox").forEach((box) => {
    const key = box.getAttribute("data-step-check");
    box.checked = Boolean(savedChecks[key]);
    box.addEventListener("change", updateProgressUI);
  });
  updateProgressUI();

  // 저장된 개인정보 안전 체크리스트 복원
  const savedSafety = readStorage(STORAGE_KEYS.safetyChecks, {});
  document.querySelectorAll(".safety-check-input").forEach((input) => {
    const idx = input.getAttribute("data-safety-index");
    input.checked = Boolean(savedSafety[idx]);
    input.addEventListener("change", updateSafetyChecklistUI);
  });
  updateSafetyChecklistUI();

  // 시작 단계 복원 (?start=0 파라미터 지원)
  const params = new URLSearchParams(window.location.search);
  const startParam = params.get("start");
  if (startParam && STEP_ORDER.includes(startParam)) {
    state.currentStep = startParam;
  } else {
    const savedStep = readStorage(STORAGE_KEYS.currentStep, "0");
    state.currentStep = STEP_ORDER.includes(savedStep) ? savedStep : "0";
  }

  applyViewMode(readStorage(STORAGE_KEYS.viewMode, "step"));
  initThinkSection();
  initGlossaryChips();
  initTabs();

  // 이벤트 연결: 설정 드로어
  el.openSettingsBtn?.addEventListener("click", openSettingsDrawer);
  el.step5OpenSettingsBtn?.addEventListener("click", openSettingsDrawer);
  el.closeSettingsBtn?.addEventListener("click", closeSettingsDrawer);
  el.settingsBackdrop?.addEventListener("click", closeSettingsDrawer);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSettingsDrawer();
  });

  // 이벤트 연결: 테마 / OS / 보기 방식 전환
  el.themeToggle?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    applyTheme(cur === "dark" ? "light" : "dark");
  });

  document.querySelectorAll("[data-os-switch]").forEach((btn) => {
    btn.addEventListener("click", () => applyOs(btn.getAttribute("data-os-switch")));
  });

  document.querySelectorAll("[data-view-switch]").forEach((btn) => {
    btn.addEventListener("click", () => applyViewMode(btn.getAttribute("data-view-switch")));
  });

  // 이벤트 연결: 내 정보 입력 시 실시간 저장 & 프롬프트 치환
  [el.inputUsername, el.inputRepo, el.inputGitName, el.inputGitEmail].forEach((input) => {
    input?.addEventListener("input", () => {
      writeStorage(STORAGE_KEYS.profile, {
        username: el.inputUsername?.value || "",
        repo: el.inputRepo?.value || "",
        gitName: el.inputGitName?.value || "",
        gitEmail: el.inputGitEmail?.value || ""
      });
      updatePersonalizedContent();
    });
  });

  // 이벤트 연결: 상단 점 인디케이터 클릭 이동
  document.querySelectorAll(".step-nav-item[data-nav-step]").forEach((btn) => {
    btn.addEventListener("click", () => goToStep(btn.getAttribute("data-nav-step"), true));
  });

  // 이벤트 연결: 하단 이전/다음 단계 이동 버튼
  el.prevStepBtn?.addEventListener("click", () => {
    const idx = STEP_ORDER.indexOf(state.currentStep);
    if (idx > 0) goToStep(STEP_ORDER[idx - 1], true);
  });

  el.nextStepBtn?.addEventListener("click", () => {
    const idx = STEP_ORDER.indexOf(state.currentStep);
    // 숫자 단계(0~7)에서 '완료하고 다음 단계로'를 누르면 해당 단계 체크도 자동 완료!
    if (state.currentStep !== "faq") {
      const curCheck = document.querySelector(`.step-checkbox[data-step-check="${state.currentStep}"]`);
      if (curCheck && !curCheck.checked) {
        curCheck.checked = true;
        updateProgressUI();
      }
    }
    if (idx < STEP_ORDER.length - 1) {
      goToStep(STEP_ORDER[idx + 1], true);
    } else {
      goToStep("0", true);
    }
  });

  // 이벤트 연결: 복사 버튼 및 파일 다운로드
  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", () => copyTextById(btn.getAttribute("data-copy-target")));
  });

  el.downloadGeminiBtn?.addEventListener("click", downloadGeminiFile);

  // 이벤트 연결: 체크·메모 초기화
  el.resetProgressBtn?.addEventListener("click", () => {
    document.querySelectorAll(".step-checkbox").forEach((b) => { b.checked = false; });
    document.querySelectorAll(".safety-check-input").forEach((b) => { b.checked = false; });
    if (el.memoGithub) el.memoGithub.value = "";
    if (el.memoAntigravity) el.memoAntigravity.value = "";
    const countGithub = document.getElementById("charCountGithub");
    const countAgy = document.getElementById("charCountAntigravity");
    if (countGithub) countGithub.textContent = "0 / 500";
    if (countAgy) countAgy.textContent = "0 / 500";
    writeStorage(STORAGE_KEYS.memos, { github: "", antigravity: "" });
    writeStorage(STORAGE_KEYS.submitted, { github: false, antigravity: false });
    setQuestionUnlocked("github", false);
    setQuestionUnlocked("antigravity", false);
    updateProgressUI();
    updateSafetyChecklistUI();
    showToast("체크 상태와 메모 잠금 상태가 초기화되었습니다.");
  });
}

document.addEventListener("DOMContentLoaded", init);
