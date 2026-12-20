import { request } from './client'

// NOTE: passwords are stored as plain text because this is only a mock API.
// A real backend would hash them and never send them back to the browser.

export async function findUserByEmail(email) {
  const clean = email.trim().toLowerCase()
  const { data } = await request(`/users?email=${encodeURIComponent(clean)}`)
  return data[0] || null
}

export async function createUser({ name, email, password }) {
  const { data } = await request('/users', {
    method: 'POST',
    body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), password }),
  })
  return data
}
