import { useEffect, useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useStore from '../store/useStore'
import QuestionCard from '../components/QuestionCard'
import ProgressBar from '../components/ProgressBar'

export default function QuestionsPage() {
  const {
    questions,
    currentIndex,
    setCurrentIndex,
    nextQuestion,
    prevQuestion,
  } = useStore()

  const [jumpValue, setJumpValue] = useState('')
  const [direction, setDirection] = useState(1)
  const question = questions[currentIndex]

  const goNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setDirection(1)
      nextQuestion()
    }
  }, [currentIndex, questions.length, nextQuestion])

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setDirection(-1)
      prevQuestion()
    }
  }, [currentIndex, prevQuestion])

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e) => {
      if (e.target.tagName === 'INPUT') return
      if (e.key === 'ArrowRight' || e.key === 'n') goNext()
      if (e.key === 'ArrowLeft' || e.key === 'p') goPrev()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [goNext, goPrev])

  const handleJump = (e) => {
    e.preventDefault()
    const num = parseInt(jumpValue)
    if (num >= 1 && num <= questions.length) {
      setDirection(num - 1 > currentIndex ? 1 : -1)
      setCurrentIndex(num - 1)
      setJumpValue('')
    }
  }

  if (!question) return null

  return (
    <div>
      <ProgressBar current={currentIndex} total={questions.length} />

      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={question.id}
          custom={direction}
          initial={{ opacity: 0, x: direction * 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -direction * 60 }}
          transition={{ duration: 0.25, ease: 'easeInOut' }}
        >
          <QuestionCard question={question} mode="practice" />
        </motion.div>
      </AnimatePresence>

      <div className="question-nav">
        <button
          className="nav-btn nav-btn-secondary"
          onClick={goPrev}
          disabled={currentIndex === 0}
        >
          ← Previous
        </button>

        <form onSubmit={handleJump} className="question-jump">
          <input
            type="number"
            min={1}
            max={questions.length}
            placeholder="#"
            value={jumpValue}
            onChange={(e) => setJumpValue(e.target.value)}
            aria-label="Jump to question number"
          />
          <button type="submit" className="nav-btn nav-btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
            Go
          </button>
        </form>

        <button
          className="nav-btn nav-btn-primary"
          onClick={goNext}
          disabled={currentIndex === questions.length - 1}
        >
          Next →
        </button>
      </div>

      <div className="keyboard-hint">
        <span className="kbd">←</span> Previous &nbsp;
        <span className="kbd">→</span> Next &nbsp;
        <span className="kbd">1-4</span> Select answer
      </div>
    </div>
  )
}
