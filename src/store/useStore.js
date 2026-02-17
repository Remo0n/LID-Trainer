import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import questions from '../data/questions'

const useStore = create(
  persist(
    (set, get) => ({
      // Theme
      theme: 'dark',
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

      // Questions
      questions,
      currentIndex: 0,
      setCurrentIndex: (i) => set({ currentIndex: i }),
      nextQuestion: () =>
        set((s) => ({
          currentIndex: Math.min(s.currentIndex + 1, s.questions.length - 1),
        })),
      prevQuestion: () =>
        set((s) => ({ currentIndex: Math.max(s.currentIndex - 1, 0) })),

      // Answers (practice mode)
      answers: {}, // { [questionId]: selectedIndex }
      answerQuestion: (qId, idx) =>
        set((s) => ({ answers: { ...s.answers, [qId]: idx } })),

      // Marks
      favorites: [],
      wrong: [],
      forReview: [],
      toggleFavorite: (id) =>
        set((s) => ({
          favorites: s.favorites.includes(id)
            ? s.favorites.filter((x) => x !== id)
            : [...s.favorites, id],
        })),
      toggleWrong: (id) =>
        set((s) => ({
          wrong: s.wrong.includes(id)
            ? s.wrong.filter((x) => x !== id)
            : [...s.wrong, id],
        })),
      toggleForReview: (id) =>
        set((s) => ({
          forReview: s.forReview.includes(id)
            ? s.forReview.filter((x) => x !== id)
            : [...s.forReview, id],
        })),

      // Translations cache
      translations: {}, // { [questionId]: { question_en, answers_en } }
      setTranslation: (id, data) =>
        set((s) => ({
          translations: { ...s.translations, [id]: data },
        })),

      // Show translation toggle per question
      showTranslation: {},
      toggleShowTranslation: (id) =>
        set((s) => ({
          showTranslation: {
            ...s.showTranslation,
            [id]: !s.showTranslation[id],
          },
        })),

      // Exam state
      examActive: false,
      examQuestions: [], // random 36 questions for the current exam
      examAnswers: {},
      examStartTime: null,
      examTimeLeft: 60 * 60, // 60 minutes in seconds
      examFinished: false,
      examResults: null,
      lastExamResult: null,
      examIndex: 0, // separate index for exam navigation

      startExam: () => {
        const state = get()
        // Pick 36 random questions from the full pool
        const shuffled = [...state.questions].sort(() => Math.random() - 0.5)
        const examQs = shuffled.slice(0, 36)
        set({
          examActive: true,
          examQuestions: examQs,
          examAnswers: {},
          examStartTime: Date.now(),
          examTimeLeft: 60 * 60,
          examFinished: false,
          examResults: null,
          examIndex: 0,
        })
      },
      setExamIndex: (i) => set({ examIndex: i }),
      examAnswerQuestion: (qId, idx) =>
        set((s) => ({ examAnswers: { ...s.examAnswers, [qId]: idx } })),
      setExamTimeLeft: (t) => set({ examTimeLeft: t }),
      finishExam: () => {
        const state = get()
        const qs = state.examQuestions
        let correct = 0
        let wrongList = []
        qs.forEach((q) => {
          const ans = state.examAnswers[q.id]
          if (ans === q.correctIndex) {
            correct++
          } else {
            wrongList.push(q.id)
          }
        })
        const result = {
          total: qs.length,
          correct,
          wrong: qs.length - correct,
          wrongIds: wrongList,
          score: Math.round((correct / qs.length) * 100),
          date: new Date().toISOString(),
          timeTaken: 3600 - state.examTimeLeft,
        }
        set({
          examActive: false,
          examFinished: true,
          examResults: result,
          lastExamResult: result,
        })
      },
      resetExam: () =>
        set({
          examActive: false,
          examQuestions: [],
          examAnswers: {},
          examStartTime: null,
          examTimeLeft: 60 * 60,
          examFinished: false,
          examResults: null,
          examIndex: 0,
        }),

      // Stats
      getStats: () => {
        const state = get()
        const totalAnswered = Object.keys(state.answers).length
        let correctCount = 0
        let wrongCount = 0
        const failCounts = {}

        Object.entries(state.answers).forEach(([qId, ans]) => {
          const q = state.questions.find((x) => x.id === parseInt(qId))
          if (q && ans === q.correctIndex) {
            correctCount++
          } else {
            wrongCount++
            failCounts[qId] = (failCounts[qId] || 0) + 1
          }
        })

        const mostFailed = Object.entries(failCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([id]) => state.questions.find((q) => q.id === parseInt(id)))
          .filter(Boolean)

        return {
          totalAnswered,
          correctCount,
          wrongCount,
          correctPercent: totalAnswered
            ? Math.round((correctCount / totalAnswered) * 100)
            : 0,
          wrongPercent: totalAnswered
            ? Math.round((wrongCount / totalAnswered) * 100)
            : 0,
          favoritesCount: state.favorites.length,
          mostFailed,
        }
      },
    }),
    {
      name: 'lid-storage',
      version: 2,
      migrate: (persisted, version) => {
        if (version < 2) {
          // Clear old fake translations from v1
          const { translations, showTranslation, ...rest } = persisted
          return rest
        }
        return persisted
      },
      partialize: (state) => ({
        theme: state.theme,
        currentIndex: state.currentIndex,
        answers: state.answers,
        favorites: state.favorites,
        wrong: state.wrong,
        forReview: state.forReview,
        lastExamResult: state.lastExamResult,
      }),
    }
  )
)

export default useStore

