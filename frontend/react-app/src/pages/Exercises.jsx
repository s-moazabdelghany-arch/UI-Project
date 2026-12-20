import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import FormField from '../components/FormField'
import Loader from '../components/Loader'
import ErrorMessage from '../components/ErrorMessage'
import Modal from '../components/Modal'
import ExerciseCard from '../components/ExerciseCard'
import useDebounce from '../hooks/useDebounce'
import useFetch from '../hooks/useFetch'
import { getExercises } from '../api/exercisesApi'

const muscleGroups = ['All', 'Chest', 'Back', 'Legs', 'Cardio']
const equipmentOptions = ['All', 'Barbell', 'Dumbbells', 'Cable Machine', 'Pull-Up Bar', 'Rower', 'Bodyweight']
const difficultyOptions = ['All', 'Beginner', 'Intermediate', 'Advanced']
const PAGE_SIZE = 6

const selectStyle = 'w-full border border-gray-300 p-3 rounded bg-white text-gray-900'

const pickOption = (value, options) => (options.includes(value) ? value : 'All')

export default function Exercises({ onQueueExercise }) {
  const navigate = useNavigate()

  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const selectedMuscle = pickOption(searchParams.get('muscle'), muscleGroups)
  const selectedEquipment = pickOption(searchParams.get('equipment'), equipmentOptions)
  const selectedDifficulty = pickOption(searchParams.get('difficulty'), difficultyOptions)
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1)

  const updateParams = useCallback(
    (changes, { replace = false } = {}) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          Object.entries(changes).forEach(([key, value]) => {
            const isDefault =
              value === '' || value == null || value === 'All' || (key === 'page' && Number(value) === 1)
            if (isDefault) next.delete(key)
            else next.set(key, String(value))
          })
          return next
        },
        { replace }
      )
    },
    [setSearchParams]
  )

  const [searchInput, setSearchInput] = useState(q)
  const debouncedSearch = useDebounce(searchInput, 400)
  const lastPushedQ = useRef(q)

  useEffect(() => {
    if (debouncedSearch === searchInput && debouncedSearch !== lastPushedQ.current) {
      lastPushedQ.current = debouncedSearch
      updateParams({ q: debouncedSearch, page: 1 }, { replace: true })
    }
  }, [debouncedSearch, searchInput, updateParams])

  useEffect(() => {
    if (q !== lastPushedQ.current) {
      lastPushedQ.current = q
      setSearchInput(q)
    }
  }, [q])

  const { data, loading, error, retry } = useFetch(
    (signal) =>
      getExercises(
        {
          search: q,
          muscle: selectedMuscle,
          equipment: selectedEquipment,
          difficulty: selectedDifficulty,
          page,
          limit: PAGE_SIZE,
        },
        { signal }
      ),
    [q, selectedMuscle, selectedEquipment, selectedDifficulty, page],
    { retries: 1, retryDelay: 300 }
  )
  const exercises = data?.exercises ?? []
  const total = data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  useEffect(() => {
    if (!loading && !error && total > 0 && page > totalPages) {
      updateParams({ page: totalPages }, { replace: true })
    }
  }, [loading, error, total, page, totalPages, updateParams])

  const [addedNames, setAddedNames] = useState([])
  const [modalExercise, setModalExercise] = useState(null)
  const [sets, setSets] = useState('3')
  const [reps, setReps] = useState('10-12')
  const [weight, setWeight] = useState('')

  const openAddModal = useCallback((exercise) => {
    setModalExercise(exercise)
    setSets('3')
    setReps('10-12')
    setWeight('')
  }, [])
  const closeModal = useCallback(() => setModalExercise(null), [])
  const openDetails = useCallback(
    (exercise) => navigate(`/exercises/${exercise.id}`),
    [navigate]
  )

  function handleAddToRoutine(e) {
    e.preventDefault()
    onQueueExercise({
      name: modalExercise.name,
      sets: sets || '3',
      reps: reps || '10-12',
      target: weight,
    })
    setAddedNames((prev) => (prev.includes(modalExercise.name) ? prev : [...prev, modalExercise.name]))
    setModalExercise(null)
  }

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold">Exercises</h2>
        <p className="text-gray-600 mt-1">
          Search by name and filter by muscle group, equipment or difficulty.
        </p>
      </div>

      <Card className="flex flex-col gap-4">
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search exercises by name (e.g., Bench, Squat)..."
          aria-label="Search exercises"
          className="w-full border border-gray-300 p-3 rounded bg-white text-gray-900"
        />

        <div className="flex flex-wrap gap-2" role="group" aria-label="Muscle group">
          {muscleGroups.map((muscle) => {
            const active = selectedMuscle === muscle
            return (
              <button
                key={muscle}
                type="button"
                aria-pressed={active}
                onClick={() => updateParams({ muscle, page: 1 })}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="equipment" className="block text-sm font-bold text-gray-600 mb-1">
              Equipment
            </label>
            <select
              id="equipment"
              value={selectedEquipment}
              onChange={(e) => updateParams({ equipment: e.target.value, page: 1 })}
              className={selectStyle}
            >
              {equipmentOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="difficulty" className="block text-sm font-bold text-gray-600 mb-1">
              Difficulty
            </label>
            <select
              id="difficulty"
              value={selectedDifficulty}
              onChange={(e) => updateParams({ difficulty: e.target.value, page: 1 })}
              className={selectStyle}
            >
              {difficultyOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {addedNames.length > 0 && (
        <div className="bg-orange-50 border border-orange-300 text-orange-800 p-4 rounded text-sm font-medium">
          Added to routine queue: {addedNames.join(', ')}
        </div>
      )}

      {loading && <Loader text="Loading exercises..." />}

      {!loading && error && <ErrorMessage message={error} onRetry={retry} />}

      {!loading && !error && exercises.length === 0 && (
        <Card>
          <p className="text-gray-600 text-center">No exercises match your search and filters.</p>
        </Card>
      )}

      {!loading && !error && exercises.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exercises.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              isAdded={addedNames.includes(exercise.name)}
              onAdd={openAddModal}
              onDetails={openDetails}
            />
          ))}
        </div>
      )}

      {!error && total > PAGE_SIZE && (
        <div className="flex items-center justify-between gap-4">
          <Button
            type="button"
            variant="secondary"
            className="py-2 px-4 text-sm"
            disabled={page <= 1 || loading}
            onClick={() => updateParams({ page: page - 1 })}
          >
            ← Previous
          </Button>
          <span className="text-sm font-medium text-gray-600">
            Page {page} of {totalPages}
          </span>
          <Button
            type="button"
            variant="secondary"
            className="py-2 px-4 text-sm"
            disabled={page >= totalPages || loading}
            onClick={() => updateParams({ page: page + 1 })}
          >
            Next →
          </Button>
        </div>
      )}

      {modalExercise && (
        <Modal title={`Add ${modalExercise.name}`} onClose={closeModal}>
          <form onSubmit={handleAddToRoutine} className="flex flex-col gap-4">
            <FormField label="Sets" type="number" value={sets} onChange={(e) => setSets(e.target.value)} />
            <FormField label="Reps" value={reps} onChange={(e) => setReps(e.target.value)} placeholder="8-10" />
            <FormField
              label="Target Weight"
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="60"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit">Add to Routine</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
