/* ==========================================================================
   생각 모아보기(thoughts.html) 실시간 대시보드 스크립트
   - Firebase Firestore가 설정되면 onSnapshot()으로 새로고침 없이 실시간 표시합니다.
   - Firebase 설정 전에는 현재 브라우저(localStorage)에 저장된 체험 데이터를 표시합니다.
   - 보안: 모든 메모 본문은 textContent로만 출력해 악성 스크립트(XSS)를 원천 차단합니다.
   ========================================================================== */

const STORAGE_KEYS = {
  theme: "vibe-guide-theme",
  demoThoughts: "vibe-natural-demo-thoughts"
};

const QUESTION_META = {
  github: {
    label: "질문 1 · 왜 깃허브?",
    className: "is-github"
  },
  antigravity: {
    label: "질문 2 · 왜 안티그래비티?",
    className: "is-antigravity"
  }
};

const boardState = {
  filter: "all",
  items: [],
  mode: "demo",
  unsubscribe: null
};

const boardEl = {
  themeToggle: document.getElementById("boardThemeToggle"),
  themeIcon: document.getElementById("boardThemeIcon"),
  connectionBadge: document.getElementById("connectionBadge"),
  clearDemoBtn: document.getElementById("clearDemoBtn"),
  statTotal: document.getElementById("statTotal"),
  statGithub: document.getElementById("statGithub"),
  statAntigravity: document.getElementById("statAntigravity"),
  thoughtsGrid: document.getElementById("thoughtsGrid"),
  thoughtsEmptyState: document.getElementById("thoughtsEmptyState"),
  refreshBoardBtn: document.getElementById("refreshBoardBtn"),
  toast: document.getElementById("toast")
};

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

let toastTimer = null;
function showToast(message) {
  if (!boardEl.toast) return;
  boardEl.toast.textContent = message;
  boardEl.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    boardEl.toast.classList.remove("show");
  }, 2200);
}

// 공통 라이트 / 다크 모드 적용
function applyTheme(theme) {
  const safe = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", safe);
  if (boardEl.themeIcon) boardEl.themeIcon.textContent = safe === "dark" ? "☀️" : "🌙";
  writeStorage(STORAGE_KEYS.theme, safe);
}

