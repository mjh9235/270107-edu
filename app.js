/* ==========================================================================
   초보 바이브코더용 가이드 웹사이트 상호작용 스크립트 (app.js)
   - 이 파일은 서버로 아무 정보도 보내지 않고, 내 브라우저 안에서만 동작합니다.
   - 주요 기능:
     1) 첫 접속 OS 선택(Windows / macOS) 및 OS별 명령어·단축키 자동 전환
     2) 보기 방식 전환 ("단계별 보기" ↔ "전체 보기") + 완료 시 다음 단계 자동 이동
     3) GEMINI.md / .gitignore / deploy.yml 전문 표시 및 파일 다운로드
     4) 내 정보 입력 시 모든 명령어·프롬프트·배포 주소 실시간 자동 변경
     5) 단계별 완료 체크 및 상단 진행률 바 저장 (localStorage)
     6) 모든 코드 블록 원클릭 복사 (file:// 로컬 실행 환경에서도 동작)
   ========================================================================== */

// 1. localStorage에 저장할 때 사용할 고유 키 이름들
const STORAGE_KEYS = {
  theme: "vibe-guide-theme",
  progress: "vibe-guide-progress",
  config: "vibe-guide-config",
  os: "vibe-guide-os",
  viewMode: "vibe-guide-view-mode",
  currentStep: "vibe-guide-current-step"
};

// 2. 단계별 보기에서 순서대로 이동할 단계 ID 목록 및 캡션
const STEP_ORDER = ["0", "1", "2", "3", "4", "5", "6", "faq"];
const STEP_CAPTIONS = {
  "0": "STEP 0 · 전체 흐름 한눈에 보기",
  "1": "STEP 1 · 전역 규칙(GEMINI.md) 등록",
  "2": "STEP 2 · Git · GitHub 로그인",
  "3": "STEP 3 · GitHub 빈 저장소 만들기",
  "4": "STEP 4 · 보안 점검 및 첫 푸시",
  "5": "STEP 5 · GitHub Pages 자동 배포",
  "6": "STEP 6 · 자동 배포 테스트",
  faq: "FAQ · 자주 생기는 오류 해결"
};

// 3. 입력칸이 비어 있을 때 보여줄 예시 기본값
const DEFAULT_CONFIG = {
  username: "my-github-id",
  repo: "my-first-website",
  gitName: "홍길동",
  gitEmail: "example@gmail.com"
};

