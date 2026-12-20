import { useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import FormField from '../components/FormField'
import Loader from '../components/Loader'
import ErrorMessage from '../components/ErrorMessage'
import useFetch from '../hooks/useFetch'
import { getExercise } from '../api/exercisesApi'

export default function ExerciseDetail({ onQueueExercise, unit = 'kg' }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const {
    data: activeExercise,
    loading,
    error,
    retry,
  } = useFetch((signal) => getExercise(id, { signal }), [id], { retries: 1, retryDelay: 300 })

  function onBack() {
    if (location.key !== 'default') navigate(-1)
    else navigate('/exercises')
  }

  const [sets, setSets] = useState('4')
  const [reps, setReps] = useState('8-10')
  const [weight, setWeight] = useState('60')
  const [confirmation, setConfirmation] = useState('')

  function handleAddToRoutine(e) {
    e.preventDefault()
    if (onQueueExercise) {
      onQueueExercise({
        name: activeExercise.name,
        sets: sets || '3',
        reps: reps || '10-12',
        target: weight,
      })
    }
    setConfirmation(
      `Added "${activeExercise.name}" (${sets || '3'} sets × ${reps || '10-12'} reps @ ${weight || 0} ${unit}) to your custom routine.`
    )
  }

  if (loading) return <Loader text="Loading exercise..." />

  if (error || !activeExercise) {
    return (
      <div className="w-full max-w-4xl mx-auto flex flex-col gap-4">
        <ErrorMessage message={error} onRetry={retry} />
        {onBack && (
          <Button type="button" variant="secondary" onClick={onBack}>
            ← Back to Exercises
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wide text-orange-600 bg-orange-50 px-2.5 py-1 rounded">
            {activeExercise.muscle}
          </span>
          <h2 className="text-2xl font-bold mt-2">{activeExercise.name}</h2>
          <p className="text-gray-600 mt-1">
            Equipment: <span className="font-medium text-gray-800">{activeExercise.equipment}</span>{' '}
            • Difficulty:{' '}
            <span className="font-medium text-gray-800">{activeExercise.difficulty}</span>
          </p>
        </div>

        {onBack && (
          <Button type="button" variant="secondary" onClick={onBack}>
            ← Back to Exercises
          </Button>
        )}
      </div>

      <Card>
        <img
          src={activeExercise.image}
          alt={`${activeExercise.muscle} exercise`}
          className="w-full h-48 object-cover rounded"
        />
        <h3 className="text-xl font-bold mt-4 mb-3">Video Tutorial</h3>
        {activeExercise.video ? (
          <iframe
            src={activeExercise.video}
            title={`${activeExercise.name} tutorial`}
            allowFullScreen
            className="w-full aspect-video rounded"
          />
        ) : (
          <a
            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
              activeExercise.name + ' exercise form'
            )}`}
            target="_blank"
            rel="noreferrer"
            className="text-orange-500 font-bold hover:underline"
          >
            Watch tutorials for {activeExercise.name} on YouTube →
          </a>
        )}
      </Card>

      <Card>
        <h3 className="text-xl font-bold mb-3">Execution Steps</h3>
        <ol className="list-decimal list-inside space-y-2 text-gray-700">
          {activeExercise.steps.map((step, idx) => (
            <li key={idx} className="leading-relaxed">
              {step}
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <h3 className="text-xl font-bold mb-3">Safety Tips</h3>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          {activeExercise.safetyTips.map((tip, idx) => (
            <li key={idx} className="leading-relaxed">
              {tip}
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h3 className="text-xl font-bold mb-4">Add to Custom Routine</h3>
        <form onSubmit={handleAddToRoutine} className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            <FormField
              label="Sets"
              type="number"
              value={sets}
              onChange={(e) => setSets(e.target.value)}
            />
            <FormField
              label="Reps"
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              placeholder="8-10"
            />
            <FormField
              label={`Target Weight (${unit})`}
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="60"
            />
          </div>

          {confirmation && (
            <div className="bg-orange-50 border border-orange-300 text-orange-800 p-3 rounded text-sm font-medium">
              {confirmation}
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit">Add to Routine</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
