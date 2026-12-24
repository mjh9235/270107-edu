/* ==========================================================================
   Firebase Firestore 연동 설정 파일 (완전 익명 '생각 모아보기' 대시보드용)
   - 아래 값은 브라우저(웹앱)가 Firebase 프로젝트에 연결하기 위한 공개 식별자입니다.
   - 실제 데이터 보호는 firebase/firestore.rules 보안 규칙으로 안전하게 통제됩니다.
   - 아직 projectId가 비어 있으면 자동으로 '로컬 체험 모드(현재 브라우저에만 임시 저장)'로 동작합니다.
   ========================================================================== */

window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDa-zwsBVJzg8SBlYi5qYjAJC4b0PzmJP0",
  authDomain: "edu-thoughts-a0928.firebaseapp.com",
  projectId: "edu-thoughts-a0928",
  storageBucket: "edu-thoughts-a0928.firebasestorage.app",
  messagingSenderId: "407362783068",
  appId: "1:407362783068:web:895a1c2d5b4cf4e8876399"
};

// Firebase 설정이 모두 채워졌는지 확인하는 공통 도우미 함수입니다.
window.isFirebaseConfigured = function isFirebaseConfigured() {
  const cfg = window.FIREBASE_CONFIG || {};
  return Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId);
};
