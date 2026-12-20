import { useState } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import FormField from '../components/FormField'
import { findUserByEmail, createUser } from '../api/authApi'

export default function SignUp({ onSwitchToLogin, onBackToLanding, onAuthSuccess }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !password.trim()) {
      setStatusMessage('Please fill in your name, email, and password.')
      return
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setStatusMessage('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setStatusMessage('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setStatusMessage('Passwords do not match.')
      return
    }

    setLoading(true)
    setStatusMessage('')
    try {
      if (await findUserByEmail(email)) {
        setStatusMessage('An account with this email already exists.')
        return
      }
      const user = await createUser({ name, email, password })
      if (onAuthSuccess) {
        onAuthSuccess({ name: user.name, email: user.email })
      }
    } catch (err) {
      setStatusMessage(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 flex flex-col justify-center items-center p-6">
      <div className="w-full max-w-md flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToLanding}
            className="text-sm font-bold text-gray-600 hover:text-orange-500 transition-colors cursor-pointer"
          >
            ← Back to Home
          </button>
          <span className="text-xl font-bold">
            Fit<span className="text-orange-500">Tracker</span>
          </span>
        </div>

        <div>
          <h2 className="text-2xl font-bold">Sign Up</h2>
          <p className="text-gray-600 mt-1">
            Create your FitTracker account to start building routines.
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormField
              label="Full Name"
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <FormField
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <FormField
              label="Password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <FormField
              label="Confirm Password"
              type="password"
              placeholder="Repeat your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            {statusMessage && (
              <div className="bg-orange-50 border border-orange-300 text-orange-800 p-3 rounded text-sm font-medium">
                {statusMessage}
              </div>
            )}

            <Button type="submit" className="w-full mt-2" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          {onSwitchToLogin && (
            <p className="text-sm text-gray-600 mt-6 text-center">
              Already have an account?{' '}
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="text-orange-500 font-bold hover:underline cursor-pointer"
              >
                Log In
              </button>
            </p>
          )}
        </Card>
      </div>
    </div>
  )
}