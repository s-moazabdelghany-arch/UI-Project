import { useState } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import { sampleExercises } from '../data/exercises'

const muscleGroups = ['All', 'Chest', 'Back', 'Legs', 'Cardio']

export default function Exercises({ onSelectExercise, onQueueExercise }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMuscle, setSelectedMuscle] = useState('All')
  const [addedNames, setAddedNames] = useState([])

  const filteredExercises = sampleExercises.filter((ex) => {
    const matchesMuscle = selectedMuscle === 'All' || ex.muscle === selectedMuscle
    const matchesQuery =
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.equipment.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesMuscle && matchesQuery
  })

  function handleQuickAdd(exercise) {
    if (!addedNames.includes(exercise.name)) {
      setAddedNames((prev) => [...prev, exercise.name])
      if (onQueueExercise) {
        onQueueExercise({
          name: exercise.name,
          sets: '3',
          reps: '10-12',
          target: '',
        })
      }
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold">Exercises</h2>
        <p className="text-gray-600 mt-1">
          Browse movements by muscle group or search by name and equipment.
        </p>
      </div>

      <Card className="flex flex-col gap-4">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search exercises or equipment (e.g., Bench, Barbell)..."
          className="w-full border border-gray-300 p-3 rounded bg-white text-gray-900"
        />

        <div className="flex flex-wrap gap-2">
          {muscleGroups.map((muscle) => {
            const active = selectedMuscle === muscle
            return (
              <button
                key={muscle}
                type="button"
                onClick={() => setSelectedMuscle(muscle)}
                className={`px-4 py-2 rounded font-bold text-sm transition-colors cursor-pointer ${
                  active
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {muscle}
              </button>
            )
          })}
        </div>
      </Card>

      {addedNames.length > 0 && (
        <div className="bg-orange-50 border border-orange-300 text-orange-800 p-4 rounded text-sm font-medium">
          Quick-added to routine queue: {addedNames.join(', ')}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredExercises.map((exercise) => {
          const isAdded = addedNames.includes(exercise.name)
          return (
            <Card key={exercise.id} className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-orange-600 bg-orange-50 px-2.5 py-1 rounded">
                    {exercise.muscle}
                  </span>
                  <span className="text-xs text-gray-500 font-medium">{exercise.difficulty}</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900">{exercise.name}</h3>
                <p className="text-sm text-gray-600 mt-1">Equipment: {exercise.equipment}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  type="button"
                  variant={isAdded ? 'secondary' : 'primary'}
                  className="py-2 px-4 text-sm flex-1"
                  onClick={() => handleQuickAdd(exercise)}
                >
                  {isAdded ? 'Added to Routine' : '+ Quick Add'}
                </Button>

                {onSelectExercise && (
                  <Button
                    type="button"
                    variant="secondary"
                    className="py-2 px-4 text-sm"
                    onClick={() => onSelectExercise(exercise)}
                  >
                    Details
                  </Button>
                )}
              </div>
            </Card>
          )
        })}
      </div>

      {filteredExercises.length === 0 && (
        <Card>
          <p className="text-gray-600 text-center">
            No exercises match &ldquo;{searchQuery}&rdquo; in {selectedMuscle}.
          </p>
        </Card>
      )}
    </div>
  )
}