import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

// The real API is replaced with a fake, so these tests never need the mock server
vi.mock('../src/api/authApi', () => ({ findUserByEmail: vi.fn() }))

import { findUserByEmail } from '../src/api/authApi'
import Login from '../src/pages/Login'

async function fillAndSubmit(user, email, password) {
  if (email) await user.type(screen.getByLabelText('Email'), email)
  if (password) await user.type(screen.getByLabelText('Password'), password)
  await user.click(screen.getByRole('button', { name: 'Log In' }))
}

describe('Login form', () => {
  beforeEach(() => {
    findUserByEmail.mockReset()
  })

  it('shows a validation message and does not call the API when fields are empty', async () => {
    const user = userEvent.setup()
    render(<Login onAuthSuccess={vi.fn()} />)

    await fillAndSubmit(user, '', '')

    expect(screen.getByText('Please enter both your email and password.')).toBeInTheDocument()
    expect(findUserByEmail).not.toHaveBeenCalled()
  })

  it('shows an error for a wrong password (mocked API state)', async () => {
    findUserByEmail.mockResolvedValue({ name: 'Demo', email: 'demo@fittracker.app', password: 'demo123' })
    const onAuthSuccess = vi.fn()
    const user = userEvent.setup()
    render(<Login onAuthSuccess={onAuthSuccess} />)

    await fillAndSubmit(user, 'demo@fittracker.app', 'wrong')

    expect(await screen.findByText('Incorrect email or password.')).toBeInTheDocument()
    expect(onAuthSuccess).not.toHaveBeenCalled()
  })

  it('calls onAuthSuccess with the user (without the password) on success', async () => {
    findUserByEmail.mockResolvedValue({ name: 'Demo', email: 'demo@fittracker.app', password: 'demo123' })
    const onAuthSuccess = vi.fn()
    const user = userEvent.setup()
    render(<Login onAuthSuccess={onAuthSuccess} />)

    await fillAndSubmit(user, 'demo@fittracker.app', 'demo123')

    await vi.waitFor(() =>
      expect(onAuthSuccess).toHaveBeenCalledWith({ name: 'Demo', email: 'demo@fittracker.app' })
    )
  })

  it('shows the network error message when the API is down', async () => {
    findUserByEmail.mockRejectedValue(new Error('Cannot reach the server.'))
    const user = userEvent.setup()
    render(<Login onAuthSuccess={vi.fn()} />)

    await fillAndSubmit(user, 'demo@fittracker.app', 'demo123')

    expect(await screen.findByText('Cannot reach the server.')).toBeInTheDocument()
    // the button is usable again after the failure
    expect(screen.getByRole('button', { name: 'Log In' })).toBeEnabled()
  })
})
