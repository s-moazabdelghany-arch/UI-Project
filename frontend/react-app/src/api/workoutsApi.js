import { request } from './client'

// ----- Workouts (full CRUD) -----
export async function getWorkouts({ signal } = {}) {
  const { data } = await request('/workouts', { signal })
  return data
}

export async function createWorkout(workout) {
  const { data } = await request('/workouts', {
    method: 'POST',
    body: JSON.stringify(workout),
  })
  return data
}

// PATCH only changes the fields we send
export async function updateWorkout(id, changes) {
  const { data } = await request(`/workouts/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  })
  return data
}

export async function deleteWorkout(id) {
  await request(`/workouts/${id}`, { method: 'DELETE' })
}

// ----- History (one entry per finished session) -----
export async function getHistory({ signal } = {}) {
  const { data } = await request('/history?_sort=id&_order=desc', { signal })
  return data
}

export async function addHistory(entry) {
  const { data } = await request('/history', {
    method: 'POST',
    body: JSON.stringify(entry),
  })
  return data
}

export async function deleteHistory(id) {
  await request(`/history/${id}`, { method: 'DELETE' })
}
