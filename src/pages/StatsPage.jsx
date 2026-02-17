import useStore from '../store/useStore'

export default function StatsPage() {
  const { getStats, lastExamResult, questions } = useStore()
  const stats = getStats()

  return (
    <div>
      <h1 className="page-title">📊 Statistics</h1>
      <p className="page-subtitle">Your learning progress at a glance.</p>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-value accent">{stats.totalAnswered}</div>
          <div className="stat-label">Answered ({questions.length} total)</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-value success">{stats.correctPercent}%</div>
          <div className="stat-label">Correct ({stats.correctCount})</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">❌</div>
          <div className="stat-value danger">{stats.wrongPercent}%</div>
          <div className="stat-label">Wrong ({stats.wrongCount})</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div className="stat-value warning">{stats.favoritesCount}</div>
          <div className="stat-label">Favorites</div>
        </div>
      </div>

      {/* Progress circle-like display */}
      {stats.totalAnswered > 0 && (
        <div className="card mb-4" style={{ textAlign: 'center', padding: '32px' }}>
          <h3 style={{ marginBottom: '16px' }}>Progress</h3>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '40px', flexWrap: 'wrap' }}>
            <div>
              <div style={{
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                background: `conic-gradient(var(--success) ${stats.correctPercent * 3.6}deg, var(--bg-tertiary) 0deg)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 8px',
              }}>
                <div style={{
                  width: '90px',
                  height: '90px',
                  borderRadius: '50%',
                  background: 'var(--bg-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '1.3rem',
                }}>
                  {stats.correctPercent}%
                </div>
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Correct</div>
            </div>
            <div>
              <div style={{
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                background: `conic-gradient(var(--accent) ${(stats.totalAnswered / questions.length) * 360}deg, var(--bg-tertiary) 0deg)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 8px',
              }}>
                <div style={{
                  width: '90px',
                  height: '90px',
                  borderRadius: '50%',
                  background: 'var(--bg-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '1.3rem',
                }}>
                  {Math.round((stats.totalAnswered / questions.length) * 100)}%
                </div>
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Completion</div>
            </div>
          </div>
        </div>
      )}

      {/* Last Exam */}
      {lastExamResult && (
        <div className="card mb-4">
          <h3 style={{ marginBottom: '16px' }}>🎯 Last Exam</h3>
          <div className="results-grid" style={{ margin: '0' }}>
            <div className="result-item">
              <div className="label">Result</div>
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
            <div className="result-item">
              <div className="label">Date</div>
              <div className="value" style={{ fontSize: '0.9rem' }}>
                {new Date(lastExamResult.date).toLocaleDateString('en-US')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Most Failed */}
      {stats.mostFailed.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>🔴 Most Frequently Wrong</h3>
          <div className="failed-list">
            {stats.mostFailed.map((q) => (
              <div key={q.id} className="failed-item">
                <span className="fq-id">#{q.id}</span>
                <span>{q.question_de}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {stats.totalAnswered === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <h3>No data yet</h3>
          <p>Answer questions to see your statistics.</p>
        </div>
      )}
    </div>
  )
}
