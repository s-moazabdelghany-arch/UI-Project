import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import Loader from '../components/Loader'

const restOptions = [30, 60, 90, 120]

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = String(seconds % 60).padStart(2, '0')
  return `${m}:${s}`
}

export default function Logger({ workouts = [], workoutsLoading = false, unit = 'kg', onFinish }) {
  const { id } = useParams()
  const navigate = useNavigate()

  if (workoutsLoading) return <Loader text="Loading workout..." />

  const workout = workouts.find((w) => String(w.id) === id)
  if (!workout) {
    return (
      <Card>
        <p className="text-gray-700">
          Workout not found.{' '}
          <Link to="/dashboard" className="text-orange-500 font-bold hover:underline">
            Back to Dashboard
          </Link>
        </p>
      </Card>
    )
  }

  return (
    <LoggerSession
      key={workout.id}
      workout={workout}
      unit={unit}
      onFinish={onFinish}
      onCancel={() => navigate('/dashboard')}
      onDone={() => navigate('/history')}
    />
  )
}

function LoggerSession({ workout, unit, onFinish, onCancel, onDone }) {
  const [doneSets, setDoneSets] = useState({})
  const [restLength, setRestLength] = useState(60)
  const [timeLeft, setTimeLeft] = useState(0)
  const [running, setRunning] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (!running) return
    if (timeLeft <= 0) {
      setRunning(false)
      return
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000)
    return () => clearTimeout(timer)
  }, [running, timeLeft])

  const totalSets = workout.exercises.reduce((sum, ex) => sum + Math.max(1, Number(ex.sets) || 1), 0)
  const completedSets = Object.values(doneSets).filter(Boolean).length

  function toggleSet(key) {
    const nowChecked = !doneSets[key]
    setDoneSets((prev) => ({ ...prev, [key]: nowChecked }))
    if (nowChecked) {
      setTimeLeft(restLength)
      setRunning(true)
    }
  }

  function resetTimer() {
    setRunning(false)
    setTimeLeft(0)
  }

  async function handleFinish() {
    setSaving(true)
    setErrorMessage('')
    const saved = await onFinish(workout.id, completedSets)
    if (saved) {
      onDone()
    } else {
      setErrorMessage('Your session could not be saved. Please try again.')
      setSaving(false)
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold">{workout.name}</h2>
        <p className="text-gray-600 mt-1">
          {completedSets} of {totalSets} sets completed. Weights are in {unit}.
        </p>
      </div>

      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold">Rest Timer</h3>
          <p role="timer" aria-live="off" className="text-3xl font-bold text-orange-500 mt-1">
            {formatTime(timeLeft)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={restLength}
            onChange={(e) => setRestLength(Number(e.target.value))}
            aria-label="Rest length in seconds"
            className="border border-gray-300 p-2 rounded bg-white text-gray-900"
          >
            {restOptions.map((s) => (
              <option key={s} value={s}>
                {s}s
              </option>
            ))}
          </select>
          <Button
            type="button"
            className="py-2 px-4 text-sm"
            onClick={() => {
              setTimeLeft(timeLeft > 0 ? timeLeft : restLength)
              setRunning(true)
            }}
            disabled={running}
          >
            Start
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="py-2 px-4 text-sm"
            onClick={() => setRunning(false)}
            disabled={!running}
          >
            Pause
          </Button>
          <Button type="button" variant="secondary" className="py-2 px-4 text-sm" onClick={resetTimer}>
            Reset
          </Button>
        </div>
      </Card>

      {workout.exercises.map((exercise) => {
        const setCount = Math.max(1, Number(exercise.sets) || 1)
        return (
          <Card key={exercise.id}>
            <h3 className="text-lg font-bold">{exercise.name}</h3>
            <p className="text-sm text-gray-600 mb-3">
              {exercise.reps} reps{exercise.target ? ` @ ${exercise.target} ${unit}` : ''}
            </p>
            <div className="flex flex-wrap gap-3">
              {Array.from({ length: setCount }, (_, i) => {
                const key = `${exercise.id}-${i}`
                return (
                  <label
                    key={key}
                    className="flex items-center gap-2 px-3 py-2 rounded border border-gray-300 cursor-pointer font-medium"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(doneSets[key])}
                      onChange={() => toggleSet(key)}
                      className="w-5 h-5 accent-orange-500"
                    />
                    Set {i + 1}
                  </label>
                )
              })}
            </div>
          </Card>
        )
      })}

      {errorMessage && (
        <div role="alert" className="bg-red-50 border border-red-300 text-red-800 p-4 rounded font-medium">
          {errorMessage}
        </div>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="button" onClick={handleFinish} disabled={saving}>
          {saving ? 'Saving...' : 'Finish Workout'}
        </Button>
      </div>
    </div>
  )
}
