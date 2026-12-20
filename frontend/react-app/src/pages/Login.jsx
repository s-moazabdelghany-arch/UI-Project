import { useState } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import FormField from '../components/FormField'
import { findUserByEmail } from '../api/authApi'

export default function Login({ onSwitchToSignUp, onBackToLanding, onAuthSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      setStatusMessage('Please enter both your email and password.')
      return
    }

    setLoading(true)
    setStatusMessage('')
    try {
      const user = await findUserByEmail(email)
      if (!user || user.password !== password) {
        setStatusMessage('Incorrect email or password.')
        return
      }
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
          <h2 className="text-2xl font-bold">Login</h2>
          <p className="text-gray-600 mt-1">
            Sign in to access your workouts, routines, and progress.
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {statusMessage && (
              <div className="bg-orange-50 border border-orange-300 text-orange-800 p-3 rounded text-sm font-medium">
                {statusMessage}
              </div>
            )}

            <Button type="submit" className="w-full mt-2" disabled={loading}>
              {loading ? 'Signing in...' : 'Log In'}
            </Button>
          </form>

          {onSwitchToSignUp && (
            <p className="text-sm text-gray-600 mt-6 text-center">
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={onSwitchToSignUp}
                className="text-orange-500 font-bold hover:underline cursor-pointer"
              >
                Sign Up
              </button>
            </p>
          )}
        </Card>
      </div>
    </div>
  )
}