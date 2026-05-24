// App.jsx - 명언 생성기 메인 컴포넌트

// useState: 값이 바뀌면 화면을 자동으로 다시 그려주는 React 기능
import { useState } from 'react'
import './App.css'

// ── 명언 데이터 ───────────────────────────────────────────────
// 배열 안에 객체({ }) 형태로 명언을 관리합니다.
// 명언을 추가하거나 수정하려면 이 배열만 편집하면 됩니다.
const quoteList = [
  { text: "시작이 완벽하지 않아도 괜찮습니다. 중요한 건 멈추지 않는 것입니다.", author: "Vibe Coding Note" },
  { text: "코드 한 줄이 세상을 바꾸는 첫 걸음입니다.", author: "Vibe Coding Note" },
  { text: "오늘 이해하지 못해도 됩니다. 내일 다시 보면 보입니다.", author: "Vibe Coding Note" },
  { text: "완성된 코드보다 실행된 코드가 항상 더 가치 있습니다.", author: "Vibe Coding Note" },
  { text: "에러 메시지는 적이 아닙니다. 길을 알려주는 안내판입니다.", author: "Vibe Coding Note" },
  { text: "꾸준히 10분씩 하는 사람이, 한 번에 10시간 하는 사람을 이깁니다.", author: "Vibe Coding Note" },
  { text: "모르면 검색하고, 검색해도 모르면 물어보세요. 그게 성장입니다.", author: "Vibe Coding Note" },
  { text: "복사한 코드도 괜찮습니다. 이해하려고 노력하는 순간 내 코드가 됩니다.", author: "Vibe Coding Note" },
  { text: "작은 프로젝트 하나를 끝내는 것이 강의 100개를 듣는 것보다 낫습니다.", author: "Vibe Coding Note" },
  { text: "실력은 앉아서 기다리는 게 아니라, 매일 키보드를 두드려서 쌓는 것입니다.", author: "Vibe Coding Note" },
  { text: "처음엔 누구나 초보입니다. 차이를 만드는 건 포기하지 않는 태도입니다.", author: "Vibe Coding Note" },
  { text: "지금 당장 완벽한 코드가 아니어도 됩니다. 동작하는 코드가 먼저입니다.", author: "Vibe Coding Note" },
]

function App() {

  // ── 상태(State) 선언 ──────────────────────────────────────
  // const [값, 값을바꾸는함수] = useState(초기값)
  const [currentQuote, setCurrentQuote] = useState(null)  // 현재 표시할 명언
  const [quoteKey, setQuoteKey]         = useState(0)     // 페이드 애니메이션 트리거
  const [isCopied, setIsCopied]         = useState(false) // 복사 완료 피드백
  const [isDark, setIsDark]             = useState(false) // 다크모드 여부


  // ── 명언 생성 함수 ────────────────────────────────────────
  const handleGenerateQuote = () => {
    // 명언이 1개뿐이면 무한 루프를 방지하고 바로 표시
    if (quoteList.length === 1) {
      setCurrentQuote(quoteList[0])
      return
    }

    // 랜덤 인덱스 생성: 0 이상 배열 길이 미만의 정수
    // 예) Math.random() → 0.74  ×  12 → 8.88  → Math.floor → 8
    let selected = quoteList[Math.floor(Math.random() * quoteList.length)]

    // 직전 명언과 같으면 다시 뽑기 (연속 중복 방지)
    while (currentQuote !== null && selected.text === currentQuote.text) {
      selected = quoteList[Math.floor(Math.random() * quoteList.length)]
    }

    setCurrentQuote(selected)
    setQuoteKey(prev => prev + 1) // key 변경 → 요소 재마운트 → 페이드 재실행
  }


  // ── 클립보드 복사 함수 ────────────────────────────────────
  const handleCopy = () => {
    if (!currentQuote) return
    navigator.clipboard.writeText(`"${currentQuote.text}" — ${currentQuote.author}`)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000) // 2초 뒤 원래 버튼으로 복구
  }


  // ── 화면 렌더링 ───────────────────────────────────────────
  return (
    // isDark가 true면 'dark' 클래스 추가 → CSS 다크모드 스타일 적용
    <div className={`page ${isDark ? 'dark' : ''}`}>
      <main className="main-card">

        {/* 다크모드 토글 버튼 */}
        <button className="dark-toggle" onClick={() => setIsDark(prev => !prev)}>
          {isDark ? '☀️' : '🌙'}
        </button>

        <span className="label">Vibe Coding Practice</span>
        <h1 className="title">오늘의 명언 생성기</h1>
        <p className="description">버튼을 누르면 지금 필요한 한 문장이 나타납니다.</p>

        {/* 명언 카드 */}
        <div className="quote-card">

          {/* 조건부 렌더링: currentQuote 값에 따라 다른 내용을 표시
              null이면 → 안내 문구 / 값이 있으면 → 명언 표시
              key가 바뀔 때마다 재마운트되어 fadeIn 애니메이션이 다시 실행됨 */}
          <div key={quoteKey} className="quote-content">
            {currentQuote === null ? (
              <p className="quote-empty">아직 명언이 생성되지 않았습니다.</p>
            ) : (
              <>
                <p className="quote-text">{currentQuote.text}</p>
                <p className="quote-author">— {currentQuote.author}</p>
              </>
            )}
          </div>

          {/* 명언이 있을 때만 복사 버튼 표시 */}
          {currentQuote && (
            <button className="copy-btn" onClick={handleCopy}>
              {isCopied ? '✅ 복사됨!' : '📋 복사'}
            </button>
          )}
        </div>

        {/* onClick: 버튼 클릭 시 handleGenerateQuote 함수 실행 */}
        <button className="generate-btn" onClick={handleGenerateQuote}>
          명언 생성하기
        </button>

      </main>
    </div>
  )
}

export default App
