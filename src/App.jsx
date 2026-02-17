import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import useStore from './store/useStore'
import Navbar from './components/Navbar'
import QuestionsPage from './pages/QuestionsPage'
import ExamPage from './pages/ExamPage'
import MarkedPage from './pages/MarkedPage'
import StatsPage from './pages/StatsPage'

export default function App() {
  const theme = useStore((s) => s.theme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<QuestionsPage />} />
          <Route path="/exam" element={<ExamPage />} />
          <Route path="/marked" element={<MarkedPage />} />
          <Route path="/stats" element={<StatsPage />} />
        </Routes>
      </main>
    </div>
  )
}