// 4. Windows / macOS 별 안내 문구·명령어 사전
const OS_CONTENT = {
  windows: {
    brandSub: "Windows PowerShell · 방법 B",
    heroEyebrow: "Windows 10 / 11 · PowerShell · GitHub Pages",
    defaultFolder: "$HOME\\Desktop\\my-first-website",
    folderPlaceholder: "예: $HOME\\Desktop\\my-first-website",
    step1Heading: "Windows PowerShell 열고 전역 규칙(GEMINI.md) 등록하기",
    step1Open: "PowerShell 열기: 키보드의 윈도우 키(⊞)를 누르고 PowerShell을 입력한 뒤 Windows PowerShell을 클릭합니다.",
    step1Paste: "아래 명령어를 한 줄씩 복사해 PowerShell 창에 붙여넣고(Ctrl + V 또는 우클릭) Enter를 누릅니다.",
    step1Cmd1Label: "PowerShell · ① 설정 폴더 만들기",
    step1Cmd1: 'New-Item -ItemType Directory -Force "$HOME\\.gemini\\config"',
    step1Cmd1Note: "→ 화면에 폴더 경로가 표시되면 성공입니다.",
    step1Cmd2Label: "PowerShell · ② 빈 규칙 파일 만들기 (기존 내용 보호)",
    step1Cmd2: 'if (!(Test-Path "$HOME\\.gemini\\config\\GEMINI.md")) { New-Item -ItemType File "$HOME\\.gemini\\config\\GEMINI.md" }',
    step1Cmd2Note: "→ 이미 파일이 있다면 내용을 지우지 않고 그대로 유지합니다.",
    step1Cmd3Label: "PowerShell · ③ 메모장으로 규칙 파일 열기",
    step1Cmd3: 'notepad "$HOME\\.gemini\\config\\GEMINI.md"',
    step1Cmd3Note: "→ 열린 메모장 맨 위 제목이 GEMINI.md인지 확인하세요.",
    step1SaveNote: "→ 메모장에 붙여넣고 Ctrl + S로 저장한 뒤 창을 닫으세요. Antigravity를 껐다 다시 켜고 새 대화에서 “적용된 전역 규칙을 알려줘”라고 물어보면 확인 끝!",
    step2Cmd1Label: "PowerShell · ① Git 설치 (이미 있으면 생략 가능)",
    step2Cmd1: "winget install --id Git.Git -e --source winget",
    step2Cmd1Note: "→ 설치가 끝난 뒤 PowerShell 창을 한 번 닫았다가 다시 열어 주세요.",
    step2Cmd2Label: "PowerShell · ② 내 작성자 정보 등록 (커밋 기록용)",
    step2Cmd3Label: "PowerShell · ③ GitHub CLI(gh) 설치",
    step2Cmd3: "winget install --id GitHub.cli -e --source winget",
    step2Cmd3Note: "→ 설치 후 PowerShell을 한 번 닫았다 다시 여세요.",
    step2Cmd4Label: "PowerShell · ④ 브라우저로 GitHub 로그인",
    tabDirectBtn: "PowerShell에 직접 입력",
    step4DirectDesc: "직접 해보고 싶다면 PowerShell에 아래 명령어를 순서대로 입력하세요.",
    step4DirectLabel: "PowerShell · 첫 연결 및 푸시",
    step6RefreshKey: "Ctrl + F5",
    faqShellTitle: "PowerShell",
    faqShellBody: "설치 직후에는 현재 열려 있는 PowerShell 창이 새 프로그램을 아직 인식하지 못합니다. PowerShell 창을 완전히 닫았다가 다시 열어 시도해 보세요.",
    faqPathExample: 'cd "$HOME\\Desktop\\Antigravity\\인공지능 신호등"',
    faqDragTip: "가장 쉬운 방법은 cd 만 입력하고 띄어쓰기 한 칸 뒤, 파일 탐색기에서 폴더를 PowerShell 창으로 끌어다 놓는 것입니다.",
    faqRefreshKey: "Ctrl + Shift + R 또는 Ctrl + F5",
    shortcutTitle: "🪟 PowerShell 필수 단축키",
    shortcuts: [
      { label: "열기", key: "Win → PowerShell" },
      { label: "붙여넣기", key: "Ctrl + V" },
      { label: "저장", key: "Ctrl + S" },
      { label: "강력 새로고침", key: "Ctrl + F5" }
    ]
  },
  macos: {
    brandSub: "macOS 터미널 · 방법 B",
    heroEyebrow: "macOS · 터미널(Terminal) · GitHub Pages",
    defaultFolder: "~/Desktop/my-first-website",
    folderPlaceholder: "예: ~/Desktop/my-first-website",
    step1Heading: "macOS 터미널 열고 전역 규칙(GEMINI.md) 등록하기",
    step1Open: "터미널 열기: 키보드에서 Cmd + Space를 누르고 “터미널”을 입력한 뒤 Enter를 누릅니다.",
    step1Paste: "아래 명령어를 한 줄씩 복사해 터미널 창에 붙여넣고(Cmd + V) Enter를 누릅니다.",
    step1Cmd1Label: "macOS 터미널 · ① 설정 폴더 만들기",
    step1Cmd1: "mkdir -p ~/.gemini/config",
    step1Cmd1Note: "→ 아무 오류 없이 다음 줄로 넘어가면 성공입니다.",
    step1Cmd2Label: "macOS 터미널 · ② 빈 규칙 파일 만들기 (기존 내용 보호)",
    step1Cmd2: "touch ~/.gemini/config/GEMINI.md",
    step1Cmd2Note: "→ 이미 파일이 있어도 기존 내용을 지우지 않으니 안심하세요.",
    step1Cmd3Label: "macOS 터미널 · ③ 텍스트 편집기로 규칙 파일 열기",
    step1Cmd3: "open -e ~/.gemini/config/GEMINI.md",
    step1Cmd3Note: "→ 열린 텍스트 편집기 맨 위 제목이 GEMINI.md인지 확인하세요.",
    step1SaveNote: "→ 텍스트 편집기에 붙여넣고 Cmd + S로 저장한 뒤 창을 닫으세요. Antigravity를 껐다 다시 켜고 새 대화에서 “적용된 전역 규칙을 알려줘”라고 물어보면 확인 끝!",
    step2Cmd1Label: "macOS 터미널 · ① Git 설치 (이미 있으면 생략 가능)",
    step2Cmd1: "xcode-select --install",
    step2Cmd1Note: "→ 팝업이 뜨면 “설치”를 눌러 주세요. 이미 설치되어 있다면 안내 메시지가 나옵니다.",
    step2Cmd2Label: "macOS 터미널 · ② 내 작성자 정보 등록 (커밋 기록용)",
    step2Cmd3Label: "macOS 터미널 · ③ GitHub CLI(gh) 공식 설치 파일 열기",
    step2Cmd3: "open https://cli.github.com",
    step2Cmd3Note: "→ 열리는 페이지에서 Download for macOS를 눌러 일반 프로그램처럼 설치(.pkg 더블클릭)한 뒤 터미널을 다시 열어 주세요.",
    step2Cmd4Label: "macOS 터미널 · ④ 브라우저로 GitHub 로그인",
    tabDirectBtn: "터미널에 직접 입력",
    step4DirectDesc: "직접 해보고 싶다면 macOS 터미널에 아래 명령어를 순서대로 입력하세요.",
    step4DirectLabel: "macOS 터미널 · 첫 연결 및 푸시",
    step6RefreshKey: "Cmd + Shift + R",
    faqShellTitle: "터미널",
    faqShellBody: "설치 직후에는 현재 열려 있는 터미널 창이 새 프로그램을 아직 인식하지 못할 수 있습니다. 터미널을 완전히 종료(Cmd + Q)했다가 다시 열어 시도해 보세요.",
    faqPathExample: 'cd ~/Desktop/Antigravity/"인공지능 신호등"',
    faqDragTip: "가장 쉬운 방법은 cd 만 입력하고 띄어쓰기 한 칸 뒤, Finder에서 폴더를 터미널 창으로 끌어다 놓는 것입니다.",
    faqRefreshKey: "Cmd + Shift + R",
    shortcutTitle: "🍎 터미널 필수 단축키",
    shortcuts: [
      { label: "열기", key: "Cmd + Space → 터미널" },
      { label: "붙여넣기", key: "Cmd + V" },
      { label: "저장", key: "Cmd + S" },
      { label: "강력 새로고침", key: "Cmd + Shift + R" }
    ]
  }
};

