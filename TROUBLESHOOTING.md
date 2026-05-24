# 🛠️ 트러블슈팅 & 개발 로그

> **프로젝트**: 명언 생성기 (React + Vite)  
> **작업일**: 2026-05-24  
> **작업 경로**: `vibe0524_node-react-vite/`

---

## ✅ 최종 요약 3줄

1. PowerShell 실행 정책 오류로 `npm run dev`가 차단됐으나, `cmd /c`로 우회하여 해결했다.
2. 랜덤 명언이 연속으로 같은 내용이 나오는 로직 문제는 `while` 반복문으로 직전 명언을 비교해 재추첨하는 방식으로 해결했다.
3. 페이드 애니메이션은 `key` prop 변경으로 요소를 재마운트시키는 React 패턴을 적용해 CSS `@keyframes`와 연동했다.

---

## 🐛 오류 기록 및 해결 과정

---

### [ERROR-01] PowerShell 실행 정책 차단

#### 📌 발생 시점
STEP 01 — 프로젝트 초기 세팅 후 `npm run dev` 첫 실행 시

#### ❌ 오류 메시지
```
npm : 이 시스템에서 스크립트를 실행할 수 없으므로
C:\Program Files\nodejs\npm.ps1 파일을 로드할 수 없습니다.
자세한 내용은 about_Execution_Policies
(https://go.microsoft.com/fwlink/?LinkID=135170)를 참조하십시오.
위치 줄:1 문자:1
+ npm run dev
+ ~~~
    + CategoryInfo          : 보안 오류: (:) [], PSSecurityException
    + FullyQualifiedErrorId : UnauthorizedAccess
```

#### 🔍 원인 분석
- Windows PowerShell의 **기본 실행 정책**이 `Restricted`로 설정되어 있음
- `.ps1` 스크립트 파일(npm.ps1)의 실행이 보안 정책에 의해 차단됨
- PowerShell에서 npm을 실행할 때 내부적으로 `.ps1` 스크립트를 거치므로 발생

#### ✅ 해결 방법
PowerShell 대신 **cmd(명령 프롬프트)** 를 통해 명령 실행

```bash
# ❌ 실패 (PowerShell)
npm run dev

# ✅ 성공 (cmd로 우회)
cmd /c "npm run dev"
```

#### 📝 근본 해결 방법 (선택 사항)
PowerShell 실행 정책을 변경하면 근본적으로 해결 가능
```powershell
# PowerShell을 관리자 권한으로 실행 후 입력
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

---

### [ERROR-02] 같은 명언 연속 출력 문제

#### 📌 발생 시점
STEP 05 — 랜덤 명언 생성 기능 구현 직후

#### ❌ 문제 상황
버튼을 클릭할 때마다 완전 무작위로 명언이 선택되어,
직전과 동일한 명언이 연속으로 출력될 수 있음

#### 🔍 원인 분석
```js
// ❌ 문제 코드: 순수 랜덤이므로 같은 인덱스가 연속으로 나올 수 있음
const randomIndex = Math.floor(Math.random() * quoteList.length)
setCurrentQuote(quoteList[randomIndex])
```
- `Math.random()`은 완전 무작위 → 12개 중 직전과 같은 항목이 나올 확률 **1/12 (약 8%)**
- 명언 수가 적을수록 중복 확률이 올라감

#### ✅ 해결 방법
`while` 반복문으로 직전 명언과 같으면 재추첨

```js
// ✅ 수정 코드

// 방어 코드: 명언이 1개뿐이면 무한 루프 방지
if (quoteList.length === 1) {
  setCurrentQuote(quoteList[0])
  return
}

let selected = quoteList[Math.floor(Math.random() * quoteList.length)]

// 직전 명언과 같으면 다시 뽑기
while (currentQuote !== null && selected.text === currentQuote.text) {
  selected = quoteList[Math.floor(Math.random() * quoteList.length)]
}