// 작성 시각을 사람이 읽기 쉬운 상대 시간으로 바꿉니다.
function formatRelativeTime(createdAtMs) {
  if (!createdAtMs) return "방금 전";
  const diffSec = Math.floor((Date.now() - createdAtMs) / 1000);
  if (diffSec < 60) return "방금 전";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const date = new Date(createdAtMs);
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

// 연결 상태 배지 업데이트
function updateConnectionBadge(mode) {
  boardState.mode = mode;
  if (!boardEl.connectionBadge) return;

  if (mode === "live") {
    boardEl.connectionBadge.className = "connection-pill is-live";
    boardEl.connectionBadge.textContent = "🟢 실시간 연결됨 (Firebase Firestore)";
    if (boardEl.clearDemoBtn) boardEl.clearDemoBtn.style.display = "none";
  } else {
    boardEl.connectionBadge.className = "connection-pill is-demo";
    boardEl.connectionBadge.textContent = "🧪 로컬 체험 모드 (Firebase 연결 전)";
    if (boardEl.clearDemoBtn) boardEl.clearDemoBtn.style.display = "inline-flex";
  }
}

// 통계 수치와 카드 그리드 렌더링 (textContent만 사용해 XSS 완전 차단)
function renderBoard() {
  const total = boardState.items.length;
  const githubCount = boardState.items.filter((i) => i.questionId === "github").length;
  const agyCount = boardState.items.filter((i) => i.questionId === "antigravity").length;

  if (boardEl.statTotal) boardEl.statTotal.textContent = String(total);
  if (boardEl.statGithub) boardEl.statGithub.textContent = String(githubCount);
  if (boardEl.statAntigravity) boardEl.statAntigravity.textContent = String(agyCount);

  const filtered = boardState.filter === "all"
    ? boardState.items
    : boardState.items.filter((i) => i.questionId === boardState.filter);

  if (!boardEl.thoughtsGrid || !boardEl.thoughtsEmptyState) return;
  boardEl.thoughtsGrid.textContent = "";

  if (filtered.length === 0) {
    boardEl.thoughtsEmptyState.classList.remove("hidden");
    return;
  }

  boardEl.thoughtsEmptyState.classList.add("hidden");
  const fragment = document.createDocumentFragment();

  filtered.forEach((item) => {
    const meta = QUESTION_META[item.questionId] || QUESTION_META.github;

    const card = document.createElement("article");
    card.className = `thought-note-card ${meta.className}`;

    const head = document.createElement("div");
    head.className = "thought-note-head";

    const badge = document.createElement("span");
    badge.className = `thought-q-badge ${meta.className}`;
    badge.textContent = meta.label;

    const time = document.createElement("span");
    time.className = "thought-time";
    time.textContent = formatRelativeTime(item.createdAtMs);

    head.appendChild(badge);
    head.appendChild(time);

    const body = document.createElement("p");
    body.className = "thought-note-text";
    body.textContent = item.text; // 반드시 textContent로 안전하게 출력!

    card.appendChild(head);
    card.appendChild(body);
    fragment.appendChild(card);
  });

  boardEl.thoughtsGrid.appendChild(fragment);
}

// 필터 탭 활성화
function setFilter(filterKey) {
  const safe = ["all", "github", "antigravity"].includes(filterKey) ? filterKey : "all";
  boardState.filter = safe;

  document.querySelectorAll(".filter-pill[data-filter]").forEach((btn) => {
    const active = btn.getAttribute("data-filter") === safe;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  renderBoard();
}

// 로컬 체험 데이터 불러오기
function loadDemoThoughts() {
  updateConnectionBadge("demo");
  const saved = readStorage(STORAGE_KEYS.demoThoughts, []);
  const list = Array.isArray(saved) ? saved : [];
  boardState.items = list
    .filter((item) => item && typeof item.text === "string" && QUESTION_META[item.questionId])
    .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
  renderBoard();
}

// Firebase 실시간 구독 시작 (설정되어 있을 때만 동작)
function connectDataSource() {
  if (typeof boardState.unsubscribe === "function") {
    boardState.unsubscribe();
    boardState.unsubscribe = null;
  }

  const hasFirebase =
    typeof window.isFirebaseConfigured === "function" &&
    window.isFirebaseConfigured() &&
    typeof firebase !== "undefined" &&
    typeof firebase.firestore === "function";

  if (!hasFirebase) {
    loadDemoThoughts();
    return;
  }

  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(window.FIREBASE_CONFIG);
    }
    const db = firebase.firestore();
    updateConnectionBadge("live");

    boardState.unsubscribe = db
      .collection("thought_memos")
      .orderBy("createdAt", "desc")
      .limit(200)
      .onSnapshot(
        (snapshot) => {
          boardState.items = snapshot.docs.map((doc) => {
            const data = doc.data() || {};
            const ms = data.createdAt && typeof data.createdAt.toMillis === "function"
              ? data.createdAt.toMillis()
              : Date.now();
            return {
              id: doc.id,
              questionId: data.questionId,
              text: typeof data.text === "string" ? data.text : "",
              createdAtMs: ms
            };
          });
          renderBoard();
        },
        () => {
          showToast("실시간 연결 중 오류가 발생했습니다. 잠시 후 새로고침해 주세요.");
          loadDemoThoughts();
        }
      );
  } catch (e) {
    loadDemoThoughts();
  }
}

function initBoard() {
  applyTheme(readStorage(STORAGE_KEYS.theme, "light"));

  boardEl.themeToggle?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    applyTheme(cur === "dark" ? "light" : "dark");
  });

  // URL 쿼리(?filter=github / antigravity) 적용
  const params = new URLSearchParams(window.location.search);
  setFilter(params.get("filter") || "all");

  document.querySelectorAll(".filter-pill[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => setFilter(btn.getAttribute("data-filter")));
  });

  boardEl.refreshBoardBtn?.addEventListener("click", () => {
    connectDataSource();
    showToast("생각 보드를 최신 상태로 불러왔습니다.");
  });

  boardEl.clearDemoBtn?.addEventListener("click", () => {
    writeStorage(STORAGE_KEYS.demoThoughts, []);
    loadDemoThoughts();
    showToast("로컬 체험 데이터를 비웠습니다.");
  });

  // 다른 탭에서 메모를 제출해도 로컬 체험 모드에서 즉시 반영되도록 storage 이벤트 구독
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEYS.demoThoughts && boardState.mode === "demo") {
      loadDemoThoughts();
    }
  });

  connectDataSource();
}

document.addEventListener("DOMContentLoaded", initBoard);
