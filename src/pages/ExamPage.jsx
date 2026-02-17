import { useEffect, useCallback, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useStore from '../store/useStore'
import QuestionCard from '../components/QuestionCard'
import ProgressBar from '../components/ProgressBar'

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function ExamPage() {
  const {
    examQuestions,
    examIndex,
    setExamIndex,
    examActive,
    examAnswers,
    examTimeLeft,
    examFinished,
    examResults,
    lastExamResult,
    startExam,
    setExamTimeLeft,
    finishExam,
    resetExam,
  } = useStore()

  const timerRef = useRef(null)
  const [direction, setDirection] = useState(1)

  // Timer
  useEffect(() => {
    if (examActive) {
      timerRef.current = setInterval(() => {
        const state = useStore.getState()
        if (state.examTimeLeft <= 1) {
          clearInterval(timerRef.current)
          finishExam()
        } else {
          setExamTimeLeft(state.examTimeLeft - 1)
        }
      }, 1000)
    }
    return () => clearInterval(timerRef.current)
  }, [examActive, finishExam, setExamTimeLeft])

  const answeredCount = Object.keys(examAnswers).length

  const goNext = useCallback(() => {
    if (examIndex < examQuestions.length - 1) {
      setDirection(1)
      setExamIndex(examIndex + 1)
    }
  }, [examIndex, examQuestions.length, setExamIndex])

  const goPrev = useCallback(() => {
    if (examIndex > 0) {
      setDirection(-1)
      setExamIndex(examIndex - 1)
    }
  }, [examIndex, setExamIndex])

  // Keyboard
  useEffect(() => {
    if (!examActive) return
    const handleKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'n') goNext()
      if (e.key === 'ArrowLeft' || e.key === 'p') goPrev()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [examActive, goNext, goPrev])

  // Start screen
  if (!examActive && !examFinished) {
    return (
      <div className="card card-lg exam-start-card">
        <h2>🎯 Exam Mode</h2>
        <p>
          Simulate the real "Leben in Deutschland" exam. You have 60 minutes
          for 36 randomly selected questions. A new set of questions is picked each time.
        </p>
        <div className="info-grid">
          <div className="info-item">
            <div className="label">Questions</div>
            <div className="value">36</div>
          </div>
          <div className="info-item">
            <div className="label">Time</div>
            <div className="value">60 Min</div>
          </div>
          <div className="info-item">
            <div className="label">Pass</div>
            <div className="value">≥ 50%</div>
          </div>
        </div>
        <button className="btn-lg" onClick={startExam}>
          Start Exam
        </button>

        {lastExamResult && (
          <div className="last-exam-box">
            <h4>📋 Last Result</h4>
            <div className="results-grid" style={{ marginTop: '8px', marginBottom: '0' }}>
              <div className="result-item">
                <div className="label">Score</div>
                <div className={`value ${lastExamResult.score >= 50 ? 'success' : 'danger'}`}>
                  {lastExamResult.score}%
                </div>
              </div>
              <div className="result-item">
                <div className="label">Correct</div>
                <div className="value success">{lastExamResult.correct}</div>
              </div>
              <div className="result-item">
                <div className="label">Wrong</div>
                <div className="value danger">{lastExamResult.wrong}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // Results screen
  if (examFinished && examResults) {
    const passed = examResults.score >= 50
    return (
      <div className="card card-lg results-card">
        <h2>{passed ? '🎉 Passed!' : '😞 Not Passed'}</h2>
        <div className="results-score">{examResults.score}%</div>
        <div className="results-grid">
          <div className="result-item">
            <div className="label">Total</div>
            <div className="value">{examResults.total}</div>
          </div>
          <div className="result-item">
            <div className="label">Correct</div>
            <div className="value success">{examResults.correct}</div>
          </div>
          <div className="result-item">
            <div className="label">Wrong</div>
            <div className="value danger">{examResults.wrong}</div>
          </div>
          <div className="result-item">
            <div className="label">Time</div>
            <div className="value">{formatTime(examResults.timeTaken)}</div>
          </div>
        </div>
        <button className="btn-lg" onClick={resetExam} style={{ marginTop: '16px' }}>
          New Exam
        </button>
      </div>
    )
  }

  // Exam in progress
  const question = examQuestions[examIndex]
  if (!question) return null

  return (
    <div>
      <div className="exam-header">
        <div
          className={`exam-timer${examTimeLeft < 300 ? ' warning' : ''}`}
        >
          ⏱ {formatTime(examTimeLeft)}
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {answeredCount} / {examQuestions.length} answered
          </span>
          <button className="btn-lg btn-danger" onClick={finishExam} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            Submit
          </button>
        </div>
      </div>

      <ProgressBar
        current={examIndex}
        total={examQuestions.length}
        label={`Question ${examIndex + 1} of ${examQuestions.length}`}
      />

      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={question.id}
          custom={direction}
          initial={{ opacity: 0, x: direction * 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -direction * 60 }}
          transition={{ duration: 0.2 }}
        >
          <QuestionCard question={question} mode="exam" />
        </motion.div>
      </AnimatePresence>

      <div className="question-nav">
        <button
          className="nav-btn nav-btn-secondary"
          onClick={goPrev}
          disabled={examIndex === 0}
        >
          ← Previous
        </button>
        <button
          className="nav-btn nav-btn-primary"
          onClick={goNext}
          disabled={examIndex === examQuestions.length - 1}
        >
          Next →
        </button>
      </div>
    </div>
  )
}
