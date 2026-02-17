// Transform the quizData.json into the app's internal format.
// Uses general questions (1–300) + Berlin state-specific questions.
import rawData from './quizData.json'

// General questions (1–300) keep their original IDs
const general = rawData.general.map((q) => ({
  id: q.id,
  question_de: q.questionDe,
  question_en: q.questionEn,
  answers_de: q.options.map((o) => o.textDe),
  answers_en: q.options.map((o) => o.textEn),
  correctIndex: q.correctAnswer,
  category: 'general',
}))

// Berlin state-specific questions (IDs continue after general)
const berlinQuestions = (rawData.states.be || []).map((q, i) => ({
  id: general.length + 1 + i,
  question_de: q.questionDe,
  question_en: q.questionEn,
  answers_de: q.options.map((o) => o.textDe),
  answers_en: q.options.map((o) => o.textEn),
  correctIndex: q.correctAnswer,
  category: 'berlin',
}))

export const questions = [...general, ...berlinQuestions]
export default questions