// 5. GEMINI.md 규칙 전문 (Firebase + GitHub 자동 배포 버전)
const GEMINI_RULES_TEXT = `# 프로젝트 개발 규칙

1. **무조건 한국어로 답변할 것**
   - 모든 생각(Thought)과 사용자 응답은 반드시 자연스러운 한국어로 작성할 것.
   - 변수명이나 코드 내의 영문은 그대로 두되, 주석이나 설명은 한국어를 사용할 것.

2. **안전성 우선 (사전 동의 필수)**
   - 기존의 잘 돌아가는 코드를 대폭 수정하거나, 파일을 삭제하기 전에는 반드시 사용자에게 \`"이렇게 변경해도 될까요?"\`라고 물어보고 승인을 얻은 후 진행할 것.

3. **단계별 계획(Planning) 수립**
   - 복잡한 기능을 구현할 때는, 코드를 짜기 전에 먼저 Implementation Plan(구현 계획)을 마크다운 아티팩트로 정리하여 사용자에게 보여줄 것.

4. **친절하고 충분한 코드 설명 (교육용)**
   - 사용자는 전문 개발자가 아닌 코딩 초보자(교육자)입니다.
   - 코드를 작성하거나 수정할 때마다 단순히 코드만 던져주지 말고, 각 로직이 어떤 역할을 하는지 한글 주석과 함께 아주 상세히 설명해 줄 것.

5. **코드 생략 절대 금지 (Copy & Paste 보장)**
   - 초보자는 코드가 생략되면 어디에 붙여넣어야 할지 모릅니다.
   - 코드를 출력할 때 \`// ... 기존 코드 ...\` 형태로 생략하지 말고, 바로 복사해서 덮어쓸 수 있도록 수정된 전체 코드를 제공할 것.

6. **단계별 진행 (Step-by-Step)**
   - 한 번에 너무 많은 파일이나 복잡한 기능을 한꺼번에 수정하지 말 것.
   - 하나의 기능이 완벽하게 작동하는지 확인받은 후 다음 단계로 넘어갈 것.

7. **Firebase 데이터 구조 및 보안 규칙 관리**
   - Firebase 관련 설정 및 보안 규칙 파일(\`firebase.json\`, \`firestore.rules\`, \`firestore.indexes.json\`, \`storage.rules\` 등)은 프로젝트 내에 흩어지지 않도록 표준 위치 또는 \`firebase/\` 전용 폴더 안에 모아서 정리할 것.
   - Firestore 컬렉션/문서 구조 설계나 보안 규칙 변경 이력 문서를 생성할 때는 파일명 앞에 \`000_\` 형태의 순서 번호를 반드시 붙여서 전용 폴더(예: \`firebase/docs\` 또는 \`firebase/migrations\`)에 저장할 것 (예: \`001_init_users_collection.md\`).
   - Firestore 및 Storage 보안 규칙 작성 시 \`allow read, write: if true;\` 같은 전체 허용 설정은 절대 사용하지 말고, 반드시 인증(\`request.auth != null\`) 및 권한 검증을 적용할 것.
   - 서비스 계정 키(\`serviceAccountKey.json\` 등)와 환경 변수 파일(\`.env\`)은 절대 코드에 하드코딩하거나 GitHub에 올리지 않도록 \`.gitignore\`에 반드시 등록할 것.

8. **강력한 보안 및 암호화 (최우선 과제)**
   - 개발 시 보안을 최우선으로 고려할 것.
   - 사용자의 개인정보나 민감한 데이터(학생 정보, 비밀번호 등)를 다룰 때는 데이터베이스 전달 및 저장 전 반드시 암호화 로직을 적용할 것.

9. **GitHub 자동 배포 (커밋 및 푸시)**
   - 기능 수정이 완료되고 빌드가 오류 없이 통과하면, 변경 사항을 의미 있는 한글 커밋 메시지로 커밋한 뒤 GitHub 저장소에 푸시할 것.
   - 커밋 및 푸시 전에 \`.env\`, API 키, 서비스 계정 키, 비밀번호 등 민감한 파일이 포함되지 않았는지(\`.gitignore\` 적용 여부) 반드시 확인할 것.
   - 빌드가 실패하거나 기존 기능에 큰 변경/삭제가 포함된 경우에는 자동으로 푸시하지 말고 사용자에게 상황을 보고하고 승인을 받을 것.`;

// 6. 민감한 파일 유출을 막아주는 .gitignore 권장 내용
const GITIGNORE_TEXT = `# 환경 변수 및 비밀 키 파일 (절대 GitHub에 올리지 않기!)
.env
.env.*
*.pem
*.key
serviceAccountKey.json
firebase-adminsdk-*.json

# 패키지 및 빌드 결과물
node_modules/
dist/
build/

# 운영체제 및 에디터 임시 파일
.DS_Store
Thumbs.db
desktop.ini
.vscode/
.idea/

# 로그 파일
*.log`;

// 7. 방법 B: GitHub Pages 자동 배포 워크플로우(.github/workflows/deploy.yml) 내용
const DEPLOY_YML_TEXT = `# 워크플로우 이름 (GitHub Actions 탭에 표시됩니다)
name: Deploy static site to GitHub Pages

# 언제 실행할지 정합니다
on:
  # main 브랜치에 코드가 푸시될 때마다 자동 실행
  push:
    branches: ["main"]
  # GitHub Actions 탭에서 수동으로도 실행 버튼 활성화
  workflow_dispatch:

# GitHub Pages 배포에 필요한 최소 권한만 부여합니다 (보안 원칙)
permissions:
  contents: read
  pages: write
  id-token: write

# 동시에 여러 번 푸시될 때 이전 배포와 충돌하지 않게 순서대로 처리
concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  deploy:
    # 배포 대상 환경 이름
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    # GitHub이 무료로 제공하는 우분투 컴퓨터에서 실행
    runs-on: ubuntu-latest
    steps:
      # 1단계: 저장소 코드 가져오기
      - name: Checkout repository
        uses: actions/checkout@v4

      # 2단계: GitHub Pages 배포 환경 준비
      - name: Setup Pages
        uses: actions/configure-pages@v5

      # 3단계: 프로젝트 최상위 폴더(.)의 정적 파일을 배포 묶음으로 업로드
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: '.'

      # 4단계: 실제 GitHub Pages 주소로 공개 배포
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4`;

