import { useState } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import FormField from '../components/FormField'

const fallbackExercises = [
  { id: 1, name: 'Barbell Bench Press', sets: '4', reps: '8-10', target: '80' },
  { id: 2, name: 'Pull-Ups', sets: '3', reps: 'Failure', target: 'Bodyweight' },
]

export default function AddWorkout({
  exercises: externalExercises,
  setExercises: setExternalExercises,
  onSaveWorkout,
  unit = 'kg',
}) {
  const [localExercises, setLocalExercises] = useState(fallbackExercises)
  const exercises = externalExercises ?? localExercises
  const setExercises = setExternalExercises ?? setLocalExercises

  const [routineName, setRoutineName] = useState('')
  const [targetMuscles, setTargetMuscles] = useState('')
  const [savedMessage, setSavedMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  function handleExerciseChange(id, field, value) {
    setExercises((prev) =>
      prev.map((ex) => (ex.id === id ? { ...ex, [field]: value } : ex))
    )
  }

  function handleAddExercise() {
    const nextId = exercises.length ? Math.max(...exercises.map((e) => e.id)) + 1 : 1
    setExercises((prev) => [
      ...prev,
      { id: nextId, name: `Exercise ${nextId}`, sets: '3', reps: '10-12', target: '' },
    ])
  }

  function handleRemoveExercise(id) {
    setExercises((prev) => prev.filter((ex) => ex.id !== id))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!routineName.trim()) {
      setErrorMessage('Please enter a routine name before saving.')
      setSavedMessage('')
      return
    }
    if (exercises.length === 0) {
      setErrorMessage('Add at least one exercise to save a workout.')
      setSavedMessage('')
      return
    }

    const cleanedName = routineName.trim()
    const cleanedMuscles = targetMuscles.trim()

    if (onSaveWorkout) {
      onSaveWorkout({
        name: cleanedName,
        targetMuscles: cleanedMuscles,
        exercises,
      })
    }

    setErrorMessage('')
    setSavedMessage(
      `Saved "${cleanedName}" with ${exercises.length} exercise(s) to your Dashboard.`
    )
    setRoutineName('')
    setTargetMuscles('')
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold">Add Workout</h2>
        <p className="text-gray-600 mt-1">
          Design a new workout plan and set your targets ({unit}).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <Card>
          <h3 className="text-xl font-bold mb-4">Routine Details</h3>
          <div className="flex flex-col md:flex-row gap-4">
            <FormField
              label="Routine Name"
              placeholder="Arnold Split"
              value={routineName}
              onChange={(e) => setRoutineName(e.target.value)}
            />
            <FormField
              label="Target Muscles / Split"
              placeholder="Chest & Back"
              value={targetMuscles}
              onChange={(e) => setTargetMuscles(e.target.value)}
            />
          </div>
        </Card>

        <Card>
          <h3 className="text-xl font-bold mb-4">Exercises</h3>

          <div className="flex flex-col gap-4">
            {exercises.map((exercise, index) => (
              <div
                key={exercise.id}
                className="bg-gray-50 border border-gray-200 rounded p-4"
              >
                <div className="flex justify-between items-center mb-4">
                  <span className="font-bold text-lg">
                    {index + 1}. {exercise.name}
                  </span>
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => handleRemoveExercise(exercise.id)}
                  >
                    Remove
                  </Button>
                </div>

                <div className="flex flex-col md:flex-row gap-4">
                  <FormField
                    label="Sets"
                    type="number"
                    compact
                    value={exercise.sets}
                    onChange={(e) => handleExerciseChange(exercise.id, 'sets', e.target.value)}
                  />
                  <FormField
                    label="Reps"
                    compact
                    value={exercise.reps}
                    onChange={(e) => handleExerciseChange(exercise.id, 'reps', e.target.value)}
                  />
                  <FormField
                    label={`Target (${unit})`}
                    placeholder="80"
                    compact
                    value={exercise.target}
                    onChange={(e) => handleExerciseChange(exercise.id, 'target', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="dashed"
            className="mt-4"
            onClick={handleAddExercise}
          >
            + Add Another Exercise
          </Button>
        </Card>

        {errorMessage && (
          <div className="bg-red-50 border border-red-300 text-red-800 p-4 rounded font-medium">
            {errorMessage}
          </div>
        )}

        {savedMessage && (
          <div className="bg-orange-50 border border-orange-300 text-orange-800 p-4 rounded font-medium">
            {savedMessage}
          </div>
        )}

        <div className="flex justify-end mt-2">
          <Button type="submit" className="px-8 w-full md:w-auto">
            Save Workout
          </Button>
        </div>
      </form>
    </div>
  )
}