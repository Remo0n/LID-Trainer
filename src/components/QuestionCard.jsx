import { useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useStore from '../store/useStore'

const letters = ['A', 'B', 'C', 'D']

export default function QuestionCard({ question, mode = 'practice', onAnswer }) {
  const {
    answers,
    answerQuestion,
    favorites,
    wrong,
    forReview,
    toggleFavorite,
    toggleWrong,
    toggleForReview,
    showTranslation,
    toggleShowTranslation,
    examAnswers,
    examAnswerQuestion,
  } = useStore()

  const qId = question.id
  const selectedAnswer =
    mode === 'exam' ? examAnswers[qId] : answers[qId]
  const hasAnswered = selectedAnswer !== undefined
  const isFav = favorites.includes(qId)
  const isWrong = wrong.includes(qId)
  const isReview = forReview.includes(qId)
  const showTrans = showTranslation[qId]

  const handleAnswer = useCallback(
    (idx) => {
      if (mode === 'exam') {
        examAnswerQuestion(qId, idx)
      } else {
        answerQuestion(qId, idx)
        // Auto-mark wrong if incorrect, auto-remove from wrong if correct
        const isCorrect = idx === question.correctIndex
        const alreadyMarkedWrong = wrong.includes(qId)
        if (!isCorrect && !alreadyMarkedWrong) {
          toggleWrong(qId)
        } else if (isCorrect && alreadyMarkedWrong) {
          toggleWrong(qId)
        }
      }
      if (onAnswer) onAnswer(idx)
    },
    [qId, mode, examAnswerQuestion, answerQuestion, onAnswer, question.correctIndex, wrong, toggleWrong]
  )

  const getAnswerClass = (idx) => {
    const classes = ['answer-option']
    if (mode === 'exam') {
      if (selectedAnswer === idx) classes.push('selected')
      return classes.join(' ')
    }
    if (!hasAnswered) return classes.join(' ')
    classes.push('disabled')
    if (idx === question.correctIndex) classes.push('correct')
    else if (idx === selectedAnswer) classes.push('wrong')
    return classes.join(' ')
  }

  return (
    <div className="card card-lg question-card">
      <div className="question-header">
        <span className="question-number">Question {qId} / {question.total || 310}</span>
        {mode === 'practice' && (
          <div className="question-marks">
            <button
              className={`mark-btn${isFav ? ' active-fav' : ''}`}
              onClick={() => toggleFavorite(qId)}
              title="Favorite"
              aria-label="Toggle favorite"
            >
              ⭐
            </button>
            <button
              className={`mark-btn${isWrong ? ' active-wrong' : ''}`}
              onClick={() => toggleWrong(qId)}
              title="Wrong"
              aria-label="Toggle wrong"
            >
              ❌
            </button>
            <button
              className={`mark-btn${isReview ? ' active-review' : ''}`}
              onClick={() => toggleForReview(qId)}
              title="For Review"
              aria-label="Toggle for review"
            >
              📌
            </button>
          </div>
        )}
      </div>

      <div className="question-text">{question.question_de}</div>
      <AnimatePresence>
        {showTrans && question.question_en && (
          <motion.div
            className="question-text-en"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            {question.question_en}
          </motion.div>
        )}
      </AnimatePresence>

      {mode === 'practice' && (
        <button
          className={`translate-btn${showTrans ? ' active' : ''}`}
          onClick={() => toggleShowTranslation(qId)}
        >
          🌐 {showTrans ? 'Hide Translation' : 'Translate'}
        </button>
      )}

      <div className="answers-list">
        {question.answers_de.map((answer, idx) => (
          <button
            key={idx}
            className={getAnswerClass(idx)}
            onClick={() => {
              if (mode === 'exam' || !hasAnswered) handleAnswer(idx)
            }}
            disabled={mode === 'practice' && hasAnswered}
          >
            <span className="answer-letter">{letters[idx]}</span>
            <div className="answer-text-group">
              <div>{answer}</div>
              <AnimatePresence>
                {showTrans && question.answers_en && question.answers_en[idx] && (
                  <motion.div
                    className="answer-text-en"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {question.answers_en[idx]}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
