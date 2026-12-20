// Shared fetch helper used by every API file.
// The mock API (JSON Server) runs on port 3001 unless VITE_API_URL says otherwise.
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export async function request(path, options = {}) {
  let response
  try {
    response = await fetch(BASE_URL + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
  } catch (err) {
    // A cancelled request (AbortController) is not an error the user should see
    if (err?.name === 'AbortError') throw err
    throw new Error(
      'Cannot reach the server. Make sure the mock API is running (npm start inside /backend).'
    )
  }

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}.`)
  }

  return {
    data: await response.json(),
    // JSON Server sends the total number of matches here when we ask for a page
    total: Number(response.headers.get('X-Total-Count')) || 0,
  }
}