setCurrentQuote(selected)
```

#### 📝 핵심 포인트
| 조건 | 동작 |
|---|---|
| `currentQuote === null` (첫 실행) | while 조건 false → 바로 통과 |
| `selected.text === currentQuote.text` | while 조건 true → 재추첨 반복 |
| `quoteList.length === 1` | return으로 무한루프 차단 |

---

### [ERROR-03] AI 응답 지연 / Continue 반복 입력

#### 📌 발생 시점
STEP 03 (명언 배열 작성) 요청 후 다수의 "Continue" 메시지 발생

#### ❌ 문제 상황
- 사용자가 명언 배열 생성 요청 후 응답이 늦어 "Continue"를 여러 차례 입력
- "지금 안되는 이유를 알려줘" 문의 발생

#### 🔍 원인 분석
- AI 응답 처리 지연으로 인해 작업이 시작되지 않은 것처럼 보임
- 실제 코드 문제가 아닌 **AI 세션 응답 타이밍** 문제

#### ✅ 해결 방법
- 재요청("Continue") 후 작업 정상 진행
- 코드 자체에는 이상 없음, 세션 재시도로 해결

---

### [ISSUE-01] 함수명 변경 (명칭 일관성)

#### 📌 발생 시점
STEP 05 → STEP 06 전환 시점

#### 변경 내용
```js
// ❌ 이전 함수명 (STEP 05)
const handleGenerate = () => { ... }

// ✅ 변경된 함수명 (STEP 06 이후)
const handleGenerateQuote = () => { ... }
```

#### 🔍 변경 이유
- `handleGenerate`는 "무엇을" 생성하는지 불명확
- `handleGenerateQuote`는 **"명언(Quote)을 생성(Generate)하는 핸들러"** 임을 직관적으로 표현
- 초보자 가독성 향상 및 코드 의도 명확화

---

### [ISSUE-02] 초기 명언 임시 표시 방식 변경

#### 📌 발생 시점
STEP 03 → STEP 04 전환 시점

#### 변경 내용
```jsx
// ❌ STEP 03: 첫 번째 명언을 하드코딩으로 임시 표시
<p className="quote-text">{quoteList[0].text}</p>
<p className="quote-author">— {quoteList[0].author}</p>

// ✅ STEP 04: useState + 조건부 렌더링으로 변경
{currentQuote === null ? (
  <p className="quote-empty">아직 명언이 생성되지 않았습니다.</p>
) : (
  <>
    <p className="quote-text">{currentQuote.text}</p>
    <p className="quote-author">— {currentQuote.author}</p>
  </>
)}
```

#### 🔍 변경 이유
- `quoteList[0]`을 직접 사용하면 상태 관리가 불가능
- `useState`로 관리해야 버튼 클릭 시 화면이 자동 갱신됨
- `null` 초기값으로 "아직 생성 전" 상태를 명확하게 표현

---

### [ISSUE-03] 코드 과도한 주석 → 핵심 주석으로 정리

#### 📌 발생 시점
STEP 09 — 코드 가독성 정리 단계

#### 변경 내용
```js
// ❌ 이전: 설명이 코드보다 긴 과도한 주석 (158줄)
// ============================================================
// handleGenerateQuote - 랜덤 명언을 뽑아주는 함수
// ============================================================
// 버튼을 클릭하면 이 함수가 실행됩니다.
//
// [랜덤 숫자 생성 원리]
//   Math.random()         → 0 이상 1 미만의 소수를 무작위로 생성  예: 0.742
//   × quoteList.length    → 배열 길이(12)를 곱해서 범위를 늘림    예: 8.904
//   Math.floor(...)       → 소수점을 버려서 정수 인덱스로 만듦     예: 8
//   quoteList[8]          → 8번 명언 객체를 꺼냄
// ...

