/**
 * Translations are now embedded directly in quizData.json.
 * Each question object has question_en and answers_en built in,
 * so no API calls are needed.
 *
 * This helper is kept for backward compatibility but simply
 * returns the built-in translations from the question object.
 */
export function translateQuestion(question) {
  return {
    question_en: question.question_en || '',
    answers_en: question.answers_en || [],
  }
}