// 8. 현재 앱 상태 (OS, 보기 모드, 현재 단계)
const state = {
  os: "windows",
  viewMode: "step", // "step" (단계별 보기) 또는 "all" (전체 보기)
  currentStep: "0"
};

// 9. 자주 사용하는 DOM 요소들을 미리 찾아 둡니다.
const elements = {
  osModal: document.getElementById("osModal"),
  brandSub: document.getElementById("brandSub"),
  heroEyebrowText: document.getElementById("heroEyebrowText"),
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

  // 통합 설정 드로어 및 점 인디케이터 캡션
  openSettingsBtn: document.getElementById("openSettingsBtn"),
  closeSettingsBtn: document.getElementById("closeSettingsBtn"),
  settingsDrawer: document.getElementById("settingsDrawer"),
  settingsBackdrop: document.getElementById("settingsBackdrop"),
  currentStepCaption: document.getElementById("currentStepCaption"),
  shortcutBarTitle: document.getElementById("shortcutBarTitle"),
  shortcutBarItems: document.getElementById("shortcutBarItems"),

  // 단계별 보기 하단 이동 바
  prevStepBtn: document.getElementById("prevStepBtn"),
  nextStepBtn: document.getElementById("nextStepBtn"),
  stepPagerIndicator: document.getElementById("stepPagerIndicator"),

  // 내 정보 입력칸 및 폴더 선택 버튼
  inputUsername: document.getElementById("inputUsername"),
  inputRepo: document.getElementById("inputRepo"),
  inputGitName: document.getElementById("inputGitName"),
  inputGitEmail: document.getElementById("inputGitEmail"),
  inputFolder: document.getElementById("inputFolder"),
  pickFolderBtn: document.getElementById("pickFolderBtn"),
  folderFallbackInput: document.getElementById("folderFallbackInput"),

  // OS별 동적 영역
  step1Heading: document.getElementById("step1Heading"),
  step1OpenInstruction: document.getElementById("step1OpenInstruction"),
  step1PasteInstruction: document.getElementById("step1PasteInstruction"),
  step1Cmd1Label: document.getElementById("step1Cmd1Label"),
  cmdPsMkdir: document.getElementById("cmd-ps-mkdir"),
  step1Cmd1Note: document.getElementById("step1Cmd1Note"),
  step1Cmd2Label: document.getElementById("step1Cmd2Label"),
  cmdPsTouch: document.getElementById("cmd-ps-touch"),
  step1Cmd2Note: document.getElementById("step1Cmd2Note"),
  step1Cmd3Label: document.getElementById("step1Cmd3Label"),
  cmdPsOpen: document.getElementById("cmd-ps-open"),
  step1Cmd3Note: document.getElementById("step1Cmd3Note"),
  step1SaveNote: document.getElementById("step1SaveNote"),
  step2Cmd1Label: document.getElementById("step2Cmd1Label"),
  cmdGitInstall: document.getElementById("cmd-git-install"),
  step2Cmd1Note: document.getElementById("step2Cmd1Note"),
  step2Cmd2Label: document.getElementById("step2Cmd2Label"),
  step2Cmd3Label: document.getElementById("step2Cmd3Label"),
  cmdGhInstall: document.getElementById("cmd-gh-install"),
  step2Cmd3Note: document.getElementById("step2Cmd3Note"),
  step2Cmd4Label: document.getElementById("step2Cmd4Label"),
  tabDirectBtn: document.getElementById("tabDirectBtn"),
  step4DirectDesc: document.getElementById("step4DirectDesc"),
  step4DirectLabel: document.getElementById("step4DirectLabel"),
  step6RefreshKey: document.getElementById("step6RefreshKey"),
  faqShellTitle: document.getElementById("faqShellTitle"),
  faqShellBody: document.getElementById("faqShellBody"),
  faqPathExample: document.getElementById("faqPathExample"),
  faqDragTip: document.getElementById("faqDragTip"),
  faqRefreshKey: document.getElementById("faqRefreshKey"),

  // 내 정보 치환 표시 영역
  previewUrl: document.getElementById("previewUrl"),
  finalSiteUrl: document.getElementById("finalSiteUrl"),
  inlineRepoName: document.getElementById("inlineRepoName"),
  inlineRepoPage: document.getElementById("inlineRepoPage"),
  cmdGitConfig: document.getElementById("cmd-git-config"),
  cmdRepoUrl: document.getElementById("cmd-repo-url"),
  promptFirstPush: document.getElementById("prompt-first-push"),
  cmdFirstPush: document.getElementById("cmd-first-push"),

  // 고정 텍스트 코드 블록
  geminiRulesContent: document.getElementById("geminiRulesContent"),
  gitignoreContent: document.getElementById("gitignoreContent"),
  deployYmlContent: document.getElementById("deployYmlContent")
};

let toastTimer = null;
let autoAdvanceTimer = null;

/**
 * 안전한 localStorage 읽기 함수
 */
function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

/**
 * 안전한 localStorage 쓰기 함수
 */
function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // 저장 공간이 차단된 환경에서는 조용히 무시합니다.
  }
}

/**
 * 화면 하단에 짧은 알림 메시지(토스트)를 띄웁니다.
 */
function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");

  if (toastTimer) {
    clearTimeout(toastTimer);
  }
  toastTimer = setTimeout(() => {
    elements.toast.classList.remove("show");
  }, 2200);
}

/**
 * 클립보드 복사 함수 (https 및 file:// 환경 모두 지원)
 */
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    showToast("복사되었습니다! 원하는 곳에 붙여넣기 하세요.");
  } catch (error) {
    showToast("복사에 실패했습니다. 직접 드래그해서 복사해 주세요.");
  }
}

