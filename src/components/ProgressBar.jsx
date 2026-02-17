export default function ProgressBar({ current, total, label }) {
  const percent = total > 0 ? ((current + 1) / total) * 100 : 0

  return (
    <div className="progress-bar-container">
      <div className="progress-info">
        <span>{label || `Question ${current + 1} of ${total}`}</span>
        <span>{Math.round(percent)}%</span>
      </div>
      <div className="progress-bar">
        <div className="progress-bar-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
