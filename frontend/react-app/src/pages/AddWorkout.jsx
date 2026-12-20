import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import Card from '../components/Card'
import Button from '../components/Button'
import FormField from '../components/FormField'
import Loader from '../components/Loader'
import SortableExercise from '../components/SortableExercise'

const fallbackExercises = [
  { id: 1, name: 'Barbell Bench Press', sets: '4', reps: '8-10', target: '80' },
  { id: 2, name: 'Pull-Ups', sets: '3', reps: 'Failure', target: 'Bodyweight' },
]

export default function AddWorkout({
  routineExercises,
  setRoutineExercises,
  workouts = [],
  workoutsLoading = false,
  onSaveWorkout,
  onUpdateWorkout,
  unit = 'kg',
}) {
  const { id } = useParams()

  if (id) {
    if (workoutsLoading) return <Loader text="Loading workout..." />
    const workout = workouts.find((w) => String(w.id) === id)
    if (!workout) {
      return (
        <Card>
          <p className="text-gray-700">
            Workout not found. It may have been deleted.{' '}
            <Link to="/dashboard" className="text-orange-500 font-bold hover:underline">
              Back to Dashboard
            </Link>
          </p>
        </Card>
      )
    }
    return (
      <WorkoutForm
        key={workout.id}
        editingWorkout={workout}
        onUpdateWorkout={onUpdateWorkout}
        unit={unit}
      />
    )
  }

  return (
    <WorkoutForm
      key="new"
      exercises={routineExercises}
      setExercises={setRoutineExercises}
      onSaveWorkout={onSaveWorkout}
      unit={unit}
    />
  )
}

function WorkoutForm({
  exercises: externalExercises,
  setExercises: setExternalExercises,
  editingWorkout = null,
  onSaveWorkout,
  onUpdateWorkout,
  unit,
}) {
  const navigate = useNavigate()

  const [localExercises, setLocalExercises] = useState(editingWorkout?.exercises ?? fallbackExercises)
  const exercises = externalExercises ?? localExercises
  const setExercises = setExternalExercises ?? setLocalExercises

  const [routineName, setRoutineName] = useState(editingWorkout?.name ?? '')
  const [targetMuscles, setTargetMuscles] = useState(editingWorkout?.targetMuscles ?? '')
  const [savedMessage, setSavedMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  function handleDragEnd({ active, over }) {
    if (!over || active.id === over.id) return
    setExercises((prev) => {
      const from = prev.findIndex((ex) => ex.id === active.id)
      const to = prev.findIndex((ex) => ex.id === over.id)
      return arrayMove(prev, from, to)
    })
  }

  function handleExerciseChange(exId, field, value) {
    setExercises((prev) => prev.map((ex) => (ex.id === exId ? { ...ex, [field]: value } : ex)))
  }

  function handleAddExercise() {
    const nextId = exercises.length ? Math.max(...exercises.map((e) => e.id)) + 1 : 1
    setExercises((prev) => [
      ...prev,
      { id: nextId, name: `Exercise ${nextId}`, sets: '3', reps: '10-12', target: '' },
    ])
  }

  function handleRemoveExercise(exId) {
    setExercises((prev) => prev.filter((ex) => ex.id !== exId))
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
    const payload = { name: cleanedName, targetMuscles: targetMuscles.trim(), exercises }
    setErrorMessage('')

    if (editingWorkout) {
      onUpdateWorkout(editingWorkout.id, payload)
      navigate('/dashboard')
    } else {
      onSaveWorkout(payload)
      setSavedMessage(`Saved "${cleanedName}" with ${exercises.length} exercise(s) to your Dashboard.`)
      setRoutineName('')
      setTargetMuscles('')
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold">{editingWorkout ? 'Edit Workout' : 'Add Workout'}</h2>
        <p className="text-gray-600 mt-1">
          {editingWorkout ? 'Update this workout plan' : 'Design a new workout plan'} and set your targets ({unit}).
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
          <h3 className="text-xl mb-3 font-bold mb-1">Exercises</h3>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext
              items={exercises.map((ex) => ex.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="flex flex-col gap-4">
                {exercises.map((exercise, index) => (
                  <SortableExercise key={exercise.id} id={exercise.id} label={exercise.name}>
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
                  </SortableExercise>
                ))}
              </div>
            </SortableContext>
          </DndContext>

          <Button type="button" variant="dashed" className="mt-4" onClick={handleAddExercise}>
            + Add Another Exercise
          </Button>
        </Card>

        {errorMessage && (
          <div role="alert" className="bg-red-50 border border-red-300 text-red-800 p-4 rounded font-medium">
            {errorMessage}
          </div>
        )}

        {savedMessage && (
          <div role="status" className="bg-orange-50 border border-orange-300 text-orange-800 p-4 rounded font-medium">
            {savedMessage}
          </div>
        )}

        <div className="flex flex-col-reverse md:flex-row justify-end gap-2 mt-2">
          {editingWorkout && (
            <Button type="button" variant="secondary" onClick={() => navigate('/dashboard')}>
              Cancel
            </Button>
          )}
          <Button type="submit" className="px-8 w-full md:w-auto">
            {editingWorkout ? 'Update Workout' : 'Save Workout'}
          </Button>
        </div>
      </form>
    </div>
  )
}