/**
 * 현재 선택된 OS에 맞춰 모든 명령어, 안내 문구, FAQ를 업데이트합니다.
 * - XSS 방지를 위해 textContent만 사용합니다.
 */
function applyOS(os, { save = true, notify = false } = {}) {
  const safeOS = os === "macos" ? "macos" : "windows";
  state.os = safeOS;
  const content = OS_CONTENT[safeOS];

  if (save) {
    writeStorage(STORAGE_KEYS.os, safeOS);
  }

  // 상단 OS 세그먼트 버튼 활성 표시 업데이트
  document.querySelectorAll("[data-os-switch]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-os-switch") === safeOS);
  });

  // 헤더 / 히어로 / 입력칸 플레이스홀더 업데이트 (삭제된 요소가 있어도 안전하게 처리)
  if (elements.brandSub) {
    elements.brandSub.textContent = content.brandSub;
  }
  if (elements.heroEyebrowText) {
    elements.heroEyebrowText.textContent = content.heroEyebrow;
  }
  elements.inputFolder.placeholder = content.folderPlaceholder;

  // STEP 1 업데이트
  elements.step1Heading.textContent = content.step1Heading;
  elements.step1OpenInstruction.textContent = content.step1Open;
  elements.step1PasteInstruction.textContent = content.step1Paste;
  elements.step1Cmd1Label.textContent = content.step1Cmd1Label;
  elements.cmdPsMkdir.textContent = content.step1Cmd1;
  elements.step1Cmd1Note.textContent = content.step1Cmd1Note;
  elements.step1Cmd2Label.textContent = content.step1Cmd2Label;
  elements.cmdPsTouch.textContent = content.step1Cmd2;
  elements.step1Cmd2Note.textContent = content.step1Cmd2Note;
  elements.step1Cmd3Label.textContent = content.step1Cmd3Label;
  elements.cmdPsOpen.textContent = content.step1Cmd3;
  elements.step1Cmd3Note.textContent = content.step1Cmd3Note;
  elements.step1SaveNote.textContent = content.step1SaveNote;

  // STEP 2 업데이트
  elements.step2Cmd1Label.textContent = content.step2Cmd1Label;
  elements.cmdGitInstall.textContent = content.step2Cmd1;
  elements.step2Cmd1Note.textContent = content.step2Cmd1Note;
  elements.step2Cmd2Label.textContent = content.step2Cmd2Label;
  elements.step2Cmd3Label.textContent = content.step2Cmd3Label;
  elements.cmdGhInstall.textContent = content.step2Cmd3;
  elements.step2Cmd3Note.textContent = content.step2Cmd3Note;
  elements.step2Cmd4Label.textContent = content.step2Cmd4Label;

  // STEP 4 / STEP 6 / FAQ 업데이트
  elements.tabDirectBtn.textContent = content.tabDirectBtn;
  elements.step4DirectDesc.textContent = content.step4DirectDesc;
  elements.step4DirectLabel.textContent = content.step4DirectLabel;
  elements.step6RefreshKey.textContent = content.step6RefreshKey;
  elements.faqShellTitle.textContent = content.faqShellTitle;
  elements.faqShellBody.textContent = content.faqShellBody;
  elements.faqPathExample.textContent = content.faqPathExample;
  elements.faqDragTip.textContent = content.faqDragTip;
  elements.faqRefreshKey.textContent = content.faqRefreshKey;

  // 단계 최상단 OS별 단축키 상시 안내 바 업데이트 (XSS 방지를 위해 DOM 요소로 안전하게 생성)
  if (elements.shortcutBarTitle && elements.shortcutBarItems) {
    elements.shortcutBarTitle.textContent = content.shortcutTitle;
    elements.shortcutBarItems.textContent = "";
    content.shortcuts.forEach((item) => {
      const wrap = document.createElement("span");
      wrap.className = "shortcut-item";

      const labelText = document.createTextNode(`${item.label} `);
      const kbd = document.createElement("kbd");
      kbd.textContent = item.key;

      wrap.appendChild(labelText);
      wrap.appendChild(kbd);
      elements.shortcutBarItems.appendChild(wrap);
    });
  }

  // 폴더 경로가 들어가는 명령어들도 새 OS에 맞게 다시 렌더링
  renderDynamicContent();

  if (notify) {
    const label = safeOS === "macos" ? "macOS(터미널)" : "Windows(PowerShell)";
    showToast(`${label} 기준으로 가이드를 전환했습니다.`);
  }
}

/**
 * 현재 입력칸의 값을 읽고, 비어 있으면 선택된 OS에 맞는 기본 예시 값을 반환합니다.
 */
function getActiveConfig() {
  const defaultFolder = OS_CONTENT[state.os].defaultFolder;
  return {
    username: elements.inputUsername.value.trim() || DEFAULT_CONFIG.username,
    repo: elements.inputRepo.value.trim() || DEFAULT_CONFIG.repo,
    gitName: elements.inputGitName.value.trim() || DEFAULT_CONFIG.gitName,
    gitEmail: elements.inputGitEmail.value.trim() || DEFAULT_CONFIG.gitEmail,
    folder: elements.inputFolder.value.trim() || defaultFolder
  };
}

/**
 * 입력된 내 정보에 맞춰 페이지 안의 모든 명령어·주소·프롬프트를 즉시 갱신합니다.
 */
