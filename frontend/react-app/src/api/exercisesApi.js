import { request } from './client'

// Turns "a.b" into "a\.b" so the search text is treated as plain text, not a regex
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Search + filters + pagination are all sent to the API as query parameters
export async function getExercises(
  { search, muscle, equipment, difficulty, page, limit },
  { signal } = {}
) {
  const params = new URLSearchParams()
  if (search.trim()) params.set('name_like', escapeRegex(search.trim()))
  if (muscle !== 'All') params.set('muscle', muscle)
  if (equipment !== 'All') params.set('equipment', equipment)
  if (difficulty !== 'All') params.set('difficulty', difficulty)
  params.set('_page', page)
  params.set('_limit', limit)

  const { data, total } = await request(`/exercises?${params}`, { signal })
  return { exercises: data, total: total || data.length }
}

export async function getExercise(id, { signal } = {}) {
  const { data } = await request(`/exercises/${id}`, { signal })
  return data
}
