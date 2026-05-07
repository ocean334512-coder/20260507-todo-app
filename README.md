# 할일 목록 (Todo App)

HTML, CSS, JavaScript로 만든 할일 관리 앱입니다. **Firebase Realtime Database**로 데이터를 저장하므로 여러 기기/탭에서 실시간으로 동기화됩니다.

## 주요 기능

- 할 일 **추가** (입력 후 Enter 또는 "추가" 버튼)
- 할 일 **수정** (텍스트 더블클릭 또는 "수정" 버튼)
- 할 일 **삭제** ("삭제" 버튼)
- 완료 체크 / 필터(전체 · 진행중 · 완료)
- Realtime Database `onValue` 실시간 구독 — 다른 탭에서 변경하면 즉시 반영

## 실행 방법

ES 모듈(`import`)을 사용하므로 **로컬 서버**로 열어야 합니다. (`file://`로 열면 모듈 로딩이 차단됩니다.)

### 옵션 1. Python

```bash
cd /Users/kjs/Desktop/vide-coding/2026/todo-firebase
python3 -m http.server 8000
```

브라우저에서 `http://localhost:8000` 접속.

### 옵션 2. Node.js

```bash
npx serve .
```

### 옵션 3. VS Code Live Server

`index.html` 우클릭 → "Open with Live Server".

## Firebase 설정

`storage.js` 상단에 Firebase 프로젝트 설정이 들어 있습니다.

```js
const firebaseConfig = {
  apiKey: "AIzaSyD1mmuzPClimbeIW8sTxNQoL35H0-Y3Zu0",
  authDomain: "noona-todo-backend-ddecf.firebaseapp.com",
  databaseURL: "https://noona-todo-backend-ddecf-default-rtdb.firebaseio.com",
  projectId: "noona-todo-backend-ddecf",
  // ...
};
```

### Realtime Database 보안 규칙

브라우저에서 직접 읽고 쓰려면 [Firebase 콘솔](https://console.firebase.google.com/) → **Realtime Database → Rules**에서 규칙을 열어줘야 합니다. 개발 단계에서는 다음과 같이 임시로 사용할 수 있습니다.

```json
{
  "rules": {
    "todos": {
      ".read": true,
      ".write": true,
      ".indexOn": ["createdAt"]
    }
  }
}
```

- `.indexOn: ["createdAt"]`은 `orderByChild("createdAt")` 정렬 성능을 위한 인덱스 설정입니다(없어도 동작은 하지만 콘솔 경고가 뜹니다).

> 주의: 위 규칙은 **누구나 읽고 쓸 수 있는 상태**입니다. 실제 서비스에서는 Firebase Authentication을 적용해 사용자별로 제한하세요.

### 사용 중인 데이터 구조

- 노드 경로: `/todos/{pushId}`
- 각 항목 필드:
  - `text: string`
  - `done: boolean`
  - `createdAt: number` (`Date.now()` 밀리초 타임스탬프)
- 문서 ID는 `push()`가 자동 생성하는 키를 사용합니다.

## 키보드 단축키

| 동작           | 키              |
| -------------- | --------------- |
| 새 할 일 추가  | `Enter`         |
| 수정 저장      | `Enter`         |
| 수정 취소      | `Esc`           |
| 수정 모드 진입 | 텍스트 더블클릭 |

## 파일 구조

```
.
├── index.html   # 마크업
├── style.css    # 스타일 (다크/라이트 자동)
├── app.js       # UI 로직 (실시간 구독 기반 렌더링)
├── storage.js   # Firebase Realtime Database 어댑터
└── README.md
```

## 동작 흐름

1. 페이지 로드 시 `subscribeTodos()`가 Realtime Database의 `/todos` 노드를 구독합니다.
2. 사용자가 추가/수정/삭제하면 RTDB에 비동기 요청을 보냅니다(`push` / `update` / `remove`).
3. RTDB가 변경 사항을 푸시하면 `onValue` 콜백이 호출되어 화면이 다시 그려집니다.
4. 따라서 화면은 항상 RTDB 상태를 단일 원본으로 사용합니다.