function renderDynamicContent() {
  const cfg = getActiveConfig();
  const repoPageUrl = `https://github.com/${cfg.username}/${cfg.repo}`;
  const repoGitUrl = `${repoPageUrl}.git`;
  const siteUrl = `https://${cfg.username}.github.io/${cfg.repo}/`;

  elements.previewUrl.textContent = siteUrl;
  elements.finalSiteUrl.textContent = siteUrl;
  elements.inlineRepoName.textContent = cfg.repo;
  elements.inlineRepoPage.textContent = repoPageUrl;
  elements.cmdRepoUrl.textContent = repoGitUrl;

  elements.cmdGitConfig.textContent =
    `git config --global user.name "${cfg.gitName}"\n` +
    `git config --global user.email "${cfg.gitEmail}"`;

  elements.promptFirstPush.textContent =
    `이 프로젝트에 .gitignore가 잘 설정되어 있는지(.env, API 키, Firebase 서비스 계정 키, node_modules 제외) 확인하고, ` +
    `Git을 초기화해서 아래 GitHub 저장소에 연결한 뒤 첫 커밋과 푸시를 해줘.\n` +
    `저장소 주소: ${repoGitUrl}`;

  elements.cmdFirstPush.textContent =
    `cd "${cfg.folder}"\n` +
    `git init\n` +
    `git branch -M main\n` +
    `git add .\n` +
    `git status\n` +
    `git commit -m "첫 프로젝트 업로드"\n` +
    `git remote add origin ${repoGitUrl}\n` +
    `git push -u origin main`;
}

/**
 * 입력칸 상태를 저장하고 화면을 갱신합니다.
 */
function saveAndRenderConfig() {
  const rawConfig = {
    username: elements.inputUsername.value,
    repo: elements.inputRepo.value,
    gitName: elements.inputGitName.value,
    gitEmail: elements.inputGitEmail.value,
    folder: elements.inputFolder.value
  };
  writeStorage(STORAGE_KEYS.config, rawConfig);
  renderDynamicContent();
}

/**
 * 저장된 내 정보 입력값을 복원합니다.
 */
function loadSavedConfig() {
  const saved = readStorage(STORAGE_KEYS.config, {});
  elements.inputUsername.value = saved.username || "";
  elements.inputRepo.value = saved.repo || "";
  elements.inputGitName.value = saved.gitName || "";
  elements.inputGitEmail.value = saved.gitEmail || "";
  elements.inputFolder.value = saved.folder || "";
}

/**
 * 보기 방식 전환 ("step": 단계별 보기, "all": 전체 보기)
 */
function applyViewMode(mode, { save = true, notify = false } = {}) {
  const safeMode = mode === "all" ? "all" : "step";
  state.viewMode = safeMode;

  if (save) {
    writeStorage(STORAGE_KEYS.viewMode, safeMode);
  }

  document.body.classList.toggle("view-step", safeMode === "step");

  // 보기 방식 세그먼트 버튼 활성 표시
  document.querySelectorAll("[data-view-switch]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-view-switch") === safeMode);
  });

  // 현재 단계 카드 및 하단 이동 바 갱신
  setCurrentStep(state.currentStep, { scroll: false, save: false });

  if (notify) {
    const label = safeMode === "step" ? "단계별 보기 (한 페이지씩)" : "전체 보기";
    showToast(`${label} 모드로 전환했습니다.`);
  }
}

/**
 * 단계별 보기에서 현재 보여줄 단계를 지정하고, 상단 목차·하단 버튼을 갱신합니다.
 */
