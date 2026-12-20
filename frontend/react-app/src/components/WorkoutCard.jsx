import { memo } from 'react'
import Button from './Button'

function WorkoutCard({ workout, unit, onLog, onStart, onEdit, onDelete }) {
  const pending = Boolean(workout.pending)

  return (
    <div className="bg-gray-50 border border-gray-200 rounded p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-lg font-bold text-gray-900">{workout.name}</h4>
          <p className="text-xs text-gray-500">
            Completed {workout.completions || 0} time(s) • {workout.exercises.length} exercise(s)
            {pending && <span className="ml-2 font-bold text-orange-600">Saving...</span>}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-orange-600 bg-orange-50 px-2.5 py-1 rounded">
            {workout.targetMuscles || 'Full Body'}
          </span>
          <Button
            type="button"
            variant="secondary"
            className="py-1.5 px-3 text-xs"
            disabled={pending}
            onClick={() => onLog(workout)}
          >
            + Log Session
          </Button>
        </div>
      </div>

      <ul className="text-sm text-gray-700 list-disc list-inside space-y-1">
        {workout.exercises.map((ex) => (
          <li key={ex.id}>
            <span className="font-medium">{ex.name}</span> — {ex.sets} sets × {ex.reps} reps
            {ex.target ? ` (${ex.target} ${unit})` : ''}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          className="py-1.5 px-3 text-xs"
          disabled={pending}
          onClick={() => onStart(workout)}
        >
          Start Workout
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="py-1.5 px-3 text-xs"
          disabled={pending}
          onClick={() => onEdit(workout)}
        >
          Edit
        </Button>
        <Button type="button" variant="danger" disabled={pending} onClick={() => onDelete(workout)}>
          Delete
        </Button>
      </div>
    </div>
  )
}

export default memo(WorkoutCard)
