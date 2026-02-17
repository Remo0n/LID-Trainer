import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import useStore from '../store/useStore'

const filters = [
  { key: 'all', label: '📋 All Marked', emoji: '📋' },
  { key: 'favorites', label: '⭐ Favorites', emoji: '⭐' },
  { key: 'wrong', label: '❌ Wrong', emoji: '❌' },
  { key: 'forReview', label: '📌 For Review', emoji: '📌' },
]

export default function MarkedPage() {
  const { questions, favorites, wrong, forReview, setCurrentIndex } = useStore()
  const [activeFilter, setActiveFilter] = useState('all')
  const navigate = useNavigate()

  const counts = useMemo(
    () => ({
      all: new Set([...favorites, ...wrong, ...forReview]).size,
      favorites: favorites.length,
      wrong: wrong.length,
      forReview: forReview.length,
    }),
    [favorites, wrong, forReview]
  )

  const filteredQuestions = useMemo(() => {
    let ids = []
    switch (activeFilter) {
      case 'favorites':
        ids = favorites
        break
      case 'wrong':
        ids = wrong
        break
      case 'forReview':
        ids = forReview
        break
      default:
        ids = [...new Set([...favorites, ...wrong, ...forReview])]
    }
    return questions.filter((q) => ids.includes(q.id))
  }, [activeFilter, questions, favorites, wrong, forReview])

  const goToQuestion = (qId) => {
    const idx = questions.findIndex((q) => q.id === qId)
    if (idx >= 0) {
      setCurrentIndex(idx)
      navigate('/')
    }
  }

  return (
    <div>
      <h1 className="page-title">📌 Marked Questions</h1>
      <p className="page-subtitle">
        Questions you have marked can be found here.
      </p>

      <div className="filter-tabs">
        {filters.map((f) => (
          <button
            key={f.key}
            className={`filter-tab${activeFilter === f.key ? ' active' : ''}`}
            onClick={() => setActiveFilter(f.key)}
          >
            {f.label}
            <span className="count">{counts[f.key]}</span>
          </button>
        ))}
      </div>

      {filteredQuestions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>No marked questions</h3>
          <p>Mark questions while practicing with ⭐ ❌ 📌 to see them here.</p>
        </div>
      ) : (
        <div>
          {filteredQuestions.map((q) => (
            <div
              key={q.id}
              className="question-mini"
              onClick={() => goToQuestion(q.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') goToQuestion(q.id)
              }}
            >
              <span className="qm-id">#{q.id}</span>
              <span className="qm-text">{q.question_de}</span>
              <span className="qm-marks">
                {favorites.includes(q.id) && '⭐'}
                {wrong.includes(q.id) && '❌'}
                {forReview.includes(q.id) && '📌'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