function setCurrentStep(stepId, { scroll = true, save = true } = {}) {
  const safeStep = STEP_ORDER.includes(stepId) ? stepId : "0";
  state.currentStep = safeStep;

  if (save) {
    writeStorage(STORAGE_KEYS.currentStep, safeStep);
  }

  // 모든 카드 중 현재 단계 카드에만 is-current 클래스 부여
  document.querySelectorAll(".step-card").forEach((card) => {
    card.classList.toggle("is-current", card.getAttribute("data-step") === safeStep);
  });

  // 점 진행 인디케이터 활성 표시 및 현재 단계 캡션 갱신
  document.querySelectorAll(".step-nav-item").forEach((item) => {
    item.classList.toggle("active", item.getAttribute("data-nav-step") === safeStep);
  });
  if (elements.currentStepCaption) {
    elements.currentStepCaption.textContent = STEP_CAPTIONS[safeStep] || "";
  }

  // 하단 이전/다음 버튼 상태 업데이트
  const idx = STEP_ORDER.indexOf(safeStep);
  elements.prevStepBtn.disabled = idx <= 0;

  if (safeStep === "faq") {
    elements.stepPagerIndicator.textContent = "부록 · 오류 해결 FAQ";
    elements.nextStepBtn.textContent = "처음(STEP 0)으로 →";
  } else if (safeStep === "6") {
    elements.stepPagerIndicator.textContent = "STEP 6 / 6 (마지막 단계)";
    elements.nextStepBtn.textContent = "완료하고 FAQ 보기 →";
  } else {
    elements.stepPagerIndicator.textContent = `STEP ${safeStep} / 6`;
    elements.nextStepBtn.textContent = "완료하고 다음 단계로 →";
  }

  // 부드럽게 현재 카드로 스크롤 이동
  if (scroll) {
    const activeCard = document.querySelector(`.step-card[data-step="${safeStep}"]`);
    if (activeCard) {
      activeCard.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
}

/**
 * 단계별 보기에서 다음 단계로 자동 이동시키는 함수
 */
function goToNextStep(fromStepId) {
  const idx = STEP_ORDER.indexOf(fromStepId);
  if (idx === -1) return;

  if (idx < STEP_ORDER.length - 1) {
    const nextStep = STEP_ORDER[idx + 1];
    setCurrentStep(nextStep, { scroll: true });
    if (nextStep === "faq") {
      showToast("모든 단계를 마쳤습니다! 자주 생기는 오류 해결(FAQ)로 이동했어요.");
    } else {
      showToast(`STEP ${fromStepId} 완료! STEP ${nextStep}로 이동합니다.`);
    }
  } else {
    // FAQ에서 버튼 클릭 시 처음(STEP 0)으로 이동
    setCurrentStep("0", { scroll: true });
  }
}

/**
 * 단계별 체크박스 상태를 바탕으로 진행률 바, 카드 강조, 목차 배지, 축하 메시지를 갱신합니다.
 */
function updateProgressUI() {
  const checkboxes = Array.from(document.querySelectorAll(".step-checkbox"));
  const total = checkboxes.length;
  const completed = checkboxes.filter((cb) => cb.checked).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  elements.totalCount.textContent = String(total);
  elements.completedCount.textContent = String(completed);
  elements.progressPercent.textContent = `${percent}%`;
  elements.progressFill.style.width = `${percent}%`;
  elements.progressBar.setAttribute("aria-valuenow", String(percent));

  const progressMap = {};

  checkboxes.forEach((cb) => {
    const stepId = cb.getAttribute("data-step-check");
    progressMap[stepId] = cb.checked;

    const card = document.querySelector(`.step-card[data-step="${stepId}"]`);
    const navItem = document.querySelector(`.step-nav-item[data-nav-step="${stepId}"]`);

    if (card) {
      card.classList.toggle("is-done", cb.checked);
    }
    if (navItem) {
      navItem.classList.toggle("done", cb.checked);
    }
  });

  writeStorage(STORAGE_KEYS.progress, progressMap);
  elements.celebrationBox.classList.toggle("hidden", completed !== total);
}

/**
 * 저장된 체크박스 진행 상태를 복원합니다.
 */
function loadSavedProgress() {
  const saved = readStorage(STORAGE_KEYS.progress, {});
  document.querySelectorAll(".step-checkbox").forEach((cb) => {
    const stepId = cb.getAttribute("data-step-check");
    cb.checked = Boolean(saved[stepId]);
  });
  updateProgressUI();
}

/**
 * 테마 적용 (light 또는 dark)
 */
function applyTheme(theme) {
  const safeTheme = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", safeTheme);
  elements.themeIcon.textContent = safeTheme === "dark" ? "☀️" : "🌙";
  if (elements.themeLabel) {
    elements.themeLabel.textContent = safeTheme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환";
  }
  writeStorage(STORAGE_KEYS.theme, safeTheme);
}

/**
 * 폴더 선택 창에서 고른 폴더 이름으로 현재 OS(Windows/macOS)에 맞는 경로를 입력칸에 채웁니다.
 */
function applySelectedFolderName(folderName, { notify = true } = {}) {
  const base = state.os === "windows" ? "$HOME\\Desktop" : "~/Desktop";
  const sep = state.os === "windows" ? "\\" : "/";
  elements.inputFolder.value = `${base}${sep}${folderName}`;
  saveAndRenderConfig();
  if (notify) {
    showToast(`"${folderName}" 폴더 경로가 반영되었습니다.`);
  }
}

/**
 * "📁 폴더 선택" 버튼 클릭 시 OS 폴더 선택 창을 엽니다.
 * - 최신 브라우저: window.showDirectoryPicker() 사용
 * - 미지원 브라우저: 숨겨진 <input type="file" webkitdirectory>로 자동 대체
 */
async function handlePickFolder() {
  if (typeof window.showDirectoryPicker === "function") {
    try {
      const dirHandle = await window.showDirectoryPicker({ mode: "read" });
      if (dirHandle && dirHandle.name) {
        applySelectedFolderName(dirHandle.name);
      }
      return;
    } catch (error) {
      // 사용자가 취소 버튼을 누른 경우 조용히 종료
      if (error && error.name === "AbortError") {
        return;
      }
      // 보안 정책 등으로 showDirectoryPicker가 막힌 경우 기본 파일 선택기로 대체
    }
  }
  if (elements.folderFallbackInput) {
    elements.folderFallbackInput.value = "";
    elements.folderFallbackInput.click();
  }
}

/**
 * 통합 설정 드로어 열기 / 닫기
 */
function openSettingsDrawer() {
  elements.settingsDrawer.classList.remove("hidden");
  elements.settingsBackdrop.classList.remove("hidden");
}

function closeSettingsDrawer() {
  elements.settingsDrawer.classList.add("hidden");
  elements.settingsBackdrop.classList.add("hidden");
}

/**
 * GEMINI.md 텍스트를 실제 마크다운 파일로 다운로드합니다.
 */
function downloadGeminiFile() {
  const blob = new Blob([GEMINI_RULES_TEXT], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "GEMINI.md";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast("GEMINI.md 파일 다운로드가 시작되었습니다.");
}

/**
 * 모든 이벤트 연결 및 초기 화면 렌더링
 */
function init() {
  // 1) 고정 코드 블록 채우기 (textContent로 안전하게 출력)
  elements.geminiRulesContent.textContent = GEMINI_RULES_TEXT;
  elements.gitignoreContent.textContent = GITIGNORE_TEXT;
  elements.deployYmlContent.textContent = DEPLOY_YML_TEXT;

  // 2) 저장된 테마 복원 및 버튼 연결
  const savedTheme = readStorage(STORAGE_KEYS.theme, "light");
  applyTheme(savedTheme);
  elements.themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // 3) 저장된 내 정보 입력값 복원
  loadSavedConfig();
  [
    elements.inputUsername,
    elements.inputRepo,
    elements.inputGitName,
    elements.inputGitEmail,
    elements.inputFolder
  ].forEach((input) => {
    input.addEventListener("input", saveAndRenderConfig);
  });

  // 4) 저장된 OS 확인: 처음 방문이면 OS 선택 모달 표시
  const savedOS = readStorage(STORAGE_KEYS.os, null);
  if (savedOS === "windows" || savedOS === "macos") {
    applyOS(savedOS, { save: false });
    elements.osModal.classList.add("hidden");
  } else {
    applyOS("windows", { save: false });
    elements.osModal.classList.remove("hidden");
  }

  // 첫 접속 모달에서 OS 카드 클릭 시 선택 반영 후 닫기
  document.querySelectorAll("[data-choose-os]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosenOS = btn.getAttribute("data-choose-os");
      applyOS(chosenOS, { save: true, notify: true });
      elements.osModal.classList.add("hidden");
    });
  });

  // 상단 툴바 OS 스위치 클릭 시 전환
  document.querySelectorAll("[data-os-switch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyOS(btn.getAttribute("data-os-switch"), { save: true, notify: true });
    });
  });

  // 5) 보기 방식 및 현재 단계 복원
  const savedViewMode = readStorage(STORAGE_KEYS.viewMode, "step");
  const savedStep = readStorage(STORAGE_KEYS.currentStep, "0");
  state.currentStep = STEP_ORDER.includes(savedStep) ? savedStep : "0";
  applyViewMode(savedViewMode, { save: false });

  // 상단 툴바 보기 방식 스위치 클릭 시 전환
  document.querySelectorAll("[data-view-switch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyViewMode(btn.getAttribute("data-view-switch"), { save: true, notify: true });
    });
  });

  // 6) 통합 설정 드로어 열기 / 닫기 (버튼, 배경 클릭, ESC 키)
  elements.openSettingsBtn.addEventListener("click", openSettingsDrawer);
  elements.closeSettingsBtn.addEventListener("click", closeSettingsDrawer);
  elements.settingsBackdrop.addEventListener("click", closeSettingsDrawer);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeSettingsDrawer();
    }
  });

  // 6-1) 내 컴퓨터 프로젝트 폴더 선택 버튼 연결
  if (elements.pickFolderBtn) {
    elements.pickFolderBtn.addEventListener("click", handlePickFolder);
  }
  if (elements.folderFallbackInput) {
    elements.folderFallbackInput.addEventListener("change", (event) => {
      const files = event.target.files;
      if (!files || files.length === 0) return;
      const relPath = files[0].webkitRelativePath || "";
      const folderName = relPath.split("/")[0];
      if (folderName) {
        applySelectedFolderName(folderName);
      }
    });
  }

  // 7) 단계별 체크박스 복원 및 변경 감지 (단계별 보기에서 완료 체크 시 다음 단계로 자동 이동!)
  loadSavedProgress();
  document.querySelectorAll(".step-checkbox").forEach((cb) => {
    cb.addEventListener("change", () => {
      updateProgressUI();

      // 단계별 보기 모드에서 방금 완료 체크를 켰다면 잠시 후 다음 단계로 자동 진행
      if (state.viewMode === "step" && cb.checked) {
        const checkedStep = cb.getAttribute("data-step-check");
        if (autoAdvanceTimer) {
          clearTimeout(autoAdvanceTimer);
        }
        autoAdvanceTimer = setTimeout(() => {
          // 마지막 단계(6)는 축하 메시지를 볼 수 있게 6단계에 머물거나 원할 때 버튼으로 이동
          if (checkedStep !== "6") {
            goToNextStep(checkedStep);
          } else {
            showToast("🥳 마지막 단계까지 완료하셨습니다!");
          }
        }, 420);
      }
    });
  });

  // 8) 단계별 보기 하단 이전 / 완료하고 다음 단계로 버튼
  elements.prevStepBtn.addEventListener("click", () => {
    const idx = STEP_ORDER.indexOf(state.currentStep);
    if (idx > 0) {
      setCurrentStep(STEP_ORDER[idx - 1], { scroll: true });
    }
  });

  elements.nextStepBtn.addEventListener("click", () => {
    const currentCb = document.querySelector(`.step-checkbox[data-step-check="${state.currentStep}"]`);
    if (currentCb && !currentCb.checked) {
      currentCb.checked = true;
      updateProgressUI();
    }
    goToNextStep(state.currentStep);
  });

  // 9) 체크 상태 초기화 버튼
  elements.resetProgressBtn.addEventListener("click", () => {
    const confirmed = window.confirm("완료 체크 상태를 모두 초기화할까요?");
    if (!confirmed) return;
    document.querySelectorAll(".step-checkbox").forEach((cb) => {
      cb.checked = false;
    });
    updateProgressUI();
    if (state.viewMode === "step") {
      setCurrentStep("0", { scroll: true });
    }
    showToast("체크 상태가 초기화되었습니다.");
  });

  // 10) 원클릭 복사 버튼 연결
  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-copy-target");
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        copyText(targetEl.textContent);
      }
    });
  });

  // 11) GEMINI.md 파일 다운로드 버튼 연결
  elements.downloadGeminiBtn.addEventListener("click", downloadGeminiFile);

  // 12) STEP 4 탭 전환 (Antigravity 프롬프트 ↔ 직접 입력)
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-tab-target");
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      const panel = document.getElementById(targetId);
      if (panel) panel.classList.add("active");
    });
  });

  // 13) 점 진행 인디케이터 클릭 처리 (단계별 보기 전환 또는 전체 보기 스크롤)
  document.querySelectorAll(".step-nav-item").forEach((dot) => {
    dot.addEventListener("click", () => {
      const targetStep = dot.getAttribute("data-nav-step");
      setCurrentStep(targetStep, { scroll: true });
    });
  });
}

// HTML 문서가 모두 준비되면 init() 실행
document.addEventListener("DOMContentLoaded", init);
