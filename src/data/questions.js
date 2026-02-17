// Transform the raw JSON data into the app's format
import rawData from './leben_in_deutschland_1_300.json'

export const questions = rawData.map((q) => ({
  id: q.id,
  question_de: q.question,
  answers_de: [q.options.A, q.options.B, q.options.C, q.options.D],
  correctIndex: ['A', 'B', 'C', 'D'].indexOf(q.correct_answer),
}))

export default questions

