/**
 * Translate text from German to English using MyMemory free API.
 * No API key required. Rate limit: ~5000 chars/day for anonymous usage.
 * Falls back to a simple prefix if the API fails.
 */
async function translateText(text) {
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=de|en`
    const res = await fetch(url)
    if (!res.ok) throw new Error('API request failed')
    const data = await res.json()
    if (data.responseStatus === 200 && data.responseData?.translatedText) {
      return data.responseData.translatedText
    }
    throw new Error('Invalid API response')
  } catch (err) {
    console.warn('Translation API failed, using fallback:', err.message)
    return `[EN] ${text}`
  }
}

/**
 * Translate a question and its answers from German to English.
 * Uses localStorage cache to avoid re-translating.
 */
export async function translateQuestion(question) {
  // Check localStorage cache first
  const cacheKey = `translation_${question.id}`
  const cached = localStorage.getItem(cacheKey)
  if (cached) {
    try {
      return JSON.parse(cached)
    } catch {
      // ignore invalid cache
    }
  }

  // Translate question text and all answers in parallel
  const [question_en, ...answers_en] = await Promise.all([
    translateText(question.question_de),
    ...question.answers_de.map((a) => translateText(a)),
  ])

  const result = { question_en, answers_en }

  // Cache in localStorage
  try {
    localStorage.setItem(cacheKey, JSON.stringify(result))
  } catch {
    // localStorage full, ignore
  }

  return result
}
