# 001. `thought_memos` 컬렉션 구조 및 Firebase 연결 가이드

## 1. Firestore 컬렉션 데이터 구조

컬렉션 이름: **`thought_memos`**

| 필드명 | 타입 | 필수 여부 | 설명 |
| :--- | :--- | :---: | :--- |
| `questionId` | `string` | 필수 | 질문 구분 값 (`"github"` 또는 `"antigravity"`) |
| `text` | `string` | 필수 | 참여자가 익명으로 제출한 생각 메모 (1~500자) |
| `createdAt` | `timestamp` | 필수 | 서버 기준 작성 시각 (`serverTimestamp()`) |

> 🔒 **개인정보 보호 원칙**: 이름, 이메일, 학번, IP 주소 등 어떤 개인 식별 정보도 저장하지 않는 **완전 익명** 구조입니다.

---

## 2. 초보자용 Firebase 5분 연결 방법

1. [Firebase 콘솔](https://console.firebase.google.com/)에 접속해 **프로젝트 추가**를 클릭합니다. (Google 애널리틱스는 꺼도 됩니다.)
2. 왼쪽 메뉴 **빌드 → Firestore Database → 데이터베이스 만들기**를 클릭합니다.
   - 위치: **`asia-northeast3 (서울)`** 추천
   - 시작 모드: **프로덕션 모드** 선택
3. Firestore 상단 **규칙(Rules)** 탭으로 이동해 이 저장소의 `firebase/firestore.rules` 내용을 그대로 복사해 붙여넣고 **게시**를 클릭합니다.
4. 왼쪽 위 톱니바퀴(⚙️) → **프로젝트 설정** → 맨 아래 **웹 앱(`</>`) 추가**를 누른 뒤, 화면에 나오는 `firebaseConfig` 값을 프로젝트의 `firebase-config.js` 파일 안에 붙여넣습니다.
5. 변경 사항을 커밋·푸시하면 `session1-natural.html`과 `thoughts.html`이 자동으로 **🟢 실시간 연결됨** 모드로 전환됩니다!
