import { useState, useEffect } from 'react'
import { HelpCircle, Trophy, RotateCcw, ChevronRight } from 'lucide-react'
import './QuizPage.css'

const QUESTIONS = [
  { q: "Which director made RRR (2022)?", options: ["Trivikram Srinivas", "S. S. Rajamouli", "Sukumar", "Boyapati Srinu"], answer: 1, fact: "RRR became the first Indian film to win a Golden Globe!" },
  { q: "Pushpa: The Rise features which hero?", options: ["Mahesh Babu", "Prabhas", "Allu Arjun", "Jr NTR"], answer: 2, fact: "Allu Arjun won the National Award for Best Actor for Pushpa!" },
  { q: "Which movie has the tagline 'Baahubali... The Beginning'?", options: ["RRR", "Kalki 2898-AD", "Baahubali", "Magadheera"], answer: 2, fact: "Baahubali grossed over ₹650 crores worldwide!" },
  { q: "Which heroine starred in Arya opposite Allu Arjun?", options: ["Trisha", "Kajal Aggarwal", "Anushka Shetty", "Sameera Reddy"], answer: 3, fact: "Arya (2004) is one of Allu Arjun's most iconic films!" },
  { q: "Trivikram Srinivas directed which superhit with Pawan Kalyan?", options: ["Jalsa", "Attarintiki Daredi", "Julayi", "Khaleja"], answer: 0, fact: "Trivikram is known for his exceptional dialogue writing!" },
  { q: "Which movie features 'Naatu Naatu' — the Oscar-winning song?", options: ["KGF", "Pushpa", "RRR", "Baahubali"], answer: 2, fact: "Naatu Naatu won the Oscar for Best Original Song in 2023!" },
  { q: "Nani is the main lead in which family drama?", options: ["Jersey", "Ninnu Kori", "Gang Leader", "Bhale Bhale Magadivoy"], answer: 0, fact: "Jersey was remade in Bollywood with Shahid Kapoor!" },
  { q: "Which director is known for directing Magadheera and Baahubali?", options: ["Koratala Siva", "S. S. Rajamouli", "Trivikram", "Sukumar"], answer: 1, fact: "Rajamouli is often called the Steven Spielberg of India!" },
  { q: "Rashmika Mandanna starred in which movie opposite Vijay Deverakonda?", options: ["Geetha Govindam", "Dear Comrade", "Arjun Reddy", "World Famous Lover"], answer: 0, fact: "Geetha Govindam (2018) was a massive blockbuster!" },
  { q: "Which Prabhas movie is set in a dystopian future?", options: ["Mirchi", "Darling", "Kalki 2898-AD", "Bujjigadu"], answer: 2, fact: "Kalki 2898-AD is one of the biggest Telugu films ever made!" },
]

export default function QuizPage() {
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [showFact, setShowFact] = useState(false)
  const [answers, setAnswers] = useState([])
  const [timeLeft, setTimeLeft] = useState(15)
  const [timerActive, setTimerActive] = useState(true)

  useEffect(() => {
    if (!timerActive || finished || selected !== null) return
    if (timeLeft === 0) { handleAnswer(-1); return }
    const t = setTimeout(() => setTimeLeft(t => t - 1), 1000)
    return () => clearTimeout(t)
  }, [timeLeft, timerActive, finished, selected])

  const handleAnswer = (idx) => {
    if (selected !== null) return
    setSelected(idx)
    setTimerActive(false)
    setShowFact(true)
    const correct = idx === QUESTIONS[current].answer
    if (correct) setScore(s => s + 1)
    setAnswers(a => [...a, { question: current, selected: idx, correct }])
  }

  const next = () => {
    if (current + 1 >= QUESTIONS.length) {
      setFinished(true)
    } else {
      setCurrent(c => c + 1)
      setSelected(null)
      setShowFact(false)
      setTimeLeft(15)
      setTimerActive(true)
    }
  }

  const restart = () => {
    setCurrent(0); setSelected(null); setScore(0)
    setFinished(false); setShowFact(false); setAnswers([])
    setTimeLeft(15); setTimerActive(true)
  }

  const q = QUESTIONS[current]
  const pct = Math.round((score / QUESTIONS.length) * 100)

  if (finished) return (
    <div className="quiz-page">
      <div className="container quiz-body">
        <div className="quiz-result fade-up">
          <Trophy size={64} color={pct >= 70 ? 'var(--gold)' : 'var(--text3)'} />
          <h1 className="quiz-result-score">{score}/{QUESTIONS.length}</h1>
          <h2>{pct >= 80 ? '🌟 Telugu Cinema Expert!' : pct >= 60 ? '👍 Good Knowledge!' : '📚 Keep Watching!'}</h2>
          <p className="quiz-result-pct">{pct}% correct</p>
          <div className="quiz-result-bar">
            <div style={{ width: `${pct}%`, background: pct >= 70 ? 'var(--gold)' : 'var(--red)' }} />
          </div>
          <div className="quiz-answer-review">
            {answers.map((a, i) => (
              <div key={i} className={`quiz-review-item ${a.correct ? 'correct' : 'wrong'}`}>
                <span>{a.correct ? '✅' : '❌'}</span>
                <span>{QUESTIONS[a.question].q.slice(0, 50)}…</span>
              </div>
            ))}
          </div>
          <button className="btn-primary" onClick={restart} style={{ marginTop: 24 }}>
            <RotateCcw size={16} /> Play Again
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="quiz-page">
      <div className="page-header">
        <div className="container">
          <h1 className="page-title"><HelpCircle size={26} /> Telugu Cinema <span>Quiz</span></h1>
          <p className="page-sub">Test your Tollywood knowledge — 10 questions, 15 seconds each!</p>
        </div>
      </div>
      <div className="container quiz-body">
        <div className="quiz-card fade-up">
          <div className="quiz-top">
            <div className="quiz-progress-bar">
              <div style={{ width: `${((current) / QUESTIONS.length) * 100}%` }} />
            </div>
            <div className="quiz-meta">
              <span>Question {current + 1}/{QUESTIONS.length}</span>
              <span className="quiz-score">Score: {score}</span>
              <span className={`quiz-timer ${timeLeft <= 5 ? 'danger' : ''}`}>⏱ {timeLeft}s</span>
            </div>
          </div>

          <h2 className="quiz-question">{q.q}</h2>

          <div className="quiz-options">
            {q.options.map((opt, i) => {
              let cls = 'quiz-option'
              if (selected !== null) {
                if (i === q.answer) cls += ' correct'
                else if (i === selected) cls += ' wrong'
                else cls += ' dimmed'
              }
              return (
                <button key={i} className={cls} onClick={() => handleAnswer(i)} disabled={selected !== null}>
                  <span className="quiz-opt-letter">{['A','B','C','D'][i]}</span>
                  {opt}
                </button>
              )
            })}
          </div>

          {showFact && (
            <div className="quiz-fact fade-up">
              <span>💡</span> <strong>Fun Fact:</strong> {q.fact}
            </div>
          )}

          {selected !== null && (
            <button className="btn-primary quiz-next-btn" onClick={next}>
              {current + 1 >= QUESTIONS.length ? '🏆 See Results' : 'Next Question'} <ChevronRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