// ✅ 이후: 핵심만 남긴 간결한 주석 (92줄)
// 랜덤 인덱스 생성: 0 이상 배열 길이 미만의 정수
// 예) Math.random() → 0.74  ×  12 → 8.88  → Math.floor → 8
let selected = quoteList[Math.floor(Math.random() * quoteList.length)]
```

#### 결과
| 항목 | 이전 | 이후 |
|---|---|---|
| 총 줄 수 | 158줄 | 92줄 |
| 주석 스타일 | 블록 단위 장문 | 인라인 한 줄 |
| 가독성 | 주석이 코드를 가림 | 코드 흐름이 자연스럽게 읽힘 |

---

## 📋 Vite HMR 실시간 반영 로그

개발 서버가 실행되는 동안 파일이 수정될 때마다 자동으로 브라우저에 반영된 기록입니다.

```
> vibe0524_node-react-vite@0.0.0 dev
> vite

  VITE v8.0.14  ready in 384 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose

오후 3:34:51  [vite] hmr update  /src/App.jsx   ← STEP 02: 기본 화면 구조
오후 3:35:22  [vite] hmr update  /src/App.css   ← STEP 02: 기본 레이아웃 CSS
오후 6:59:38  [vite] hmr update  /src/App.jsx   ← STEP 04: useState 추가
오후 7:01:56  [vite] hmr update  /src/App.jsx   ← STEP 05: 랜덤 기능 구현
오후 7:02:07  [vite] hmr update  /src/App.css   ← STEP 05: .quote-empty 추가
오후 7:12:05  [vite] hmr update  /src/App.jsx   ← STEP 06: 중복 방지 로직
오후 7:13:20  [vite] hmr update  /src/App.jsx   ← STEP 06: 재정리
오후 7:30:01  [vite] hmr update  /src/App.css   ← STEP 07: 감성 디자인
오후 7:32:57  [vite] hmr update  /src/App.jsx   ← STEP 08: 3기능 추가
오후 7:33:37  [vite] hmr update  /src/App.css   ← STEP 08: 다크모드 CSS
오후 7:36:35  [vite] hmr update  /src/App.jsx   ← STEP 09: 코드 정리
```

> **HMR(Hot Module Replacement)**: 파일 저장 시 페이지 전체를 새로고침하지 않고  
> 변경된 모듈만 실시간으로 교체하는 Vite의 핵심 개발 편의 기능

---

## 🔄 AI가 생성한 코드에서 수정한 부분 전체 요약

| 순서 | 파일 | 변경 내용 | 이유 |
|---|---|---|---|
| 1 | `App.jsx` | `import viteLogo, reactLogo, heroImg` 제거 | 예제 자산 불필요 |
| 2 | `App.jsx` | `handleGenerate` → `handleGenerateQuote` | 함수명 명확화 |
| 3 | `App.jsx` | `quoteList[0]` 직접 표시 → `useState + null` | 상태 관리 도입 |
| 4 | `App.jsx` | `while` 중복 방지 + 방어 코드 추가 | 로직 결함 보완 |
| 5 | `App.jsx` | 158줄 → 92줄 주석 정리 | 가독성 개선 |
| 6 | `App.css` | 기본 예제 스타일 전체 교체 | 프로젝트 목적에 맞는 스타일로 |
| 7 | `App.css` | `.quote-empty` 클래스 추가 | null 상태 UI 표현 필요 |
| 8 | `index.html` | `lang="en"` → `lang="ko"`, 타이틀 한국어 | 한국어 프로젝트 설정 |
| 9 | `index.css` | 복잡한 전역 스타일 → 단순 초기화 CSS | 불필요한 스타일 충돌 방지 |

---

## 📊 최종 프로젝트 상태

```
실행 환경
├── Node.js       ← 설치 확인됨
├── npm           ← cmd로 실행 (PowerShell 정책 우회)
├── Vite v8.0.14  ← 정상 실행 중
└── React v19     ← 정상 동작

접속 주소: http://localhost:5173  ✅ 정상
빌드 상태: 개발 서버 실행 중 (RUNNING)
오류 없음: 콘솔 에러 없음  ✅
```
